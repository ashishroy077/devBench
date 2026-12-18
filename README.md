# devBench

A fast, privacy-first web workbench of everyday developer utilities. Every operation executes 100% client-side inside your browser—zero payloads ever leave your machine.

## Included Tools (Phase 1 MVP)

- **JSON Formatter & Validator** — Pretty-print (2/4 spaces, tabs), minify, recursive key sorting, line/column syntax error pointers with jump-to-error, copy/download.
- **JSON Compare / Diff** — Side-by-side and inline structural diff with ignore-key-order toggle, colorblind-accessible `+`/`-`/`~` badges, and copyable JSONPaths.
- **Text Compare / Diff Checker** — Side-by-side and unified diff with line, word, and character granularity, ignore whitespace, and ignore case toggles.
- **YAML Formatter & Validator** — Parse/validate YAML with error pointers, reformat indentation, preserve comments (via CST/AST), and convert/copy as JSON.
- **YAML Compare / Diff** — Structural YAML equivalence diff (with YAMLPath) and raw text diff modes.
- **Regex Tester & Debugger** — Live match highlighting, capture group inspection, flags (`g`, `i`, `m`, `s`, `u`), replace preview, quick reference, and Web Worker ReDoS timeout protection.

## Architecture & Privacy

- **100% Client-Side**: No backend server, no analytics on user inputs, strict Content Security Policy.
- **Web Workers**: Large JSON/YAML formatting, diffs, and regex matching run off the main thread so the UI stays responsive, with a 2-second timeout guard against catastrophic regex backtracking (ReDoS).
- **Shareable Permalinks**: Tool states compress locally into the URL hash (`lz-string`) without touching any database.
- **Route Code Splitting**: Tools are lazy-loaded via `React.lazy` and `HashRouter`.

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
npm run preview
```

## Deploying to Cloudflare

1. In the Cloudflare Dashboard, go to **Workers & Pages → Create → Import a repository** and select `ashishroy077/devBench`.
2. Configure the build settings:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Preview command:** `npx wrangler preview`
   - **Node version:** `20` (pinned in `.nvmrc`)
3. [`wrangler.jsonc`](wrangler.jsonc) configures Cloudflare Workers Static Assets (`./dist`) with `"not_found_handling": "single-page-application"`, and [`public/ads.txt`](public/ads.txt) is served at `/ads.txt`.
4. **Custom Domain:** Add your custom domain under **Settings → Domains & Routes** in Cloudflare for automatic HTTPS.
