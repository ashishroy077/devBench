import type { ToolId } from '../types/tools';
import type { FaqItem } from '../types/content';

export interface ToolSeoGuide {
  seoTitle: string;
  metaDescription: string;
  canonicalPath: string;
  what: string;
  howToUse: string[];
  example: {
    label: string;
    input: string;
    output: string;
  };
  limitations: string[];
  faqs: FaqItem[];
  relatedLinks: { label: string; to: string }[];
}

export const TOOL_SEO_GUIDES: Partial<Record<Exclude<ToolId, 'home'>, ToolSeoGuide>> = {
  json: {
    seoTitle: 'JSON Formatter & Validator (Client-Side, No Uploads) | DevBench',
    metaDescription:
      'Format, minify, sort keys, and validate JSON entirely in your browser with exact line/column error pointers. Zero server uploads.',
    canonicalPath: '/tools/json-formatter',
    what:
      'This formatter parses, validates, pretty-prints (2 spaces, 4 spaces, or tabs), minifies, and recursively sorts object keys in JSON payloads. Every operation runs locally in JavaScript and an isolated Web Worker so sensitive API responses or config files never leave your machine.',
    howToUse: [
      'Paste or drop a JSON string into the editor pane.',
      'Choose Pretty, Minify, indentation width, or Sort Keys.',
      'If syntax is invalid, click the error banner to jump straight to the failing line and column, then copy or download the cleaned result.',
    ],
    example: {
      label: 'Minify → Pretty (2 spaces, sorted keys)',
      input: '{"z":1,"a":{"d":4,"c":3}}',
      output: '{\n  "a": {\n    "c": 3,\n    "d": 4\n  },\n  "z": 1\n}',
    },
    limitations: [
      'Strict RFC 8259 JSON only — comments, trailing commas, and single-quoted keys are rejected by design.',
      'Very large payloads (tens of MB) are bounded by your browser tab’s memory; for huge files in the terminal, prefer `jq`.',
    ],
    faqs: [
      {
        question: 'Is my JSON sent to a server?',
        answer: 'No. Formatting and validation run 100% locally in your browser; Share links compress state into the URL hash fragment (#/...), which is never transmitted to a server.',
      },
      {
        question: 'Why did JSON validation fail on a trailing comma?',
        answer: 'Standard JSON forbids trailing commas after the last property or array item. Remove the extra comma and re-run.',
      },
    ],
    relatedLinks: [
      { label: 'jq cheat sheet (15 verified filters)', to: '/guides/jq-cheat-sheet' },
      { label: 'JSON Compare / Diff', to: '/tools/json-diff' },
    ],
  },
  yaml: {
    seoTitle: 'YAML Formatter & Validator (Comment-Preserving, Local) | DevBench',
    metaDescription:
      'Validate and reformat YAML locally while preserving comments, inspect line/column errors, and convert to JSON with zero server uploads.',
    canonicalPath: '/tools/yaml-formatter',
    what:
      'A browser-local YAML formatter and syntax validator built for Kubernetes manifests, GitHub Actions workflows, Docker Compose files, and app configs. It preserves comments via CST/AST parsing and lets you export the parsed structure as JSON.',
    howToUse: [
      'Paste or upload a YAML document.',
      'Fix any indentation or tab errors highlighted with line/column pointers.',
      'Reformat spacing, keep comments intact, or copy the equivalent JSON output.',
    ],
    example: {
      label: 'Normalized indentation with comment preserved',
      input: '# API service\nservice:  api\nports:\n- 8080',
      output: '# API service\nservice: api\nports:\n  - 8080',
    },
    limitations: [
      'Multi-document YAML streams (`---`) are best checked document by document for JSON export.',
      'Custom YAML tags (like CloudFormation `!Ref`) may need schema-specific validation in your target CLI.',
    ],
    faqs: [
      {
        question: 'Are tabs allowed for indentation in YAML?',
        answer: 'No. YAML strictly requires spaces for indentation; tabs trigger a syntax error immediately.',
      },
      {
        question: 'Does reformatting delete my comments?',
        answer: 'No. Comments are preserved in standard formatting mode.',
      },
    ],
    relatedLinks: [
      { label: 'Docker cheat sheet (Compose v2)', to: '/guides/docker-cheat-sheet' },
      { label: 'Config Generators (compose.yaml)', to: '/tools/config-generator' },
    ],
  },
  convert: {
    seoTitle: 'JSON ↔ YAML ↔ CSV Converter (100% Client-Side) | DevBench',
    metaDescription:
      'Convert between JSON, YAML, and CSV offline inside your browser with syntax validation and instant copy/download.',
    canonicalPath: '/tools/format-converter',
    what:
      'Converts structured data between JSON, YAML, and CSV locally in one pane — useful when moving API responses into spreadsheets, config files, or fixtures without installing a CLI tool.',
    howToUse: [
      'Select your source format (JSON, YAML, or CSV) and target format.',
      'Paste or drop your input data.',
      'Copy or download the converted output immediately.',
    ],
    example: {
      label: 'JSON array → CSV',
      input: '[{"name":"api","port":8080}]',
      output: 'name,port\napi,8080',
    },
    limitations: [
      'CSV is flat (rows and columns), so deeply nested JSON/YAML objects require flattening before exporting to CSV.',
      'CSV values are parsed as strings when converting back to JSON unless cast downstream.',
    ],
    faqs: [
      {
        question: 'What JSON shape converts cleanly to CSV?',
        answer: 'An array of flat objects sharing the same keys works best, producing one header row plus one row per object.',
      },
      {
        question: 'Does any data leave my browser?',
        answer: 'No. All conversions run locally in JavaScript.',
      },
    ],
    relatedLinks: [
      { label: 'jq cheat sheet (CSV export with @csv)', to: '/guides/jq-cheat-sheet' },
      { label: 'JSON Formatter', to: '/tools/json-formatter' },
    ],
  },
  'json-diff': {
    seoTitle: 'JSON Compare & Structural Diff (JSONPath, Client-Side) | DevBench',
    metaDescription:
      'Compare two JSON documents structurally with ignore-key-order toggle, colorblind-accessible badges, and copyable JSONPaths — 100% offline.',
    canonicalPath: '/tools/json-diff',
    what:
      'Performs a semantic, structural diff between two JSON payloads instead of a noisy line-by-line text comparison. Added, removed, modified, and reordered fields are surfaced with copyable JSONPaths (e.g. `$.items[1]`).',
    howToUse: [
      'Paste the baseline JSON on the left and the updated JSON on the right.',
      'Toggle Ignore Key Order to focus only on real value or schema changes.',
      'Filter differences and copy the exact JSONPath of any changed field.',
    ],
    example: {
      label: 'Semantic equivalence check',
      input: 'Left: {"a":1,"b":2}  |  Right: {"b":2,"a":1}',
      output: '0 differences (with Ignore Key Order enabled)',
    },
    limitations: [
      'Both inputs must be valid JSON before structural comparison can run.',
      'Very large arrays are compared by index position, so inserting an element at index 0 marks subsequent indices as modified.',
    ],
    faqs: [
      {
        question: 'Why use structural JSON diff instead of text diff?',
        answer: 'Whitespace, indentation, and key reordering create noisy false positives in text diff. Structural diff compares the parsed values.',
      },
      {
        question: 'Are secrets or API payloads uploaded?',
        answer: 'Never. Parsing and diffing run locally inside your browser.',
      },
    ],
    relatedLinks: [
      { label: 'delta vs git diff', to: '/compare/delta-vs-git-diff' },
      { label: 'YAML Compare / Diff', to: '/tools/yaml-diff' },
    ],
  },
  'yaml-diff': {
    seoTitle: 'YAML Compare & Structural Diff (K8s & Configs) | DevBench',
    metaDescription:
      'Compare two YAML files semantically ignoring formatting and comments, or inspect raw line-by-line differences locally in your browser.',
    canonicalPath: '/tools/yaml-diff',
    what:
      'Compares two YAML documents either semantically (parsing both structures to ignore formatting, blank lines, and comment noise) or as raw text. Ideal for reviewing Kubernetes manifests, CI pipelines, and Docker Compose updates.',
    howToUse: [
      'Paste the original YAML on the left and the edited YAML on the right.',
      'Switch between Semantic and Raw diff modes.',
      'Toggle Ignore Key Order to isolate true configuration changes.',
    ],
    example: {
      label: 'Semantic YAML equivalence',
      input: 'Left: # comment\\na: 1\\nb: 2  |  Right: b: 2\\na: 1',
      output: '0 structural differences',
    },
    limitations: [
      'Comments are ignored in Semantic mode; switch to Raw mode when comment diffs matter.',
      'Both inputs must parse cleanly as valid YAML for semantic mode.',
    ],
    faqs: [
      {
        question: 'Can I compare Kubernetes manifests safely?',
        answer: 'Yes — everything runs locally in your browser so internal hostnames and configs never leave your machine.',
      },
      {
        question: 'When should I use Raw mode instead?',
        answer: 'When you want to verify formatting, quoting style, or comment edits verbatim.',
      },
    ],
    relatedLinks: [
      { label: 'kubectl cheat sheet', to: '/guides/kubectl-cheat-sheet' },
      { label: 'YAML Formatter', to: '/tools/yaml-formatter' },
    ],
  },
  'text-diff': {
    seoTitle: 'Text Compare & Diff Checker (Line, Word, Char) | DevBench',
    metaDescription:
      'Side-by-side and unified text diff checker with line, word, and character granularity, ignore-whitespace and ignore-case toggles — 100% client-side.',
    canonicalPath: '/tools/text-diff',
    what:
      'A fast, privacy-first text comparison tool supporting side-by-side and unified diff views with line, word, and character granularity plus whitespace and case-sensitivity toggles.',
    howToUse: [
      'Paste original text on the left and modified text on the right.',
      'Select Line, Word, or Char granularity and toggle Ignore Whitespace or Ignore Case.',
      'Switch between side-by-side and unified view for reading or copy-paste.',
    ],
    example: {
      label: 'Word-level diff',
      input: 'Left: hello world  |  Right: hello devbench',
      output: 'Changed token: world → devbench',
    },
    limitations: [
      'Character-level diff on multi-megabyte logs can be slow in any browser; use Line mode for large files.',
      'Does not perform semantic AST diffing for code.',
    ],
    faqs: [
      {
        question: 'When is word or char granularity better than line?',
        answer: 'When comparing long single-line JSON, SQL queries, URLs, or prose sentences where only one word changed.',
      },
      {
        question: 'Do my pasted snippets leave my machine?',
        answer: 'No. Diffs run entirely inside your browser.',
      },
    ],
    relatedLinks: [
      { label: 'delta vs git diff', to: '/compare/delta-vs-git-diff' },
      { label: 'Fix Git Merge Conflicts', to: '/errors/git-merge-conflict' },
    ],
  },
  regex: {
    seoTitle: 'Regex Tester & Debugger (ReDoS Safe Worker) | DevBench',
    metaDescription:
      'Test regular expressions locally with live match highlighting, capture groups, replace preview, flags (g/i/m/s/u), and a 2-second Web Worker ReDoS timeout guard.',
    canonicalPath: '/tools/regex-tester',
    what:
      'Evaluates JavaScript regular expressions off the main thread in an isolated Web Worker with a 2-second timeout guard against catastrophic backtracking (ReDoS). Displays live match highlights, numbered and named capture groups, flags, and replace previews.',
    howToUse: [
      'Enter your regex pattern and toggle flags (g, i, m, s, u).',
      'Paste sample text or log lines into the test box.',
      'Inspect matched groups or enter a replacement template (e.g. `$<name>:$2`).',
    ],
    example: {
      label: 'Named capture group + replace preview',
      input: 'Pattern: (?<name>[a-z]+)=(\\d+)  |  Text: a=10 b=20  |  Replace: $<name>:$2',
      output: 'a:10 b:20',
    },
    limitations: [
      'Uses JavaScript’s ECMAScript regex engine — some PCRE-only syntax (like atomic groups or recursion) is not supported.',
      'Patterns running longer than 2 seconds are terminated automatically by the worker guard to keep the tab responsive.',
    ],
    faqs: [
      {
        question: 'Why does a pattern work here but not in plain grep?',
        answer: 'Plain grep uses Basic Regular Expressions (BRE). Use `grep -P` (GNU grep) for PCRE-style `\\d`, `\\w`, `\\b`, and lookarounds.',
      },
      {
        question: 'What is ReDoS protection?',
        answer: 'Exponential backtracking (like `(a+)+$`) can freeze a browser tab. Running evaluation in a Web Worker with a 2-second timeout prevents lockups.',
      },
    ],
    relatedLinks: [
      { label: 'Regex cheat sheet (verified on grep -P)', to: '/guides/regex-cheat-sheet' },
      { label: 'ripgrep vs grep benchmark', to: '/compare/ripgrep-vs-grep' },
    ],
  },
  jwt: {
    seoTitle: 'JWT Decoder & Inspector (Offline, Optional HMAC Verify) | DevBench',
    metaDescription:
      'Decode JWT headers, payloads, and exp/iat/nbf timestamps locally in your browser with optional HS256/HMAC signature verification. Never upload tokens.',
    canonicalPath: '/tools/jwt-decoder',
    what:
      'Inspects JSON Web Tokens (JWT) by Base64URL-decoding the header and payload, checking expiration status (`exp`), and optionally verifying HMAC signatures locally via the Web Crypto API.',
    howToUse: [
      'Paste a JWT (`header.payload.signature`) into the input box.',
      'Review decoded JSON claims and human-readable expiration status.',
      'Optionally enter an HMAC secret to verify the signature locally.',
    ],
    example: {
      label: 'Header & claim inspection',
      input: '<base64url-header>.<base64url-payload>.<signature>',
      output: 'alg: HS256 · status: valid-time / expired',
    },
    limitations: [
      'Never paste live production secrets into untrusted sites; DevBench runs 100% locally, yet rotating compromised tokens is always safest.',
      'Decoding reveals claims without proving authenticity — always verify signatures on your backend before trusting a token.',
    ],
    faqs: [
      {
        question: 'Does decoding a JWT verify that it is valid?',
        answer: 'No. Anyone can Base64-decode a JWT. Verification requires checking the signature against the issuer’s secret or public key.',
      },
      {
        question: 'Is my token sent anywhere?',
        answer: 'Never. Decoding and optional HMAC checks execute locally in your browser.',
      },
    ],
    relatedLinks: [
      { label: 'Base64 & URL Codec', to: '/tools/base64-url' },
      { label: 'curl cheat sheet (Bearer auth)', to: '/guides/curl-cheat-sheet' },
    ],
  },
  codec: {
    seoTitle: 'Base64, URL & Escape Codec (UTF-8 Safe, Local) | DevBench',
    metaDescription:
      'Encode and decode Base64 (standard & URL-safe), URL query parameters, and escaped JSON strings offline inside your browser.',
    canonicalPath: '/tools/base64-url',
    what:
      'A multi-mode browser codec for UTF-8-safe Base64 (standard and URL-safe without padding), URL encoding/decoding with query parameter parsing, and JSON string escaping/unescaping.',
    howToUse: [
      'Select Base64, URL, or Escape mode and Encode/Decode direction.',
      'Toggle URL-safe Base64 when working with JWTs or query strings.',
      'Paste your string and copy the instant result.',
    ],
    example: {
      label: 'UTF-8 Base64URL round-trip',
      input: 'hello devBench',
      output: 'aGVsbG8gZGV2QmVuY2g',
    },
    limitations: [
      'Base64 is encoding, not encryption — anyone can decode it instantly.',
      'Binary file uploads are not handled here; this tool targets text and UTF-8 payloads.',
    ],
    faqs: [
      {
        question: 'What is the difference between Base64 and Base64URL?',
        answer: 'Base64URL swaps `+` and `/` for `-` and `_` and omits `=` padding so strings stay safe inside URLs and filenames.',
      },
      {
        question: 'Does it handle emoji and non-ASCII text?',
        answer: 'Yes. Encoding uses UTF-8 byte conversion instead of raw `btoa` ASCII-only calls.',
      },
    ],
    relatedLinks: [
      { label: 'JWT Decoder', to: '/tools/jwt-decoder' },
      { label: 'SSH cheat sheet', to: '/guides/ssh-cheat-sheet' },
    ],
  },
  'time-cron': {
    seoTitle: 'Unix Timestamp Converter & Cron Explainer | DevBench',
    metaDescription:
      'Convert Unix epoch seconds/milliseconds to ISO 8601 UTC & local time, and explain 5-field cron expressions with upcoming run times offline.',
    canonicalPath: '/tools/time-cron',
    what:
      'Two everyday scheduling helpers in one local page: a Unix epoch converter (auto-detecting seconds vs milliseconds and ISO timestamps) and a 5-field cron expression explainer that prints plain-English meaning and upcoming scheduled runs.',
    howToUse: [
      'Paste a Unix timestamp (seconds or ms) or ISO date to convert between UTC and local time.',
      'Or enter a 5-field cron expression (e.g. `0 9 * * 1-5`) to see its explanation and next run times.',
    ],
    example: {
      label: 'Weekday morning cron',
      input: '0 9 * * 1-5',
      output: 'At 09:00 on Monday through Friday (lists next upcoming UTC/local runs)',
    },
    limitations: [
      'Supports standard 5-field cron syntax (`min hour dom mon dow`); Quartz 6/7-field expressions with seconds or year are not parsed.',
      'Remember server cron jobs often run in UTC, not your laptop’s local timezone.',
    ],
    faqs: [
      {
        question: 'Why does a 13-digit timestamp give the wrong year in some tools?',
        answer: '13 digits is milliseconds since epoch; 10 digits is seconds. This tool auto-detects both.',
      },
      {
        question: 'Should I use cron or systemd timers on Linux?',
        answer: 'systemd timers give you journal logging and dependency handling out of the box; classic cron is simpler for quick one-liners.',
      },
    ],
    relatedLinks: [
      { label: 'systemd cheat sheet (timers & calendar)', to: '/guides/systemd-cheat-sheet' },
      { label: 'Fix "No space left on device"', to: '/errors/no-space-left-on-device' },
    ],
  },
  uuid: {
    seoTitle: 'UUID Generator & Validator (v4 & v7, 100% Client-Side) | DevBench',
    metaDescription:
      'Generate bulk UUID v4 (random) and RFC 9562 UUID v7 (time-ordered) identifiers offline with uppercase, hyphen, and brace toggles plus instant validation.',
    canonicalPath: '/tools/uuid-generator',
    what:
      'Generates cryptographically strong UUID v4 (fully random, 122 bits of entropy) and UUID v7 (RFC 9562 time-ordered, 48-bit Unix millisecond timestamp prefix) identifiers locally in your browser using `crypto.getRandomValues()`. Also validates existing UUIDs with or without hyphens or braces.',
    howToUse: [
      'Choose UUID v4 (general random IDs) or UUID v7 (sortable database primary keys).',
      'Set the batch count (1–100) and toggle Uppercase, Hyphens, or Braces.',
      'Copy an individual UUID, copy the full list, download as `.txt`, or paste any ID into the Validator box to verify its version.',
    ],
    example: {
      label: 'Formatted UUID (uppercase, no hyphens, braces)',
      input: '550e8400-e29b-41d4-a716-446655440000',
      output: '{550E8400E29B41D4A716446655440000}',
    },
    limitations: [
      'Batch generation is capped at 100 UUIDs per click to keep the UI instant.',
      'UUID v7 encodes the creation timestamp in its leading bits — avoid v7 when you must hide record creation timing from external users.',
    ],
    faqs: [
      {
        question: 'When should I pick UUID v7 over UUID v4?',
        answer: 'Use UUID v7 for database primary keys (Postgres, MySQL) where roughly chronological ordering improves B-tree index locality and write speed. Use UUID v4 for opaque tokens or URLs.',
      },
      {
        question: 'Are generated UUIDs sent anywhere?',
        answer: 'No. Generation and validation run 100% offline using your browser’s Web Crypto API.',
      },
    ],
    relatedLinks: [
      { label: 'JWT Decoder & Inspector', to: '/tools/jwt-decoder' },
      { label: 'Base64 & URL Codec', to: '/tools/base64-url' },
    ],
  },
  'config-gen': {
    seoTitle: 'Config Generators: .gitignore, docker-compose & nginx.conf | DevBench',
    metaDescription:
      'Generate clean, copy-ready .gitignore, compose.yaml (Docker Compose v2), and nginx.conf (SPA, reverse proxy, redirect) files 100% locally in your browser.',
    canonicalPath: '/tools/config-generator',
    what:
      'Three repeat-use config builders in one offline tool: a preset-driven `.gitignore` generator (Node, Python, Rust, Go, Docker, IDEs, OS files, secrets), a Docker Compose v2 `compose.yaml` builder with optional Postgres/MySQL/Redis and named volumes, and an `nginx.conf` generator for SPAs, reverse proxies, and redirects.',
    howToUse: [
      'Pick the `.gitignore`, `docker-compose`, or `nginx.conf` tab.',
      'Toggle presets or fill in your service name, ports, database, domain, or root path.',
      'Copy the generated config or download it directly with the right filename.',
    ],
    example: {
      label: 'nginx SPA routing block',
      input: 'Mode: spa  |  Domain: devbench.cv  |  Root: /var/www/app/dist',
      output: 'location / {\n    try_files $uri $uri/ /index.html;\n}',
    },
    limitations: [
      'Generated configs are clean starting templates — always review TLS certificates, firewall rules, secrets, and resource limits before deploying to production.',
      'nginx output generates an HTTP (:80) server block; pair it with Certbot or Cloudflare HTTPS for TLS termination.',
    ],
    faqs: [
      {
        question: 'Should I commit `.env` files to Git?',
        answer: 'No. Keep `.env` ignored (the Secrets & .env preset ignores `.env` while allowing `.env.example`) and load secrets via your host or CI.',
      },
      {
        question: 'Why does the Compose generator add a named volume for Postgres/MySQL?',
        answer: 'Without a named volume, removing the database container deletes your data. Named volumes persist data across restarts and upgrades.',
      },
    ],
    relatedLinks: [
      { label: 'Docker cheat sheet (Compose v2)', to: '/guides/docker-cheat-sheet' },
      { label: 'Git cheat sheet', to: '/guides/git-cheat-sheet' },
    ],
  },
  'qr-barcode': {
    seoTitle: 'Free QR Code & Barcode Generator — Local, No Upload | DevBench',
    metaDescription:
      'Generate QR codes (URL, text, WiFi, vCard) and barcodes (Code 128, EAN-13, UPC-A) free in your browser. 100% client-side — your data never leaves your device. Download PNG or SVG.',
    canonicalPath: '/tools/qr-barcode-generator',
    what:
      'This tool generates QR codes and barcodes entirely in your browser. Create QR codes for a URL, plain text, a WiFi network (guests scan to join — no typing the password), or a contact card. Or generate retail and logistics barcodes — Code 128, EAN-13, and UPC-A — with check digits calculated for you. Download as PNG for screens and documents, or SVG for print, where it scales to any size without blurring. Nothing you type is sent to a server: the code is drawn locally by JavaScript on your device, which matters when the QR contains your WiFi password or personal contact details. There is no account, no watermark, and no expiry — unlike many QR generator sites, the code encodes your data directly and keeps working forever, because there is no redirect server in between that can shut down or start charging.',
    howToUse: [
      'Pick QR Code or Barcode, then choose the type (for QR: URL, text, WiFi, or contact; for barcode: Code 128, EAN-13, or UPC-A).',
      'Fill in the fields — the preview updates live. For WiFi, enter the network name and password exactly as they are; for EAN-13/UPC-A, enter the digits without the final check digit and it is calculated for you.',
      'Download PNG for everyday use, or SVG if the code is going to print (labels, posters, packaging).',
    ],
    example: {
      label: 'WiFi QR for guests & EAN-13 barcode',
      input: 'WiFi: HomeWiFi / WPA / correct-horse-battery   |   EAN-13: 590123412345',
      output: 'WIFI:T:WPA;S:HomeWiFi;P:correct-horse-battery;;   |   EAN-13: 5901234123457 (check digit 7)',
    },
    limitations: [
      'Everything runs 100% client-side in your browser. Inputs — including WiFi passwords and contact details — are never transmitted to a server.',
      'QR capacity is finite: longer content makes a denser code that is harder to scan, especially printed small. Keep URLs short where possible and test-scan before printing.',
      'EAN-13 and UPC-A codes must be officially allocated (via GS1) for real retail products; this tool renders any valid number but cannot assign you a registered one.',
      'Colour QR codes scan less reliably — keep strong contrast between foreground and background, and always keep the white margin (quiet zone) around the code.',
    ],
    faqs: [
      {
        question: 'Is my WiFi password or contact info uploaded?',
        answer:
          'No. The QR code is generated by JavaScript in your browser. Your input never leaves your device — you can disconnect from the internet and the tool still works.',
      },
      {
        question: 'Will this QR code expire or stop working?',
        answer:
          'No. The code encodes your URL or text directly. There is no tracking redirect and no account, so nothing can expire, unlike "dynamic QR" services that route scans through their servers.',
      },
      {
        question: 'PNG or SVG — which should I download?',
        answer:
          'PNG for screens, slides, and documents. SVG for anything printed — labels, posters, packaging — because it stays sharp at any size.',
      },
      {
        question: 'What is the check digit on EAN-13/UPC-A?',
        answer:
          'The final digit is calculated from the others so scanners can detect misreads. Enter the first 12 (EAN-13) or 11 (UPC-A) digits and the tool computes it automatically.',
      },
      {
        question: "Why won't my QR code scan?",
        answer:
          'Usually: printed too small for its density, low colour contrast, or the white margin was cropped. Increase the size, use black on white, keep the margin, and test with a phone camera before printing in bulk.',
      },
    ],
    relatedLinks: [
      { label: 'JSON Formatter & Validator', to: '/tools/json-formatter' },
      { label: 'Regex Tester & Debugger', to: '/tools/regex-tester' },
      { label: 'UUID Generator & Validator', to: '/tools/uuid-generator' },
      { label: 'Config Generators', to: '/tools/config-generator' },
    ],
  },
};
