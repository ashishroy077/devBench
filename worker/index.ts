interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  NEWSLETTER_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
    list(options?: { prefix?: string; cursor?: string }): Promise<{
      keys: { name: string }[];
      list_complete: boolean;
      cursor?: string;
    }>;
  };
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  ADMIN_TOKEN?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

async function sendWelcomeEmail(env: Env, email: string): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false;
  const from = env.RESEND_FROM || 'DevBench <contact@devbench.cv>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "You're subscribed to DevBench Weekly",
        text: [
          'Welcome to DevBench!',
          '',
          'Each week you will get:',
          '- Repo of the Week — one installable developer tool explained plainly',
          '- One featured cheat-sheet with verified commands',
          '- Latest head-to-head tool benchmarks',
          '',
          'Browse the latest picks at https://devbench.cv/',
          '',
          'To unsubscribe anytime, reply to this email with "unsubscribe".',
        ].join('\n'),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Newsletter subscription endpoint
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
      }

      if (!env.NEWSLETTER_KV) {
        return jsonResponse(
          {
            ok: false,
            error:
              'Newsletter storage (NEWSLETTER_KV) is not bound yet. Bind the KV namespace in Cloudflare Workers settings.',
          },
          503
        );
      }

      let payload: { email?: unknown; source?: unknown };
      try {
        payload = (await request.json()) as { email?: unknown; source?: unknown };
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
      }

      const rawEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
      if (!rawEmail || rawEmail.length > 254 || !EMAIL_RE.test(rawEmail)) {
        return jsonResponse({ ok: false, error: 'Please enter a valid email address.' }, 400);
      }

      const key = `sub:${rawEmail}`;
      const existing = await env.NEWSLETTER_KV.get(key);
      if (existing) {
        return jsonResponse({
          ok: true,
          status: 'already_subscribed',
          message: "You're already on the list.",
        });
      }

      const source =
        typeof payload.source === 'string' ? payload.source.slice(0, 120) : 'site';

      await env.NEWSLETTER_KV.put(
        key,
        JSON.stringify({
          email: rawEmail,
          subscribedAt: new Date().toISOString(),
          source,
        })
      );

      const welcomeSent = await sendWelcomeEmail(env, rawEmail);

      return jsonResponse({
        ok: true,
        status: 'subscribed',
        welcomeSent,
        message: welcomeSent
          ? "Subscribed! Check your inbox for a quick welcome note."
          : "Subscribed! You're on the list for the next weekly digest.",
      });
    }

    // Protected subscriber export endpoint (requires ADMIN_TOKEN secret)
    if (url.pathname === '/api/subscribers') {
      if (!env.ADMIN_TOKEN) {
        return jsonResponse({ ok: false, error: 'Not configured' }, 404);
      }
      const auth = request.headers.get('authorization') || '';
      if (auth !== `Bearer ${env.ADMIN_TOKEN}`) {
        return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
      }
      if (!env.NEWSLETTER_KV) {
        return jsonResponse({ ok: false, error: 'NEWSLETTER_KV not bound' }, 503);
      }

      const emails: Array<{ email: string; subscribedAt?: string; source?: string }> = [];
      let cursor: string | undefined;
      do {
        const page = await env.NEWSLETTER_KV.list({ prefix: 'sub:', cursor });
        for (const k of page.keys) {
          const val = await env.NEWSLETTER_KV.get(k.name);
          if (val) {
            try {
              emails.push(JSON.parse(val));
            } catch {
              emails.push({ email: k.name.replace(/^sub:/, '') });
            }
          }
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);

      return jsonResponse({ ok: true, count: emails.length, subscribers: emails });
    }

    // Canonical host/protocol + alias redirects (SEO/AdSense hygiene)
    if (url.protocol === 'http:' || url.hostname === 'www.devbench.cv') {
      url.protocol = 'https:'; url.hostname = 'devbench.cv';
      return Response.redirect(url.toString(), 301);
    }
    const aliases: Record<string,string> = {'/privacy-policy':'/privacy','/terms-of-service':'/terms','/disclaimer':'/affiliate-disclosure'};
    if (aliases[url.pathname]) { url.pathname = aliases[url.pathname]; return Response.redirect(url.toString(), 301); }
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.replace(/\/+$/, ''); return Response.redirect(url.toString(), 301);
    }
    const res = await env.ASSETS.fetch(request);
    const ct = res.headers.get('content-type') || '';
    // Asset guard: SPA fallback must never answer a missing hashed chunk
    // with index.html — browsers reject it as a module MIME error, and the
    // /assets/* immutable header would poison that URL in caches for a year.
    // Missing files get a real, uncacheable 404 instead.
    const looksLikeFile = /\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('.html');
    if ((url.pathname.startsWith('/assets/') || looksLikeFile) && ct.includes('text/html')) {
      return new Response('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      });
    }
    // HTML shells reference hashed chunks: always revalidate so a stale
    // shell never points at chunks a newer deploy removed.
    if (ct.includes('text/html')) {
      const headers = new Headers(res.headers);
      headers.set('cache-control', 'no-cache');
      if (url.pathname === '/recover.js') headers.set('cache-control', 'no-cache');
      const htmlRes = new Response(res.body, { status: res.status, headers });
      // Soft-404 guard: SPA fallback serves homepage for unknown routes.
      // Known routes are exactly the sitemap; anything else HTML = real 404.
      if (!url.pathname.includes('.')) {
        try {
          const sm = await (await env.ASSETS.fetch(new Request(new URL('/sitemap.xml', url)))).text();
          const known = new Set([...sm.matchAll(/<loc>https:\/\/devbench\.cv([^<]*)<\/loc>/g)].map(m => m[1] || '/'));
          if (!known.has(url.pathname)) {
            return new Response('<!doctype html><title>404 — DevBench</title><meta name="robots" content="noindex"><h1>404 — page not found</h1><p><a href="/">DevBench home</a> · <a href="/tools">Free tools</a></p>', {status:404, headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}});
          }
        } catch {}
      }
      return htmlRes;
    }
    if (url.pathname === '/recover.js') {
      const headers = new Headers(res.headers);
      headers.set('cache-control', 'no-cache');
      return new Response(res.body, { status: res.status, headers });
    }
    return res;
  },
};
