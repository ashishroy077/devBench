// Prerender every route to static HTML with unique SEO head + body content,
// and generate sitemap.xml + llms.txt from the same src/data sources.
// Run after `vite build` (see package.json "build").
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const templatePath = path.join(distDir, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found — run vite build first.');
  process.exit(1);
}
const template = fs.readFileSync(templatePath, 'utf8');
const SITE = 'https://devbench.cv';

// --- Load TS data modules (type-only imports, so transpile + import works) ---
async function loadData(name) {
  const src = fs.readFileSync(path.join(root, 'src/data', name), 'utf8');
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}
const [{ ARTICLES }, { COMPARISONS }, { GUIDES }, { REPOS }, { ERROR_FIXES }, { TOOLS }, { TOOL_SEO_GUIDES }, { LEADERBOARD_RUNS, HOST_BENCHMARK_META }] =
  await Promise.all([
    loadData('articles.ts'), loadData('comparisons.ts'), loadData('guides.ts'),
    loadData('repos.ts'), loadData('errors.ts'), loadData('tools.ts'),
    loadData('toolContent.ts'), loadData('leaderboard.ts'),
  ]);
const rotation = JSON.parse(fs.readFileSync(path.join(root, 'src/data/weeklyRotation.json'), 'utf8'));

// --- Helpers ---
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripMd = (s = '') => String(s).replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]*)\*\*/g, '$1');
const trunc = (s, n = 158) => {
  s = stripMd(s).replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
};
const desc = (d, fallback) => (!d || d.trim().length < 90 ? trunc(fallback || d || '') : trunc(d, 200));
const p = (t) => (t ? `<p>${esc(stripMd(t))}</p>` : '');
const list = (items) => (items?.length ? `<ul>${items.map((i) => `<li>${esc(stripMd(i))}</li>`).join('')}</ul>` : '');
const code = (label, cmd, out) =>
  cmd ? `<h3>${esc(label)}</h3><pre><code>${esc(cmd)}</code></pre>${out ? `<pre><code>${esc(out)}</code></pre>` : ''}` : '';
const faqsHtml = (faqs) =>
  faqs?.length ? `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3>${p(f.answer)}`).join('')}` : '';
const faqLd = (faqs) =>
  faqs?.length
    ? [{ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: stripMd(f.answer) } })) }]
    : [];
const NAV = `<nav aria-label="Main"><a href="/">DevBench</a> · <a href="/compare">Comparisons</a> · <a href="/guides">Guides</a> · <a href="/repos">Repos</a> · <a href="/articles">Articles</a> · <a href="/tools">Tools</a> · <a href="/errors">Error fixes</a> · <a href="/leaderboard">Leaderboard</a></nav>`;
const FOOTER = `<footer><nav aria-label="Footer"><a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/methodology">Methodology</a> · <a href="/affiliate-disclosure">Disclosure</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/newsletter">Newsletter</a></nav><p>DevBench (devbench.cv) is an independent developer-tools publication. Not affiliated with Microsoft's DevBench benchmark or the open-compass DevBench project.</p></footer>`;
const relatedHtml = (links) => {
  const uniq = [...new Map(links.filter((l) => l && l.path).map((l) => [l.path, l])).values()].slice(0, 8);
  return uniq.length ? `<h2>Related on DevBench</h2><ul>${uniq.map((l) => `<li><a href="${esc(l.path)}">${esc(l.label)}</a></li>`).join('')}</ul>` : '';
};
const cmpLabel = (slug) => COMPARISONS.find((c) => c.slug === slug);
const guideLabel = (slug) => GUIDES.find((g) => g.slug === slug);
const repoLabel = (slug) => REPOS.find((r) => r.slug === slug);

const pages = [];
const add = (route, title, description, body, opts = {}) =>
  pages.push({ route, title, description: desc(description, opts.fallback), body, type: opts.type || 'website', jsonLd: opts.jsonLd || [] });

