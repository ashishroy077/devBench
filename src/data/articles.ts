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
    slug: 'bash-pipefail-exit-codes',
    title: 'Your script succeeded. It also failed: bash pipelines hide exit codes without pipefail',
    seoTitle: 'Bash pipefail Explained: Why Pipelines Hide Failures and How to Fix CI | DevBench',
    metaDescription:
      'false | true exits 0 in bash — the pipeline reports only the last command. Verified demo of set -o pipefail, PIPESTATUS, and the CI scripts this silently breaks.',
    lane: 'Explainers',
    datePublished: '2026-12-28',
    dateUpdated: '2026-12-28',
    readingTime: '5 min read',
    verdict:
      'A bash pipeline reports the exit status of its last command only, so a failing download piped into a succeeding unzip looks like success to CI. set -o pipefail makes the pipeline fail if any stage fails. If your build script pipes anything, it needs pipefail — and one grep-shaped exception you must handle deliberately.',
    summary:
      'Every command exits with a status: 0 for success, non-zero for failure. Scripts and CI systems decide pass or fail from that number. But a pipeline — cmd1 | cmd2 | cmd3 — collapses several statuses into one, and bash\u2019s default rule is to report only the last command\u2019s status. So the classic CI line curl -sL https://example.com/tool.tgz | tar xz can fail to download, feed tar an error page or nothing, and still report whatever tar decided. Worse shapes exist: a test runner piped into tee for logging, where tee succeeding turns a red test suite green.',
    methodNote:
      'Verified live on 28 Dec 2026, GNU bash 5.2.21 on Linux x86_64. Outputs below are verbatim from that session.',
    sections: [
      {
        heading: 'We ran it: false | true succeeds',
        paragraphs: [
          'The smallest demonstration fits in one line. false fails, true succeeds, and the pipeline as a whole reports success — because true ran last. Add pipefail and the same pipeline reports failure. Nothing about the commands changed; only the rule for combining their statuses did.',
          'This is not a bash bug. It is the documented POSIX rule, inherited from an era when pipelines were for text and the last stage was the one producing output you cared about. The trouble is that modern scripts use pipelines for downloads, builds and tests, where every stage matters.',
        ],
        command:
          "$ bash -c 'false | true; echo \"without pipefail: $?\"'\n$ bash -c 'set -o pipefail; false | true; echo \"with pipefail: $?\"'",
        output: 'without pipefail: 0\nwith pipefail: 1',
      },
      {
        heading: 'The header every script should start with',
        paragraphs: [
          'The widely used strict-mode header is set -euo pipefail: exit on error (-e), error on unset variables (-u), and pipeline failure if any stage fails (pipefail). Put it directly after the shebang in build, deploy and CI helper scripts. GitHub Actions runs bash steps with pipefail already enabled for its default shell; plain sh, Docker RUN lines and hand-rolled CI scripts generally do not — which is why a script can pass locally in Actions and silently swallow failures in a Dockerfile.',
          'Know the limits before you trust it. set -e does not trigger in several contexts (conditions, parts of && lists, command substitution in some positions), and pipefail reports the last non-zero status, not which stage failed. When you need the individual statuses, bash keeps them in the PIPESTATUS array — read it immediately after the pipeline, because the next command overwrites it.',
        ],
        command: '#!/usr/bin/env bash\nset -euo pipefail',
      },
      {
        heading: 'The grep exception: pipefail\u2019s false alarms',
        paragraphs: [
          'Turning pipefail on in an old script sometimes breaks working lines, and the usual culprit is grep: grep exits 1 when it finds no match, which is information, not failure. A line like grep -c ERROR app.log | tee count.txt under pipefail now fails the script on a clean log. The fix is to say so explicitly — append || true to the grep stage when no-match is acceptable, or test the count in a condition where -e does not apply.',
          'The same applies to diff (exit 1 means files differ), test/[ ], and any command whose non-zero status is part of its normal vocabulary. Audit for those, mark them deliberately, and keep pipefail for everything else. A script that needs three || true annotations is still far safer than one where a failed download looks like a green build.',
        ],
      },
    ],
    care: [
      'You write CI, Docker or deploy scripts with pipelines — downloads, test runners piped to tee, build output piped to a log.',
      'A build went green while an early stage clearly failed in the log.',
      'You copy shell snippets into production scripts without checking their failure behaviour.',
    ],
    skip: [
      'Interactive shell use, where you can see each stage\u2019s output yourself.',
      'Pipelines where an early stage is expected to die by SIGPIPE (for example yes | head) and you have handled that case explicitly.',
    ],
    faqs: [
      {
        question: 'What does set -o pipefail do?',
        answer:
          'It makes a pipeline return a non-zero status if any command in it fails, instead of only reporting the last command\u2019s status. Verified: false | true exits 0 without it and 1 with it.',
      },
      {
        question: 'Does GitHub Actions enable pipefail?',
        answer:
          'For its default bash shell, yes — Actions runs bash with -e and pipefail. Docker RUN lines, plain sh and many other CI executors do not, so set it explicitly in scripts that must behave the same everywhere.',
      },
      {
        question: 'How do I see which pipeline stage failed?',
        answer:
          'Read the PIPESTATUS array immediately after the pipeline; it holds each stage\u2019s exit status in order. Any intervening command overwrites it.',
      },
      {
        question: 'Why did pipefail break my grep line?',
        answer:
          'grep exits 1 on no match, and pipefail now propagates that as pipeline failure. Append || true to the grep stage when no-match is an acceptable outcome.',
      },
    ],
    sources: [
      { label: 'GNU Bash manual: Pipelines and pipefail', url: 'https://www.gnu.org/software/bash/manual/bash.html' },
    ],
    related: [
      { label: 'jq vs Python comparison', path: '/compare/jq-vs-python-json' },
      { label: 'ripgrep vs grep comparison', path: '/compare/ripgrep-vs-grep' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
  {
    slug: 'json-integer-precision-javascript',
    title: 'JSON IDs that change value in JavaScript: 9007199254740993 becomes ...992',
    seoTitle: 'JSON Integer Precision in JavaScript: MAX_SAFE_INTEGER and Big IDs | DevBench',
    metaDescription:
      'We parsed {"id": 9007199254740993} in Node and Python: JavaScript silently rounded it to 9007199254740992, Python kept it exact. Why big IDs must travel as strings.',
    lane: 'Explainers',
    datePublished: '2026-12-28',
    dateUpdated: '2026-12-28',
    readingTime: '5 min read',
    verdict:
      'JavaScript numbers are 64-bit floats, so integers above 2^53-1 cannot all be represented — JSON.parse silently rounds them. If your API emits 64-bit IDs as JSON numbers, JavaScript clients will corrupt some of them without any error. Send big IDs as strings.',
    summary:
      'JSON itself places no limit on integer size, and backends in Python, Go or Java happily emit 64-bit IDs. The corruption happens at parse time in JavaScript: every number becomes an IEEE 754 double, which has 53 bits of integer precision. Above Number.MAX_SAFE_INTEGER (9007199254740991), adjacent integers blur together — two different IDs can parse to the same value, and the ID you send back to the API is not the ID you received. No exception, no warning; the value is just quietly wrong.',
    methodNote:
      'Verified live on 28 Dec 2026: Node (JSON.parse) and Python 3.12.3 (json.loads) on Linux x86_64, same input string. Outputs below are verbatim from that session.',
    sections: [
      {
        heading: 'We ran it: same JSON, two answers',
        paragraphs: [
          'Python parsed the ID exactly, because Python integers have arbitrary precision. Node rounded it down by one. The equality check is the chilling part: in JavaScript, 9007199254740993 === 9007199254740992 is true, so deduplication, caching and Map keys built on such IDs merge distinct records.',
          'This is the same floating-point representation behind 0.1 + 0.2 \u2260 0.3, applied to integers: a double spends its bits on a 53-bit significand, so beyond 2^53 the gap between representable numbers exceeds 1 and odd integers simply have no representation.',
        ],
        command:
          '$ node -e "console.log(JSON.parse(\'{\\"id\\": 9007199254740993}\')); console.log(Number.MAX_SAFE_INTEGER); console.log(9007199254740993 === 9007199254740992)"\n$ python3 -c "import json; print(json.loads(\'{\\"id\\": 9007199254740993}\'))"',
        output: '{ id: 9007199254740992 }\n9007199254740991\ntrue\n{\'id\': 9007199254740993}',
      },
      {
        heading: 'Where this bites in real systems',
        paragraphs: [
          'Snowflake-style IDs (timestamp plus sequence packed into 64 bits) cross the safe-integer boundary by design, which is why large platforms serialise them as strings in JSON APIs. The failure mode is nasty because it is data-dependent: small IDs in development and staging work perfectly, and corruption begins only when production IDs grow past 9 quadrillion — by which point the wrong values may already be stored in client caches, analytics and support tickets.',
          'Timestamps in nanoseconds, file sizes, and monetary amounts in minor units are the other usual suspects. Any integer that can exceed about 9e15, or that you never do arithmetic on, does not belong in a JSON number destined for JavaScript.',
        ],
      },
      {
        heading: 'The fixes',
        paragraphs: [
          'For APIs: serialise 64-bit IDs as strings, and accept them back as strings. It costs nothing — IDs are opaque identifiers, not quantities — and every client language handles them exactly. For JavaScript code that must compute with big integers, BigInt exists, but JSON.parse does not produce BigInts; you need a custom parser or a reviver that knows which fields are big, which only works if the raw text reaches you unparsed.',
          'For debugging: if an ID looks suspiciously round in the browser, compare it with the raw response body before blaming the backend. Our JSON Formatter tool runs entirely in your browser, so pasting a response there shows you exactly what JavaScript\u2019s parser makes of it — which, for big IDs, is precisely the problem demonstrated above.',
        ],
      },
    ],
    care: [
      'Your API emits 64-bit or snowflake IDs and any client is JavaScript or TypeScript.',
      'IDs, timestamps or amounts in the frontend differ by small amounts from the backend.',
      'You deduplicate or key caches by numeric ID in JavaScript.',
    ],
    skip: [
      'All your integers stay well below 9 quadrillion and always will — small auto-increment IDs are safe as numbers.',
      'No JavaScript consumer exists and every client parses integers exactly.',
    ],
    faqs: [
      {
        question: 'What is Number.MAX_SAFE_INTEGER?',
        answer:
          '9007199254740991 (2^53-1): the largest integer JavaScript can represent exactly along with its neighbours. Above it, some integers round to a nearby representable value — we verified 9007199254740993 parsing to 9007199254740992.',
      },
      {
        question: 'Does JSON itself limit integer size?',
        answer:
          'No. JSON numbers are arbitrary-precision text; the limit is in the parser. Python parsed our test ID exactly while Node rounded it.',
      },
      {
        question: 'Should IDs be strings in JSON APIs?',
        answer:
          '64-bit IDs, yes. They are opaque identifiers, and strings survive every client exactly. Small sequential IDs are safe as numbers.',
      },
      {
        question: 'Does BigInt fix JSON.parse?',
        answer:
          'Not by itself — JSON.parse never returns BigInt. You need the field sent as a string, or a custom parser/reviver that converts known big-integer fields from the raw text.',
      },
    ],
    sources: [
      { label: 'MDN: Number.MAX_SAFE_INTEGER', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER' },
      { label: 'RFC 8259: The JSON Data Interchange Format', url: 'https://www.rfc-editor.org/rfc/rfc8259' },
    ],
    related: [
      { label: 'JSON Formatter tool', path: '/tools/json-formatter' },
      { label: 'Why 0.1 + 0.2 \u2260 0.3', path: '/articles/why-0-1-plus-0-2-is-not-0-3' },
      { label: 'jq vs Python comparison', path: '/compare/jq-vs-python-json' },
      { label: 'All Articles', path: '/articles' },
    ],
  },

  {
    slug: 'reverse-api-engineer-website-to-api-client',
    title: 'reverse-api-engineer: turn a website into an API client — and mind the HAR',
    seoTitle: 'reverse-api-engineer Explained: Website Traffic to Typed API Client | DevBench',
    metaDescription:
      'reverse-api-engineer (~12k+ stars, checked 27 Dec 2026) captures browser traffic as HAR and has a model write a typed API client. uv install, modes, HAR/ToS caveats.',
    lane: 'Hands-on news',
    datePublished: '2026-12-27',
    dateUpdated: '2026-12-27',
    readingTime: '6 min read',
    verdict:
      'The right shape for sites with no public API: pay a model once to find the JSON endpoints the page already calls, then keep ordinary code. The catch is not the generation — it is that the capture contains your session cookies and tokens, and the site never promised you that API.',
    summary:
      'reverse-api-engineer (rae) automates the DevTools ritual: open the Network tab, find the XHR call returning the JSON you want, copy it as cURL, slowly turn it into a script. You give it a URL and a goal, a browser visits the site, the traffic is recorded to a HAR file, and your configured model writes a working client — Python, JavaScript, TypeScript, Go, Java, C#, PHP, Ruby, C or PowerShell — for the endpoints the site actually uses. It was trending on GitHub in late December 2026, at roughly 12,000+ stars when we checked on 27 Dec 2026; treat any star count as a dated snapshot, not a quality score.',
    methodNote:
      'Package- and docs-based, checked 27 Dec 2026. We verified the PyPI 0.19.0 wheel locally (MIT licence, Python >=3.11, reverse-api-engineer entry point, install and mode commands from the packaged README). uv is not installed in our test environment and we ran no capture and no model session, so there are no timings or generated-client quality claims here — install, modes and caveats only.',
    sections: [
      {
        heading: 'Install: one uv command, plus a model',
        paragraphs: [
          'The recommended install is a single uv tool command; pip works too. Agent mode (the default) captures through Node.js browser tooling — Playwright or Chrome DevTools MCP servers, or the Vercel agent-browser CLI — and needs no extra Python packages. Manual mode, where you drive a local Playwright browser yourself, ships in the optional [manual] extra plus a Chromium download.',
          'Two requirements the star count does not tell you: it needs Python 3.11 or newer, and it does nothing useful without a model backend (Claude by default, with other coding-agent backends and local Ollama among the options in the 0.19.0 docs). Budget for that subscription or API key before you budget for the tool. Platform note from the README: the cryptography dependency no longer supports Intel macOS or 32-bit Windows — use Linux, Apple Silicon macOS, or 64-bit Windows.',
        ],
        command:
          '$ uv tool install reverse-api-engineer   # or: pip install reverse-api-engineer\n$ reverse-api-engineer                    # full-screen session; describe the goal\n# manual mode instead:\n$ uv tool install "reverse-api-engineer[manual]"\n$ playwright install chromium\n# let your coding agent drive it:\n$ npx skills add kalil0321/reverse-api-engineer',
      },
      {
        heading: 'Three modes, and the provider choice matters',
        paragraphs: [
          'Cycle modes with Shift+Tab. Manual: you drive the browser, the model generates the client from captured traffic. Agent: an AI agent drives the capture autonomously. Engineer: re-run generation on a previous capture with `engineer <run_id>` — no new browsing, which is how you regenerate a client when the site changes underneath it.',
          'Inside agent mode, the provider decides what you keep. chrome-mcp (the default for new configs) drives your real Chrome, so existing logins and cookies come along — but it saves no HAR file, so those runs cannot be re-engineered later. The auto provider (Playwright MCP) records a HAR and needs no Chrome setup, which makes it the better default for repeatable work. Scriptable forms exist too: `reverse-api-engineer agent --prompt "..." --url <url> --json`, plus list/show/run subcommands that pipe cleanly to jq.',
        ],
      },
      {
        heading: 'The HAR is a credential file. Treat it like one.',
        paragraphs: [
          'A HAR recording is not a sanitised log — it holds the requests your browser actually made, including session cookies, Authorization headers and tokens for every site in that window. Anyone with the file can replay those requests as you until the session expires. So: never commit captures or the generated scripts folder to git (captured credentials belong in the .env beside the client, and that .env stays out of version control), do not attach a HAR to a bug report, and prefer a throwaway browser profile for manual captures instead of your daily-driver Chrome.',
          'For sensitive captures, 0.19.0 adds isolated engineer runs (`--isolated`): the tool reduces the HAR to structure — methods, routes, header/cookie/field names, value types — replaces credentials and personal values, and sends that to a model on your local Ollama, with no fallback to a hosted model. That narrows exposure; it does not erase it, and the README itself warns that names embedded in URL paths or JSON keys can still reach the model. Generated code also runs locally while the agent tests it — read it before you execute it, same as any code a model wrote for you.',
        ],
      },
      {
        heading: 'Terms, bot detection, and APIs that change without notice',
        paragraphs: [
          'Reverse-engineering a private endpoint is a terms-of-service question before it is a technical one. A one-off pull of your own account data and a client polling someone else\'s undocumented endpoint every five minutes are very different risks, and the tool will not make that judgement for you. Check the site\'s terms and robots rules, keep request rates human, and prefer the official API when one exists — it comes with versioning, auth and someone to complain to.',
          'Expect breakage either way. Private endpoints change without notice, so the generated client is a snapshot of capture day; keeping the HAR (auto/manual providers) is what lets engineer mode regenerate it. Sites with aggressive bot detection may block capture or demand manual interaction — the project says so itself. When it works, though, the output is the durable kind of artefact: a typed client, example usage and README in ./scripts/, not a scraper that pays a model on every run.',
        ],
      },
    ],
    care: [
      'You need data from a site with no public API — job boards, vendor portals, UI-only dashboards — and want code, not a per-run model bill.',
      'You already pay for a coding-agent model and can point rae at it.',
      'You can keep captures and .env files out of git and review generated code before running it.',
    ],
    skip: [
      'An official API exists — use it; it will outlive any captured endpoint.',
      'You have no model subscription or key; there is no useful no-model path.',
      'You would be scraping at scale against a site\'s terms, or capturing sessions you cannot afford to leak.',
    ],
    faqs: [
      {
        question: 'How do I install reverse-api-engineer?',
        answer:
          'uv tool install reverse-api-engineer (or pip install reverse-api-engineer), on Python 3.11+. Manual mode needs the [manual] extra plus playwright install chromium; agent mode uses Node.js browser tooling.',
      },
      {
        question: 'What is the difference between manual, agent and engineer modes?',
        answer:
          'Manual: you drive the browser. Agent: an AI agent drives the capture. Engineer: regenerate the client from a previous HAR capture (engineer <run_id>) without browsing again — which requires a provider that saved a HAR, so not chrome-mcp runs.',
      },
      {
        question: 'Is it safe to share the HAR file?',
        answer:
          'No. A HAR contains session cookies and tokens; treat it like a password file. Keep captures and generated .env files out of git, and consider isolated mode with a local model for sensitive sites.',
      },
      {
        question: 'Is reverse-engineering a website API allowed?',
        answer:
          'It depends on the site\'s terms, your jurisdiction and what you do with the data. The tool does not decide this for you — check the terms, respect robots rules and rate limits, and prefer an official API when one exists.',
      },
    ],
    sources: [
      { label: 'kalil0321/reverse-api-engineer on GitHub', url: 'https://github.com/kalil0321/reverse-api-engineer' },
      { label: 'reverse-api-engineer on PyPI', url: 'https://pypi.org/project/reverse-api-engineer/' },
      { label: 'uv tool install docs', url: 'https://docs.astral.sh/uv/concepts/tools/' },
    ],
    related: [
      { label: 'reverse-api-engineer repo explainer', path: '/repos/reverse-api-engineer' },
      { label: 'uv repo explainer', path: '/repos/uv' },
      { label: 'JSON Formatter tool', path: '/tools/json-formatter' },
      { label: 'JWT Decoder tool', path: '/tools/jwt-decoder' },
      { label: 'curl cheat-sheet', path: '/guides/curl-cheat-sheet' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
  {
    slug: 'git-worktrees-parallel-ai-agents',
    title: 'Git worktrees: run parallel AI coding agents without them stepping on each other',
    seoTitle: 'Git Worktrees for Parallel AI Coding Agents: add, list, remove, prune | DevBench',
    metaDescription:
      'git worktree gives parallel AI agents separate directories and branches in one repo. Verified add/list/remove/prune, the branch-lock rule, and safe cleanup.',
    lane: 'Explainers',
    datePublished: '2026-12-27',
    dateUpdated: '2026-12-27',
    readingTime: '6 min read',
    verdict:
      'If you run more than one coding agent — or one agent plus yourself — on the same repo, worktrees are the clean isolation boundary Git already ships. Each agent gets its own directory and branch; the object database, refs and stash stay shared, which is both the point and the caveat.',
    summary:
      'Branch-switching in a single checkout is where parallel agents collide: uncommitted edits, half-finished builds and node_modules all belong to whoever switched last. git worktree gives one repository several working directories, each checked out on its own branch, all sharing the same .git object store. No second clone, no stash dance, no agent reformatting files another agent is mid-edit on.',
    methodNote:
      'Verified live on 27 Dec 2026 in a throwaway repository, git 2.43.0 on Linux x86_64. Outputs below are verbatim from that run; commit hashes and paths will differ on your machine.',
    sections: [
      {
        heading: 'We ran it: two agents, two directories, one repo',
        paragraphs: [
          'From the main checkout, `git worktree add <path> -b <branch>` creates a sibling directory on a brand-new branch. We added agent-a and agent-b, committed a change inside agent-a, and `git worktree list` showed all three checkouts with their branches — the main repo untouched on main, each agent isolated in its own tree. Point each agent process at its own directory and they can edit, build and test concurrently.',
          'Use a naming convention you will still understand in a month: ../repo-agent-a, or a .worktrees/ folder beside the repo, with branches like agent/feature-a. One directory per task, not per agent — when the task merges, the worktree goes away and the branch history stays.',
        ],
        command:
          '$ git worktree add ../agent-a -b agent/feature-a\n$ git worktree add ../agent-b -b agent/feature-b\n$ git worktree list',
        output:
          'Preparing worktree (new branch \'agent/feature-a\')\nHEAD is now at 07f0934 init\nPreparing worktree (new branch \'agent/feature-b\')\nHEAD is now at 07f0934 init\n/tmp/wt-demo/repo     07f0934 [main]\n/tmp/wt-demo/agent-a  07f0934 [agent/feature-a]\n/tmp/wt-demo/agent-b  07f0934 [agent/feature-b]',
      },
      {
        heading: 'The branch lock: one branch, one worktree',
        paragraphs: [
          'Git refuses to check out the same branch in two worktrees — verified below, exit code 128. That is a feature: two agents committing to one branch from two directories would diverge HEADs and corrupt each other\'s index. The rule forces the workflow you want anyway — one branch per agent task, merged back through your normal review path.',
          'Need a read-only look at a commit without a branch? `git worktree add --detach <path> <commit>` gives a detached-HEAD checkout. And if a worktree lives on a removable drive or a long-running agent is using it, `git worktree lock --reason "..." <path>` stops prune and remove from touching it until you unlock — we verified remove refuses a locked tree even with --force.',
        ],
        command: '$ git worktree add ../dup main',
        output: "Preparing worktree (checking out 'main')\nfatal: 'main' is already used by worktree at '/tmp/wt-demo/repo'",
      },
      {
        heading: 'Cleanup: remove, prune, and the dirty-tree guard',
        paragraphs: [
          'Finished with a task? `git worktree remove <path>` deletes the directory and its registration; the branch itself survives for merging or inspection — in our run both agent branches were still listed after their worktrees were gone. Remove refuses a tree with modified or untracked files (`fatal: ... contains modified or untracked files, use --force to delete it`), which is your last chance to notice an agent left uncommitted work behind. Check `git -C <path> status` before forcing anything.',
          'If a directory was deleted by hand (rm -rf, a cleaned-up temp folder), the registration lingers and `git worktree list` marks it prunable. `git worktree prune -v` clears those stale entries — verified: it reported removing the registration whose gitdir pointed at a non-existent location, and left live worktrees alone. Prune only forgets registrations; it never deletes branches or commits.',
        ],
        command:
          '$ git worktree remove ../agent-b\n$ rm -rf ../agent-a        # deleted by hand: registration now stale\n$ git worktree list\n$ git worktree prune -v\n$ git worktree list',
        output:
          '/tmp/wt-demo/repo     07f0934 [main]\n/tmp/wt-demo/agent-a  5f87d7e [agent/feature-a] prunable\nRemoving worktrees/agent-a: gitdir file points to non-existent location\n/tmp/wt-demo/repo     07f0934 [main]',
      },
      {
        heading: 'What is shared, what is not — the honest caveats',
        paragraphs: [
          'Shared across worktrees: the object database, all branches and tags, the stash, and repo config. An agent can see (and, if you let it, reset) another agent\'s branch. Not shared: the index, HEAD, and every untracked or ignored file — so each worktree needs its own dependency install (node_modules, .venv), its own .env, and its own dev-server port. Budget disk and install time per worktree; for heavy monorepos that, not Git, is the real cost.',
          'Merging is unchanged: review each agent branch like any other, merge or rebase onto main from the main checkout, then remove the worktree. Conflicts surface at merge time in one place, instead of as two agents silently overwriting the same file all afternoon. That trade — a little setup per task for zero mid-task collisions — is why worktrees have become the default answer for parallel agent setups.',
        ],
      },
    ],
    care: [
      'You run two or more AI coding agents (or an agent plus yourself) on the same repository.',
      'You keep stashing or branch-switching mid-task to review, hotfix, or test something else.',
      'Your agents currently share one checkout and overwrite each other\'s uncommitted edits.',
    ],
    skip: [
      'Solo work on one branch at a time — a plain checkout is simpler.',
      'Huge monorepos where a full dependency install per worktree costs more than the collisions do; try one extra worktree first.',
    ],
    faqs: [
      {
        question: 'Can two worktrees use the same branch?',
        answer:
          'No — Git refuses with "fatal: \'<branch>\' is already used by worktree at ...". One branch per worktree; use --detach for a branchless checkout of a commit.',
      },
      {
        question: 'Does removing a worktree delete the branch?',
        answer:
          'No. git worktree remove deletes the directory and registration only; the branch and its commits remain until you delete the branch yourself.',
      },
      {
        question: 'What does git worktree prune do?',
        answer:
          'It forgets registrations whose directories were deleted by hand (shown as prunable in git worktree list). It does not delete branches, commits, or live worktrees.',
      },
      {
        question: 'Are node_modules and .env shared between worktrees?',
        answer:
          'No. Untracked and ignored files are per-worktree, so each needs its own install, .env and port. Objects, branches, tags and the stash are shared.',
      },
    ],
    sources: [
      { label: 'git-worktree documentation', url: 'https://git-scm.com/docs/git-worktree' },
    ],
    related: [
      { label: 'git cheat-sheet', path: '/guides/git-cheat-sheet' },
      { label: 'What Git actually stores', path: '/articles/what-git-actually-stores' },
      { label: 'lazygit repo explainer', path: '/repos/lazygit' },
      { label: 'Text Diff tool', path: '/tools/text-diff' },
      { label: 'All Articles', path: '/articles' },
    ],
  },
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
},
{
  "slug": "git-reflog-recover-lost-commit",
  "title": "You reset --hard. Your commit is probably still there: recovering work with git reflog",
  "seoTitle": "Recover a Lost Commit with git reflog After reset --hard | DevBench",
  "metaDescription": "git reset --hard moved HEAD, it did not erase the commit. Verified demo: find the lost commit in git reflog and restore it with reset or cherry-pick before garbage collection.",
  "lane": "Explainers",
  "datePublished": "2026-12-31",
  "dateUpdated": "2026-12-31",
  "readingTime": "5 min read",
  "verdict": "A hard reset moves your branch pointer; the commit object usually still exists in the repository and git reflog remembers where HEAD has been. Find the lost hash in the reflog, inspect it, then reset or cherry-pick it back. Act within weeks, not months: unreachable objects are eventually garbage-collected.",
  "summary": "The panic moment is familiar: git reset --hard HEAD~1, the terminal scrolls, and an afternoon of work seems gone. But git almost never deletes objects immediately. Commits are content-addressed objects in .git/objects; resetting only moves the branch ref to an older commit. The newer commit becomes unreachable from any branch, yet it remains on disk, and the reflog \u2014 git's local journal of where HEAD and branch tips have pointed \u2014 still names its hash. Recovery is therefore a lookup, not a rescue operation, as long as you act before git gc prunes unreachable objects (by default, reflog entries expire after 90 days and unreachable objects after about two weeks).",
  "methodNote": "Verified live on 31 Dec 2026 in a throwaway repository: two commits, reset --hard HEAD~1, then git reflog listed the lost commit hash exactly as shown below (hashes will differ on your machine).",
  "sections": [
    {
      "heading": "We ran it: reset, then reflog still knows",
      "paragraphs": [
        "In a fresh repository we committed twice, then reset hard to the first commit. git log now shows only one commit \u2014 the second looks deleted. git reflog tells the real story: HEAD@{0} is the reset, and HEAD@{1} is the 'lost' second commit, hash and message intact. That hash is all you need.",
        "Note what the reflog is not: it is local to your clone, never pushed, and it records ref movements, not file contents. It also only helps for work that was committed (or at least staged into the index, which writes blob objects). Uncommitted changes destroyed by reset --hard or checkout are genuinely gone, which is why committing early \u2014 even messily, on a scratch branch \u2014 is the cheapest insurance in git."
      ],
      "command": "$ git log --oneline\nfa88c20 second\n44fe848 first\n$ git reset --hard HEAD~1\n$ git log --oneline\n44fe848 first\n$ git reflog\n44fe848 HEAD@{0}: reset: moving to HEAD~1\nfa88c20 HEAD@{1}: commit: second\n44fe848 HEAD@{2}: commit (initial): first"
    },
    {
      "heading": "Restore it: inspect first, then choose reset or cherry-pick",
      "paragraphs": [
        "Do not reset blindly to a hash you have not looked at. git show <hash> displays the commit and its diff; git diff HEAD <hash> shows what restoring would change relative to where you are. If the lost commit is exactly the tip you want back and nothing newer matters, git reset --hard <hash> moves the branch there. If you have since made other commits you want to keep, git cherry-pick <hash> replays the lost change on top instead. A third option, git branch rescue <hash>, parks the commit on a named branch so it can never be garbage-collected while you decide \u2014 often the calmest first move.",
        "The same trick recovers deleted branches: deleting a branch deletes a ref, not its commits, and the reflog of HEAD usually contains the branch tip. git reflog show <branch> may also survive for a while. If the hash is unknown, git fsck --lost-found lists dangling objects, though sorting real commits from noise there takes patience."
      ],
      "command": "$ git show fa88c20 --stat\n$ git branch rescue fa88c20   # safest: pin it first\n$ git cherry-pick fa88c20     # or replay it onto current HEAD"
    },
    {
      "heading": "The clock: reflog expiry and garbage collection",
      "paragraphs": [
        "Recovery has a deadline. Reflog entries expire after 90 days by default (gc.reflogExpire), unreachable reflog entries after 30 days, and git gc prunes unreachable objects older than two weeks (gc.pruneExpire). Routine commands can trigger auto-gc, so 'I will recover it next month' is how recoverable commits become unrecoverable. Pin anything you might want with a branch or tag immediately; a ref makes the object reachable and immune to pruning.",
        "Prevention beats recovery. Commit before risky operations, use git stash or a scratch branch instead of reset --hard on uncommitted work, and prefer git reset --soft or --mixed when you only want to undo the commit, not the changes. And remember the reflog is per-clone: it cannot help a teammate, and a fresh clone has no memory of your lost commit."
      ]
    }
  ],
  "care": [
    "You ran reset --hard, rebase or branch -D and a commit vanished from git log.",
    "You need to undo a bad rebase and return to the pre-rebase tip.",
    "You deleted a branch whose tip was never pushed."
  ],
  "skip": [
    "The work was never committed or staged \u2014 reflog cannot recover uncommitted file contents.",
    "The commit was pushed and exists on the remote; just fetch it."
  ],
  "faqs": [
    {
      "question": "Does git reset --hard delete commits?",
      "answer": "No. It moves the branch pointer and overwrites the working tree. The commit object remains in .git/objects and git reflog still lists its hash until expiry and garbage collection prune it."
    },
    {
      "question": "How long do I have to recover a lost commit?",
      "answer": "By default reflog entries expire after 90 days and unreachable objects are pruned after about two weeks by git gc. Pin the hash with git branch rescue <hash> immediately to stop the clock."
    },
    {
      "question": "Can reflog recover uncommitted changes?",
      "answer": "No. Reflog tracks ref movements, so only committed work (or staged blobs) exists as objects. Uncommitted changes overwritten by reset --hard are gone."
    },
    {
      "question": "Is the reflog pushed to the remote?",
      "answer": "No, it is local to your clone. A fresh clone or a teammate's machine has no record of your lost commit."
    }
  ],
  "sources": [
    {
      "label": "git-reflog documentation",
      "url": "https://git-scm.com/docs/git-reflog"
    }
  ],
  "related": [
    {
      "label": "What git actually stores",
      "path": "/articles/what-git-actually-stores"
    },
    {
      "label": "Git cheat-sheet",
      "path": "/guides/git-cheat-sheet"
    },
    {
      "label": "All Articles",
      "path": "/articles"
    }
  ]
},
{
  "slug": "curl-fail-http-errors-ci",
  "title": "curl succeeded. The server said 404: why CI scripts need curl -f",
  "seoTitle": "curl -f Explained: HTTP Errors Exit 0 Without --fail | DevBench",
  "metaDescription": "Verified: curl to a 404 URL exits 0, so CI goes green on a missing file. curl -f exits 22 on HTTP errors. Plus -sS, retries, and checking status codes explicitly.",
  "lane": "Explainers",
  "datePublished": "2026-12-31",
  "dateUpdated": "2026-12-31",
  "readingTime": "4 min read",
  "verdict": "curl reports transport success, not HTTP success: a 404 or 500 response still exits 0 unless you pass -f/--fail, which makes HTTP errors exit 22. Every download or health-check in CI should use curl -fsS \u2014 and a retry policy that does not retry a permanent 404 forever.",
  "summary": "A deploy script downloads a release artifact, the URL is wrong, the server returns 404 with an HTML error page, and the script cheerfully saves that error page as tool.tgz and continues. This happens because curl's exit code answers 'did the transfer complete?', not 'did the server say yes?'. An HTTP error status is still a completed transfer with a body. The -f flag changes the contract: on HTTP 400 or above, curl fails with exit code 22 and does not save the error body as your file. It is one character that separates a red build from a silently corrupted artifact.",
  "methodNote": "Verified live on 31 Dec 2026 against a local HTTP server returning 404: plain curl exited 0 and printed 404; curl -sf exited 22 with no body saved.",
  "sections": [
    {
      "heading": "We ran it: 404 exits 0, -f exits 22",
      "paragraphs": [
        "Against a local server, requesting a missing path with plain curl prints the 404 status when asked, but the exit code is 0 \u2014 success, as far as your script's set -e is concerned. Adding -f flips the result: exit 22, no output body. In a pipeline or an && chain, that is the difference between stopping and shipping an error page.",
        "Pair -f with -sS: -s silences the progress meter that pollutes CI logs, while -S re-enables error messages so failures still explain themselves. The combination curl -fsSL (add -L to follow redirects, common for release downloads) is the header most download lines should start with. Note that -f suppresses the response body on error, which can hide a useful API error message; for API calls where you need the body, capture the status code explicitly instead."
      ],
      "command": "$ curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:45069/nope; echo \" exit=$?\"\n404 exit=0\n$ curl -sf http://127.0.0.1:45069/nope; echo \"exit=$?\"\nexit=22"
    },
    {
      "heading": "When you need the body: check the status code yourself",
      "paragraphs": [
        "For APIs, the error body often contains the actual diagnosis, so failing fast with -f throws away evidence. The explicit pattern captures the status with -w '%{http_code}', saves the body to a file, and branches on the code: 2xx proceed, 429 or 5xx retry with backoff, other 4xx fail immediately with the body printed to the log. This also lets you treat specific codes as success \u2014 a health check that accepts 200 or 204, or an idempotent create that tolerates 409.",
        "Retries deserve the same care. curl --retry 3 retries transient failures, and --retry-all-errors extends that to HTTP errors, but retrying a 404 or 401 only delays the inevitable and can hammer a struggling service. Retry on connection errors, timeouts, 429 and 5xx; fail fast on other 4xx. Add --max-time so a hung connection cannot hang the pipeline, and --connect-timeout so DNS or routing problems surface quickly."
      ],
      "command": "code=$(curl -sS -o response.json -w '%{http_code}' \"$URL\")\ncase \"$code\" in\n  2*) echo \"ok\" ;;\n  429|5*) echo \"retry later: $code\"; cat response.json; exit 1 ;;\n  *) echo \"failed: $code\"; cat response.json; exit 1 ;;\nesac"
    },
    {
      "heading": "Downloads: fail, verify, then unpack",
      "paragraphs": [
        "For artifacts, -f is necessary but not sufficient. Download to a temporary file, verify a checksum or signature when the publisher provides one, and only then move it into place \u2014 so a truncated or substituted file never reaches the unpack step. If the checksum mismatches, the script should stop with the mismatch printed, not fall back to whatever partial file exists. These three habits \u2014 curl -fsSL, checksum verification, atomic move \u2014 prevent the entire class of 'CI installed an HTML error page' incidents."
      ]
    }
  ],
  "care": [
    "Your CI or Docker build downloads tools, artifacts or configs with curl.",
    "A script went green while the server returned 404 or 500.",
    "You health-check a service from a shell script."
  ],
  "skip": [
    "Interactive browsing of an API where you want to read error bodies \u2014 use -i or capture the status code instead.",
    "Cases where a 4xx is an expected answer you handle explicitly."
  ],
  "faqs": [
    {
      "question": "Why does curl exit 0 on a 404?",
      "answer": "curl's exit code reports whether the transfer completed. An HTTP error is a completed transfer with a body, so without -f/--fail it exits 0. Verified locally: 404 exited 0, curl -sf exited 22."
    },
    {
      "question": "What does curl -fsSL mean?",
      "answer": "-f fail on HTTP errors, -s silent progress, -S still show error messages, -L follow redirects. It is the standard header for download lines in scripts."
    },
    {
      "question": "How do I see the error body and still fail?",
      "answer": "Capture the status with -w '%{http_code}', save the body with -o, and branch on the code in your script, printing the body before exiting non-zero."
    },
    {
      "question": "Should I retry curl on HTTP errors?",
      "answer": "Retry transient cases \u2014 connection errors, timeouts, 429 and 5xx \u2014 with backoff and --max-time. Fail fast on other 4xx such as 404 or 401, which retrying will not fix."
    }
  ],
  "sources": [
    {
      "label": "curl manual: -f/--fail",
      "url": "https://curl.se/docs/manpage.html"
    }
  ],
  "related": [
    {
      "label": "Bash pipefail: pipelines hide failures",
      "path": "/articles/bash-pipefail-exit-codes"
    },
    {
      "label": "HTTP status codes and retries",
      "path": "/articles/http-status-codes-retry"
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
