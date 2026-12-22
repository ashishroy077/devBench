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
];

export function getArticleBySlug(slug: string): ArticleEntry | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}