// --- Home + indexes ---
add('/', 'DevBench — Developer Tool Benchmarks, Guides & Free Tools',
  'Hands-on benchmarks and comparisons of developer tools, tested on a real machine and timed. Plus cheat-sheets, repo explainers, articles and free client-side utilities.',
  `<h1>DevBench: we bench the tools on your machine</h1>${p('Hands-on comparisons, cheat-sheets, GitHub repo explainers and articles — every command run, every timing real, honest disclosure when docs-based.')}
   <h2>How DevBench tests</h2>${p('Comparisons install both tools, run them on a stated corpus on a stated machine, verify identical result counts, and report the median of repeated runs — never the single best run and never a vendor claim. If a tool was not benchmarked, the page says so and argues from defaults and workflow instead of inventing milliseconds. Cheat-sheets, error fixes and articles show the exact command and verbatim output from a live session, with versions named, so you can reproduce every claim in your own terminal.')}
   ${p('Every free utility on this site — JSON and YAML formatters, diff checkers, JWT decoder, PDF tools — runs entirely in your browser tab. Payloads are not uploaded, accounts are not required, and share links keep state in the URL fragment that browsers never send to a server. Start with a comparison if you are choosing a tool, a cheat-sheet if you need the flag you keep forgetting, or an error fix if your day just stopped.')}
   <h2>Latest articles</h2><ul>${ARTICLES.slice(0, 6).map((a) => `<li><a href="/articles/${a.slug}">${esc(a.title)}</a></li>`).join('')}</ul>
   <h2>Comparisons</h2><ul>${COMPARISONS.map((c) => `<li><a href="/compare/${c.slug}">${esc(c.title)}</a></li>`).join('')}</ul>
   ${relatedHtml([{ label: 'Repo of the Week', path: '/repos/repo-of-the-week' }, { label: 'Benchmark leaderboard', path: '/leaderboard' }, { label: 'All free tools', path: '/tools' }])}`);

const indexPage = (route, title, description, h1, intro, items) =>
  add(route, title, description, `<h1>${esc(h1)}</h1>${p(intro)}<ul>${items.map((i) => `<li><a href="${i.path}">${esc(i.label)}</a>${i.note ? ` — ${esc(stripMd(i.note))}` : ''}</li>`).join('')}</ul>`);

indexPage('/compare', 'Developer Tool Comparisons, Benchmarked | DevBench',
  'Head-to-head developer tool comparisons with real benchmarks, verified commands and honest verdicts: ripgrep vs grep, uv vs pip, fd vs find and more.',
  'Tool comparisons', 'Every comparison installed, run and timed — or labelled docs-based.',
  COMPARISONS.map((c) => ({ path: `/compare/${c.slug}`, label: c.title, note: c.summary })));
indexPage('/guides', 'CLI Cheat-Sheets & Guides, Verified Live | DevBench',
  'Copy-paste CLI cheat-sheets for jq, git, tmux, docker, kubectl, ssh, regex, curl, systemd and ffmpeg — commands verified live with verbatim outputs.',
  'Cheat-sheets & guides', 'Copy-paste commands, verified live where stated.',
  GUIDES.map((g) => ({ path: `/guides/${g.slug}`, label: g.title, note: g.summary })));
indexPage('/repos', 'GitHub Repo Explainers in Plain English | DevBench',
  'Popular developer GitHub repos explained plainly: what each does, who should skip it, 5-step setup, dated star counts and honest limits.',
  'GitHub repo explainers', 'What each repo does, who it is for, and how to set it up.',
  REPOS.map((r) => ({ path: `/repos/${r.slug}`, label: `${r.name} (${r.repo}) ★${r.stars.toLocaleString('en-US')}`, note: r.oneLiner })));
indexPage('/articles', 'Articles: Explainers & Hands-On Tech News | DevBench',
  'Evergreen developer explainers and hands-on tech news from DevBench — Year 2038, floating point, DNS, hashing, Claude Code defaults — each with a demo actually run.',
  'Articles', 'Explainers and hands-on news, each with a demo actually run.',
  ARTICLES.map((a) => ({ path: `/articles/${a.slug}`, label: a.title, note: a.summary })));
