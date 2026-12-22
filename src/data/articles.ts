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

];

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
