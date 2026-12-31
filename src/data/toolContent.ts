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
      { label: 'JSON to TypeScript — Interface Generator', to: '/tools/json-to-typescript' },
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
      {
        question: "Why does my YAML parse but the deploy still fail?",
        answer: "Syntax validity is not schema validity. This tool checks YAML structure and indentation; Kubernetes, GitHub Actions or Compose can still reject unknown keys, wrong types or missing required fields. Run the target CLI's own validation (kubectl apply --dry-run=client, docker compose config) after formatting.",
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
      {
        question: "When should I convert in the terminal instead?",
        answer: "For files larger than a few megabytes, scripted pipelines, or formats with streaming parsers, a CLI such as jq, yq or pandoc is faster and automatable. This converter is for quick one-off payloads where installing a tool costs more time than the conversion.",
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
      {
        question: "Why is 1 different from \"1\" in the diff?",
        answer: "JSON types are significant: the number 1 and the string \"1\" are different values, and APIs often break when one is sent instead of the other. The diff flags the type change deliberately.",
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
      {
        question: "Does key order matter in the comparison?",
        answer: "No. The structural comparison parses both documents, so reordering keys or changing indentation alone does not count as a change. Values, types and list order do.",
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
      {
        question: "Why does the diff show whole lines changed for one word?",
        answer: "Line-based diffing marks a line as changed when any character differs. For prose or long single-line JSON, format or wrap the text first, or use the JSON diff tool which compares structure instead of lines.",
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
      {
        question: "Why does my regex hang on long input?",
        answer: "Nested quantifiers over overlapping patterns can backtrack catastrophically on near-miss strings. Simplify the pattern, anchor it, or test with the failing input shortened to find the explosive section before running it in production.",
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
      {
        question: "Does decoding a JWT verify it?",
        answer: "No. Decoding only reads the header and payload, which are Base64url-encoded, not encrypted. Trust requires verifying the signature with the issuer's key on your server; never accept a token because its payload looks right.",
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
      {
        question: "Is Base64 encoding encryption?",
        answer: "No. Base64, hex and URL encoding are reversible representations with no key; anyone can decode them. Never treat an encoded secret as protected \u2014 use real encryption and a secret manager for credentials.",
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
  'hash-password': {
    seoTitle: 'Hash Generator & Password Generator (SHA-256, HMAC, Local) | DevBench',
    metaDescription:
      'Generate SHA-1/256/384/512 hashes, HMAC-SHA-256 signatures, strong passwords, passphrases and API keys entirely in your browser with WebCrypto. Nothing is uploaded.',
    canonicalPath: '/tools/hash-password-generator',
    what:
      'A browser-local hashing and secret-generation tool. Type any text and get SHA-1, SHA-256, SHA-384 and SHA-512 digests plus an HMAC-SHA-256 signature if you add a key. Below that, generate passwords with chosen character classes, multi-word passphrases, and hex/base64url API keys — every random character drawn from crypto.getRandomValues with rejection sampling, with an honest entropy estimate in bits.',
    howToUse: [
      'Type or paste text; all four SHA digests update live. Add an HMAC key to also compute the HMAC-SHA-256 signature.',
      'Set password length and character classes (optionally excluding ambiguous Il1O0), or pick passphrase words and separator.',
      'Copy the secret into your password manager. Regenerate as often as you like — nothing is stored or sent anywhere.',
    ],
    example: {
      label: 'SHA-256 of a known string',
      input: 'abc',
      output: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    },
    limitations: [
      'Fast hashes (SHA-1/256/512) must never store passwords — use bcrypt, scrypt or Argon2id. SHA-1 is included only for checksums and legacy systems; MD5 is omitted entirely because it is broken.',
      'Entropy figures assume uniform random selection, which holds for generated secrets here but not for passwords you invent yourself.',
      'WebCrypto requires a secure context (https or localhost); on plain http the hashing section will report it is unavailable.',
    ],
    faqs: [
      {
        question: 'Is my text or password sent to a server?',
        answer:
          'No. Hashing uses the WebCrypto API and generation uses crypto.getRandomValues, both inside your browser tab. There is no upload, account or analytics on the values.',
      },
      {
        question: 'Why is there no MD5 option?',
        answer:
          'MD5 has been collision-broken since 2004 and should not be used even for checksums where integrity matters. SHA-256 covers every legitimate MD5 use case; SHA-1 remains only because legacy systems still emit it.',
      },
      {
        question: 'Password or passphrase — which is stronger?',
        answer:
          'At equal entropy both are equivalent against guessing. A 5-word passphrase from this 128-word list is about 35 bits plus the digit; a 20-character mixed password is over 120 bits. Passphrases win on memorability, passwords on raw strength per character.',
      },
      {
        question: 'What is HMAC-SHA-256 for?',
        answer:
          'Signing a message with a shared secret key so the receiver can verify it was not tampered with — webhook signatures are the common case. Unlike a plain hash, someone without the key cannot forge it.',
      },
    ],
    relatedLinks: [
      { label: 'JWT Decoder & Inspector', to: '/tools/jwt-decoder' },
      { label: 'UUID Generator & Validator', to: '/tools/uuid-generator' },
      { label: 'Base64 / URL / Escape Codec', to: '/tools/base64-url' },
    ],
  },
  sql: {
    seoTitle: 'SQL Formatter & Minifier (Postgres, MySQL, SQLite — Local) | DevBench',
    metaDescription:
      'Format or minify SQL in your browser with dialect support for PostgreSQL, MySQL, SQLite, BigQuery, Snowflake and more. Keyword casing and indent controls, zero uploads.',
    canonicalPath: '/tools/sql-formatter',
    what:
      'A dialect-aware SQL beautifier and minifier. Pick PostgreSQL, MySQL, SQLite, SQL Server, BigQuery, Snowflake, DuckDB or 8 other dialects, choose keyword casing and indent width, and get consistently formatted SQL live as you type. The minifier collapses whitespace while preserving string literals and comments verbatim.',
    howToUse: [
      'Paste a query (or load the sample) and select the dialect your database actually speaks.',
      'Adjust keyword casing and indentation; the formatted output updates instantly.',
      'Copy the result or download it as a .sql file. Switch to Minify for a one-line version.',
    ],
    example: {
      label: 'One-liner to formatted PostgreSQL',
      input: "select id, email from users where status='active' order by id;",
      output: "SELECT\n  id,\n  email\nFROM\n  users\nWHERE\n  status = 'active'\nORDER BY\n  id;",
    },
    limitations: [
      'Formatting is not validation: a query can format cleanly and still fail against your schema, and valid syntax in one dialect may not parse in another — pick the right dialect first.',
      'Very exotic vendor syntax (procedural blocks, macros) may format imperfectly; the query logic itself is never rewritten.',
    ],
    faqs: [
      {
        question: 'Is my SQL uploaded anywhere?',
        answer:
          'No. Formatting runs in JavaScript in your tab, so table names, column names and literal values in your query never leave your machine.',
      },
      {
        question: 'Does formatting change what my query does?',
        answer:
          'No. Only whitespace and keyword casing change. String literals and comments are preserved character-for-character, including by the minifier.',
      },
      {
        question: 'Why did formatting fail on a query that runs fine?',
        answer:
          'Usually a dialect mismatch — for example MySQL backticks or T-SQL brackets parsed as PostgreSQL. Switch the dialect selector to your database and it should parse.',
      },
    ],
    relatedLinks: [
      { label: 'JSON Formatter & Validator', to: '/tools/json-formatter' },
      { label: 'TOML & .env Validator / Converter', to: '/tools/toml-env' },
    ],
  },
  markdown: {
    seoTitle: 'Markdown Previewer (Live, Sanitized, Client-Side) | DevBench',
    metaDescription:
      'Write Markdown with a live sanitized preview in your browser. GitHub-flavoured Markdown, word count, copy HTML, download .md or standalone .html. Nothing is uploaded.',
    canonicalPath: '/tools/markdown-previewer',
    what:
      'A live Markdown editor with GitHub-flavoured rendering — tables, task lists, fenced code, blockquotes. The preview HTML is sanitized with DOMPurify before it touches the DOM, so scripts, iframes and event-handler attributes in your document are stripped rather than executed. Export the source as .md, copy the sanitized HTML, or download a standalone .html file with inline styles.',
    howToUse: [
      'Type or paste Markdown on the left; the preview updates as you write.',
      'Check the word count and reading time in the toolbar.',
      'Copy HTML for a CMS, or download .md / standalone .html.',
    ],
    example: {
      label: 'Heading, emphasis and a task list',
      input: '# Release notes\n\nShip **faster**.\n\n- [x] Write\n- [ ] Ship',
      output: '<h1>Release notes</h1>\n<p>Ship <strong>faster</strong>.</p>\n<ul><li>☑ Write</li><li>☐ Ship</li></ul>',
    },
    limitations: [
      'Rendering follows GitHub-flavoured Markdown; other flavours (footnotes, math, Mermaid diagrams) are not rendered and will show as plain text or code.',
      'Sanitization removes some raw HTML by design — if your embed disappears in preview, it was unsafe markup, which is the point.',
    ],
    faqs: [
      {
        question: 'Is my draft uploaded or saved?',
        answer:
          'No. The editor, renderer and sanitizer all run locally, and nothing is stored — closing the tab discards the draft, so download the .md if you want to keep it.',
      },
      {
        question: 'Why sanitize the preview at all?',
        answer:
          'Markdown can contain raw HTML. Without sanitization, a pasted document could run script in the page. DOMPurify strips scripts and on* handlers while keeping safe formatting, so the copied HTML is safe to paste elsewhere too.',
      },
      {
        question: 'Does it support tables and task lists?',
        answer:
          'Yes — GitHub-flavoured Markdown including tables, task-list checkboxes, strikethrough and fenced code blocks.',
      },
    ],
    relatedLinks: [
      { label: 'SQL Formatter & Minifier', to: '/tools/sql-formatter' },
      { label: 'Text Compare / Diff Checker', to: '/tools/text-diff' },
    ],
  },
  'toml-env': {
    seoTitle: 'TOML & .env Validator and Converter (Local, Secrets Stay Put) | DevBench',
    metaDescription:
      'Validate TOML with line/column errors, convert TOML to JSON and back, and parse .env files with duplicate-key and quoting checks — entirely in your browser, so secrets are never uploaded.',
    canonicalPath: '/tools/toml-env',
    what:
      'Three config checks in one place: validate TOML and convert it to JSON, convert JSON back to TOML, or lint a .env file for duplicate keys, invalid key names, unterminated quotes and unquoted values with spaces. .env output masks values by default so screenshots do not leak keys. All parsing is local — exactly what you want for files full of secrets.',
    howToUse: [
      'Pick a mode: TOML → JSON, JSON → TOML, or .env check.',
      'Paste your config; errors report the exact line and column, warnings flag duplicates and quoting traps.',
      'Copy or download the converted output. In .env mode, unmask values only when you need them.',
    ],
    example: {
      label: 'TOML table to JSON',
      input: '[server]\nhost = "0.0.0.0"\nport = 8080',
      output: '{\n  "server": {\n    "host": "0.0.0.0",\n    "port": 8080\n  }\n}',
    },
    limitations: [
      '.env semantics vary slightly between dotenv, Docker and systemd; this checker follows the common denominator (export prefix, single quotes literal, double-quote escapes, inline comments).',
      'JSON → TOML requires an object at the root, because a TOML document is a table; top-level arrays cannot be represented.',
      'Comments in TOML are not preserved through JSON conversion — JSON has nowhere to put them.',
    ],
    faqs: [
      {
        question: 'Are my .env secrets sent anywhere?',
        answer:
          'No — that is the whole design. Parsing happens in your browser, values are masked in the output by default, and nothing is stored.',
      },
      {
        question: 'Which value wins when a .env key is duplicated?',
        answer:
          'In most loaders the later definition wins, which is why this tool flags duplicates as warnings with both line numbers — it is a classic source of "I rotated the key but the old one is still used".',
      },
      {
        question: 'Why does my TOML fail with a line/column error?',
        answer:
          'TOML is strict about types and table headers: bare strings, duplicate keys and misplaced values are errors, not warnings. The pointer shows the first offending character; fix it and re-check, as later errors are often knock-on effects.',
      },
    ],
    relatedLinks: [
      { label: 'YAML Formatter & Validator', to: '/tools/yaml-formatter' },
      { label: 'Config Generators (.gitignore, Compose, nginx)', to: '/tools/config-generator' },
      { label: 'Docker cheat sheet (Compose v2)', to: '/guides/docker-cheat-sheet' },
    ],
  },
  image: {
    seoTitle: 'Image Compressor & Converter (JPEG/PNG/WebP, No Upload) | DevBench',
    metaDescription:
      'Compress, resize and convert images to JPEG, PNG or WebP entirely in your browser. EXIF metadata is stripped by re-encoding and your photos are never uploaded.',
    canonicalPath: '/tools/image-compressor',
    what:
      'Drag in a photo and compress, resize and convert it with canvas: JPEG, PNG or WebP output, quality slider, scale percentage or exact target width, and a before/after size comparison with percent saved. EXIF rotation is applied before re-encoding so phone photos stay upright, and the re-encode strips EXIF metadata including GPS location.',
    howToUse: [
      'Drop an image (JPEG, PNG, WebP, GIF, BMP or AVIF, up to 50 MB) or click to choose one.',
      'Pick output format, quality and resize; the preview and size update live.',
      'Download the result. Nothing was uploaded at any point.',
    ],
    example: {
      label: 'Typical phone photo',
      input: 'IMG_2041.jpg · 4032×3024 · 4.8 MB',
      output: 'IMG_2041-compressed.jpg · 2016×1512 · 612 KB · 87.5% smaller (JPEG q80, 50% scale, EXIF stripped)',
    },
    limitations: [
      'Animated GIFs become a single still frame; HEIC/HEIF and SVG are rejected with an explanation because browsers cannot decode/rasterize them reliably here.',
      'PNG re-encoding is lossless and rarely shrinks photos — use JPEG or WebP at quality 75–85 for photographs.',
      'Some browsers (Safari historically) cannot encode WebP via canvas; the option is detected and disabled with a note instead of silently saving a PNG.',
    ],
    faqs: [
      {
        question: 'Are my photos uploaded to a server?',
        answer:
          'No. Decoding, resizing and encoding all happen with canvas in your browser tab. That also means EXIF GPS data is stripped locally before you share the file.',
      },
      {
        question: 'Why is my output bigger than the original?',
        answer:
          'Usually PNG output from a JPEG source, or quality 100 on an already-compressed image. Drop quality to 75–85 or switch to JPEG/WebP; the size readout updates live so you can see the tradeoff.',
      },
      {
        question: 'Why is WebP disabled in my browser?',
        answer:
          'The tool tests actual canvas WebP encoding, not just decoding. Safari has historically decoded WebP but silently produced PNG when asked to encode it — rather than hand you a mislabelled file, the option is disabled with an explanation.',
      },
    ],
    relatedLinks: [
      { label: 'PDF Resizer — Page Size & File Shrink', to: '/tools/pdf-resizer' },
      { label: 'QR Code & Barcode Generator', to: '/tools/qr-barcode-generator' },
      { label: 'ffmpeg cheat sheet', to: '/guides/ffmpeg-cheat-sheet' },
    ],
  },
  'pdf-resizer': {
    seoTitle: 'PDF Resizer — Page Size & File Shrink (100% Local) | DevBench',
    metaDescription:
      'Resize PDF pages to A4, Letter, Legal, A5 or a custom size losslessly in your browser — text stays selectable. Optional shrink mode rasterizes pages to cut file size. Nothing is uploaded.',
    canonicalPath: '/tools/pdf-resizer',
    what:
      'Change every page of a PDF to A4, Letter, Legal, A5 or a custom millimetre size, portrait or landscape, fit (whole page visible) or fill (cover and crop), with optional margins and metadata stripping. The default resize is lossless: each source page is embedded as a Form XObject and drawn scaled onto the new page, so text remains selectable and vectors stay sharp. An optional shrink mode renders pages to JPEG images instead, trading selectability for a smaller file.',
    howToUse: [
      'Drop a PDF (up to 100 MB); the tool reports page count, first-page size and file size.',
      'Choose target size, orientation, fit/fill and margins. Leave shrink off for a lossless resize.',
      'Click Resize, compare before/after sizes, and download. Processing is entirely local.',
    ],
    example: {
      label: 'Letter report to A4 for printing',
      input: 'report.pdf · 12 pages · Letter (216×279 mm) · 840 KB',
      output: 'report-a4.pdf · 12 pages · A4 (210×297 mm) · text still selectable',
    },
    limitations: [
      'Password-protected/encrypted PDFs cannot be processed — remove the password in your PDF app first. Corrupt files are reported, not silently mangled.',
      'Shrink mode rasterizes pages: text is no longer selectable or searchable and links stop working. It only helps image-heavy PDFs; text-only files can grow.',
      'Form fields, annotations and bookmarks do not carry into the resized file, because pages are embedded as content.',
    ],
    faqs: [
      {
        question: 'Is the resize really lossless?',
        answer:
          'Yes, in the default mode. Pages are embedded as Form XObjects and scaled — the original text, fonts and vector drawing commands are preserved, just drawn at a different size. Only the opt-in shrink mode rasterizes.',
      },
      {
        question: 'When should I use shrink mode?',
        answer:
          'When the file is too big to email or upload and it is mostly scanned pages or photos. At 150 DPI and quality 75 most scans shrink dramatically — but accept that text becomes an image.',
      },
      {
        question: 'Is my PDF uploaded anywhere?',
        answer:
          'No. pdf-lib (and pdf.js for shrink mode) are loaded into your browser and the file is processed there. The libraries are lazy-loaded only on this page.',
      },
      {
        question: 'Why can’t it open my PDF?',
        answer:
          'Almost always password protection/encryption, occasionally corruption. Unlock the file first; if it still fails, re-export it from the app that created it.',
      },
    ],
    relatedLinks: [
      { label: 'Unlock PDF — Remove a Known Password Locally', to: '/tools/unlock-pdf' },
      { label: 'PDF Merger — Combine PDFs Locally', to: '/tools/pdf-merger' },
      { label: 'Image Compressor & Converter', to: '/tools/image-compressor' },
    ],
  },
  'pdf-merger': {
    seoTitle: 'PDF Merger — Combine PDFs Locally, No Upload | DevBench',
    metaDescription:
      'Merge multiple PDFs into one in your browser: reorder files, pick page ranges per file, lossless copy. No uploads, no page limits, no signup.',
    canonicalPath: '/tools/pdf-merger',
    what:
      'Combine any number of PDFs into one file, entirely in your browser. Drop files in, reorder them with up/down controls, optionally restrict each file to a page range like "1-3, 5, 8-", and merge losslessly — pages are copied with pdf-lib, never re-rendered, so text stays selectable and quality is untouched. Bad files are flagged in the queue without losing the rest.',
    howToUse: [
      'Drop or pick multiple PDFs (up to 100 MB total); each shows its page count and size.',
      'Reorder with the arrow buttons and set a page range per file if you only need part of it — empty means all pages.',
      'Click Merge and download merged.pdf. Nothing was uploaded.',
    ],
    example: {
      label: 'Cover + report body + appendix excerpt',
      input: 'cover.pdf (1 page) + report.pdf (12 pages) + appendix.pdf pages 2-4',
      output: 'merged.pdf · 16 pages · text selectable throughout',
    },
    limitations: [
      'Bookmarks, form fields and document-level metadata from source files do not carry over — pages are copied, document structure is rebuilt.',
      'Password-protected/encrypted PDFs are flagged and must be unlocked before they can join the merge; corrupt files are excluded with a clear message.',
      'The queue is capped at 100 MB total to protect the browser tab from running out of memory.',
    ],
    faqs: [
      {
        question: 'Are my PDFs uploaded to a server?',
        answer:
          'No. Merging runs with pdf-lib inside your browser tab — a common reason to prefer this over upload-based mergers for contracts, statements and ID documents.',
      },
      {
        question: 'How do page ranges work?',
        answer:
          'Per file, comma-separated pages and ranges: "1-3, 5, 8-" means pages 1 to 3, page 5, and page 8 to the end. "-3" means the first three pages. Duplicates are removed, and out-of-range or invalid entries are flagged inline before you merge.',
      },
      {
        question: 'Does merging reduce quality?',
        answer:
          'No. Pages are copied losslessly; images, fonts and text are preserved exactly. If the merged file is too large, run it through the PDF Resizer shrink mode afterwards.',
      },
    ],
    relatedLinks: [
      { label: 'Unlock PDF — Remove a Known Password Locally', to: '/tools/unlock-pdf' },
      { label: 'PDF Resizer — Page Size & File Shrink', to: '/tools/pdf-resizer' },
      { label: 'Rotate PDF — Turn Pages 90°, 180° or 270°', to: '/tools/rotate-pdf' },
      { label: 'Image Compressor & Converter', to: '/tools/image-compressor' },
    ],
  },
  'unlock-pdf': {
    seoTitle: 'Unlock PDF — Remove a Known Password Locally, No Upload | DevBench',
    metaDescription:
      'Remove the password from your own PDF in your browser with qpdf WebAssembly. Enter the password you know, download an unlocked copy. No upload, no signup, password never leaves your device.',
    canonicalPath: '/tools/unlock-pdf',
    what:
      'Remove the open password (and print/copy restrictions) from a PDF you own, entirely in your browser. The tool runs qpdf — the same open-source engine behind many desktop PDF workflows — compiled to WebAssembly against an in-memory filesystem, so neither the file nor the password is uploaded. Pages, text and layout are preserved; only the encryption is stripped. This is for PDFs whose password you already know: it does not crack, guess or recover unknown passwords, and you should only unlock documents you own or are authorized to unlock.',
    howToUse: [
      'Drop or pick your password-protected PDF (up to 100 MB).',
      'Enter the password you already know — or leave it empty if the PDF only has print/copy restrictions — and confirm the PDF is yours or you are authorized to unlock it.',
      'Click Unlock PDF and download the "-unlocked" copy. Nothing was uploaded.',
    ],
    example: {
      label: 'Bank statement you unlock every month',
      input: 'statement-jan.pdf · password you know from the bank',
      output: 'statement-jan-unlocked.pdf · opens with no password prompt',
    },
    limitations: [
      'You must know the password. Wrong passwords are reported clearly and can be retried instantly, but unknown passwords cannot be recovered here.',
      'Only unlock PDFs you own or have the owner’s permission to unlock. The unlocked copy can be opened by anyone who receives it.',
      'Files are capped at 100 MB to protect the browser tab from running out of memory; corrupt files are reported, not silently mangled.',
    ],
    faqs: [
      {
        question: 'Is my PDF or password uploaded anywhere?',
        answer:
          'No. qpdf runs as WebAssembly inside your browser tab and the file is processed in memory. That is the point of this tool: statements, contracts and ID documents never touch a server, unlike upload-based unlockers.',
      },
      {
        question: 'I forgot the password. Can this recover it?',
        answer:
          'No. This removes a password you know so you stop re-typing it; it does not crack or brute-force unknown passwords. Ask the sender for the password or an unprotected copy.',
      },
      {
        question: 'The PDF opens fine but will not print or copy. Will this help?',
        answer:
          'Yes — that is owner-password restrictions with an empty open password. Leave the password field empty and unlock; the restrictions are removed with the encryption.',
      },
      {
        question: 'Does unlocking change the document?',
        answer:
          'Pages, text, fonts and layout are preserved by qpdf; only the encryption wrapper is removed. The file size may shift slightly because the document is rewritten.',
      },
    ],
    relatedLinks: [
      { label: 'PDF Merger — Combine PDFs Locally', to: '/tools/pdf-merger' },
      { label: 'PDF Resizer — Page Size & File Shrink', to: '/tools/pdf-resizer' },
    ],
  },
  color: {
    seoTitle: 'Color Converter — HEX, RGB, HSL, HSV & Palette Shades | DevBench',
    metaDescription:
      'Convert colors between HEX, RGB, HSL and HSV in your browser, with alpha support, shade/tint/tone palettes, harmonies and WCAG contrast ratios. No uploads.',
    canonicalPath: '/tools/color-converter',
    what:
      'Paste any CSS color — #2ac984, rgb(42, 201, 132), hsl(154, 65%, 48%), hsv(154, 79%, 79%), with or without alpha — and get every other notation back, ready to copy. Sliders adjust RGB and HSL directly, the palette section generates shades (toward black), tints (toward white), tones (toward grey) plus complementary, analogous and triadic harmonies, and the contrast readout shows WCAG ratios against black and white so text stays readable.',
    howToUse: [
      'Paste a HEX, RGB, HSL or HSV value, use the native picker, or drag the RGB/HSL/alpha sliders.',
      'Copy the notation you need — HEX, RGB, HSL, HSV or a CSS custom property.',
      'Click any palette swatch to make it the new base color, or copy the whole shade/tint palette as CSS variables.',
    ],
    example: {
      label: 'Brand green in every notation',
      input: '#2ac984',
      output: 'rgb(42, 201, 132) · hsl(154, 65%, 48%) · hsv(154, 79%, 79%)',
    },
    limitations: [
      'sRGB only — no Lab/LCH/OKLCH or CMYK conversion, and no named-color lookup (type the hex instead).',
      'HSL/HSV are rounded to whole degrees and percents, so a round-trip can shift a channel by 1.',
      'Contrast ratios ignore alpha; composite translucent colors over their real background before trusting the number.',
    ],
    faqs: [
      {
        question: 'What is the difference between HSL and HSV?',
        answer:
          'Both use hue, but HSL lightness runs black → pure color → white (50% is the pure hue), while HSV value runs black → pure color (100% is the pure hue). Design tools like Photoshop use HSV/HSB; CSS uses HSL.',
      },
      {
        question: 'How do I get an 8-digit hex with transparency?',
        answer:
          'Drop the alpha slider below 100% — the HEX output gains the alpha byte automatically, e.g. #2ac98480 at 50%. Pasting an 8-digit (or 4-digit) hex works too.',
      },
      {
        question: 'What contrast ratio do I need for readable text?',
        answer:
          'WCAG AA requires 4.5:1 for normal text and 3:1 for large text. The tool flags both thresholds against black and white; pick whichever side passes.',
      },
    ],
    relatedLinks: [
      { label: 'Image Compressor & Converter', to: '/tools/image-compressor' },
      { label: 'QR Code & Barcode Generator', to: '/tools/qr-barcode-generator' },
    ],
  },
  subnet: {
    seoTitle: 'Subnet Calculator — IPv4 CIDR, Netmask & Host Range | DevBench',
    metaDescription:
      'Calculate IPv4 network and broadcast addresses, netmask, wildcard mask, usable host range and count from any CIDR — plus subnet splitting and containment checks, in your browser.',
    canonicalPath: '/tools/subnet-calculator',
    what:
      'Enter an IPv4 address with a CIDR prefix (192.168.1.10/24) or dotted netmask (/255.255.255.0) and get the network and broadcast addresses, netmask, wildcard mask, first and last usable hosts, total and usable counts, binary forms and address scope (private, loopback, CGNAT, public…). It also checks whether another IP falls inside the subnet and splits the block into equal smaller subnets — the VPC/LAN carving-up job — with host ranges for each slice.',
    howToUse: [
      'Type an IP with a prefix, e.g. 10.0.5.200/22, or drag the prefix slider to see the block grow and shrink.',
      'Copy any row — network CIDR, netmask, broadcast, host range — straight into your config.',
      'Use the containment check for firewall rules, and the split menu to carve the block into /24s, /26s and so on.',
    ],
    example: {
      label: 'A /22 that is not octet-aligned',
      input: '10.0.5.200/22',
      output: 'Network 10.0.4.0/22 · broadcast 10.0.7.255 · hosts 10.0.4.1–10.0.7.254 · 1,022 usable',
    },
    limitations: [
      'IPv4 only — no IPv6 prefixes.',
      'Leading zeros in octets are rejected: 192.168.01.1 is ambiguous (some tools read it as octal), so the calculator refuses to guess.',
      'Split results show at most the first 16 subnets; the true total is always stated.',
    ],
    faqs: [
      {
        question: 'How many usable hosts does a /24 have?',
        answer:
          '254. A /24 has 256 addresses; the first is the network address and the last is broadcast, leaving 254 assignable. The exceptions are /31 (2 usable, RFC 3021 point-to-point) and /32 (1, a single host route) — both handled here.',
      },
      {
        question: 'What is a wildcard mask?',
        answer:
          'The bitwise inverse of the netmask — 0.0.0.255 for a /24. Cisco ACLs and OSPF use wildcard masks where 0 means "must match" and 1 means "don’t care".',
      },
      {
        question: 'Why can’t I assign the network or broadcast address to a host?',
        answer:
          'The network address identifies the subnet itself in routing tables, and the broadcast address reaches every host in it. Assigning either to one machine breaks both jobs (except on /31 point-to-point links).',
      },
    ],
    relatedLinks: [
      { label: 'Config Generators (.gitignore, Compose, nginx)', to: '/tools/config-generator' },
      { label: 'curl cheat sheet', to: '/guides/curl-cheat-sheet' },
    ],
  },
  chmod: {
    seoTitle: 'Chmod Calculator — Octal & Symbolic Permissions | DevBench',
    metaDescription:
      'Convert Unix file permissions between octal (755) and symbolic (rwxr-xr-x), toggle read/write/execute per owner/group/other, apply clauses like u+x, and copy the chmod command.',
    canonicalPath: '/tools/chmod-calculator',
    what:
      'Type an octal mode (755, 644, 4755) or a symbolic one (rwxr-xr-x, drwxrwxrwt) — or toggle the read/write/execute checkboxes for owner, group and other — and every other form updates live, including setuid, setgid and sticky bits. Presets cover the modes you actually use, symbolic clauses like u+x or go-w can be applied to the current mode, and the exact chmod command for your filename is ready to copy, with warnings for world-writable and setuid modes.',
    howToUse: [
      'Enter 755, paste rwxr-xr-x from ls -l, tick the checkboxes, or pick a preset like 600 for a private key.',
      'Optionally apply a clause (u+x, go-w, a=rx) to see what it does to the current mode before running it.',
      'Set the filename and copy the octal or symbolic chmod command.',
    ],
    example: {
      label: 'Make a script executable by everyone, writable only by you',
      input: '644 (rw-r--r--) + clause a+x',
      output: '755 (rwxr-xr-x) · chmod 755 deploy.sh',
    },
    limitations: [
      'Modes only — ownership (chown), ACLs (setfacl) and umask are separate mechanisms not covered here.',
      'A bare clause like +x is treated as a+x; real chmod also masks it with your umask, so the result can differ for group/other write.',
      'The symbolic command is only offered for plain modes; special bits (setuid/setgid/sticky) are safest set with the 4-digit octal form.',
    ],
    faqs: [
      {
        question: 'What does chmod 755 mean?',
        answer:
          'Owner can read, write and execute (7 = 4+2+1); group and everyone else can read and execute (5 = 4+1). It is the standard mode for scripts and directories. 644 is the file equivalent without execute.',
      },
      {
        question: 'Why is chmod 777 a bad idea?',
        answer:
          '777 makes the file writable and executable by every user and process on the system. It "fixes" permission errors by removing the protection entirely — almost always 755, 775 or fixing ownership is the real fix. This calculator warns whenever a mode is world-writable.',
      },
      {
        question: 'What do s and t mean in rwsr-xr-x or drwxrwxrwt?',
        answer:
          's is setuid (owner position) or setgid (group position): the program runs with the file owner’s or group’s privileges. t is the sticky bit: in a directory like /tmp, only a file’s owner can delete it. Capital S/T means the special bit is set without execute, which usually does nothing useful.',
      },
    ],
    relatedLinks: [
      { label: 'Fix "Permission denied" (chmod +x, ownership, noexec)', to: '/errors/permission-denied' },
      { label: 'SSH cheat sheet', to: '/guides/ssh-cheat-sheet' },
    ],
  },

  'json-typescript': {
    seoTitle: 'JSON to TypeScript — Generate Interfaces Locally | DevBench',
    metaDescription:
      'Paste JSON, get TypeScript interfaces in your browser: nested objects, merged array shapes with optional keys, unions and null. No upload, no signup.',
    canonicalPath: '/tools/json-to-typescript',
    what:
      'Paste an API response, a config object or a fixture and this generator infers TypeScript interfaces from the actual values: nested objects become their own named interfaces, arrays of objects merge into a single shape (a key missing from some items becomes optional with ?), mixed arrays become union types, and null stays null instead of being silently widened. Everything runs in the tab, so a production payload with real customer data never leaves your machine — the exact reason pasting it into a random converter site is a bad idea.',
    howToUse: [
      'Paste JSON (an object, or an array of objects) and name the root interface after the resource, e.g. User or Invoice.',
      'Toggle export and readonly to match your codebase style, then copy the output or download types.ts.',
      'Review optional keys and unions against the API contract — inference describes the sample you pasted, not every response the server can send.',
    ],
    example: {
      label: 'Array items merged, missing key becomes optional',
      input: '{"orders":[{"total":19.99,"paid":true},{"total":5,"paid":false,"note":"gift"}]}',
      output: 'interface RootOrder {\n  total: number;\n  paid: boolean;\n  note?: string;\n}',
    },
    limitations: [
      'Inference is only as complete as the sample: a field that is absent from every pasted item cannot appear, and a field that is always present in the sample is typed required even if the API sometimes omits it. Paste the fullest response you have, ideally several items.',
      'Dates, UUIDs and URLs are strings in JSON and stay string here — brand them or parse them at your boundary if you need stronger types.',
      'Empty arrays infer unknown[] because there is no element to learn from; fill in the element type by hand.',
      'Large integers beyond Number.MAX_SAFE_INTEGER already lost precision when the JSON was parsed — see the linked article before typing ID fields as number.',
    ],
    faqs: [
      {
        question: 'Should I use interface or type for API responses?',
        answer:
          'Either works for plain data shapes. Interfaces merge by declaration and read well in error messages; type aliases are needed for unions and tuples. This tool emits interfaces for objects and a type alias when the root itself is an array or primitive.',
      },
      {
        question: 'Why is a field optional (?) in the output?',
        answer:
          'Because at least one object in a merged array did not have that key. That is the honest type for the sample: code reading the field must handle undefined. If your API guarantees the field, remove the ? — but verify that against the contract, not hope.',
      },
      {
        question: 'Is my JSON uploaded anywhere?',
        answer:
          'No. Parsing and inference run entirely in your browser tab. That matters for payloads containing tokens, emails or internal IDs that should never be pasted into a server-side converter.',
      },
      {
        question: 'What happens to keys like "first-name" or "2fa_enabled"?',
        answer:
          'Keys that are not valid TypeScript identifiers are quoted in the interface ("first-name": string), which is valid TypeScript and matches the wire format exactly.',
      },
    ],
    relatedLinks: [
      { label: 'JSON Formatter & Validator', to: '/tools/json-formatter' },
      { label: 'JSON Compare / Diff', to: '/tools/json-diff' },
      { label: 'JSON IDs that change value in JavaScript', to: '/articles/json-integer-precision-javascript' },
    ],
  },
  'rotate-pdf': {
    seoTitle: 'Rotate PDF — Turn Pages 90°, 180° or 270° Locally | DevBench',
    metaDescription:
      'Rotate all PDF pages or a page range by 90, 180 or 270 degrees in your browser. Lossless, no upload, no page limits, no signup.',
    canonicalPath: '/tools/rotate-pdf',
    what:
      'Fix sideways scans and landscape pages exported the wrong way up. Choose 90°, 180° or 270° clockwise, apply it to every page or a range like 2-4, and download the result. Rotation only changes each page\u2019s /Rotate entry in the PDF — page content is never re-rendered or recompressed, so text stays selectable, images keep their exact bytes, and file size barely moves. The file is processed in your browser tab and never uploaded, which matters for contracts, ID scans and medical forms.',
    howToUse: [
      'Drop the PDF in — the tool shows its page count and the rotation its pages already carry.',
      'Pick 90°, 180° or 270°, and optionally a page range (1, 3-5) if only some pages are sideways.',
      'Click Rotate and download the -rotated.pdf copy; your original file is untouched.',
    ],
    example: {
      label: 'One sideways scan in a 6-page report',
      input: 'report.pdf (6 pages, page 3 landscape) · rotate 90° · pages: 3',
      output: 'report-rotated.pdf — page 3 upright, other pages unchanged, text still selectable',
    },
    limitations: [
      'Rotation is added to each page\u2019s existing rotation: a page already at 90° rotated by another 90° ends at 180°. The current rotation is shown after you add the file so you can pick the right correction.',
      'Encrypted or password-protected PDFs must be unlocked first (with the password you know) — this tool does not crack passwords.',
      'Files over 100 MB are refused so the browser tab does not run out of memory; split very large scans before rotating.',
      'Some viewers cache the old orientation for a file with the same name — the download is renamed with -rotated to avoid that.',
    ],
    faqs: [
      {
        question: 'Does rotating a PDF reduce quality?',
        answer:
          'No. Rotation here is lossless metadata: only the page rotation entry changes. Unlike print-to-PDF or screenshot tricks, nothing is rasterized, so text remains selectable and images are byte-identical.',
      },
      {
        question: 'My PDF looks upright in one viewer and sideways in another — why?',
        answer:
          'The page content and its /Rotate entry disagree, and viewers differ in which they honour. Setting an explicit rotation with this tool makes the instruction unambiguous for every viewer.',
      },
      {
        question: 'Can I rotate only some pages?',
        answer:
          'Yes — enter a range like 1, 3-5 or 8- (to the end). Leave the field blank to rotate every page. Mixed-orientation documents, like a portrait report with landscape appendix tables, are exactly what the range is for.',
      },
      {
        question: 'Is the PDF uploaded to a server?',
        answer:
          'No. The file is read and rewritten locally in your browser using pdf-lib. Nothing is sent anywhere, and there is no account or page limit.',
      },
    ],
    relatedLinks: [
      { label: 'PDF Merger — Combine PDFs Locally', to: '/tools/pdf-merger' },
      { label: 'PDF Resizer — Page Size & File Shrink', to: '/tools/pdf-resizer' },
      { label: 'Unlock PDF — Remove a Known Password Locally', to: '/tools/unlock-pdf' },
    ],
  },
};