indexPage('/errors', 'Terminal Error Fixes with Exact Commands | DevBench',
  'Answer-first fixes for command not found, permission denied, EADDRINUSE, git merge conflicts, SSH publickey, ModuleNotFoundError, Docker and Kubernetes errors.',
  'Error fixes', 'Exact commands for the errors that stop your day.',
  ERROR_FIXES.map((e) => ({ path: `/errors/${e.slug}`, label: e.title, note: e.quickFix })));
indexPage('/tools', 'Free Client-Side Developer Tools | DevBench',
  'Free developer utilities that run 100% in your browser: JSON/YAML/SQL formatters, diff checkers, regex tester, JWT decoder, hash & password generator, Markdown previewer, image compressor, PDF resizer and merger, color converter, subnet and chmod calculators.',
  'Free developer tools', 'Every tool runs locally in your browser — no uploads.',
  TOOLS.map((t) => ({ path: t.path, label: t.title, note: t.description })));

add('/leaderboard', 'CLI Benchmark Leaderboard: Real Median Timings | DevBench',
  `Deduplicated real-machine median timings across ${LEADERBOARD_RUNS.length} task pairs on ${HOST_BENCHMARK_META.machine}, with exact reproducible commands and honest caveats.`,
  `<h1>Benchmark leaderboard</h1>${p(HOST_BENCHMARK_META.method)}${p(HOST_BENCHMARK_META.corpus)}
   <ul>${LEADERBOARD_RUNS.map((r) => `<li>${esc(r.task)}: ${esc(r.toolA)} ${esc(r.toolAMs)} vs ${esc(r.toolB)} ${esc(r.toolBMs)} — winner ${esc(r.winner)}${r.slug ? ` (<a href="/compare/${r.slug}">full comparison</a>)` : ''}</li>`).join('')}</ul>`);

const rotw = repoLabel(rotation.repoOfTheWeek.slug);
add('/repos/repo-of-the-week', 'Repo of the Week Archive | DevBench',
  `Weekly GitHub repo pick from DevBench. This week: ${rotw ? rotw.name : rotation.repoOfTheWeek.slug} — ${rotation.repoOfTheWeek.hook}`,
  `<h1>Repo of the Week</h1>${p(rotation.repoOfTheWeek.hook)}${p(rotation.repoOfTheWeek.whyThisWeek)}
   ${relatedHtml([{ label: rotw ? `${rotw.name} explainer` : 'Repo explainer', path: `/repos/${rotation.repoOfTheWeek.slug}` }, { label: 'All repo explainers', path: '/repos' }, { label: 'Newsletter', path: '/newsletter' }])}`);

add('/newsletter', 'DevBench Weekly Newsletter | DevBench',
  'One tool benchmark a week: Repo of the Week, a featured cheat-sheet and two new articles. Free, no fluff, unsubscribe anytime.',
  `<h1>DevBench Weekly</h1>${p('Repo of the Week, a featured cheat-sheet and two new articles, once a week. Free, no fluff, unsubscribe anytime.')}
   ${p('Each issue follows the same rules as the site: commands verified live, timings from real runs with the median reported, and an honest not-benchmarked label where a tool was argued from workflow instead. No listicles copied from listicles, no vendor launch copy, and no selling your email address.')}
   ${relatedHtml([{ label: 'Latest articles', path: '/articles' }, { label: 'Repo of the Week', path: '/repos/repo-of-the-week' }, { label: 'All comparisons', path: '/compare' }])}`);

