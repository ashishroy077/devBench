import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found — run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

const DISAMBIGUATION =
  "DevBench (devbench.cv) is an independent developer-tools publication. Not affiliated with Microsoft's DevBench benchmark or the open-compass DevBench project.";

const FOOTER_HTML = `
<footer style="padding:16px 24px;border-top:1px solid #22252A;font-size:12px;color:#7C8492;">
  <nav aria-label="Footer navigation">
    <a href="/about">About</a> ·
    <a href="/contact">Contact</a> ·
    <a href="/methodology">Methodology</a> ·
    <a href="/affiliate-disclosure">Disclosure</a> ·
    <a href="/privacy">Privacy</a> ·
    <a href="/terms">Terms</a>
  </nav>
  <p>${DISAMBIGUATION}</p>
</footer>`;

const TRUST_PAGES = [
  {
    route: 'privacy',
    title: 'Privacy Policy | DevBench',
    description:
      'DevBench privacy policy: Google AdSense cookies and opt-out controls, 100% client-side tool execution, and your data choices.',
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>Privacy policy</h1>
  <p>Last updated: 22 December 2026</p>
  <p>${DISAMBIGUATION} This page explains what data the site collects and why.</p>
  <h2>What we collect</h2>
  <ul>
    <li><strong>Analytics:</strong> aggregate, anonymised visit statistics (pages viewed, approximate region, browser type).</li>
    <li><strong>Email:</strong> if you subscribe to the newsletter or email us, we store your address only to reply or send the newsletter. We never sell it.</li>
    <li><strong>Tool payloads:</strong> every formatter, validator, diff, JWT decoder, and regex tool under /tools runs 100% client-side in your browser. Payloads are never transmitted to a server.</li>
  </ul>
  <h2>Cookies and advertising (Google AdSense)</h2>
  <p>This site displays advertising through Google AdSense (ca-pub-6854053246764410). Google and its partners may use cookies to serve ads based on your visits to this and other websites. You can opt out of personalised advertising in <a href="https://adssettings.google.com">Google Ads Settings</a>, and learn how Google uses data at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</p>
  <p>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.</p>
  <h2>Your choices</h2>
  <ul>
    <li>Block or delete cookies in your browser settings at any time; the site works without them.</li>
    <li>Unsubscribe from the newsletter with one click in any email.</li>
    <li>Email <a href="mailto:contact@devbench.cv">contact@devbench.cv</a> to ask what data we hold about you, or to have it deleted.</li>
  </ul>
</main>${FOOTER_HTML}`,
  },
  {
    route: 'contact',
    title: 'Contact DevBench',
    description: 'Questions, corrections, or a developer tool you want benchmarked on DevBench.',
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>Contact</h1>
  <p>Questions, corrections, or a tool you want benchmarked?</p>
  <p><strong>Email:</strong> <a href="mailto:contact@devbench.cv">contact@devbench.cv</a></p>
  <p>Corrections are especially welcome — if a version, price, or command on a page is stale, tell us and we'll re-test and update the page with a note.</p>
  <p>We read everything; replies may take a few days.</p>
</main>${FOOTER_HTML}`,
  },
  {
    route: 'about',
    title: 'About DevBench — Independent Developer Tools Publication',
    description: DISAMBIGUATION,
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>About DevBench</h1>
  <p>DevBench is a hands-on publication about developer tools. We install the tools, run them on real files, time them, and explain — in about 60 seconds — which one you should actually use and why.</p>
  <p><strong>Who runs it:</strong> <a href="https://ashishroy.cv">Ashish Roy (ashishroy.cv)</a>, a developer who got tired of "10x faster" claims with no test behind them.</p>
  <p><strong>Corrections:</strong> Email <a href="mailto:contact@devbench.cv">contact@devbench.cv</a>.</p>
  <p>${DISAMBIGUATION}</p>
</main>${FOOTER_HTML}`,
  },
  {
    route: 'methodology',
    title: 'How We Test — Benchmark Methodology | DevBench',
    description: 'Six rules behind every DevBench comparison: real runs, median not best, verified identical results, no invented numbers, independent verdicts, and freshness.',
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>How we test</h1>
  <ol>
    <li><strong>Real runs, real files.</strong> Stated machine, stated corpus, versions and date printed on the page.</li>
    <li><strong>Median, not best.</strong> Multiple runs per command, median reported.</li>
    <li><strong>Same results, verified.</strong> Identical result counts before timings are compared.</li>
    <li><strong>No invented numbers.</strong> Unbenchmarked pages say "Not benchmarked — see methodology".</li>
    <li><strong>Verdicts follow the test, not the sponsor.</strong> Affiliate links never decide a verdict.</li>
    <li><strong>Freshness.</strong> Every page carries a Last tested date.</li>
  </ol>
</main>${FOOTER_HTML}`,
  },
  {
    route: 'affiliate-disclosure',
    title: 'Affiliate Disclosure | DevBench',
    description: 'How DevBench handles affiliate links, disclosures, and editorial independence.',
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>Affiliate disclosure</h1>
  <p>Some links on DevBench are affiliate links. If you buy through one, we may earn a commission at no extra cost to you.</p>
  <ul>
    <li>We only link to tools and services actually tested or used on the page.</li>
    <li>A commission never decides a verdict.</li>
    <li>Affiliate links are marked with <code>rel="sponsored nofollow"</code>.</li>
  </ul>
  <p>Advertising on this site is served through Google AdSense; see our <a href="/privacy">privacy policy</a> for how ad cookies work.</p>
</main>${FOOTER_HTML}`,
  },
  {
    route: 'terms',
    title: 'Terms of Use | DevBench',
    description: 'Terms of use for devbench.cv.',
    body: `
<main style="max-width:768px;margin:0 auto;padding:32px 24px;font-family:system-ui,sans-serif;line-height:1.6;">
  <h1>Terms of Use</h1>
  <p>All comparisons, guides, commands, and browser utilities on devbench.cv are provided "as is" without warranty of any kind.</p>
  <p>${DISAMBIGUATION}</p>
</main>${FOOTER_HTML}`,
  },
];

for (const page of TRUST_PAGES) {
  const canonical = `https://devbench.cv/${page.route}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${page.description.replace(/"/g, '&quot;')}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      '<div id="root"></div>',
      `<div id="root">${page.body}</div>`
    );

  const outDir = path.join(distDir, page.route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(`Prerendered /${page.route}/index.html`);
}
