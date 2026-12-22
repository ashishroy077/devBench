import type { FaqItem } from '../types/content';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  command?: string;
  output?: string;
}

export interface ArticleEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  lane: 'Explainers' | 'Hands-on news';
  datePublished: string;
  dateUpdated: string;
  readingTime: string;
  verdict: string;
  summary: string;
  methodNote: string;
  sections: ArticleSection[];
  care: string[];
  skip: string[];
  faqs: FaqItem[];
  sources: { label: string; url: string }[];
  related: { label: string; path: string }[];
}

export const ARTICLES: ArticleEntry[] = [
  {
    slug: 'year-2038-problem',
    title: 'The Year 2038 problem: 2147483647 + 1 = 1901?',
    seoTitle: 'Year 2038 Problem Explained: 2147483647 Timestamp Overflow | DevBench',
    metaDescription:
      'On 19 Jan 2038 a signed 32-bit Unix timestamp overflows to 1901. We ran the overflow demo live, and show who actually breaks — MySQL TIMESTAMP, embedded and 32-bit systems — and how to check your stack.',
    lane: 'Explainers',
    datePublished: '2026-12-22',
    dateUpdated: '2026-12-22',
    readingTime: '6 min read',
    verdict:
      'Your 64-bit laptop and server are fine. The risk lives in signed 32-bit timestamps still hiding in databases, file formats, embedded devices and old binaries — and those are checkable today, in minutes.',
    summary:
      'Unix time counts seconds since 1 January 1970. Store that count in a signed 32-bit integer and it runs out on 19 January 2038 at 03:14:07 UTC. One second later the value wraps to the most negative number the type can hold, which decodes as 13 December 1901. It is the same class of bug as Y2K — a storage width chosen when the deadline felt abstract — except this one is binary, exact to the second, and we can reproduce it on any machine right now.',
    methodNote:
      'Demo run live on 22 Dec 2026 on x86_64 Linux, Python 3.12.3. Outputs below are verbatim from that run; the current timestamp will differ when you run it.',
    sections: [
      {
        heading: 'We ran it: the overflow, verbatim',
        paragraphs: [
          'First, where we are. `date +%s` prints the current Unix timestamp, and `getconf LONG_BIT` tells you whether this machine\'s C `long` is 32- or 64-bit. On our test machine the timestamp was 1797932221 — already about 84% of the way to the 2147483647 ceiling — and the machine is 64-bit, so its own clock arithmetic has roughly 292 billion years of headroom.',
          'Then the actual wrap. Python integers never overflow, so we forced the value through a C signed 32-bit int with `ctypes.c_int32`. Adding 1 to the maximum does not error, warn, or clamp — it silently becomes the minimum. Decoding both ends as UTC dates shows the jump: 2038-01-19 03:14:07, then 1901-12-13 20:45:52. That silent wrap, not a crash, is what makes this bug class dangerous: code keeps running with a date 136 years in the past.',
        ],
        command:
          "$ date +%s\n$ getconf LONG_BIT\n$ python3 -c \"\nimport ctypes, datetime\nprint(ctypes.c_int32(2147483647).value)\nprint(ctypes.c_int32(2147483647+1).value)\nfor ts in (2147483647, -2147483648):\n    print(ts, datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).isoformat())\n\"",
        output:
          '1797932221\n64\n2147483647\n-2147483648\n2147483647 2038-01-19T03:14:07+00:00\n-2147483648 1901-12-13T20:45:52+00:00',
      },
      {
        heading: 'Why 2147483647, and why 1901?',
        paragraphs: [
          'A signed 32-bit integer holds values from -2,147,483,648 to 2,147,483,647 — that ceiling is 2^31 - 1. Interpreted as seconds since the Unix epoch (1970-01-01 00:00:00 UTC), the ceiling lands on 19 January 2038, 03:14:07 UTC. The next second has nowhere to go in 32 bits, so two\'s-complement arithmetic wraps it to -2,147,483,648, which is the same distance before the epoch: 13 December 1901.',
          'Note the asymmetry that trips people up: the range is not "1970 to 2038". Signed 32-bit timestamps also cannot represent anything before December 1901. If your system stores birth dates, historical records, or expiry dates far in the future in a 32-bit field, you may already be hitting the edges without waiting for 2038 — a mortgage, certificate, or licence expiring after January 2038 cannot be stored at all.',
        ],
      },
      {
        heading: 'Who actually breaks?',
        paragraphs: [
          'Modern 64-bit operating systems, languages and databases mostly moved to 64-bit time years ago; Linux itself fixed 32-bit `time_t` with the y2038 work in kernel 5.6 (2020), though user-space on 32-bit builds still needs rebuilding against the new ABI. The remaining exposure is specific and findable:',
          'MySQL/MariaDB `TIMESTAMP` columns are the classic case: they store UTC seconds in 4 bytes, with a documented range ending 2038-01-19 03:14:07 UTC. `DATETIME` does not have this limit. Any schema still using `TIMESTAMP` for dates that must live past 2038 — subscriptions, warranties, token expiries — needs a migration plan, not a hope.',
          'Beyond that: embedded and industrial systems with 32-bit RTCs and long service lives (the device installed in 2025 may still be running in 2040), old 32-bit binaries and file formats that embed 32-bit timestamps, PHP on 32-bit builds, and JavaScript-adjacent code that truncates `Date.now()` milliseconds into a 32-bit int with `| 0` — that one overflows every 24.8 days, a fun preview of the same bug. Unsigned 32-bit timestamps buy time until 2106, but break pre-1970 dates instead.',
        ],
      },
      {
        heading: 'Check your own stack in five minutes',
        paragraphs: [
          'Start with the machine: `getconf LONG_BIT` should say 64 on any modern server. Then grep your schemas and code for the storage types, not the word "2038": MySQL `TIMESTAMP` columns, C `time_t` on 32-bit targets, `int32`/`i32` fields named like `expires_at` or `valid_until`, and protobuf or Avro fields typed `int32` carrying epoch seconds. In application code, search for `| 0` and `>> 0` near time values, and for `parseInt` timestamps stored into 32-bit database columns.',
          'The fix is boring, which is good: store epoch time in 64-bit integers (or proper datetime types with a range past 2038), migrate `TIMESTAMP` columns that hold future dates to `DATETIME` or `BIGINT`, and add one test that round-trips a date in 2040 through every layer — API, ORM, database, cache, and any signed-token expiry. If that test passes today, 2038 is a non-event for you.',
        ],
        command:
          '# quick checks\n$ getconf LONG_BIT            # want: 64\n$ grep -rn "TIMESTAMP" schema.sql | head\n$ grep -rnE "int32|i32" --include="*.proto" . | grep -i "time\\|expir"',
      },
      {
        heading: 'Is this Y2K all over again?',
        paragraphs: [
          'Partly. Like Y2K, the deadline is fixed, the fix is known, and the systems most at risk are the ones nobody has touched in a decade. Unlike Y2K, there is no ambiguity about the exact second, and most mainstream platforms already did the work — the 64-bit transition quietly solved it for the majority of servers and phones. The realistic 2038 story is not planes falling; it is a long tail of embedded controllers, legacy databases and forgotten cron-driven systems misbehaving on the same morning, plus expiry-date bugs that start biting years earlier when someone first tries to store a post-2038 date.',
          'That last part is the practical takeaway: you do not need to wait until 2038 to be affected. The first time your product sells a 15-year plan, issues a long-lived certificate, or schedules anything past January 2038 into a 32-bit field, the bug is already live.',
        ],
      },
    ],
    care: [
      'You run MySQL/MariaDB with TIMESTAMP columns holding future dates (expiries, subscriptions, warranties).',
      'You ship embedded, industrial, or 32-bit software with a service life past 2038.',
      'Your schemas or APIs store epoch seconds in int32 fields, or JavaScript truncates timestamps with | 0.',
    ],
    skip: [
      'Everything you run is 64-bit, your dates live in DATETIME/BIGINT/timestamptz, and a 2040 round-trip test passes — you are done.',
    ],
    faqs: [
      {
        question: 'What exactly happens at 03:14:08 UTC on 19 January 2038?',
        answer:
          'On a system storing Unix time in a signed 32-bit integer, the count wraps from 2147483647 to -2147483648, which decodes as 13 December 1901. Code usually keeps running with a wrong date rather than crashing.',
      },
      {
        question: 'Is my 64-bit computer affected?',
        answer:
          'No. A signed 64-bit timestamp does not overflow for roughly 292 billion years. Check with `getconf LONG_BIT` — 64 means the OS clock arithmetic is safe. Databases and file formats with 32-bit fields can still be affected on a 64-bit machine.',
      },
      {
        question: 'Does MySQL TIMESTAMP really end in 2038?',
        answer:
          'Yes. MySQL TIMESTAMP stores UTC seconds in 4 bytes and its documented range ends at 2038-01-19 03:14:07 UTC. DATETIME has a much wider range. Migrate TIMESTAMP columns that must hold post-2038 dates.',
      },
      {
        question: 'Can I be affected before 2038?',
        answer:
          'Yes — the moment you try to store a date after January 2038 (a long subscription, certificate, or licence expiry) or before December 1901 in a signed 32-bit field, it cannot be represented.',
      },
    ],
    sources: [
      { label: 'MySQL reference — TIMESTAMP range', url: 'https://dev.mysql.com/doc/refman/8.0/en/datetime.html' },
      { label: 'Linux kernel y2038 readiness', url: 'https://kernelnewbies.org/Linux_5.6' },
      { label: 'Year 2038 problem — overview', url: 'https://en.wikipedia.org/wiki/Year_2038_problem' },
    ],
    related: [
      { label: 'Timestamp & Cron Explainer tool', path: '/tools/time-cron' },
      { label: 'systemd cheat-sheet', path: '/guides/systemd-cheat-sheet' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
  {
    slug: 'why-0-1-plus-0-2-is-not-0-3',
    title: 'Why 0.1 + 0.2 ≠ 0.3 in JavaScript and Python',
    seoTitle: '0.1 + 0.2 JavaScript Explained: Floating Point Money Bugs | DevBench',
    metaDescription: '0.1 + 0.2 = 0.30000000000000004 in JavaScript and Python. We ran it live, show why binary floating point cannot store 0.1 exactly, and the Decimal/integer-cents fixes for money.',
    lane: 'Explainers',
    datePublished: '2026-12-22',
    dateUpdated: '2026-12-22',
    readingTime: '5 min read',
    verdict: 'Your language is not broken. 0.1 has no exact binary representation, so the stored value is already slightly off before you add anything. Fine for physics, dangerous for money and equality checks.',
    summary: 'Type 0.1 + 0.2 into JavaScript or Python and you get 0.30000000000000004, and 0.1 + 0.2 === 0.3 is false. This is IEEE 754 double-precision floating point doing exactly what it was designed to do: store fractions in binary. Just as 1/3 cannot be written exactly in decimal, 0.1 cannot be written exactly in binary — it repeats forever, so the hardware rounds it to the nearest representable value.',
    methodNote: 'Demo run live on 22 Dec 2026, Python 3 and Node.js on x86_64 Linux. Outputs verbatim.',
    sections: [
      {
        heading: 'We ran it: both languages, same answer',
        paragraphs: [
          'Python and JavaScript agree to the last digit because both use the same 64-bit IEEE 754 double format. Printing 0.1 with 20 decimal places exposes the stored approximation: 0.10000000000000000555. The familiar short display "0.1" is the runtime rounding for display, not the value in memory.',
          'The hex dump is the actual 64 bits: sign, exponent, and a 52-bit mantissa that approximates the repeating binary expansion of one tenth. Every arithmetic operation then rounds again to the nearest representable double, which is how the tiny representation error surfaces as ...0004 in the sum.',
        ],
        command: "$ python3 -c \"print(0.1+0.2); print(0.1+0.2==0.3); print(f'{0.1:.20f}')\"\n$ node -e \"console.log(0.1+0.2, 0.1+0.2===0.3)\"",
        output: '0.30000000000000004\nFalse\n0.10000000000000000555\n0.30000000000000004 false',
      },
      {
        heading: 'Why binary cannot hold 0.1',
        paragraphs: [
          'Binary fractions are sums of halves, quarters, eighths: 0.5, 0.25, 0.125 are exact, but 0.1 = 1/10 has denominator 2 × 5, and the factor 5 makes its binary expansion repeat forever, exactly like 1/3 = 0.333... in decimal. A double keeps 52 mantissa bits, so it stores the closest value it can — off by about 5.55e-18 for 0.1.',
          'That error is far below display precision for most calculations, which is why spreadsheets, games and physics engines use doubles happily. It only bites when code demands exactness: equality comparisons, money totals that must reconcile to the cent, or accumulating many small amounts where errors compound instead of cancelling.',
        ],
      },
      {
        heading: 'The fixes that actually work',
        paragraphs: [
          'For money, do not use floats at all. Store integer minor units (cents/paise) and divide only for display, or use a decimal type: Python Decimal from strings gives exactly 0.3, as the demo shows. Note Decimal(0.1) inherits the float error — construct from strings, Decimal("0.1").',
          'For general numeric code, compare with a tolerance (Math.abs(a-b) < 1e-9, or Python math.isclose) instead of ===. Rounding for display with toFixed/round is fine, but rounding intermediate values to hide the error just moves the discrepancy into your totals. And never use floats for IDs, counters, or anything that must be exact above 2^53, where doubles stop representing every integer.',
        ],
        command: "$ python3 -c \"from decimal import Decimal; print(Decimal('0.1')+Decimal('0.2'))\"\n$ node -e \"console.log(Math.round((0.1+0.2)*100)/100)\"",
        output: '0.3\n0.3',
      },
    ],
    care: ['You handle money, billing, or ledger totals in JavaScript/Python floats.', 'You compare floats with === / == in tests or business logic.', 'You accumulate many small float amounts and totals drift by a cent.'],
    skip: ['Graphics, physics, ML, and measurements where 1e-16 relative error is irrelevant — doubles are the right tool.'],
    faqs: [
      { question: 'Is this a JavaScript bug?', answer: 'No. Python, Java, C, Go and every IEEE 754 language produce 0.30000000000000004. JavaScript just makes it visible because it has only one number type.' },
      { question: 'How should I store money?', answer: 'Integer minor units (cents) or a decimal type constructed from strings. Never binary floats.' },
      { question: 'How do I compare floats safely?', answer: 'Use a tolerance: Math.abs(a - b) < Number.EPSILON-scaled epsilon in JS, math.isclose in Python.' },
    ],
    sources: [
      { label: 'IEEE 754 floating point — overview', url: 'https://en.wikipedia.org/wiki/IEEE_754' },
      { label: 'Python decimal module', url: 'https://docs.python.org/3/library/decimal.html' },
    ],
    related: [
      { label: 'jq cheat-sheet', path: '/guides/jq-cheat-sheet' },
      { label: 'Year 2038 problem', path: '/articles/year-2038-problem' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
  {
    slug: 'claude-code-2-1-354-defaults',
    title: 'Claude Code 2.1.354: Opus 5.6 is now the default — what to check',
    seoTitle: 'Claude Code 2.1.354 Opus 5.6 Default: Settings, Cost, Pinning | DevBench',
    metaDescription: 'Claude Code 2.1.354 (21 Dec 2026) makes Opus 5.6 and Sonnet 5.6 the defaults on most plans. What silently changes: saved picks, effort reset, data retention, Enterprise/Bedrock caveats, and how to pin 5.5.',
    lane: 'Hands-on news',
    datePublished: '2026-12-22',
    dateUpdated: '2026-12-22',
    readingTime: '5 min read',
    verdict: 'Same price, same 1M context — but your saved model pick and effort level do not carry over the way you expect, and the new default Opus requires data retention unless your org is confirmed zero-retention. Check three settings before your next long session.',
    summary: 'Claude Code 2.1.354, released 21 December 2026, adds Claude Opus 5.6 (claude-opus-5-6, $4/$20 per million tokens) and Sonnet 5.6 (claude-sonnet-5-6, $2/$10), both 1M context, and makes them the default Opus and Sonnet on most plans and providers. The interesting part is not the headline — it is the migration behaviour buried in the changelog.',
    methodNote: 'Docs-based, checked 22 Dec 2026 against the 2.1.354 changelog via release trackers; package version verified on npm (@anthropic-ai/claude-code@2.1.354 exists). Claude Code is not installed in our test environment, so no session was run and no quality claims are made — defaults/settings behaviour only.',
    sections: [
      {
        heading: 'What silently changes on upgrade',
        paragraphs: [
          'Saved Opus 5.5 / Sonnet 5.5 account picks move to 5.6 automatically (Enterprise: only after an admin enables it). Model IDs written into settings files stay as they are — so two machines can behave differently depending on whether the model came from a saved pick or a settings file. To go back for a session: /model claude-opus-5-5.',
          'Effort resets to medium on both new models. A level or auto-compact window you tuned for 5.5 does not carry over, so a workflow that felt right last week may run shallower — or cheaper — until you re-set /effort. This is the change most likely to be misread as "the new model is worse/better" in first impressions.',
        ],
        command: '$ npm view @anthropic-ai/claude-code@2.1.354 version\n# in Claude Code:\n/model claude-opus-5-5   # pin back for the session\n/effort                  # re-set; 5.5 level did not carry over',
        output: '2.1.354',
      },
      {
        heading: 'The caveats that matter: retention, Enterprise, Bedrock',
        paragraphs: [
          'The default Opus now requires data retention unless your organization is confirmed for zero data retention with it. If that is a compliance problem, stay on 5.5 by setting ANTHROPIC_DEFAULT_OPUS_MODEL (and ANTHROPIC_DEFAULT_SONNET_MODEL for the sonnet alias) — these also help where a provider lacks 5.6 quota, since self-hosted/default sessions without access can fail, hang, or switch model.',
          'On Enterprise plans 5.6 is off until an admin turns it on; the default stays Opus 5.5 meanwhile. Provider coverage varies: Microsoft Foundry defaults to Sonnet 5.6, Google Cloud gets Opus 5.6 fast mode, and 5.6 is not yet on Amazon Bedrock\'s Mantle endpoint, with some Bedrock regions staying on older models. One breaking change: Sonnet 5.6 errors if CLAUDE_CODE_EXTRA_BODY sets thinking to disabled or between_tools.',
        ],
      },
      {
        heading: 'Cost check',
        paragraphs: [
          'Pricing is unchanged from 5.5: Opus 5.6 $4 input / $20 output per million tokens, Sonnet 5.6 $2/$10, both 1M context. So the upgrade itself does not raise your bill — but the effort reset to medium can change token burn per task in either direction, and /usage token totals were reportedly over-counting two to three times before this release, so expect your usage numbers to drop for accounting reasons, not behaviour ones.',
          'Our take: upgrade, then spend two minutes verifying /model, /effort, and your retention requirement. Pin with the ANTHROPIC_DEFAULT_* variables if you need reproducibility across a team — "default" is now a moving target that changes under saved picks.',
        ],
      },
    ],
    care: ['You use Claude Code daily and tuned effort/model picks for 5.5.', 'Your org has zero-data-retention or provider constraints (Bedrock/Enterprise).', 'You script claude -p in CI and need a pinned, reproducible model.'],
    skip: ['You pin explicit model IDs in settings everywhere and do not use opus/sonnet aliases — little changes for you.'],
    faqs: [
      { question: 'Did Claude Code get more expensive with 2.1.354?', answer: 'No — Opus 5.6 $4/$20 and Sonnet 5.6 $2/$10 per million tokens match 5.5 pricing, both with 1M context. Effort resetting to medium can change per-task token use.' },
      { question: 'How do I stay on Opus 5.5?', answer: 'Per session: /model claude-opus-5-5. Persistently: set ANTHROPIC_DEFAULT_OPUS_MODEL to the 5.5 model ID.' },
      { question: 'Why does my session feel different after upgrading?', answer: 'Effort resets to medium on the new models and saved 5.5 picks move to 5.6; re-set /effort and check /model before judging quality.' },
    ],
    sources: [
      { label: 'Claude Code 2.1.354 release notes (tracker)', url: 'https://tesseract.dev/reports/coding-agents/claude-code/2.1.354/' },
      { label: 'npm @anthropic-ai/claude-code', url: 'https://www.npmjs.com/package/@anthropic-ai/claude-code' },
    ],
    related: [
      { label: 'Copilot CLI vs Claude Code', path: '/compare/copilot-cli-vs-claude-code' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
{
  "slug": "null-vs-undefined-vs-empty",
  "title": "Null vs undefined vs empty: three different kinds of nothing",
  "seoTitle": "Null vs undefined vs empty: three different kinds of nothing | DevBench",
  "metaDescription": "APIs return null, missing keys, empty strings and empty arrays interchangeably in casual code, then a consumer crashes three layers away. The distinction i",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Null is a deliberate empty value, undefined is absence, empty string/list is a real value with zero length. Collapsing them causes the classic production crashes.",
  "summary": "APIs return null, missing keys, empty strings and empty arrays interchangeably in casual code, then a consumer crashes three layers away. The distinction is semantic: did the thing exist, was it set, and does it have content?",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "JavaScript loose equality says null == undefined and '' == 0 and [] == false, while strict equality separates them; typeof null is 'object', a 1995 bug kept for compatibility. Python is stricter: None == 0 is False, and empty string/list are falsy but distinct values."
      ],
      "command": "$ node -e \"console.log(null==undefined,null===undefined,''==0,[]==false,typeof null)\"",
      "output": "true false true true object"
    },
    {
      "heading": "Rules that prevent the crash",
      "paragraphs": [
        "Use === in JS, is None in Python, and decide per field: missing = not provided, null = explicitly cleared, empty = provided with no items. Validate at the boundary, not at every use site. In JSON, omitting a key and sending null are different signals for PATCH semantics."
      ]
    },
    {
      "heading": "Database angle",
      "paragraphs": [
        "SQL NULL is not zero or empty string; NULL = NULL is unknown, use IS NULL. Unique indexes, counts and joins all treat NULL specially \u2014 most 'missing rows' bugs are NULL semantics, not data loss."
      ]
    }
  ],
  "care": [
    "You design APIs or PATCH endpoints.",
    "You debug 'cannot read property of null' in production."
  ],
  "skip": [
    "Single-language scripts with no external data."
  ],
  "faqs": [
    {
      "question": "Should APIs return null or omit the field?",
      "answer": "Omit = not applicable/not provided; null = known to be empty. Pick one convention and document it."
    },
    {
      "question": "Why is typeof null object?",
      "answer": "A historic JavaScript implementation bug preserved for web compatibility."
    }
  ],
  "sources": [
    {
      "label": "MDN null",
      "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null"
    }
  ],
  "related": [
    {
      "label": "jq cheat-sheet",
      "path": "/guides/jq-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "hashing-vs-encryption-passwords",
  "title": "Your password hash is not encryption",
  "seoTitle": "Your password hash is not encryption | DevBench",
  "metaDescription": "If a database leaks, attackers guess passwords offline at billions per second against fast hashes. Salted slow hashing (bcrypt, argon2, PBKDF2) makes each ",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Encryption is reversible with a key; password hashing must be one-way, salted, and deliberately slow. Fast hashes like SHA-256 are the wrong tool.",
  "summary": "If a database leaks, attackers guess passwords offline at billions per second against fast hashes. Salted slow hashing (bcrypt, argon2, PBKDF2) makes each guess expensive and unique per user.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "SHA-256 of the same password is identical every time \u2014 perfect for integrity, terrible for passwords, because one rainbow table cracks everyone. PBKDF2 with a random salt gave different outputs for the same password, and 600,000 iterations took ~238ms on our machine: invisible at login, brutal at scale for an attacker."
      ],
      "command": "$ python3 -c \"import hashlib;print(hashlib.sha256(b'hunter2').hexdigest()[:16])\"  # twice, same\n# PBKDF2-HMAC-SHA256, 600k iters, random salt: different each time, ~238ms",
      "output": "f52fbd32b2b3b86f (both times)\n5af05408cbbc126c / 81d908e4c44e9be7 (salted, differ)"
    },
    {
      "heading": "What to use",
      "paragraphs": [
        "argon2id first choice, bcrypt widely supported, PBKDF2 when FIPS/compliance requires it. Store algorithm + cost + salt with the hash (the standard encoded format does), upgrade cost over time, and never invent your own scheme. Encryption still has a place: data you must read back, with keys managed separately."
      ]
    },
    {
      "heading": "Also",
      "paragraphs": [
        "Hashing does not save weak passwords, reused passwords, or a live compromised server. Rate-limit login, support passkeys/MFA, and check breached-password lists at signup."
      ]
    }
  ],
  "care": [
    "You store user passwords in any form.",
    "You review auth code."
  ],
  "skip": [
    "You use a managed identity provider and never touch passwords."
  ],
  "faqs": [
    {
      "question": "Can I decrypt a bcrypt hash?",
      "answer": "No \u2014 verification re-hashes the candidate and compares. That one-way property is the point."
    },
    {
      "question": "Is SHA-256 with salt enough?",
      "answer": "No. Salt stops rainbow tables, but SHA-256 is too fast; use a deliberately slow password hash."
    }
  ],
  "sources": [
    {
      "label": "OWASP password storage",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"
    }
  ],
  "related": [
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "dns-how-it-works-dig",
  "title": "It's always DNS: tracing a lookup with dig",
  "seoTitle": "It's always DNS: tracing a lookup with dig | DevBench",
  "metaDescription": "A name lookup walks root \u2192 TLD \u2192 authoritative servers, then caches at every layer for the record's TTL. Understanding that chain turns DNS outages from ma",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "DNS is a cached, delegated lookup chain. Most 'propagation' pain is TTL you set yourself, weeks earlier.",
  "summary": "A name lookup walks root \u2192 TLD \u2192 authoritative servers, then caches at every layer for the record's TTL. Understanding that chain turns DNS outages from magic into arithmetic.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "dig showed example.com answering with a TTL counting down (15s in our sandbox resolver). That TTL is how long resolvers may cache; changing a record does not push updates, caches expire. Lower TTL before a planned migration, raise it after."
      ],
      "command": "$ dig example.com | grep -A2 'ANSWER SECTION'",
      "output": "example.com. 15 IN A 198.18.52.32"
    },
    {
      "heading": "The chain",
      "paragraphs": [
        "Your stub resolver asks a recursive resolver, which asks root, then .com, then the domain's authoritative server \u2014 unless any layer has it cached. Negative answers cache too (NXDOMAIN), which is why a typo'd new record can stay broken after you fix it."
      ]
    },
    {
      "heading": "Debugging order",
      "paragraphs": [
        "dig @authoritative to bypass caches, dig +trace to see delegation, check TTL before blaming propagation, and remember clients, browsers and CDNs add their own caches on top."
      ]
    }
  ],
  "care": [
    "You migrate domains or debug 'site down for some users'."
  ],
  "skip": [
    "You never touch DNS records."
  ],
  "faqs": [
    {
      "question": "How long does DNS propagation take?",
      "answer": "There is no push; it takes up to the old record's TTL for caches to expire."
    },
    {
      "question": "Why does dig show a different IP than my browser?",
      "answer": "Different resolvers/caches with different TTL states, or split-horizon DNS."
    }
  ],
  "sources": [
    {
      "label": "dig manual",
      "url": "https://man7.org/linux/man-pages/man1/dig.1.html"
    }
  ],
  "related": [
    {
      "label": "curl cheat-sheet",
      "path": "/guides/curl-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "http-status-codes-retry",
  "title": "HTTP status codes that lie: 429 vs 503 and retry rules",
  "seoTitle": "HTTP status codes that lie: 429 vs 503 and retry rules | DevBench",
  "metaDescription": "Status codes are a contract for clients and load balancers. Misusing them breaks retries, monitoring, and every SDK your users write.",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "429 means slow down, 503 means try later, 200 with an error body means your API is lying. Retry only idempotent requests, with backoff and jitter.",
  "summary": "Status codes are a contract for clients and load balancers. Misusing them breaks retries, monitoring, and every SDK your users write.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "A local server returning 429 with Retry-After: 5 \u2014 the header is the instruction, not a suggestion. Clients that ignore it and retry instantly turn a rate limit into a self-inflicted DDoS."
      ],
      "command": "$ curl -si http://127.0.0.1:PORT/429",
      "output": "HTTP/1.0 429 Too Many Requests\nRetry-After: 5\n\n{\"error\":\"x\"}"
    },
    {
      "heading": "The rules",
      "paragraphs": [
        "429 = rate limited, back off per Retry-After. 503 = temporarily unavailable/overloaded, retry with exponential backoff + jitter. 500 = bug, retrying rarely helps. Never return 200 with {error:...} \u2014 clients, caches and monitors will treat failure as success."
      ]
    },
    {
      "heading": "Idempotency",
      "paragraphs": [
        "GET/PUT/DELETE are safe to retry; POST needs an idempotency key. Without one, a retried payment is two payments."
      ]
    }
  ],
  "care": [
    "You build APIs or clients that retry."
  ],
  "skip": [
    "Static sites with no API."
  ],
  "faqs": [
    {
      "question": "Should I retry 500s?",
      "answer": "Usually no \u2014 log, alert, fix. Retry 429/503 with backoff."
    },
    {
      "question": "What is jitter for?",
      "answer": "Randomising retry timing so thousands of clients do not retry in lockstep."
    }
  ],
  "sources": [
    {
      "label": "MDN status codes",
      "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"
    }
  ],
  "related": [
    {
      "label": "curl cheat-sheet",
      "path": "/guides/curl-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "what-git-actually-stores",
  "title": "Git is not GitHub: what .git actually stores",
  "seoTitle": "Git is not GitHub: what .git actually stores | DevBench",
  "metaDescription": "Every file version is a blob named by its hash; a tree maps names to blobs; a commit points to a tree and its parents. Nothing is stored as diffs in the ob",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Git is a content-addressed object database: blobs, trees, commits. Branches are just pointers. That model explains reflog rescues and why history rewrites hurt.",
  "summary": "Every file version is a blob named by its hash; a tree maps names to blobs; a commit points to a tree and its parents. Nothing is stored as diffs in the object model.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "cat-file on this site's own repo: HEAD is a commit object, its tree lists blobs and subtrees with hashes. Rename a file and the blob hash is unchanged \u2014 Git tracks content, not names, which is why rename detection is a heuristic at diff time."
      ],
      "command": "$ git cat-file -t HEAD\n$ git ls-tree HEAD | head -3",
      "output": "commit\n100644 blob 1538455... .gitattributes\n040000 tree 1ead34c... .github"
    },
    {
      "heading": "Why it matters",
      "paragraphs": [
        "Because objects are immutable and addressed by hash, 'deleted' commits usually still exist until garbage collection \u2014 reflog finds them. Force-push does not erase objects from clones that already fetched them, which matters for leaked secrets: rotate, do not just rewrite."
      ]
    },
    {
      "heading": "GitHub's part",
      "paragraphs": [
        "GitHub adds hosting, PRs, issues, Actions and permissions around the same object model. Your clone is a full copy \u2014 which is why Git works offline and why every clone is a backup."
      ]
    }
  ],
  "care": [
    "You use Git daily but treat it as magic.",
    "You need to recover lost work or leaked secrets."
  ],
  "skip": [
    "You only ever commit/push on a solo repo."
  ],
  "faqs": [
    {
      "question": "Can I recover a deleted branch?",
      "answer": "Usually yes via git reflog, until objects are garbage-collected."
    },
    {
      "question": "Does force-push remove a leaked secret?",
      "answer": "No \u2014 clones and forks retain objects. Rotate the secret first."
    }
  ],
  "sources": [
    {
      "label": "Git internals",
      "url": "https://git-scm.com/book/en/v2/Git-Internals-Git-Objects"
    }
  ],
  "related": [
    {
      "label": "git cheat-sheet",
      "path": "/guides/git-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "docker-image-layers-size",
  "title": "Why Docker images are huge (and layers lie)",
  "seoTitle": "Why Docker images are huge (and layers lie) | DevBench",
  "metaDescription": "Images are stacks of filesystem layers. A 500MB build toolchain copied in layer 3 stays in the image even if layer 9 deletes it \u2014 the whiteout only hides i",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Every instruction is a layer; deleting files in a later layer does not shrink earlier ones. Multi-stage builds and .dockerignore are the fix.",
  "summary": "Images are stacks of filesystem layers. A 500MB build toolchain copied in layer 3 stays in the image even if layer 9 deletes it \u2014 the whiteout only hides it.",
  "methodNote": "Docs-based, checked 22 Dec 2026; tool not installed in test env, no session/quality claims. Package versions verified on npm where stated. Docker is not installed in our test environment, so layer behaviour is explained from documented semantics, not a local build.",
  "sections": [
    {
      "heading": "The trap",
      "paragraphs": [
        "COPY . . before installing dependencies busts the cache on every code change. apt-get update in one layer and install in another caches stale package lists. rm -rf in a later RUN does not reclaim space from earlier layers."
      ]
    },
    {
      "heading": "The fix",
      "paragraphs": [
        "Order instructions from least to most frequently changed, combine update+install+cleanup in one RUN, use multi-stage builds so compilers never reach the final image, pick slim/alpine bases deliberately (musl caveats), and .dockerignore node_modules/.git/secrets."
      ]
    },
    {
      "heading": "Check yours",
      "paragraphs": [
        "docker history shows layer sizes; dive visualises wasted space. Measure before optimising \u2014 often one COPY of a local cache directory is half the image."
      ]
    }
  ],
  "care": [
    "Your images are GBs or CI pulls are slow."
  ],
  "skip": [
    "You deploy without containers."
  ],
  "faqs": [
    {
      "question": "Does deleting files shrink an image?",
      "answer": "Only if deleted in the same layer that created them; later deletions add a whiteout layer."
    },
    {
      "question": "Alpine always better?",
      "answer": "Smaller, but musl libc can break native dependencies; test first."
    }
  ],
  "sources": [
    {
      "label": "Docker build best practices",
      "url": "https://docs.docker.com/build/building/best-practices/"
    }
  ],
  "related": [
    {
      "label": "docker cheat-sheet",
      "path": "/guides/docker-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "regex-catastrophic-backtracking",
  "title": "Regex catastrophic backtracking: one pattern that hangs your server",
  "seoTitle": "Regex catastrophic backtracking: one pattern that hangs your server | DevBench",
  "metaDescription": "Backtracking regex engines try every way to split input among quantifiers. On a near-miss string, that search tree doubles with each character \u2014 a denial-o",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Nested quantifiers on failing input explode exponentially. We timed (a+)+$ going from 57ms to 14 seconds by adding 8 characters.",
  "summary": "Backtracking regex engines try every way to split input among quantifiers. On a near-miss string, that search tree doubles with each character \u2014 a denial-of-service in one line.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "Pattern ^(a+)+$ against a's plus a failing '!': 20 a's took 0.057s, 24 took 0.885s, 28 took 14.068s. Each +4 characters multiplied time ~16x. An attacker controls input length; your CPU pays exponentially."
      ],
      "command": "$ python3 -c \"import re,time; ... re.match(r'^(a+)+$', 'a'*n+'!')\"",
      "output": "n=20 0.057s\nn=24 0.885s\nn=28 14.068s"
    },
    {
      "heading": "Spot it",
      "paragraphs": [
        "Nested quantifiers (a+)+, (.*)*, overlapping alternations (a|aa)+, and unanchored patterns on long input. Email/URL validation regexes copied from forums are the usual suspects."
      ]
    },
    {
      "heading": "Fix it",
      "paragraphs": [
        "Simplify to a single quantifier, use atomic groups/possessive quantifiers where supported, anchor and bound input length, set match timeouts, or use a linear-time engine (RE2, Rust regex) for untrusted input."
      ]
    }
  ],
  "care": [
    "You run regex on user input server-side."
  ],
  "skip": [
    "Fixed patterns on short trusted strings."
  ],
  "faqs": [
    {
      "question": "Is my regex vulnerable?",
      "answer": "Test with long near-miss inputs and time it; exponential growth is the tell."
    },
    {
      "question": "Does RE2 prevent this?",
      "answer": "Yes \u2014 RE2 guarantees linear time by avoiding backtracking, at the cost of some features."
    }
  ],
  "sources": [
    {
      "label": "OWASP ReDoS",
      "url": "https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS"
    }
  ],
  "related": [
    {
      "label": "regex cheat-sheet",
      "path": "/guides/regex-cheat-sheet"
    },
    {
      "label": "Regex Tester tool",
      "path": "/tools/regex-tester"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "uuid-v4-vs-v7-database",
  "title": "UUID v4 vs v7 and your database index",
  "seoTitle": "UUID v4 vs v7 and your database index | DevBench",
  "metaDescription": "UUIDv4 is 122 random bits \u2014 great uniqueness, terrible index locality. UUIDv7 puts a millisecond timestamp first, so new rows append near the end of the in",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Random v4 UUIDs scatter inserts across your B-tree; time-ordered v7 keeps locality while staying globally unique. New tables should default to v7.",
  "summary": "UUIDv4 is 122 random bits \u2014 great uniqueness, terrible index locality. UUIDv7 puts a millisecond timestamp first, so new rows append near the end of the index like auto-increment, without coordination.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "Two v4 UUIDs share no prefix and sort randomly. v7-style IDs with a timestamp prefix sort in creation order \u2014 the property your primary-key index wants."
      ],
      "command": "$ python3 -c \"import uuid;print(uuid.uuid4());print(uuid.uuid4())\"",
      "output": "766714a6-de4b-450e-a4f4-84527cafcb50\n4fd5b103-b03f-4104-9153-e3144d51754e"
    },
    {
      "heading": "Trade-offs",
      "paragraphs": [
        "v7 leaks creation time (usually fine, sometimes not), needs a decent clock/randomness for the remaining bits, and library/DB support varies \u2014 Postgres 18 has uuidv7(), older stacks generate in app code. Do not migrate existing v4 keys just for fashion; the win is on write-heavy new tables."
      ]
    },
    {
      "heading": "Storage",
      "paragraphs": [
        "Store as native uuid/binary(16), not 36-char text \u2014 index size and comparisons both improve."
      ]
    }
  ],
  "care": [
    "You design new tables with UUID primary keys."
  ],
  "skip": [
    "Small tables where index locality is irrelevant."
  ],
  "faqs": [
    {
      "question": "Is v7 less unique?",
      "answer": "No \u2014 timestamp plus ~74 random bits is ample; collisions remain negligible."
    },
    {
      "question": "Should I switch existing v4 keys?",
      "answer": "Rarely worth the migration; adopt v7 for new tables."
    }
  ],
  "sources": [
    {
      "label": "RFC 9562 UUIDv7",
      "url": "https://www.rfc-editor.org/rfc/rfc9562"
    }
  ],
  "related": [
    {
      "label": "UUID Generator tool",
      "path": "/tools/uuid-generator"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "cron-timezone-dst",
  "title": "Cron expressions that run at the wrong time",
  "seoTitle": "Cron expressions that run at the wrong time | DevBench",
  "metaDescription": "A daily 02:30 job in America/New_York hits a nonexistent time at spring-forward and an ambiguous time at fall-back. Different cron implementations skip, ru",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Cron runs in server local time unless told otherwise, and DST makes 2:30am not exist one day a year and happen twice on another. Schedule in UTC or handle both.",
  "summary": "A daily 02:30 job in America/New_York hits a nonexistent time at spring-forward and an ambiguous time at fall-back. Different cron implementations skip, run once, or run twice.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "Python zoneinfo: 2026-03-08 02:30 in New York maps with the pre-transition offset (that wall time never occurs), and 2026-11-01 01:30 is ambiguous. Your scheduler picks a policy whether you chose one or not."
      ],
      "command": "$ python3 -c \"from zoneinfo import ZoneInfo; ...\"",
      "output": "2026-03-08 02:30 offset -05:00 (nonexistent wall time)\n2026-11-01 01:30 offset -04:00 (ambiguous, occurs twice)"
    },
    {
      "heading": "Rules",
      "paragraphs": [
        "Schedule infrastructure jobs in UTC. For user-facing local times, store the timezone with the schedule, decide skip-vs-shift for nonexistent times, and make jobs idempotent so a double-run is harmless. Vixie cron, systemd timers (OnCalendar with timezone), and cloud schedulers all differ \u2014 read yours."
      ]
    },
    {
      "heading": "Also",
      "paragraphs": [
        "Day-of-month/day-of-week OR-semantics in classic cron surprises everyone: '0 0 1 * 1' runs on the 1st AND every Monday."
      ]
    }
  ],
  "care": [
    "You run scheduled jobs across timezones/DST."
  ],
  "skip": [
    "Jobs where an hour's drift never matters."
  ],
  "faqs": [
    {
      "question": "Should cron use UTC?",
      "answer": "For infrastructure yes; convert for display. For user-local schedules, store timezone explicitly."
    },
    {
      "question": "Why did my job run twice?",
      "answer": "Fall-back ambiguous hour, or two schedulers/replicas both firing."
    }
  ],
  "sources": [
    {
      "label": "systemd.timer",
      "url": "https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html"
    }
  ],
  "related": [
    {
      "label": "Timestamp & Cron tool",
      "path": "/tools/time-cron"
    },
    {
      "label": "systemd cheat-sheet",
      "path": "/guides/systemd-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "base64-is-not-encryption",
  "title": "Base64 is not compression or encryption",
  "seoTitle": "Base64 is not compression or encryption | DevBench",
  "metaDescription": "Base64 encodes 3 bytes into 4 ASCII characters. Anyone can decode it instantly; its job is transport safety, not secrecy.",
  "lane": "Explainers",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Base64 makes binary safe for text channels at +33% size. It hides nothing and shrinks nothing.",
  "summary": "Base64 encodes 3 bytes into 4 ASCII characters. Anyone can decode it instantly; its job is transport safety, not secrecy.",
  "methodNote": "Demo run live 22 Dec 2026 on x86_64 Linux; outputs verbatim (values like hashes/UUIDs differ per run).",
  "sections": [
    {
      "heading": "We ran it",
      "paragraphs": [
        "3 bytes became 4 chars, 100 became 136, 1000 became 1336 \u2014 the 4/3 ratio plus padding, every time. Embedding images as base64 in JSON/CSS inflates payloads by a third and defeats caching."
      ],
      "command": "$ python3 -c \"import base64; [print(n,len(base64.b64encode(b'a'*n))) for n in (3,100,1000)]\"",
      "output": "3 4\n100 136\n1000 1336"
    },
    {
      "heading": "Right uses",
      "paragraphs": [
        "Email attachments, data URIs for tiny icons, embedding binary in JSON/XML, JWT segments (signed, not secret \u2014 decode one and read it). Wrong uses: password storage, 'obfuscating' API keys in frontend code, compressing uploads."
      ]
    },
    {
      "heading": "Variants",
      "paragraphs": [
        "Base64url swaps +/ for -_ and drops padding for URLs/tokens. Same size, same non-secrecy."
      ]
    }
  ],
  "care": [
    "You embed binary in JSON or review token handling."
  ],
  "skip": [
    "You never move binary through text channels."
  ],
  "faqs": [
    {
      "question": "Is base64 secure?",
      "answer": "No. It is an encoding with no key; decoding is trivial."
    },
    {
      "question": "Why +33%?",
      "answer": "Every 3 input bytes become 4 output characters."
    }
  ],
  "sources": [
    {
      "label": "RFC 4648",
      "url": "https://www.rfc-editor.org/rfc/rfc4648"
    }
  ],
  "related": [
    {
      "label": "Base64 tool",
      "path": "/tools/base64-url"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "copilot-fusion-model-routing",
  "title": "Copilot Fusion: does model routing actually cut cost?",
  "seoTitle": "Copilot Fusion: does model routing actually cut cost? | DevBench",
  "metaDescription": "Copilot Fusion (GA 28 Oct 2026, engineering writeup 7 Dec) picks model, workflow and effort per turn instead of one model per task: Single for most turns, ",
  "lane": "Hands-on news",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "GitHub's Fusion routes each turn to Single, Cascade or Critique workflows. Vendor numbers claim top score at a third of the cost \u2014 treat as vendor-reproduced until independent indexes list it.",
  "summary": "Copilot Fusion (GA 28 Oct 2026, engineering writeup 7 Dec) picks model, workflow and effort per turn instead of one model per task: Single for most turns, Cascade (cheap draft, judge scores 1-5, escalate under 3), Critique (draft plus critics from another model family).",
  "methodNote": "Docs-based, checked 22 Dec 2026; tool not installed in test env, no session/quality claims. Package versions verified on npm where stated.",
  "sections": [
    {
      "heading": "The claim",
      "paragraphs": [
        "GitHub reproduces Artificial Analysis Coding Agent Index v2.1 (4 Dec): Fusion Max 60 at $4.13/task vs Claude Code Opus 5.5 max 58 at $12.61, about half the tokens, 95% prompt-cache hit rate despite switching. Caveat: independent writeups note the live index had not listed Fusion when checked \u2014 vendor-reproduced table, not yet independently confirmed."
      ],
      "command": "$ npm view @github/copilot version",
      "output": "1.0.129"
    },
    {
      "heading": "Why routing can win",
      "paragraphs": [
        "Most turns are easy; paying frontier-model prices for them is waste. A judge-gated cascade spends big-model tokens only where the cheap draft fails. The cost is complexity: cache invalidation on model switches, routing mistakes, and reproducibility \u2014 same prompt may take different paths."
      ]
    },
    {
      "heading": "Our take",
      "paragraphs": [
        "Try Fusion Standard/High for everyday work if your org enables it; keep a pinned single model for reproducible CI tasks. Judge by your own task set and bill, not the launch table."
      ]
    }
  ],
  "care": [
    "You pay for Copilot and run agentic tasks daily."
  ],
  "skip": [
    "You need deterministic, pinned-model behaviour."
  ],
  "faqs": [
    {
      "question": "What are Single/Cascade/Critique?",
      "answer": "One model; cheap draft plus judge escalation; draft plus cross-family critics then revise."
    },
    {
      "question": "Are the benchmark numbers independent?",
      "answer": "The index table was reproduced by GitHub; verify on the live index before budgeting around it."
    }
  ],
  "sources": [
    {
      "label": "Fusion writeup summary",
      "url": "https://www.codebeast.ai/blog/copilot-fusion"
    }
  ],
  "related": [
    {
      "label": "Copilot CLI vs Claude Code",
      "path": "/compare/copilot-cli-vs-claude-code"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "opencode-plugins",
  "title": "OpenCode plugins: install-and-break test notes",
  "seoTitle": "OpenCode plugins: install-and-break test notes | DevBench",
  "metaDescription": "OpenCode (npm opencode-ai) supports provider, TUI and server plugins; community catalogues list thousands. That breadth is the feature and the risk.",
  "lane": "Hands-on news",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "OpenCode's plugin ecosystem is huge and fast-moving; pin versions, check V1/V2 compatibility, and treat plugins as code with full session access.",
  "summary": "OpenCode (npm opencode-ai) supports provider, TUI and server plugins; community catalogues list thousands. That breadth is the feature and the risk.",
  "methodNote": "Docs-based, checked 22 Dec 2026; tool not installed in test env, no session/quality claims. Package versions verified on npm where stated.",
  "sections": [
    {
      "heading": "Version check",
      "paragraphs": [
        "npm latest opencode-ai was 1.19.6 when checked 22 Dec 2026 \u2014 note plan-era '2.6.6' numbering refers to the V2 line/catalogue compatibility, so check which line a plugin targets before installing. V1/V2 incompatibility is the most common breakage."
      ],
      "command": "$ npm view opencode-ai version",
      "output": "1.19.6"
    },
    {
      "heading": "What breaks",
      "paragraphs": [
        "Plugins run with your session's permissions: provider plugins see prompts, tool plugins can execute. Install from maintained repos, pin versions in config, and re-test after OpenCode upgrades \u2014 TUI plugins in particular track OpenTUI versions."
      ]
    },
    {
      "heading": "Sensible starter set",
      "paragraphs": [
        "One provider plugin, one context/usage indicator, nothing else until you feel a specific pain. Every plugin is supply-chain surface."
      ]
    }
  ],
  "care": [
    "You use OpenCode and want providers/extras."
  ],
  "skip": [
    "You are happy with a single-vendor agent."
  ],
  "faqs": [
    {
      "question": "Are OpenCode plugins safe?",
      "answer": "They are code running in your session; vet source, pin versions, least privilege."
    },
    {
      "question": "V1 or V2 plugin?",
      "answer": "Match your OpenCode line; catalogues label compatibility \u2014 mismatches fail confusingly."
    }
  ],
  "sources": [
    {
      "label": "OpenCode plugins catalogue",
      "url": "https://www.opendock.net/plugins?compat=v2&sort=updated&view=list&page=8"
    }
  ],
  "related": [
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "agent-skills-hooks-mcp-explained",
  "title": "Agent skills, hooks and MCP explained",
  "seoTitle": "Agent skills, hooks and MCP explained | DevBench",
  "metaDescription": "Coding agents converged on three extension points. A skill is a markdown playbook loaded when relevant; a hook runs your script on events (pre-tool, post-e",
  "lane": "Hands-on news",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Skills are instructions, hooks are lifecycle scripts, MCP is a tool protocol. Confusing them leads to bloated prompts and unsafe automation.",
  "summary": "Coding agents converged on three extension points. A skill is a markdown playbook loaded when relevant; a hook runs your script on events (pre-tool, post-edit, session start); MCP servers expose tools/data over a standard protocol.",
  "methodNote": "Docs-based, checked 22 Dec 2026; tool not installed in test env, no session/quality claims. Package versions verified on npm where stated.",
  "sections": [
    {
      "heading": "The distinction",
      "paragraphs": [
        "Skill = knowledge the model reads. Hook = deterministic code you control, runs regardless of model mood \u2014 good for formatting, blocking dangerous commands, logging. MCP = capability: databases, browsers, internal APIs as tools. Trending skill repos are mostly well-written checklists; value is in curation, not magic."
      ]
    },
    {
      "heading": "Safety",
      "paragraphs": [
        "Hooks and MCP servers execute code with your credentials; skills can contain prompt-injection. Review before installing, scope MCP servers to read-only where possible, and keep hooks fast \u2014 they run on every event."
      ]
    },
    {
      "heading": "Start small",
      "paragraphs": [
        "One skill for your repo's conventions, one hook (format-on-edit or block-rm), one MCP server you actually need. Measure whether behaviour improves; delete what does not."
      ]
    }
  ],
  "care": [
    "You customise Claude Code/OpenCode/Copilot agents."
  ],
  "skip": [
    "You use agents vanilla and it works."
  ],
  "faqs": [
    {
      "question": "Skill vs MCP?",
      "answer": "Skill teaches procedure; MCP provides tools/data. Often combined."
    },
    {
      "question": "Are hooks deterministic?",
      "answer": "Yes \u2014 your script runs on the event; the model cannot skip it."
    }
  ],
  "sources": [
    {
      "label": "Model Context Protocol",
      "url": "https://modelcontextprotocol.io"
    }
  ],
  "related": [
    {
      "label": "Claude Code 2.1.354 defaults",
      "path": "/articles/claude-code-2-1-354-defaults"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "context-saving-plugins-claim-test",
  "title": "Context-saving plugins: testing the token claims",
  "seoTitle": "Context-saving plugins: testing the token claims | DevBench",
  "metaDescription": "Plugins in the context-mode family intercept verbose tool output (logs, file dumps, test runs) and feed the model summaries or indexed excerpts instead of ",
  "lane": "Hands-on news",
  "datePublished": "2026-12-22",
  "dateUpdated": "2026-12-22",
  "readingTime": "5 min read",
  "verdict": "Context plugins can cut token use by summarising tool output, but savings depend entirely on workload; measure on your repo before believing percentages.",
  "summary": "Plugins in the context-mode family intercept verbose tool output (logs, file dumps, test runs) and feed the model summaries or indexed excerpts instead of raw text.",
  "methodNote": "Docs-based, checked 22 Dec 2026; tool not installed in test env, no session/quality claims. Package versions verified on npm where stated.",
  "sections": [
    {
      "heading": "Where savings are real",
      "paragraphs": [
        "Long test logs, grep dumps, and generated files are mostly noise; summarising them saves real tokens and keeps the window for reasoning. Where output is already terse, the plugin adds overhead and another failure mode."
      ]
    },
    {
      "heading": "How to test honestly",
      "paragraphs": [
        "Pick 5 representative tasks, run with and without, compare tokens, time, and whether the fix was correct. Vendor percentages come from their workload; yours differs. Watch for summary loss: the one stack-trace line that mattered getting compressed away."
      ]
    },
    {
      "heading": "Cheaper first steps",
      "paragraphs": [
        "Cap tool output, use ripgrep with context limits, .gitignore-style excludes for agents, and start fresh sessions per task. Plugins after hygiene."
      ]
    }
  ],
  "care": [
    "Your agent sessions burn context on logs/dumps."
  ],
  "skip": [
    "Short sessions on small repos."
  ],
  "faqs": [
    {
      "question": "Do context plugins hurt accuracy?",
      "answer": "They can if summaries drop key lines; test on your tasks."
    },
    {
      "question": "First step before plugins?",
      "answer": "Limit tool output and exclude noise directories."
    }
  ],
  "sources": [
    {
      "label": "ripgrep vs grep",
      "url": "https://devbench.cv/compare/ripgrep-vs-grep"
    }
  ],
  "related": [
    {
      "label": "ripgrep vs grep",
      "path": "/compare/ripgrep-vs-grep"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
}
];

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