// --- Trust pages (bodies kept from prerender-trust) ---
const DIS = "DevBench (devbench.cv) is an independent developer-tools publication. Not affiliated with Microsoft's DevBench benchmark or the open-compass DevBench project.";
add('/privacy', 'Privacy Policy | DevBench',
  'DevBench privacy policy: Google AdSense cookies and opt-out controls, 100% client-side tool execution, and your data choices.',
  `<h1>Privacy policy</h1><p>Last updated: 22 December 2026</p>${p(DIS + ' This page explains what data the site collects and why.')}
   <h2>What we collect</h2>${list(['Analytics: aggregate, anonymised visit statistics.', 'Email: only if you subscribe or email us; never sold.', 'Tool payloads: every tool under /tools runs 100% client-side; payloads are never transmitted to a server.'])}
   <h2>Cookies and advertising (Google AdSense)</h2><p>Google and its partners may use cookies to serve ads based on your visits to this and other websites. Opt out in <a href="https://adssettings.google.com">Google Ads Settings</a>; learn how Google uses data at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>.</p>
   <h2>Browser tools and your files</h2>${p('Tools under /tools process input locally in your browser, including PDF tools: files and passwords you enter are not uploaded to DevBench servers. Share links encode state in the URL fragment, which browsers do not send to servers, but anyone you give a share link to can read what it contains, so treat share links like the data inside them.')}
   <h2>Your choices</h2>${list(['Block or delete cookies anytime; the site works without them.', 'Unsubscribe from the newsletter with one click.', 'Email contact@devbench.cv to ask what data we hold, or have it deleted.'])}`);
add('/contact', 'Contact DevBench', 'Questions, corrections, or a developer tool you want benchmarked on DevBench.',
  `<h1>Contact</h1>${p('Questions, corrections, or a tool you want benchmarked?')}<p><strong>Email:</strong> <a href="mailto:contact@devbench.cv">contact@devbench.cv</a></p>${p("Corrections are especially welcome — if a version, price, or command is stale, tell us and we'll re-test and update the page with a note.")}
   ${p('For a correction, name the page, the claim that is wrong, and what you observed; your tool version and operating system help us reproduce it, and the exact error text helps most. For a benchmark request, name the two tools, the task you actually run, and roughly the size of your tree or file — requests with a real workload get tested first. For a browser-tool idea, describe input, output and file sizes; our utilities must run entirely on your machine with no uploads or accounts. We cannot recover passwords, unlock files you do not own, or sell placements in comparisons. We read everything; replies may take a few days.')}`);
add('/about', 'About DevBench — Independent Developer Tools Publication', DIS,
  `<h1>About DevBench</h1>${p('DevBench is a hands-on publication about developer tools. We install the tools, run them on real files, time them, and explain which one you should actually use and why.')}
   <p><strong>Who runs it:</strong> <a href="https://ashishroy.cv">Ashish Roy (ashishroy.cv)</a>, a developer who got tired of speed claims with no test behind them.</p>
   <h2>Why this site exists</h2>${p('Developer-tool advice online is mostly recycled: listicles copied from listicles and comparison tables nobody can reproduce. DevBench does the slower thing. When we say one search tool beat another, we installed both, pointed them at the same tree, checked identical matches, and timed repeated runs. When we publish a command, we ran it and pasted the real output. When we have not tested something, the page says not benchmarked instead of borrowing a number from a README.')}
   ${p('The site has four parts: comparisons answering which tool to install, cheat-sheets with verified copy-paste commands, plain-English GitHub repo explainers, and articles explaining underlying mechanics with a demo actually run. The free browser tools exist because the same developer also needs to format JSON without uploading a production payload to a stranger server; every utility runs locally with no account and no upload.')}
   <h2>How tools are tested</h2>${p('Every benchmark states machine, corpus, versions and date. Commands run multiple times and the median is reported. Both tools must return identical result counts before timings compare. Verdicts follow the test even when the built-in tool wins, affiliate links never decide outcomes, and pages carry a last-tested date that moves only after a real re-run. We do not publish LLM leaderboards, rewrite press releases, invent timings, or sell placements. Corrections are fixed on the page with a note.')}
   ${p(DIS)}${relatedHtml([{label:'How we test',path:'/methodology'},{label:'Comparisons',path:'/compare'},{label:'Free tools',path:'/tools'},{label:'Contact',path:'/contact'}])}`);
