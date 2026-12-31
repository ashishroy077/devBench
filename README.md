# DevBench

**Live at [devbench.cv](https://devbench.cv)** — hands-on benchmarks and comparisons of developer tools, tested on a real machine and timed, plus cheat-sheets, GitHub repo explainers, articles, error fixes, and free 100% client-side developer utilities.

> DevBench (devbench.cv) is an independent developer-tools publication. Not affiliated with Microsoft's DevBench benchmark or the open-compass DevBench project.

## What's on the site

- **[Comparisons](https://devbench.cv/compare)** — head-to-head tool benchmarks (ripgrep vs grep, uv vs pip, fd vs find, …) with real median timings, verified commands, and honest verdicts. Docs-based pages say so; no invented numbers.
- **[Benchmark leaderboard](https://devbench.cv/leaderboard)** — deduplicated real-machine timings with reproducible commands.
- **[Cheat-sheets & guides](https://devbench.cv/guides)** — jq, git, tmux, docker, kubectl, ssh, regex, curl, systemd, ffmpeg; commands verified live where stated.
- **[Repo explainers](https://devbench.cv/repos)** — popular GitHub repos in plain English: who should use/skip, 5-step setup, dated star counts, honest limits. Plus a weekly [Repo of the Week](https://devbench.cv/repos/repo-of-the-week).
- **[Articles](https://devbench.cv/articles)** — evergreen explainers (Year 2038, floating point, DNS, hashing) and hands-on tech news, each with a demo actually run. Two new articles a week.
- **[Error fixes](https://devbench.cv/errors)** — exact commands for `command not found`, EADDRINUSE, merge conflicts, SSH publickey, CrashLoopBackOff, and friends.
- **[Free tools](https://devbench.cv/tools)** — 26 browser-local utilities: JSON/YAML/SQL formatters, diffs, regex tester, JWT decoder, base64/URL codec, cron explainer, UUID and QR/barcode generators, hash & password generator, Markdown previewer, TOML/.env validator, image compressor, PDF resizer, merger + unlock, color converter, subnet and chmod calculators, JSON-to-TypeScript generator, and PDF rotator. Every tool runs 100% locally in your browser; payloads never leave your machine.

## How we test

Real runs on real files, median not best, identical results verified before timings compare, versions/machine/date printed on the page. Full rules: [devbench.cv/methodology](https://devbench.cv/methodology).

## Tech

React + TypeScript + Vite, deployed on Cloudflare Workers Static Assets. Content lives as typed data in `src/data/`; `scripts/prerender.mjs` prerenders every route to static HTML with unique title/meta/canonical/OG/JSON-LD and generates `sitemap.xml` + `llms.txt` from the same data at build time.

## Local development

```bash
npm install
npm run dev
npm test        # vitest
npm run build   # tsc + vite build + prerender all routes
npm run preview
```

## Deploying

Push to `main`; Cloudflare builds (`npm run build`) and deploys automatically. `wrangler.jsonc` configures Workers Static Assets (`./dist`, SPA fallback) and the newsletter KV binding.

## Contact

Corrections welcome: [contact@devbench.cv](mailto:contact@devbench.cv)