add('/methodology', 'How We Test — Benchmark Methodology | DevBench',
  'Six rules behind every DevBench comparison: real runs, median not best, verified identical results, no invented numbers, independent verdicts, and freshness.',
  `<h1>How we test</h1><ol>${['Real runs, real files — stated machine, corpus, versions and date.', 'Median, not best — multiple runs per command.', 'Same results, verified — identical counts before timings compare.', 'No invented numbers — unbenchmarked pages say so.', 'Verdicts follow the test, not the sponsor.', 'Freshness — every page carries a last-tested date.'].map((i) => `<li>${esc(i)}</li>`).join('')}</ol>
   <h2>What a benchmark page must show</h2>${p('Machine, operating system, tool versions, corpus shape, test date and the exact commands for both tools. Result counts are checked for equality first; only then are repeated runs timed and the median reported. If a tool could not be installed, the comparison is labelled docs-based and publishes no timings. Cheat-sheets and error fixes run examples live where stated, paste verbatim output, and name version-sensitive flags. Articles include a demo executed in a terminal.')}
   <h2>Limits we state plainly</h2>${p('One machine is not every machine: a tool that wins on a small warm tree can lose on a huge cold checkout, so pages state the tested shape. Timings measure the stated task, not overall quality; startup cost, output readability and maintenance health are argued separately. Major releases trigger a re-run, and the last-tested date moves only when numbers were re-measured.')}`);
add('/affiliate-disclosure', 'Affiliate Disclosure | DevBench', 'How DevBench handles affiliate links, disclosures, and editorial independence.',
  `<h1>Affiliate disclosure</h1>${p('Some links on DevBench are affiliate links. If you buy through one, we may earn a commission at no extra cost to you.')}
   ${list(['We only link to tools actually tested or used on the page.', 'A commission never decides a verdict.', 'Affiliate links are marked rel="sponsored nofollow".'])}
   <p>Advertising is served through Google AdSense; see our <a href="/privacy">privacy policy</a>.</p>
   ${p('Editorial independence means a tool can win our benchmark and carry no affiliate link, or lose and carry one; the verdict text is written from the test, and sponsored picks are labelled sponsored where they appear. If you spot an unmarked affiliate link or a verdict that does not follow its own numbers, contact us and we will correct the page with a note.')}`);
add('/terms', 'Terms of Use | DevBench', 'Terms of use for devbench.cv.',
  `<h1>Terms of Use</h1>${p('All comparisons, guides, commands, and browser utilities on devbench.cv are provided "as is" without warranty of any kind.')}
   ${p('Commands are published with the versions and context in which they were verified; test them in your own environment before production use, especially commands that delete, overwrite or change permissions. Browser tools process your input locally and you remain responsible for files you choose to open, including only unlocking documents you own or are authorised to open. Benchmarks describe the stated machine and corpus and are not a guarantee of performance on yours.')}
   ${p('Content may be quoted with attribution and a link to the original page. Tool names and trademarks belong to their owners; naming a tool for comparison does not imply endorsement.')} ${p(DIS)}`);

// --- Detail pages ---
for (const c of COMPARISONS) {
  add(`/compare/${c.slug}`, c.seoTitle, c.metaDescription, `
    <h1>${esc(c.title)}</h1>${p(c.summary)}<h2>Verdict</h2>${p(c.verdict.oneLiner)}
    <p><strong>Use ${esc(c.toolA)} if:</strong> ${esc(stripMd(c.verdict.useAIf))}</p>
    <p><strong>Use ${esc(c.toolB)} if:</strong> ${esc(stripMd(c.verdict.useBIf))}</p>
    <p>Last tested: ${esc(c.lastTested)} · ${esc(c.versionsTested.toolA)} vs ${esc(c.versionsTested.toolB)} · ${esc(c.machineSpec)} · Status: ${esc(c.benchmarkStatus)}</p>
    ${c.benchmarkSummary ? `<h2>Benchmark</h2>${p(c.benchmarkSummary)}${p(c.benchmarkCommentary)}<ul>${c.benchmarks.map((b) => `<li>${esc(b.task)}: ${esc(c.toolA)} ${esc(b.toolATime)} vs ${esc(c.toolB)} ${esc(b.toolBTime)}</li>`).join('')}</ul>` : ''}
    <h2>When ${esc(c.toolA)} wins</h2>${list(c.whenAWins)}<h2>When ${esc(c.toolB)} wins</h2>${list(c.whenBWins)}
    ${faqsHtml(c.faqs)}
    ${relatedHtml([
      ...c.relatedComparisons.map((s) => cmpLabel(s) && { label: cmpLabel(s).title, path: `/compare/${s}` }),
      c.relatedGuideSlug && guideLabel(c.relatedGuideSlug) && { label: guideLabel(c.relatedGuideSlug).title, path: `/guides/${c.relatedGuideSlug}` },
      c.relatedToolPath && { label: 'Try the free tool', path: c.relatedToolPath },
      { label: 'All comparisons', path: '/compare' },
    ])}`,
    { type: 'article', jsonLd: faqLd(c.faqs) });
}
for (const g of GUIDES) {
  add(`/guides/${g.slug}`, g.seoTitle, g.metaDescription, `
    <h1>${esc(g.title)}</h1>${p(g.summary)}<p>Last updated: ${esc(g.lastUpdated)}${g.testedVersion ? ` · Tested: ${esc(g.testedVersion)}` : ''}</p>
    ${g.sections.map((s) => `<h2>${esc(s.heading)}</h2>${p(s.summary)}${s.examples.map((e) => code(e.label, e.command, e.output)).join('')}`).join('')}
    ${faqsHtml(g.faqs)}
    ${relatedHtml([
      ...g.relatedComparisons.map((s) => cmpLabel(s) && { label: cmpLabel(s).title, path: `/compare/${s}` }),
      g.relatedToolPath && { label: 'Try the free tool', path: g.relatedToolPath },
      { label: 'All guides', path: '/guides' },
    ])}`,
    { type: 'article', jsonLd: faqLd(g.faqs) });
}
for (const r of REPOS) {
  add(`/repos/${r.slug}`, r.seoTitle, r.metaDescription, `
    <h1>${esc(r.h1)}</h1>${p(r.oneLiner)}
    <p>${esc(r.repo)} · ★${r.stars.toLocaleString('en-US')} (checked ${esc(r.starsChecked)}) · ${esc(r.language)} · ${esc(r.license)} · Replaces ${esc(r.replaces)} · ${r.verified === 'live' ? 'Verified live' : 'Docs-based'}</p>
    ${p(r.plainEnglish)}<h2>Use it if</h2>${p(r.verdict.useIf)}<h2>Skip it if</h2>${p(r.verdict.skipIf)}
    <h2>Who it is for</h2>${list(r.whoFor)}<h2>Who should skip it</h2>${list(r.whoNotFor)}
    <h2>Benefits</h2>${list(r.benefits)}
    <h2>Setup</h2><ol>${r.setupSteps.map((s) => `<li>${esc(s.title)}<pre><code>${esc(s.command)}</code></pre></li>`).join('')}</ol>
    ${code(r.workedExample.label, r.workedExample.command, r.workedExample.output)}${p(r.workedExample.disclosure)}
    <h2>Limits</h2>${list(r.limits)}${faqsHtml(r.faqs)}
    ${relatedHtml([
      ...r.relatedCompare.map((s) => cmpLabel(s) && { label: cmpLabel(s).title, path: `/compare/${s}` }),
      ...r.relatedGuides.map((s) => guideLabel(s) && { label: guideLabel(s).title, path: `/guides/${s}` }),
      ...r.relatedRepos.map((s) => repoLabel(s) && { label: repoLabel(s).name, path: `/repos/${s}` }),
      ...r.relatedTools.map((t) => ({ label: 'Free tool', path: t })),
      ...r.relatedErrors.map((s) => ({ label: 'Error fix', path: `/errors/${s}` })),
      { label: 'All repo explainers', path: '/repos' },
    ])}`,
    { type: 'article', jsonLd: faqLd(r.faqs) });
}
for (const a of ARTICLES) {
  add(`/articles/${a.slug}`, a.seoTitle, a.metaDescription, `
    <h1>${esc(a.title)}</h1><p>${esc(a.lane)} · ${esc(a.datePublished)} · ${esc(a.readingTime)}</p>
    <h2>Verdict</h2>${p(a.verdict)}${p(a.summary)}${p(a.methodNote)}
    ${a.sections.map((s) => `<h2>${esc(s.heading)}</h2>${s.paragraphs.map(p).join('')}${code('Command', s.command, s.output)}`).join('')}
    <h2>Who should care</h2>${list(a.care)}<h2>Who can skip</h2>${list(a.skip)}
    ${faqsHtml(a.faqs)}
    ${a.sources?.length ? `<h2>Sources</h2><ul>${a.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul>` : ''}
    ${relatedHtml([...(a.related || []), { label: 'All articles', path: '/articles' }])}`,
    { type: 'article', fallback: a.summary, jsonLd: [
      { '@type': 'Article', headline: a.title, datePublished: a.datePublished, dateModified: a.dateUpdated, author: { '@type': 'Person', name: 'Ashish Roy' } },
      ...faqLd(a.faqs),
    ] });
}
for (const e of ERROR_FIXES) {
  add(`/errors/${e.slug}`, e.seoTitle, e.metaDescription, `
    <h1>${esc(e.title)}</h1><h2>Quick fix</h2>${p(e.quickFix)}${code('Command', e.quickCommand)}
    ${e.sampleError ? code('Sample error', e.sampleError) : ''}
    <h2>Why it happens</h2>${p(e.whyItHappens)}
    ${e.fixes.map((f) => `<h2>${esc(f.heading)}</h2>${p(f.explanation)}${code(f.platform, f.command, f.output)}`).join('')}
    ${code('Verify', e.verifyCommand)}<h2>Prevention</h2>${p(e.prevention)}
    ${e.whatNotToDo?.length ? `<h2>What not to do</h2>${list(e.whatNotToDo)}` : ''}
    ${faqsHtml(e.faqs)}
    ${relatedHtml([
      ...e.relatedComparisons.map((s) => cmpLabel(s) && { label: cmpLabel(s).title, path: `/compare/${s}` }),
      ...e.relatedGuides.map((s) => guideLabel(s) && { label: guideLabel(s).title, path: `/guides/${s}` }),
      e.relatedToolPath && { label: 'Try the free tool', path: e.relatedToolPath },
      { label: 'All error fixes', path: '/errors' },
    ])}`,
    { type: 'article', jsonLd: faqLd(e.faqs) });
}
for (const t of TOOLS) {
  const g = TOOL_SEO_GUIDES[t.id];
  add(t.path, g?.seoTitle || `${t.title} (Free, Client-Side) | DevBench`,
    g?.metaDescription || `${t.description} Runs 100% locally in your browser — no uploads, no signup.`,
    `<h1>${esc(t.title)}</h1>${p(g?.what || t.description)}
     ${g ? `<h2>How to use</h2><ol>${g.howToUse.map((s) => `<li>${esc(stripMd(s))}</li>`).join('')}</ol>
     ${code(g.example.label + ' — input', g.example.input)}${code('Output', g.example.output)}
     <h2>Limitations</h2>${list(g.limitations)}${faqsHtml(g.faqs)}` : ''}
     ${relatedHtml([...(g?.relatedLinks || []).map((l) => ({ label: l.label, path: l.to })), { label: 'All free tools', path: '/tools' }])}`,
    { jsonLd: [{ '@type': 'SoftwareApplication', name: t.title, applicationCategory: 'DeveloperApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0' } }, ...faqLd(g?.faqs)] });
}

// --- Render ---
const titles = new Set();
for (const page of pages) {
  if (titles.has(page.title)) throw new Error(`Duplicate title: ${page.title}`);
  titles.add(page.title);
  const canonical = SITE + (page.route === '/' ? '/' : page.route);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url: canonical },
    ...page.jsonLd.map((o) => ({ '@context': 'https://schema.org', ...o })),
  ];
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:site_name" content="DevBench" />`,
    `<meta property="og:type" content="${page.type}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${SITE}/og-image.svg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${SITE}/og-image.svg" />`,
    ...ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*\/>/g, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*\/>/g, '')
    .replace(/<link\s+rel="canonical"[^>]*\/>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"><main style="max-width:820px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.65;">${NAV}${page.body}${FOOTER}</main></div>`);
  if (page.route === '/') {
    fs.writeFileSync(templatePath, html);
  } else {
    const rel = page.route.slice(1);
    fs.mkdirSync(path.join(distDir, rel), { recursive: true });
    fs.writeFileSync(path.join(distDir, rel, 'index.html'), html);
    fs.writeFileSync(path.join(distDir, rel + '.html'), html);
  }
}

// --- Sitemap + llms.txt from same data ---
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((pg) => `  <url><loc>${SITE}${pg.route === '/' ? '/' : pg.route}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const llmsSection = (name, items) => `\n## ${name}\n\n${items.map((i) => `- [${i.label}](${SITE}${i.path})${i.note ? `: ${trunc(i.note, 140)}` : ''}`).join('\n')}\n`;
const llms = `# DevBench\n\n> Hands-on benchmarks and comparisons of developer tools. Tested on a real machine, timed, and explained in 60 seconds. Plus free, 100% client-side developer utilities.\n\n${DIS}\n`
  + llmsSection('Benchmarks & Comparisons', [{ label: 'CLI Speed Benchmark Leaderboard', path: '/leaderboard' }, { label: 'All Comparisons', path: '/compare' }, ...COMPARISONS.map((c) => ({ label: c.title, path: `/compare/${c.slug}`, note: c.summary }))])
  + llmsSection('Cheat-Sheets & Guides', [{ label: 'All Guides', path: '/guides' }, ...GUIDES.map((g) => ({ label: g.title, path: `/guides/${g.slug}`, note: g.summary }))])
  + llmsSection('GitHub Repo Explainers', [{ label: 'All Repo Explainers', path: '/repos' }, { label: 'Repo of the Week Archive', path: '/repos/repo-of-the-week' }, ...REPOS.map((r) => ({ label: `${r.name} (${r.repo}) ★${r.stars.toLocaleString('en-US')}`, path: `/repos/${r.slug}`, note: r.oneLiner }))])
  + llmsSection('Articles', [{ label: 'All Articles', path: '/articles' }, ...ARTICLES.map((a) => ({ label: a.title, path: `/articles/${a.slug}`, note: `${a.lane}. ${a.summary}` }))])
  + llmsSection('Error Fixes', [{ label: 'All Error Fixes', path: '/errors' }, ...ERROR_FIXES.map((e) => ({ label: e.title, path: `/errors/${e.slug}` }))])
  + llmsSection('Free Client-Side Developer Tools', [{ label: 'All Tools', path: '/tools' }, ...TOOLS.map((t) => ({ label: t.title, path: t.path, note: t.description }))])
  + llmsSection('Policies & Editorial', [
      { label: 'About', path: '/about' }, { label: 'How We Test (Methodology)', path: '/methodology' },
      { label: 'Affiliate Disclosure', path: '/affiliate-disclosure' }, { label: 'Contact', path: '/contact' },
      { label: 'Privacy Policy', path: '/privacy' }, { label: 'Terms of Use', path: '/terms' },
      { label: 'Newsletter', path: '/newsletter' }, { label: 'Sitemap', path: '/sitemap.xml' },
    ]);
for (const dir of [distDir, path.join(root, 'public')]) {
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(dir, 'llms.txt'), llms);
}
console.log(`Prerendered ${pages.length} routes; sitemap + llms.txt generated.`);
