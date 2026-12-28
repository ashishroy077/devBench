import type { ComparisonEntry } from '../types/content';

export const COMPARISONS: ComparisonEntry[] = [
  {
    slug: 'jq-vs-python-json',
    title: 'jq vs Python for JSON: Python won our 100k-record test. Use jq anyway — until it hurts.',
    seoTitle: 'jq vs Python for JSON: 100k-Record Benchmark and When to Switch | DevBench',
    metaDescription:
      'jq 1.7 vs Python 3.12.3 on 100,000 JSON records, tested 28 Dec 2026: filter 416.1ms vs 197.8ms, count 310.4ms vs 189.4ms. Verdict, commands, migration path.',
    toolA: 'jq',
    toolB: 'Python (json module)',
    category: 'JSON & Logs',
    batch: 2,
    featured: false,
    lastTested: '28 December 2026',
    benchmarkStatus: 'verified',
    versionsTested: { toolA: 'jq 1.7', toolB: 'Python 3.12.3' },
    machineSpec: 'Linux x86_64, 4 vCPU',
    summary:
      'Tested on a generated 100,000-record JSON array (id, active, score, name): warm cache, 2 warmup + median of 11 runs, result counts verified identical (6,548) between tools.',
    verdict: {
      oneLiner:
        'For one-off JSON questions in a pipeline, jq is still the right tool. Once the logic needs variables, error handling, tests, or a second run, write the Python script — it was also about twice as fast on our 100k-record filter.',
      useAIf:
        'You are inspecting API responses, filtering logs, or gluing shell pipelines together and want the answer in one line with no file to maintain.',
      useBIf:
        'The transform is multi-step, runs on a schedule, needs unit tests or error handling, or processes files large enough that the speed gap matters.',
    },
    benchmarkSummary:
      '100,000-record JSON array generated for this test. Warm cache, 2 warmup + median of 11 runs per command, identical result counts verified. Absolute times will differ on your machine; the ranking is the finding.',
    benchmarkCommentary:
      'Python winning surprises people who assume a dedicated tool must be faster. Both tools spend most of their time parsing the same JSON; Python\u2019s json module is a mature C parser, and the one-liner pays only interpreter startup on top. jq\u2019s advantage was never raw speed on a single filter — it is that the filter is one composable line in a pipeline, with streaming modes for inputs too large to load whole. Note the honest caveat: our Python one-liner loads the entire file into memory. For multi-gigabyte JSON lines, jq --stream or a streaming Python parser is the right shape, and this benchmark does not cover that case.',
    benchmarks: [
      {
        task: 'Filter 100k records (active and score > 90, count = 6,548)',
        toolATime: '416.1 ms',
        toolBTime: '197.8 ms',
        command: "jq '[.[]|select(.active and .score>90)]|length' data.json  # vs  python3 json.load filter",
      },
      {
        task: 'Count 100k records (length)',
        toolATime: '310.4 ms',
        toolBTime: '189.4 ms',
        command: "jq 'length' data.json  # vs  python3 -c json.load + len",
      },
    ],
    quickCommands: {
      toolA: [
        { command: "jq '.[] | select(.active)' data.json", comment: 'filter records' },
        { command: "jq -r '.[].name' data.json", comment: 'raw strings, one per line' },
        { command: "curl -s api.example.com/items | jq '.items | length'", comment: 'inspect an API response in a pipeline' },
      ],
      toolB: [
        { command: "python3 -c \"import json; d=json.load(open('data.json')); print(len(d))\"", comment: 'count records' },
        { command: "python3 -m json.tool data.json", comment: 'pretty-print (built in, no script)' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install jq' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install jq' },
      ],
      toolB: [
        { label: 'Check the Python you already have', platform: 'Cross-platform', command: 'python3 --version' },
      ],
    },
    features: [
      { feature: 'One-line pipeline filter', toolA: 'Yes — designed for it', toolB: 'Possible, painful to read' },
      { feature: 'Multi-step logic, variables, error handling', toolA: 'Limited', toolB: 'Full language' },
      { feature: 'Streaming huge inputs', toolA: 'Yes (--stream, JSON lines)', toolB: 'Not with json.load; needs ijson or line-by-line' },
      { feature: 'Unit-testable, schedulable', toolA: 'Awkward', toolB: 'Yes' },
      { feature: '100k-record filter (our test)', toolA: '416.1 ms', toolB: '197.8 ms' },
    ],
    whenAWins: [
      'Ad-hoc questions: one line, no file, composable with curl, grep and sort.',
      'JSON lines and streaming inputs too large to load into memory whole.',
      'Shared runbooks where the reader should see the whole transform at a glance.',
    ],
    whenBWins: [
      'Anything with branching, retries, writes to a database, or a test suite.',
      'Repeated runs over large files where the roughly 2x filter gap compounds.',
      'Logic a teammate must read in six months — named functions beat a jq program.',
    ],
    migrationPath: [
      { title: 'Keep jq for exploration; note the filter that matters', command: "jq '[.[]|select(.active and .score>90)]|length' data.json" },
      { title: 'Rewrite as a script with the same predicate', command: 'python3 filter.py data.json' },
      { title: 'Verify identical counts on the same input before switching', command: 'diff <(jq -f filter.jq data.json) <(python3 filter.py data.json)' },
    ],
    faqs: [
      {
        question: 'Is jq slower than Python for JSON?',
        answer:
          'On our 100,000-record test (28 Dec 2026, median of 11 warm runs) yes: 416.1ms vs 197.8ms for a filter-and-count, with identical results. Small inputs are dominated by startup for both; your file shape decides.',
      },
      {
        question: 'When should I stop using jq and write Python?',
        answer:
          'When the one-liner needs variables, error handling, a second data source, tests, or a schedule. That point arrives earlier than most people admit.',
      },
      {
        question: 'What about JSON files too large for memory?',
        answer:
          'Use jq with JSON lines or --stream, or a streaming Python parser. Loading the whole file with json.load, as our benchmark does, is the wrong shape there.',
      },
    ],
    methodNote:
      'Synthetic 100,000-record JSON array generated for this test (seeded, fields id/active/score/name), warm cache, 2 warmup + median of 11 runs, result counts verified identical (6,548; 100,000). Python rows load the whole file with json.load; streaming inputs are out of scope for this comparison.',
    relatedComparisons: ['ripgrep-vs-grep', 'uv-vs-pip'],
    relatedGuideSlug: 'jq-cheat-sheet',
    relatedToolPath: '/tools/json-formatter',
  },

  {
    slug: 'ripgrep-vs-grep',
    title: 'ripgrep vs grep: grep won our raw-speed test. Use ripgrep anyway.',
    seoTitle: 'ripgrep vs grep: grep Won Our Raw-Speed Test — Use ripgrep Anyway (2026) | DevBench',
    metaDescription:
      'Real benchmark of ripgrep 14.1.0 vs GNU grep 3.11 on 5,000 text files (40 MB): grep won raw scanning (67–90 ms vs 74–103 ms), but ripgrep still wins daily codebase search.',
    toolA: 'ripgrep (rg)',
    toolB: 'GNU grep',
    category: 'Search & Files',
    batch: 1,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'verified',
    versionsTested: {
      toolA: 'ripgrep 14.1.0',
      toolB: 'GNU grep 3.11',
    },
    machineSpec: 'Linux x86_64 (AMD EPYC)',
    summary:
      'Tested on a 5,000-file, 40 MB synthetic corpus across 50 directories — seven runs per command, median reported, identical result counts verified.',
    verdict: {
      oneLiner:
        'For searching a codebase every day, use ripgrep. For a one-off search through plain text files, plain grep -r is just as fast — in our test, slightly faster.',
      useAIf:
        'You search codebases daily, want .gitignore respected, binaries skipped, colour + line numbers by default, and smart-case regex without escaping everything.',
      useBIf:
        "It's already installed everywhere (servers, containers, scripts), you need maximum portability in shell scripts, or you're searching plain text, logs, or config — not a repo.",
    },
    benchmarkSummary:
      'Test corpus: 5,000 text files, 40 MB, 50 directories. Seven runs each, median reported. Both tools returned identical result counts in every test.',
    benchmarkCommentary:
      'Surprised? So were we. On a flat pile of plain text files, GNU grep\'s raw scanning is excellent, and ripgrep\'s advantages — parallelism, ignore rules, binary detection — have nothing to work with. The famous "ripgrep is 10x faster" claims come from real codebases, where node_modules, build output, .git, and binary files make grep waste most of its time searching things you never wanted. ripgrep skips all of that by default; grep searches everything you point it at. The honest rule: the bigger and messier the tree, the more ripgrep wins. The cleaner and more plain-text the tree, the closer grep gets — and it can win.',
    benchmarks: [
      {
        task: 'Find a rare token (100 matches)',
        toolATime: '85 ms',
        toolBTime: '75 ms',
        command: 'rg -n needle_token_3  # vs  grep -rn needle_token_3',
      },
      {
        task: 'Count a common word (5,000 files)',
        toolATime: '103 ms',
        toolBTime: '90 ms',
        command: 'rg -c benchmark  # vs  grep -rc benchmark',
      },
      {
        task: 'List matching files (100 files)',
        toolATime: '74 ms',
        toolBTime: '67 ms',
        command: 'rg -l needle_token_3  # vs  grep -rl needle_token_3',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'rg "TODO"', comment: 'search current repo, respects .gitignore' },
        { command: 'rg -i "error" src/', comment: 'case-insensitive, one directory' },
        { command: 'rg -t py "import os"', comment: 'only Python files' },
        { command: 'rg -l "needle"', comment: 'filenames only' },
        { command: 'rg --files | rg test', comment: 'list files, then filter' },
      ],
      toolB: [
        { command: 'grep -rn "TODO" .', comment: 'recursive + line numbers (searches everything)' },
        { command: 'grep -rln "TODO" .', comment: 'filenames only' },
        { command: 'grep -ri "error" src/', comment: 'case-insensitive' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install ripgrep' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install ripgrep' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S ripgrep' },
      ],
      toolB: [
        { label: 'Already on virtually every Unix system', platform: 'Cross-platform', command: 'grep --version' },
      ],
    },
    features: [
      { feature: 'Respects .gitignore by default', toolA: 'Yes', toolB: 'No' },
      { feature: 'Skips binary & hidden files by default', toolA: 'Yes', toolB: 'No (--no-ignore --hidden for rg)' },
      { feature: 'Multi-threaded directory traversal', toolA: 'Yes', toolB: 'No' },
      { feature: 'Pre-installed everywhere (POSIX)', toolA: 'No', toolB: 'Yes' },
      { feature: 'Smart-case & type filters (-t py, -t js)', toolA: 'Built-in', toolB: 'Manual flags' },
    ],
    whenAWins: [
      'Defaults: no flags needed for recursion, line numbers, colour, ignore rules, or skipping binaries.',
      'Smart-case: rg todo matches TODO, while rg TODO does not match todo.',
      'Type filters (-t py, -t js) replace long --include patterns.',
    ],
    whenBWins: [
      'Availability: in every container, every rescue shell, and every CI image.',
      'Portable scripts that must run anywhere without installing extra binaries.',
      'Predictable -r behaviour when you want to search ignored or hidden files (ripgrep needs --no-ignore --hidden).',
    ],
    migrationPath: [
      { title: 'Install ripgrep and alias nothing yet', command: 'sudo apt install ripgrep  # or brew/pacman' },
      { title: 'Replace grep -rn "x" . with rg "x" for a week', command: 'rg "x"' },
      { title: 'Learn three flags: -i (ignore case), -t (file type), -l (filenames)', command: 'rg -i -t py -l "import os"' },
      { title: 'Keep grep in scripts and on servers; use rg interactively', command: 'grep -rn "x" .' },
    ],
    faqs: [
      {
        question: 'Is ripgrep always faster than grep?',
        answer:
          'No. On clean plain-text trees our test had grep ahead by 10–15%. On real repositories with ignored directories and binaries, ripgrep is typically much faster because it searches far fewer files.',
      },
      {
        question: 'Does ripgrep replace grep in scripts?',
        answer:
          'Not safely — it may not be installed where the script runs. Use grep in portable scripts, ripgrep at your own terminal.',
      },
      {
        question: 'Why does rg miss some files grep finds?',
        answer:
          'By design: it respects .gitignore, skips hidden files and binaries. Add --no-ignore --hidden to search everything.',
      },
    ],
    methodNote:
      'Synthetic 5,000-file / 40 MB corpus generated for this test, 7 runs per command, median reported, result counts verified identical between tools. Re-run on your own repo — your tree shape decides the winner.',
    video: {
      title: 'ripgrep vs grep in 60 seconds',
      youtubeId: 'd0VT7LTkPIs',
      status: 'live',
      duration: '0:60',
    },
    relatedComparisons: ['fd-vs-find', 'fzf-vs-ctrl-r', 'bat-vs-cat'],
    relatedGuideSlug: 'jq-cheat-sheet',
    relatedToolPath: '/tools/regex-tester',
  },
  {
    slug: 'uv-vs-pip',
    title: 'uv vs pip: pip is fine for one package. uv wins when the environment is the project.',
    seoTitle: 'uv vs pip: When to Switch to uv (And When pip Is Enough) (2026) | DevBench',
    metaDescription:
      'Honest comparison of uv vs pip 24.0 (Python 3.12.3): workflow consolidation, pip freeze vs uv pip compile, install commands, 4-step migration, and how to benchmark locally.',
    toolA: 'uv',
    toolB: 'pip',
    category: 'Python & Packages',
    batch: 1,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'uv (not installed on test host)',
      toolB: 'pip 24.0 · Python 3.12.3',
    },
    machineSpec: 'Linux x86_64',
    summary:
      "pip is fine for one package. uv wins when creating the environment, resolving dependencies, and locking them are one workflow instead of three separate habits you have to remember.",
    verdict: {
      oneLiner:
        "Keep pip for one-off installs, containers you don't control, and anything that must work with zero extra tooling. Use uv for day-to-day project work, where creating the environment, resolving dependencies, and locking them are one workflow instead of three separate habits you have to remember.",
      useAIf:
        'You create virtual environments often, want a lockfile and reproducible syncs (not just a requirements.txt you froze once), switch between projects and Python versions, or want uv pip compile / uv pip sync as a drop-in for pip-tools-style workflows.',
      useBIf:
        "It's already there with zero extra binaries, you're installing one package into an existing environment, your CI image or team standard is pip-only, or a package's install docs rely on pip quirks, editable installs, or a private index setup you've already debugged.",
    },
    benchmarkSummary:
      'Not run — and why we won’t quote one. uv was not installed on the machine used for this page, so we did not time it — and install timings are dominated by network, cache state, and index speed.',
    benchmarkCommentary:
      "We won't invent a multiplier to fill this section. Structurally, uv is a single Rust binary designed as a drop-in replacement for common pip and pip-tools workflows, with its own resolver and cache, attacking exactly the slow steps: resolving, downloading, rebuilding. Whether that saves seconds or minutes depends on your tree and cache. How to benchmark it honestly on your machine: pick one real project, delete .venv, and time a cold install; then repeat with a warm cache; run each at least five times and report the median, not the best run. If the difference is under a few seconds, speed is not your reason to switch — the workflow below might still be.",
    benchmarks: [
      {
        task: 'Cold install of a real project (delete .venv first, 5+ runs, median)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'uv venv && uv pip install -r requirements.txt  # vs  python3 -m venv .venv && .venv/bin/pip install -r requirements.txt',
        notes: 'Check both environments pass the same test suite.',
      },
      {
        task: 'Warm-cache reinstall into fresh .venv (5+ runs, median)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'hyperfine --warmup 1 --prepare "rm -rf .venv" "uv venv && uv pip install -r requirements.txt" "python3 -m venv .venv && .venv/bin/pip install -r requirements.txt"',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'uv venv', comment: 'create .venv (then source .venv/bin/activate)' },
        { command: 'uv pip install flask', comment: 'install into the active environment' },
        { command: 'uv pip install -r requirements.txt', comment: 'pip-compatible install' },
        { command: 'uv pip install -e .', comment: 'editable install of the current project' },
        { command: 'uv pip compile requirements.in -o requirements.txt', comment: 'resolve + pin' },
        { command: 'uv pip sync requirements.txt', comment: 'make the environment match the file exactly' },
      ],
      toolB: [
        { command: 'python3 -m venv .venv', comment: 'create virtual environment' },
        { command: 'pip install flask', comment: 'install a package' },
        { command: 'pip install -r requirements.txt', comment: 'install from requirements file' },
        { command: 'pip install -e .', comment: 'editable install' },
        { command: 'pip freeze > requirements.txt', comment: 'snapshot what is installed, not a resolve' },
        { command: 'pip list', comment: "what's here?" },
        { command: 'pip check', comment: 'are installed dependencies consistent?' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'macOS / Linux standalone installer', platform: 'Cross-platform', command: 'curl -LsSf https://astral.sh/uv/install.sh | sh' },
        { label: 'via pip (fine for trying it)', platform: 'Cross-platform', command: 'pip install uv' },
        { label: 'via pipx (isolated)', platform: 'Cross-platform', command: 'pipx install uv' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install uv' },
      ],
      toolB: [
        { label: 'Usually already installed; check first', platform: 'Cross-platform', command: 'pip --version' },
        { label: 'Via Python module', platform: 'Cross-platform', command: 'python3 -m pip --version' },
      ],
    },
    features: [
      { feature: 'Drop-in pip interface', toolA: 'Largely yes (uv pip)', toolB: 'Reference installer' },
      { feature: 'Locking vs snapshotting', toolA: 'uv pip compile (deliberate resolve)', toolB: 'pip freeze (snapshot only)' },
      { feature: 'Built-in virtualenv & sync', toolA: 'Yes (uv venv / uv pip sync)', toolB: 'Separate tools (venv / pip-tools)' },
      { feature: 'Ships with standard Python', toolA: 'No (extra binary)', toolB: 'Yes' },
      { feature: 'Conflict explanations', toolA: 'Clearer resolver errors', toolB: 'Classic backtracking messages' },
    ],
    whenAWins: [
      'Workflow consolidation: environment creation, resolving, locking, and syncing live in one tool with one mental model.',
      'Incremental adoption: the uv pip interface works on an existing project without rewriting dependency files on day one.',
      'Clearer conflict explanations when resolving complex dependency graphs.',
    ],
    whenBWins: [
      'Availability and predictability: present wherever Python is, assumed by every tutorial and Dockerfile.',
      'Minimal containers, locked-down CI runners, or colleagues’ machines where "just use pip" removes a variable.',
      'Setups that depend on pip-specific quirks, exotic private indexes, or editable-install edge cases.',
    ],
    migrationPath: [
      { title: 'Install uv and change nothing else', command: 'uv --version  # confirm outside any virtualenv' },
      { title: 'On one project, swap venv + install and run tests', command: 'uv venv && uv pip install -r requirements.txt' },
      { title: 'Add deliberate locking with requirements.in', command: 'uv pip compile requirements.in -o requirements.txt && uv pip sync requirements.txt' },
      { title: 'Keep pip in Dockerfiles and CI until uv survives a few weeks of real work', command: 'python3 -m pip install -r requirements.txt' },
    ],
    faqs: [
      {
        question: 'Is uv a drop-in replacement for pip?',
        answer:
          'For common workflows, largely yes: uv pip install, uv pip compile, and uv pip sync cover the pip and pip-tools patterns most projects use, including -r, -c, -e, and --index-url. Edge cases exist, so test editable installs and private indexes before standardising.',
      },
      {
        question: 'Do I still need pip if I use uv?',
        answer:
          'Keep it. Some tools invoke pip directly, some environments won\'t have uv, and knowing plain pip is what lets you debug either one. They coexist in the same environment without conflict.',
      },
      {
        question: 'Should I switch a working project just for speed?',
        answer:
          'Not on a benchmark you didn\'t run. Switch if rebuilds, locking, or resolver pain cost you time weekly; stay if pip is invisible in your setup.',
      },
      {
        question: 'Does uv replace virtualenv and pip-tools too?',
        answer:
          'That is the design intent: uv venv covers environment creation, and uv pip compile / uv pip sync cover the pip-tools compile-and-sync pattern, so one binary can retire three tools.',
      },
    ],
    methodNote:
      'Versions checked on our Linux x86_64 test machine on 22 December 2026 (pip 24.0, Python 3.12.3); uv was not installed there, so no install timings are reported and no speed multiplier is claimed. Commands shown are the documented pip-compatible uv interface and standard pip/venv commands — verify against your own project before standardising.',
    relatedComparisons: ['ripgrep-vs-grep', 'fd-vs-find', 'copilot-cli-vs-claude-code'],
    relatedToolPath: '/tools/json-formatter',
  },
  {
    slug: 'fzf-vs-ctrl-r',
    title: "fzf vs Ctrl-R: the built-in search is enough — until you can't remember the exact words.",
    seoTitle: "fzf vs Ctrl-R: Built-in Search Is Enough Until You Forget the Exact Words (2026) | DevBench",
    metaDescription:
      'Compare fzf shell integration against GNU Bash 5.2.21 built-in Ctrl-R reverse-i-search: fuzzy vs substring recall, keystrokes, setup for 0.48.0+, and 4-step migration.',
    toolA: "fzf's Ctrl-R",
    toolB: 'Built-in Ctrl-R',
    category: 'Shell & Navigation',
    batch: 1,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'fzf (not installed on test host; 0.48.0+ docs)',
      toolB: 'GNU Bash 5.2.21 (reverse-i-search)',
    },
    machineSpec: 'Linux x86_64',
    summary:
      "This is not really fzf against Ctrl-R. fzf's shell integration replaces what Ctrl-R does, turning a one-line substring search into a fuzzy, full-screen picker over your whole history.",
    verdict: {
      oneLiner:
        "If you always remember a distinctive fragment of the command, built-in Ctrl-R is fine and costs nothing. If you remember the idea but not the wording, fzf earns its install in the first week.",
      useAIf:
        'You remember fragments out of order ("docker … prune … volume"), want to see candidate commands before choosing, want Ctrl-T (pick files) and Alt-C (jump to a directory) from the same install, or have a long history with weeks-old commands.',
      useBIf:
        "You reliably remember one exact substring, work on servers and containers where you can't install tools or edit shell config, share a shell config with a team, or retype commands faster than you search for them.",
    },
    benchmarkSummary:
      'Not run — and why a stopwatch is the wrong tool here. fzf was not installed on the machine used for this page, so we did not time it — and a millisecond benchmark would miss the point anyway.',
    benchmarkCommentary:
      "Both searches return effectively instantly on a normal history file. The real cost is keystrokes and wrong guesses: pressing Ctrl-R again because the match shown isn't the one you meant, or giving up and retyping a long command. That cost is personal, so measure it: for one week, notice every time built-in Ctrl-R shows the wrong match first, or fails because your fragment never appears verbatim. Daily? fzf pays for itself. Never? You don't have the problem it solves. The honest rule: built-in Ctrl-R searches for a substring; fzf searches for a pattern. The gap between those two is exactly the gap between remembering a command and remembering about a command.",
    benchmarks: [
      {
        task: 'Personal 1-week recall test: count wrong first matches or missed fragments',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'history | fzf --filter="docker prune" > /dev/null',
        notes: 'Measures recall ergonomics & fuzzy filtering rather than raw milliseconds.',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'history | fzf', comment: 'pick any past command interactively' },
        { command: 'git branch | fzf', comment: 'pick a branch' },
        { command: 'find . -type f | fzf', comment: 'pick a file from a list you control' },
        { command: 'ps -ef | fzf', comment: 'pick a process' },
        { command: 'docker prune !dry', comment: 'inside fzf: match prune, exclude dry' },
        { command: 'Ctrl-R / Ctrl-T / Alt-C / **<Tab>', comment: 'shell integration bindings (fzf 0.48.0+)' },
      ],
      toolB: [
        { command: 'Ctrl-R', comment: 'start reverse search, type a substring' },
        { command: 'Ctrl-R again', comment: 'cycle to the next older match' },
        { command: 'Ctrl-S', comment: 'cycle forward (may be eaten by flow control)' },
        { command: 'Enter', comment: 'run the shown command' },
        { command: 'Ctrl-G / Esc', comment: 'abandon the search, keep your current line' },
        { command: 'Arrow keys', comment: 'accept the match for editing before running it' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install fzf' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install fzf' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S fzf' },
        { label: 'Latest release via git (any platform)', platform: 'Cross-platform', command: 'git clone --depth 1 https://github.com/junegunn/fzf.git ~/.fzf && ~/.fzf/install' },
        { label: 'Bash integration (fzf 0.48.0+)', platform: 'Cross-platform', command: 'eval "$(fzf --bash)"' },
        { label: 'Zsh integration (fzf 0.48.0+)', platform: 'Cross-platform', command: 'source <(fzf --zsh)' },
        { label: 'Fish integration (fzf 0.48.0+)', platform: 'Cross-platform', command: 'fzf --fish | source' },
      ],
      toolB: [
        { label: "Built into Bash's readline (no install)", platform: 'Cross-platform', command: 'bind -P | grep reverse-search-history' },
      ],
    },
    features: [
      { feature: 'Matching mode', toolA: 'Fuzzy, exact (\'), anchor (^/$), exclude (!)', toolB: 'Single exact substring' },
      { feature: 'Candidate visibility', toolA: 'Ranked full list shrinking live', toolB: 'One match at a time' },
      { feature: 'Extra shortcuts included', toolA: 'Ctrl-T (files), Alt-C (dirs), **<Tab>', toolB: 'History only' },
      { feature: 'General pipe filter', toolA: 'Yes (branches, PIDs, files, hosts)', toolB: 'No' },
      { feature: 'Works everywhere with zero setup', toolA: 'No (extra binary + 1-line hook)', toolB: 'Yes' },
    ],
    whenAWins: [
      'Recall and visibility: watch the candidate list shrink as you type, ranked by match quality.',
      'Multi-fragment queries match commands whose exact wording you have forgotten.',
      'Adds Ctrl-T file picking and Alt-C directory jumping — plus a general pipe filter for any CLI.',
    ],
    whenBWins: [
      'Availability: works in every Bash and zsh session — rescue shells, containers, a fresh server at 2 a.m.',
      'No config to sync and never surprises you: one substring, newest match first.',
      'Muscle memory always travels across machines you do not control.',
    ],
    migrationPath: [
      { title: 'Install fzf and add the one shell-integration line for your shell', command: 'eval "$(fzf --bash)"  # or source <(fzf --zsh)' },
      { title: 'Press Ctrl-R with a single fragment and confirm Enter puts the command on your prompt for editing', command: 'fzf --version  # confirm 0.48.0+ for --bash/--zsh' },
      { title: 'Practise multi-fragment and exclusion queries', command: 'git rebase upstream  # or  ssh !prod' },
      { title: 'Add Ctrl-T and Alt-C for a week; remove the integration line if you prefer plain search', command: 'history | fzf' },
    ],
    faqs: [
      {
        question: 'Does fzf delete or replace my shell history?',
        answer:
          "No. It reads the same history your shell already keeps and puts the chosen command on your prompt. Your history file, its size settings, and your shell's own search all remain untouched underneath.",
      },
      {
        question: 'What if Ctrl-R still shows the old search?',
        answer:
          'The integration line wasn\'t loaded: check the right startup file, open a fresh terminal, and confirm fzf --version is 0.48.0+ for the --bash/--zsh setup lines.',
      },
      {
        question: 'Is fzf only for history search?',
        answer:
          "No — that's just the binding people notice first. fzf is a general-purpose fuzzy finder: pipe any list into it (files, branches, processes, hosts) and it returns the line you pick, which makes it a building block for your own commands.",
      },
      {
        question: 'Will fzf slow down my shell startup?',
        answer:
          'The integration is a small script sourced at startup; the binary only runs when invoked. If startup feels slow, measure the whole file before blaming one line.',
      },
    ],
    methodNote:
      'Bash version checked on our Linux x86_64 test machine on 22 December 2026 (GNU Bash 5.2.21); fzf was not installed there, so no timings are reported and no speed claim is made — the comparison is about search behaviour and keystrokes, which you should measure against your own history. Commands and setup lines are the documented fzf shell integration (0.48.0+) and standard readline behaviour.',
    relatedComparisons: ['zoxide-vs-cd', 'ripgrep-vs-grep', 'fd-vs-find'],
    relatedToolPath: '/tools/text-diff',
  },
  {
    slug: 'zoxide-vs-cd',
    title: 'zoxide vs cd vs autojump: keep cd in scripts, let zoxide drive your terminal, retire autojump gently.',
    seoTitle: 'zoxide vs cd vs autojump: Keep cd in Scripts, Use zoxide Interactively (2026) | DevBench',
    metaDescription:
      'Compare zoxide, built-in cd (GNU Bash 5.2.21), and autojump: frecency ranking, zi interactive picker, shell coverage, autojump history import, and 4-step migration.',
    toolA: 'zoxide (z)',
    toolB: 'cd / autojump (j)',
    category: 'Shell & Navigation',
    batch: 1,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'zoxide (not installed on test host)',
      toolB: 'GNU Bash 5.2.21 cd · autojump (not installed)',
    },
    machineSpec: 'Linux x86_64',
    summary:
      "Interactively, install zoxide: it learns the directories you use and jumps to them from a fragment. cd remains right in scripts and anywhere behaviour must be predictable. autojump pioneered this and still works, but there's little reason to start with it now — and zoxide imports its history, so switching costs nothing.",
    verdict: {
      oneLiner:
        "Interactively, install zoxide. Keep plain cd in scripts and anywhere predictability matters. Stay on autojump only if it's already trained and working — starting fresh, pick zoxide.",
      useAIf:
        'You jump between projects scattered across your disk all day, remember a directory name but not its full path, want an interactive picker (zi, via fzf) when several directories match, or use several shells and want one tool.',
      useBIf:
        "Plain cd: scripts, Makefiles, CI steps, short/relative paths, or servers where you can't install tools. autojump: only if it's already installed, trained, and wired into your setup without annoying you.",
    },
    benchmarkSummary:
      'Not run — and why directory jumping resists one. Neither zoxide nor autojump was installed on the machine used for this page, so we did not time them, and we won’t repeat speed multipliers from other people’s setups.',
    benchmarkCommentary:
      "A fair test is harder than it looks anyway: the lookup is a tiny database query, so you'd mostly be measuring process startup — a compiled Rust binary (zoxide) versus a Python program (autojump) — on hardware and a database that aren't yours. The checkable claims are structural: zoxide is actively maintained with many-shell support and an interactive mode; autojump is older, Python-based, and at maintenance level; cd is a built-in with nothing to be fast or slow. Measure what actually costs you time: keystrokes and wrong turns. Typing cd ~/work/clients/acme/billing-service forty times a day is the tax; z billing is the refund.",
    benchmarks: [
      {
        task: 'Directory query lookup latency (depends on your database & hardware)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'hyperfine --warmup 5 "zoxide query billing"',
        notes: 'cd is a shell built-in; zoxide vs autojump mostly compares Rust vs Python startup.',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'z billing', comment: 'jump to highest-ranked directory matching "billing"' },
        { command: 'z acme billing', comment: 'multiple keywords: all must match, in order' },
        { command: 'z ~/work/project', comment: 'a real path still works, like cd' },
        { command: 'z ..', comment: 'up one level, like cd' },
        { command: 'z -', comment: 'back to the previous directory' },
        { command: 'zi billing', comment: 'interactive picker when matches are ambiguous (needs fzf)' },
        { command: 'zoxide query --list', comment: 'see what zoxide has learned, ranked' },
        { command: 'zoxide add /path/to/dir', comment: 'teach it a directory without visiting first' },
      ],
      toolB: [
        { command: 'j billing', comment: 'autojump: jump to the best-matching directory' },
        { command: 'autojump --stat', comment: 'autojump: show the database and weights' },
        { command: 'cd ~/work/clients/acme/billing-service', comment: 'cd: explicit path (unchanged)' },
        { command: 'cd ..', comment: 'cd: up one level' },
        { command: 'cd -', comment: 'cd: previous directory' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install zoxide' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install zoxide' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S zoxide' },
        { label: 'From source (Cargo)', platform: 'Cross-platform', command: 'cargo install zoxide --locked' },
        { label: 'Bash init (defines z & zi)', platform: 'Cross-platform', command: 'eval "$(zoxide init bash)"' },
        { label: 'Zsh init (defines z & zi)', platform: 'Cross-platform', command: 'eval "$(zoxide init zsh)"' },
        { label: 'Fish init (defines z & zi)', platform: 'Cross-platform', command: 'zoxide init fish | source' },
      ],
      toolB: [
        { label: 'autojump — Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install autojump' },
        { label: 'autojump — Bash hook', platform: 'Linux', command: "echo '. /usr/share/autojump/autojump.sh' >> ~/.bashrc" },
        { label: 'cd — built into every shell', platform: 'Cross-platform', command: 'type cd' },
      ],
    },
    features: [
      { feature: 'Frecency (frequency + recency) ranking', toolA: 'Yes', toolB: 'No (cd) / Yes (autojump)' },
      { feature: 'Interactive picker with fzf (zi)', toolA: 'Built-in', toolB: 'No' },
      { feature: 'Shell coverage', toolA: 'Bash, Zsh, Fish, PowerShell, Nushell+', toolB: 'All (cd) / Bash, Zsh, Fish (autojump)' },
      { feature: 'Implementation & status', toolA: 'Rust · actively maintained', toolB: 'Built-in (cd) / Python · maintenance (autojump)' },
      { feature: 'Import history from autojump', toolA: 'Yes (zoxide import --from autojump)', toolB: 'N/A' },
    ],
    whenAWins: [
      'Maintenance, shell coverage, and ambiguity: one active binary supports bash, zsh, fish, PowerShell, Nushell and more.',
      'zi turns "two directories match, guess wrong" into a quick visual pick via fzf.',
      'Can import your existing autojump database so switching costs nothing (and keeps client/project names out of public dotfiles).',
    ],
    whenBWins: [
      'cd wins on predictability: cd build/output in a script does the same thing on every machine forever.',
      'Paths travel to colleagues and fresh CI runners; frecency databases do not.',
      'autojump wins only on incumbency — if your j habit already works, there is no urgent need to rush.',
    ],
    migrationPath: [
      { title: 'Install zoxide and add the init line for your shell; keep using cd as normal', command: 'eval "$(zoxide init bash)"  # or zsh / fish' },
      { title: 'Coming from autojump? Import your history instead of starting cold', command: 'zoxide import --from autojump ~/.local/share/autojump/autojump.txt' },
      { title: 'For a week, use z fragment between projects and zi when a jump lands wrong', command: 'zi billing' },
      { title: 'Keep z alongside cd (recommended), or use --cmd cd; leave scripts on plain cd either way', command: 'zoxide query --list' },
    ],
    faqs: [
      {
        question: 'Does zoxide replace cd completely?',
        answer:
          'Interactively, it can — z accepts real paths, .., and - just like cd, and --cmd cd renames it outright. In scripts, no: keep deterministic cd so the same script behaves the same on a machine with no history.',
      },
      {
        question: 'Why did z take me to the wrong directory?',
        answer:
          'Another directory with a matching name ranked higher. Add a second keyword (z acme billing), or use zi to pick from the candidates. Rankings self-correct as you visit the right place more often.',
      },
      {
        question: 'I use autojump. Is switching worth it?',
        answer:
          "If it works and your shell is supported, there's no urgency — but the import command means you lose nothing by trying zoxide for a week, and you gain active maintenance, more shells, and the interactive picker.",
      },
      {
        question: 'Does it work on a fresh machine?',
        answer:
          'It installs fine, but the database starts empty, so early jumps match nothing. For one-off environments, plain cd is right.',
      },
    ],
    methodNote:
      'Bash version checked on our Linux x86_64 test machine on 22 December 2026 (GNU Bash 5.2.21); zoxide and autojump were not installed there, so no timings are reported and no speed multiplier is claimed — the comparison rests on documented behaviour, maintenance status, and shell support, which you can verify against your own setup.',
    relatedComparisons: ['fzf-vs-ctrl-r', 'eza-vs-ls', 'fd-vs-find'],
    relatedToolPath: '/tools/time-cron',
  },
  {
    slug: 'fd-vs-find',
    title: 'fd vs find: fd Is Nicer to Type, find Is Still the One You Can Rely On Everywhere',
    seoTitle: 'fd vs find: Real 20,003-File Benchmark & Ergonomics (2026) | DevBench',
    metaDescription:
      'Real benchmark of fd 9.0.0 (fdfind) vs GNU find 4.9.0 on Ubuntu 24.04.5 LTS across 20,003 files (warm cache, 11 runs): 21.1 ms vs 17.4 ms, default .gitignore check, and side-by-side commands.',
    toolA: 'fd (fdfind)',
    toolB: 'GNU find',
    category: 'Search & Files',
    batch: 1,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'verified',
    versionsTested: {
      toolA: 'fd 9.0.0 (fdfind)',
      toolB: 'GNU findutils 4.9.0',
    },
    machineSpec: 'Ubuntu 24.04.5 LTS, x86_64',
    summary:
      'Tested on a synthetic corpus of 20,003 files across 200 directories (warm cache, median of 11 runs; 7 for batched exec), with identical output counts verified between tools.',
    verdict: {
      oneLiner:
        'Install fd for interactive searching in your own repositories — the defaults are what most people actually want. Keep learning find, because it is already on every server, container, and rescue shell you will ever touch. On a modest warm-cache tree, we measured no speed advantage for fd at all.',
      useAIf:
        'You search interactively inside repositories, want hidden files and gitignored paths skipped by default, prefer shorter regex/smart-case syntax, and want scannable colored output.',
      useBIf:
        'You need zero-install POSIX availability, complex predicates (-perm, -user, -empty, grouped -o logic), built-in -delete / -printf, or safe bulk scripts meant for other machines.',
    },
    benchmarkSummary:
      '20,003 files across 200 directories (mixed .py, .js, .md, .txt, .log, .json, .rs, .toml + hidden file + .gitignore + ignored_dir/). Warm cache, median of 11 runs (7 for batched exec). Both forced to same scope (--no-ignore --hidden for fd): exactly 2,502 .py files.',
    benchmarkCommentary:
      "Read that honestly: at this size, process startup and output handling dominate, and find was as fast or faster. fd's parallel directory traversal is designed to pay off on much larger trees and colder caches, but we did not test that here, so we are not claiming it. Default-behaviour check with a .git directory present: fdfind -e py returned 2,500 files and fdfind -e log returned 0 (honouring .gitignore and skipping the hidden file), while find returned all 2,502 Python files. Neither is \"wrong\" — fd's answer is usually what you meant, and find's is what you want when hunting an ignored file.",
    benchmarks: [
      {
        task: 'All .py files, hidden and ignored included (2,502 results)',
        toolATime: '21.1 ms',
        toolBTime: '17.4 ms',
        command: 'fdfind --no-ignore --hidden -e py  # vs  find . -name "*.py"',
      },
      {
        task: 'Files matching test_*.py (150 results)',
        toolATime: '15.4 ms',
        toolBTime: '16.4 ms',
        command: 'fdfind --no-ignore --hidden "^test_.*\\.py$"  # vs  find . -name "test_*.py"',
      },
      {
        task: 'Run wc -l on all .py files, batched (fd -X vs find -exec … {} +)',
        toolATime: '95.0 ms',
        toolBTime: '55.7 ms',
        command: 'fdfind --no-ignore --hidden -e py -X wc -l  # vs  find . -name "*.py" -exec wc -l {} +',
        notes: 'Median of 7 warm-cache runs.',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'fd config', comment: 'regex search, smart case, gitignore-aware' },
        { command: 'fd -e py', comment: 'by extension' },
        { command: 'fd -t d node_modules', comment: 'directories only (-t f for files)' },
        { command: 'fd --changed-within 1d', comment: 'recently modified' },
        { command: 'fd -e log -x rm', comment: 'run a command per result (parallel)' },
        { command: 'fd --hidden --no-ignore -e py', comment: "turn fd's defaults off" },
      ],
      toolB: [
        { command: "find . -iname '*config*'", comment: 'case-insensitive name search' },
        { command: "find . -name '*.py'", comment: "find's only mode (everything)" },
        { command: 'find . -type d -name node_modules', comment: 'directories only' },
        { command: 'find . -mtime -1', comment: 'recently modified' },
        { command: "find . -name '*.log' -delete", comment: 'built-in delete (no shelling out)' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu (binary is fdfind)', platform: 'Linux', command: 'sudo apt install fd-find' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install fd' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S fd' },
        { label: 'Cargo (any platform with Rust)', platform: 'Cross-platform', command: 'cargo install fd-find' },
      ],
      toolB: [
        { label: 'Pre-installed on POSIX systems (no install)', platform: 'Cross-platform', command: 'find --version' },
      ],
    },
    features: [
      { feature: 'Typing effort for common searches', toolA: 'Wins — fd pattern', toolB: "Verbose: find . -name '*pattern*'" },
      { feature: 'Default behaviour in a git repo', toolA: 'Wins — skips hidden & gitignored', toolB: 'Returns everything (incl. .git)' },
      { feature: 'Available without installing', toolA: 'No', toolB: 'Wins — POSIX, present everywhere' },
      { feature: 'Complex predicates (-perm, -user, -empty, -o)', toolA: 'Limited', toolB: 'Wins' },
      { feature: 'Deleting / formatted output (-delete, -printf)', toolA: 'Not offered', toolB: 'Wins (GNU)' },
      { feature: 'Speed on our 20,003-file warm-cache tree', toolA: 'No advantage measured', toolB: 'No advantage measured' },
      { feature: 'Safe in scripts meant for other machines', toolA: 'Only if you control env', toolB: 'Wins' },
    ],
    whenAWins: [
      'Searching interactively inside a repository with human-scannable color and ordering.',
      'Removing quoting mistakes via regex-by-default and smart-case matching.',
      'Short everyday commands instead of repeating find . -name incantations.',
    ],
    whenBWins: [
      'Commands that must run on machines you do not control.',
      'Predicates fd lacks (-perm, -user, -empty, grouped -o logic, -printf formatting).',
      'Bulk operations using built-in -delete and batched -exec … {} +, plus -print0 pipelines.',
    ],
    migrationPath: [
      { title: 'Do not alias find to fd — syntaxes are incompatible', command: 'sudo apt install fd-find  # keep find untouched' },
      { title: 'Add fd alongside and use it interactively for a week', command: 'fdfind -e py  # or fd -e py on macOS/Arch' },
      { title: 'Remember the escape hatch when fd returns nothing', command: 'fdfind --hidden --no-ignore pattern' },
      { title: 'Keep find for scripts, servers, and anything destructive', command: "find . -name '*.log' -delete" },
    ],
    faqs: [
      {
        question: 'Is fd a drop-in replacement for find?',
        answer:
          'No. It is a different tool with overlapping purpose, incompatible syntax, and deliberately different defaults.',
      },
      {
        question: 'Why is the binary called fdfind on Ubuntu?',
        answer:
          'A long-standing package name clash; the upstream binary is fd. Alias it locally if you like — not in scripts other people run.',
      },
      {
        question: 'Why did fd miss a file that exists?',
        answer:
          'Almost always .gitignore rules or a hidden path. Re-run with --hidden --no-ignore to confirm.',
      },
      {
        question: 'Is fd actually faster?',
        answer:
          'On large trees its parallelism should help; on our 20,003-file warm-cache test it did not. Treat speed as a bonus, not the reason to switch — ergonomics is the reason.',
      },
    ],
    methodNote:
      "Versions and timings measured on 22 Dec 2026 on Ubuntu 24.04.5 LTS (x86_64) against a generated 20,003-file synthetic corpus, using the median of 11 warm-cache runs per command (7 for the batched-exec row), with output line counts verified identical between tools. Synthetic trees are not your repository: file sizes, filesystem, cache state, and tree shape will move these numbers, and a single machine's medians are indicative, not definitive.",
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat', 'eza-vs-ls'],
    relatedToolPath: '/tools/regex-tester',
  },
  {
    slug: 'bat-vs-cat',
    title: 'bat vs cat: bat Is a Better Way to Look at Files, cat Is Still the Right Way to Move Them',
    seoTitle: 'bat vs cat: File Viewer vs Byte Mover (2026) | DevBench',
    metaDescription:
      'Compare bat and GNU cat (coreutils 9.4): syntax highlighting, git gutter, safe piping, why you should not alias cat=bat, and honest benchmark notes.',
    toolA: 'bat',
    toolB: 'GNU cat',
    category: 'Search & Files',
    batch: 2,
    featured: true,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'bat (not installed on test host)',
      toolB: 'GNU coreutils 9.4',
    },
    machineSpec: 'Ubuntu 24.04.5 LTS, x86_64',
    summary:
      'bat is not really a cat replacement; it is a file viewer that happens to print files. For a human reading code in a terminal, highlighting, line numbers, and git markers are a clear win. For pipes, scripts, and binary data, cat remains right.',
    verdict: {
      oneLiner:
        'Install bat, use it interactively, and stop aliasing it over cat. Keep cat for pipes, scripts, binary data, concatenation, and every machine you do not control.',
      useAIf:
        'A human is reading code, configs, line ranges (-r), invisibles (-A), man pages, or fuzzy-finder previews in the terminal.',
      useBIf:
        'Bytes are going somewhere other than your eyes: pipes, redirects, concatenation, binary data, scripts, or minimal containers.',
    },
    benchmarkSummary:
      'None — and why we are not inventing one. bat (and batcat) was not installed on the test machine on 22 Dec 2026, so there are no honest timings to publish.',
    benchmarkCommentary:
      "A bat vs cat speed race is mostly a category error. cat's job is to move bytes as fast as the kernel allows; bat's job is to parse, highlight, decorate, and page those bytes for a human. bat will be slower at raw throughput and faster at helping you spot the bug. If your workflow is throughput-bound, the answer is cat (or direct redirection). If your workflow is reading-bound, milliseconds do not matter. A future revision should benchmark bat --plain against cat on a large file only to quantify overhead.",
    benchmarks: [
      {
        task: 'Print a large file (bat --plain vs cat) to quantify viewer overhead',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'hyperfine --warmup 3 "bat --plain --paging=never large.ts > /dev/null" "cat large.ts > /dev/null"',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'bat src/main.py', comment: 'highlighted, numbered, paged if long' },
        { command: 'bat -r 40:80 src/main.py', comment: 'just lines 40–80, still highlighted' },
        { command: 'bat -A config.toml', comment: 'show tabs, trailing spaces, line ends' },
        { command: 'bat --plain src/main.py', comment: 'no decorations, still highlighted*' },
        { command: 'MANPAGER="sh -c \'col -bx | bat -l man -p\'" man grep', comment: 'bat as man pager' },
      ],
      toolB: [
        { command: 'cat src/main.py', comment: 'raw bytes to the terminal' },
        { command: "sed -n '40,80p' src/main.py", comment: 'line range with standard tools' },
        { command: 'cat -A config.toml', comment: 'GNU cat shows invisibles too' },
        { command: 'cat part1 part2 > whole', comment: "concatenation: cat's actual job" },
        { command: 'cat file | grep pattern', comment: 'in scripts; or better: grep pattern file' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Debian / Ubuntu (may be batcat)', platform: 'Linux', command: 'sudo apt install bat' },
        { label: 'Homebrew', platform: 'macOS', command: 'brew install bat' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S bat' },
        { label: 'Cargo', platform: 'Cross-platform', command: 'cargo install bat' },
        { label: 'Check installed binary name', platform: 'Linux', command: 'command -v bat batcat' },
      ],
      toolB: [
        { label: 'No installation needed anywhere', platform: 'Cross-platform', command: 'cat --version' },
      ],
    },
    features: [
      { feature: 'Reading code in a terminal', toolA: 'Wins — highlighting, numbers, git gutter', toolB: 'Plain text, no context' },
      { feature: 'Piping into other programs', toolA: 'Auto-disables decorations', toolB: 'Wins — exact bytes, no surprises' },
      { feature: 'Binary or non-UTF-8 data', toolA: 'Detects and refuses/warns by design', toolB: 'Wins — passes bytes through' },
      { feature: 'Concatenating files', toolA: 'Possible, rarely what you want', toolB: 'Wins — literally its name' },
      { feature: 'Available without installing', toolA: 'No', toolB: 'Wins — POSIX, everywhere' },
      { feature: 'Line ranges & invisibles', toolA: 'Wins — -r, -A with highlighting', toolB: '-A (GNU); ranges need sed/head' },
      { feature: 'As a man pager / previewer', toolA: 'Wins', toolB: 'Not applicable' },
    ],
    whenAWins: [
      'A human is reading: configs, git working-tree changes, fzf previews, and man pages.',
      'Themes, --language overrides, and line ranges often save opening a full editor.',
    ],
    whenBWins: [
      'Bytes go anywhere other than your eyes: pipes, redirects, concatenation, binary data, and scripts.',
      'Predictability: output never depends on terminal detection, themes, config files, or pagers.',
    ],
    migrationPath: [
      { title: 'Do not alias cat=bat — keep cat meaning cat everywhere', command: 'command -v bat batcat' },
      { title: 'Use a short alias like b for bat, or just type bat', command: 'bat src/main.py' },
      { title: 'If you must wrap it, disable decorations and paging', command: 'bat --plain --paging=never src/main.py' },
    ],
    faqs: [
      {
        question: 'Is bat a drop-in replacement for cat?',
        answer:
          'For casual terminal viewing, nearly. For scripts, binary data, and concatenation, no — and it does not try to be.',
      },
      {
        question: 'Why is it called batcat on my system?',
        answer:
          'A package name clash on Debian/Ubuntu meant the binary shipped under a different name on some releases. Check command -v bat batcat and alias accordingly.',
      },
      {
        question: 'Does bat slow down my pipelines?',
        answer:
          'It should not be in your pipelines. When piped it behaves plainly, but cat (or direct redirection) is simpler and faster.',
      },
      {
        question: 'Can bat replace less?',
        answer:
          'It pages through less by default rather than replacing it; --paging=never turns that off. Think viewer-plus-pager, not a new pager.',
      },
    ],
    methodNote:
      "cat's version (GNU coreutils 9.4) and the absence of bat/batcat were verified on the test machine (Ubuntu 24.04.5 LTS, x86_64) on 22 Dec 2026. Because bat was unavailable there, this page contains no benchmark timings and no version-specific claims about bat; feature descriptions reflect its documented, long-standing behaviour. We would rather publish an honest gap than a borrowed number.",
    relatedComparisons: ['eza-vs-ls', 'delta-vs-git-diff', 'ripgrep-vs-grep'],
    relatedToolPath: '/tools/yaml-formatter',
  },
  {
    slug: 'eza-vs-ls',
    title: 'eza vs ls: eza Is Prettier and Smarter About Git, ls Is the One That Is Always There',
    seoTitle: 'eza vs ls: Git-Aware Listing vs Universal Standard (2026) | DevBench',
    metaDescription:
      'Compare eza (the maintained fork of exa) with GNU ls (coreutils 9.4): git status column, built-in --tree, Nerd Font note, safe aliasing, and honest benchmark notes.',
    toolA: 'eza',
    toolB: 'GNU ls',
    category: 'Search & Files',
    batch: 2,
    featured: false,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'eza (not installed on test host)',
      toolB: 'GNU coreutils 9.4',
    },
    machineSpec: 'Ubuntu 24.04.5 LTS, x86_64',
    summary:
      'eza is the directory listing most developers wish ls had become: meaningful colour, a git-status column, a built-in tree view, and sane human-readable sizes. Install eza for your own terminal; keep ls as the lingua franca.',
    verdict: {
      oneLiner:
        'Install eza for interactive repo orientation (`ll`, `lt`); keep plain `ls` untouched for scripts, containers, and every machine you do not control.',
      useAIf:
        'You orient yourself in repositories daily and want colour, per-file `--git` status, built-in `--tree`, and optional Nerd Font icons.',
      useBIf:
        'You need zero-install POSIX availability, stable reference output, ACL/extended-attribute indicators, or a plain terminal with no Nerd Font.',
    },
    benchmarkSummary:
      'None — and why we are not inventing one. eza was not installed on the test machine on 22 Dec 2026, so there are no honest timings to publish.',
    benchmarkCommentary:
      'Listing speed is rarely the deciding factor here. For ordinary directories both tools finish before you can perceive a difference; the costs that do show up are feature costs — eza --git must query repository status, and eza --total-size must walk subdirectories, so those modes will be slower than a plain listing in either tool. That is a trade you make for information, not a defect. A future revision should time plain, --long, and --git listings separately on a stated corpus with versions and hardware recorded.',
    benchmarks: [
      {
        task: 'List a directory (plain, --long, and --git measured separately)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'hyperfine --warmup 3 "eza -la" "ls -la"',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'eza', comment: 'colour, directories distinguished' },
        { command: 'eza -l --git', comment: 'long format with per-file git status' },
        { command: 'eza --tree --level=2', comment: 'tree view, two levels deep' },
        { command: 'eza -la --group-directories-first --header', comment: 'grouped with header row' },
        { command: 'eza -l --sort=modified --reverse', comment: 'newest last, explicit sort keys' },
        { command: 'eza --icons', comment: 'needs a Nerd Font' },
      ],
      toolB: [
        { command: 'ls --color=auto', comment: 'colour only' },
        { command: 'ls -l', comment: 'no git column exists' },
        { command: 'find . -maxdepth 2', comment: 'or install tree' },
        { command: 'ls -la --group-directories-first', comment: 'GNU ls; no header row' },
        { command: 'ls -ltr', comment: 'newest last' },
        { command: 'ls -F', comment: 'classify markers: / * @ — no font needed' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Homebrew', platform: 'macOS', command: 'brew install eza' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S eza' },
        { label: 'Cargo (any platform with Rust)', platform: 'Cross-platform', command: 'cargo install eza' },
      ],
      toolB: [
        { label: 'No installation and no font needed', platform: 'Cross-platform', command: 'ls --version' },
      ],
    },
    features: [
      { feature: 'Scanning a project directory', toolA: 'Wins — colour, git status, icons', toolB: 'Colour only, with --color' },
      { feature: 'Tree view', toolA: 'Wins — --tree built in', toolB: 'Needs tree or find' },
      { feature: 'Git awareness', toolA: 'Wins — per-file status with --git', toolB: 'None' },
      { feature: 'Available without installing', toolA: 'No', toolB: 'Wins — POSIX, everywhere' },
      { feature: 'Scripting / parsing output', toolA: 'Designed for humans', toolB: 'Wins (though parsing either is fragile)' },
      { feature: 'Font / terminal requirements', toolA: 'Icons need a Nerd Font', toolB: 'Wins — works on anything' },
      { feature: 'Long-format detail (links, owners, ACLs)', toolA: 'Good, slightly different conventions', toolB: 'Wins — reference behaviour' },
      { feature: 'Maintenance lineage', toolA: 'Actively maintained fork of exa', toolB: 'GNU coreutils / BSD, decades stable' },
    ],
    whenAWins: [
      'Orienting in a repo: the git column shows modified, staged, or ignored files without a separate git status.',
      'Built-in --tree replaces a second tool, and colours distinguish types, permissions, and sizes clearly.',
    ],
    whenBWins: [
      'Other machines, containers, scripts, and anywhere output stability or universal knowledge matters.',
      'Edge-case fidelity: ACL/extended-attribute indicators and quoting styles for weird filenames.',
      'Plain terminals without Nerd Fonts (ls -F keeps working).',
    ],
    migrationPath: [
      { title: 'Keep plain ls untouched and add short aliases instead', command: "alias ll='eza -l --git' && alias lt='eza --tree --level=2'" },
      { title: 'If you do alias ls=eza, keep the escape hatch handy', command: '\\ls  # or  command ls' },
      { title: 'Avoid parsing either listing in scripts — use find -printf or shell globs', command: 'eza --help' },
    ],
    faqs: [
      {
        question: 'Is eza the same as exa?',
        answer: 'No. exa is unmaintained; eza is its actively maintained community fork and the one to install today.',
      },
      {
        question: 'Why do I see boxes instead of icons?',
        answer: 'Your terminal font lacks the glyphs. Install a Nerd Font and select it, or drop --icons — everything else still works.',
      },
      {
        question: 'Can I alias ls to eza safely?',
        answer: 'Interactively, usually. In scripts, no: use the real ls, or avoid parsing listings entirely.',
      },
      {
        question: 'Does eza replace tree and git status?',
        answer: 'It covers casual uses of both (--tree, --git), which is the point; for deep or scripted work, the dedicated tools still go further.',
      },
    ],
    methodNote:
      "ls's version (GNU coreutils 9.4) and the absence of eza were verified on the test machine (Ubuntu 24.04.5 LTS, x86_64) on 22 Dec 2026. Because eza was unavailable there, this page contains no benchmark timings and no version-specific claims about eza; feature descriptions reflect its documented, long-standing behaviour. We would rather publish an honest gap than a borrowed number.",
    relatedComparisons: ['bat-vs-cat', 'fd-vs-find', 'zoxide-vs-cd'],
  },
  {
    slug: 'copilot-cli-vs-claude-code',
    title: 'Copilot CLI vs Claude Code: Copilot wins on price and GitHub, Claude Code wins as a focused terminal agent',
    seoTitle: 'GitHub Copilot CLI vs Claude Code: Pricing, Features & Workflow (2026) | DevBench',
    metaDescription:
      'Product comparison (not a model benchmark) of GitHub Copilot CLI vs Claude Code checked 22 Dec 2026: pricing tiers, AI Credits vs rate windows, headless mode, install, and sources.',
    toolA: 'GitHub Copilot CLI',
    toolB: 'Claude Code',
    category: 'AI Coding CLIs',
    batch: 2,
    featured: false,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: '@github/copilot (docs checked 22 Dec 2026)',
      toolB: 'Claude Code (docs checked 22 Dec 2026)',
    },
    machineSpec: 'Pricing & features verified against vendor pages',
    summary:
      'This is a product comparison, not a model benchmark: we ran no coding task set and invent no scores or speed numbers.',
    verdict: {
      oneLiner:
        'Choose GitHub Copilot CLI if you already pay for Copilot, live in GitHub issues/PRs, want a free tier, or want models from several vendors on one bill. Choose Claude Code if you want Anthropic’s models only, a terminal-first agent with a richer headless contract, and will pay from $20/month (no free tier).',
      useAIf:
        'You already license Copilot, want a free tier ($0) or $10/month entry with completions included, live in GitHub PRs/issues/Actions, or want multi-vendor models via /model.',
      useBIf:
        'You want Anthropic’s Claude models only, one focused agent across terminal/IDE/desktop/web, a richer headless scripting contract (stream-json, --json-schema), and deeper hooks/permissions.',
    },
    benchmarkSummary:
      'Product comparison only — no coding task set was run, and no scores or speed numbers are invented.',
    benchmarkCommentary:
      'Unknown: which fixes your bugs faster. That depends on model, repo, and prompts. Treat any universal-winner claim without a published task set as marketing. Run the same prompt in both on a throwaway branch and compare diffs.',
    benchmarks: [
      {
        task: 'CLI cold startup or task run (run on your own repo branch)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: 'Not benchmarked — see methodology',
        command: 'copilot -p "Explain what this repo does and where tests live"  # vs  claude -p "Explain what this repo does and where tests live"',
      },
    ],
    pricing: {
      summary:
        'Copilot moved to usage-based billing on 1 June 2026: chat/agent/CLI use consumes AI Credits priced by tokens. Anthropic meters a shared pool with 5-hour and weekly windows and multipliers, not a published token allowance. USD before tax; check local-currency pricing.',
      note:
        "Honest read: Copilot's entry tier is half the price and includes editor completions. At $100/month both sell a heavy tier, but in different units — 20,000 credits is a dollar token budget across vendors' models; Claude Max is 5× an unpublished allowance. Neither vendor publishes enough to convert one into the other.",
      rows: [
        { plan: 'Copilot Free', price: '$0', included: 'Limited allowance, 2,000 completions/month, auto model selection' },
        { plan: 'Copilot Pro', price: '$10/month', included: '1,500 AI Credits/month (1,000 base + 500 flex)' },
        { plan: 'Copilot Pro+', price: '$39/month', included: '7,000 AI Credits/month, premium models' },
        { plan: 'Copilot Max', price: '$100/month', included: '20,000 AI Credits/month, priority access' },
        { plan: 'Copilot Business / Enterprise', price: '$19 / $39 seat/mo', included: '1,900 / 3,900 credits per user, pooled' },
        { plan: 'Claude Pro', price: '$20/mo ($200/yr)', included: 'Baseline 5-hour + weekly limits, shared with chat' },
        { plan: 'Claude Max', price: '$100/month', included: '5× Pro usage in both windows' },
        { plan: 'Claude Ultra', price: '$200/month', included: '10× Pro weekly usage; no 5-hour limit for verified accounts' },
        { plan: 'Claude Team / Enterprise / API', price: 'Per seat / per token', included: 'Team & Enterprise include Claude Code; API bills per token with no plan window' },
      ],
    },
    quickCommands: {
      toolA: [
        { command: 'copilot -p "Explain what this repo does and where tests live"', comment: 'first prompt' },
        { command: 'copilot -p "List TODO comments" --output-format json', comment: 'headless JSON output' },
      ],
      toolB: [
        { command: 'claude -p "Explain what this repo does and where tests live"', comment: 'first prompt' },
        { command: 'claude -p "List TODO comments" --output-format json', comment: 'headless JSON / stream-json / --json-schema' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'npm (needs Node.js 22+; Homebrew/WinGet also available)', platform: 'Cross-platform', command: 'npm install -g @github/copilot' },
        { label: 'Launch & authenticate with GitHub (/login)', platform: 'Cross-platform', command: 'copilot' },
      ],
      toolB: [
        { label: 'Native installer (npm package also available)', platform: 'Cross-platform', command: 'curl -fsSL https://claude.ai/install.sh | bash' },
        { label: 'Sign in with paid Claude plan or API key', platform: 'Cross-platform', command: 'claude' },
      ],
    },
    features: [
      { feature: 'Maker', toolA: 'GitHub (Microsoft)', toolB: 'Anthropic' },
      { feature: 'What it is', toolA: 'CLI inside wider Copilot suite', toolB: 'Terminal-first agent (also IDE/desktop/web)' },
      { feature: 'Models', toolA: 'Anthropic, OpenAI, Google, xAI+, auto', toolB: 'Claude models only' },
      { feature: 'Free tier', toolA: 'Yes (Copilot Free, limited allowance)', toolB: 'No (paid plan or API billing)' },
      { feature: 'Cheapest paid entry', toolA: 'Copilot Pro, $10/month', toolB: 'Claude Pro, $20/month ($17/mo annual)' },
      { feature: 'Top individual tier', toolA: 'Copilot Max, $100/month', toolB: 'Claude Ultra, $200/month' },
      { feature: 'Usage metering', toolA: 'AI Credits (1 = $0.01), unlimited completions on paid', toolB: 'Shared 5-hour & weekly limits (Ultra: weekly only if verified)' },
      { feature: 'GitHub integration', toolA: 'Built in (issues, PRs, Actions MCP)', toolB: 'Via gh or an MCP server you add' },
      { feature: 'Headless mode', toolA: 'copilot -p, JSON output', toolB: 'claude -p, JSON, stream-json, --json-schema' },
      { feature: 'Instruction files', toolA: 'AGENTS.md, .github/copilot-instructions.md, CLAUDE.md', toolB: 'CLAUDE.md (and AGENTS.md in some setups)' },
    ],
    whenAWins: [
      'Breadth & GitHub: one subscription covers completions, chat, CLI, cloud PR agent, and code review.',
      'Built-in GitHub tooling — "list my open PRs" needs no extra setup.',
      'Model choice: switch vendors with /model instead of switching products.',
    ],
    whenBWins: [
      'Focus & scripting: one agent engine across terminal, IDE, desktop, and web.',
      'Richer headless contract: --output-format json, stream-json events, and --json-schema.',
      'Deeper hooks/permissions surface for gating tool calls in CI.',
    ],
    migrationPath: [
      { title: 'Pilot both on the same prompt on a throwaway branch', command: 'git checkout -b trial-cli' },
      { title: 'Compare diffs and approve tool calls explicitly for unattended runs', command: 'copilot -p "List TODO comments" --output-format json' },
    ],
    faqs: [
      {
        question: 'Is Copilot CLI free?',
        answer:
          'Yes, on Copilot Free, with a limited credit allowance and auto model selection. Paid plans raise the allowance and unlock model choice.',
      },
      {
        question: 'Is there a free Claude Code?',
        answer: 'No. The cheapest route is Claude Pro at $20/month, or pay-per-token API billing.',
      },
      {
        question: 'Can Copilot CLI use Claude models?',
        answer:
          'Yes — Anthropic models are among the choices on paid Copilot plans, alongside OpenAI, Google and xAI models, subject to plan and admin policy. So "Copilot vs Claude" is partly "Claude inside Copilot vs Claude inside Anthropic’s own agent."',
      },
      {
        question: 'Which should a team standardise on?',
        answer:
          'If you already license Copilot Business/Enterprise, start there. If you standardise on Claude models and heavy CI automation, Claude Code may justify a second bill. Pilot both on real tickets.',
      },
    ],
    sources: [
      { label: 'GitHub Docs, "Plans for GitHub Copilot"', url: 'https://docs.github.com/en/copilot/get-started/plans' },
      { label: 'Mindket, "Claude Code pricing" (checked 21 Dec 2026)', url: 'https://mindket.com/blog/claude-code-pricing' },
      { label: 'TurboAI, "GitHub Copilot vs Claude Code" (updated 21 Dec 2026)', url: 'https://www.turboai.dev/docs/compare/github-copilot-vs-claude-code' },
      { label: 'CLIs.dev, "Claude Code vs GitHub Copilot CLI"', url: 'https://clis.dev/compare/claude-code-vs-copilot-cli' },
      { label: 'Anthropic Help Center, "What is the Pro plan?"', url: 'https://support.claude.com/en/articles/8325606-what-is-the-pro-plan?adset_id=120254809039970387' },
      { label: 'Anthropic Help Center, "What is the Max plan?"', url: 'https://support.claude.com/en/articles/11049741-what-is-the-max-plan' },
      { label: 'GitHub Docs, "Getting started with GitHub Copilot CLI"', url: 'https://docs.github.com/en/copilot/get-started/cli-quickstart' },
    ],
    methodNote:
      "Independent review by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Prices and features change frequently — verify on the vendor's pricing page before purchasing.",
    relatedComparisons: ['delta-vs-git-diff', 'uv-vs-pip', 'fzf-vs-ctrl-r'],
    relatedToolPath: '/tools/text-diff',
  },
  {
    slug: 'delta-vs-git-diff',
    title: 'delta vs git diff: keep git diff, add delta as its pager — if you read diffs in a terminal',
    seoTitle: 'delta vs git diff: Keep git diff, Add delta as Its Pager (2026) | DevBench',
    metaDescription:
      'Compare git-delta with plain git diff (git 2.43.0): syntax highlighting, word-level emphasis, side-by-side view, ~/.gitconfig setup, and honest baseline timings.',
    toolA: 'git diff + delta',
    toolB: 'Plain git diff',
    category: 'Git & Diff',
    batch: 2,
    featured: false,
    lastTested: '22 December 2026',
    benchmarkStatus: 'editorial',
    versionsTested: {
      toolA: 'git-delta (not installed on test host)',
      toolB: 'git 2.43.0',
    },
    machineSpec: 'Linux x86_64',
    summary:
      "This is not really \"delta or git diff.\" Delta does not compute diffs; git still does that. Delta is a syntax-highlighting pager that renders git's output for human eyes.",
    verdict: {
      oneLiner:
        'If you review changes in a terminal, install git-delta and wire it into your ~/.gitconfig; every git diff, git show, and git log -p gets easier to read. If you only read diffs on GitHub/GitLab or in an IDE, skip it.',
      useAIf:
        'You review commits, rebases, agent changes over SSH, or stashes in a terminal and want line numbers, word-level highlights, optional side-by-side view, and n/N file navigation.',
      useBIf:
        'You only read diffs on GitHub/GitLab/IDE, or you are piping plain diff output into scripts, logs, or bug reports (`git --no-pager diff`).',
    },
    benchmarkSummary:
      'delta was not installed in our test environment on 22 Dec 2026 (only git 2.43.0 was present), so there is no delta benchmark here. Plain git diff timings are included for context only.',
    benchmarkCommentary:
      "Plain git diff baseline (context only, NOT a delta benchmark): 20 runs on a small Python example took 0.487 s total (~24 ms/run); 20 runs on a larger change (205 insertions, 204 deletions, 1,817 diff lines) took 0.494 s total (~25 ms/run), dominated by process startup. That tells you git's side is effectively instant at this scale; it says nothing about delta's rendering cost. In practice delta adds a formatting pass and paging through less; if a huge diff ever feels slow, git --no-pager diff is the one-command escape hatch.",
    benchmarks: [
      {
        task: 'Small diff (git 2.43.0 baseline, 20 runs total: 0.487 s / ~24 ms per run)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: '~24 ms',
        command: 'git --no-pager diff',
      },
      {
        task: 'Larger diff — 205 ins / 204 del / 1,817 lines (20 runs total: 0.494 s / ~25 ms per run)',
        toolATime: 'Not benchmarked — see methodology',
        toolBTime: '~25 ms',
        command: 'git --no-pager diff HEAD~1',
      },
    ],
    quickCommands: {
      toolA: [
        { command: 'git diff', comment: 'now rendered by delta automatically' },
        { command: 'git show HEAD', comment: 'same for a commit' },
        { command: 'git log -p', comment: 'same for history' },
        { command: 'git diff | delta -s', comment: 'side-by-side, just this once' },
        { command: 'delta old.py new.py', comment: 'compare two files directly' },
        { command: 'delta --show-config', comment: 'see the configuration delta resolved' },
      ],
      toolB: [
        { command: 'git --no-pager diff', comment: 'plain output, e.g. to paste into an issue' },
        { command: 'git diff --word-diff', comment: 'built-in word markers ([- -] / {+ +})' },
      ],
    },
    installCommands: {
      toolA: [
        { label: 'Homebrew (package is git-delta)', platform: 'macOS', command: 'brew install git-delta' },
        { label: 'Debian / Ubuntu', platform: 'Linux', command: 'sudo apt install git-delta' },
        { label: 'Fedora', platform: 'Linux', command: 'sudo dnf install git-delta' },
        { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S git-delta' },
        { label: 'Cargo (anywhere with Rust)', platform: 'Cross-platform', command: 'cargo install git-delta' },
        { label: 'Confirm you got the right tool', platform: 'Cross-platform', command: 'delta --version' },
      ],
      toolB: [
        { label: 'Built into Git', platform: 'Cross-platform', command: 'git --version' },
      ],
    },
    features: [
      { feature: 'Who computes the diff', toolA: 'Git (delta only formats)', toolB: 'Git' },
      { feature: 'Syntax highlighting', toolA: 'Yes, by file type & theme', toolB: 'No — red/green lines only' },
      { feature: 'Line numbers', toolA: 'Old & new on every line', toolB: 'Only in hunk header (@@ -1,6 +1,7 @@)' },
      { feature: 'Changed words within a line', toolA: 'Changed span highlighted', toolB: 'Whole line marked (--word-diff for markers)' },
      { feature: 'Side-by-side view', toolA: 'Yes (--side-by-side / -s)', toolB: 'No' },
      { feature: 'Moving between files', toolA: 'n / N with navigate = true', toolB: 'Search in less' },
      { feature: 'Moved code', toolA: 'Distinct styling (colorMoved)', toolB: 'Shown as delete + add' },
      { feature: 'Extra dependency', toolA: 'One binary (pkg: git-delta)', toolB: 'None' },
    ],
    whenAWins: [
      'Spotting exact inline edits with syntax highlighting and word-level emphasis.',
      'Navigating multi-file diffs with n/N, line numbers, and optional side-by-side view on wide monitors.',
      'One-time ~/.gitconfig setup upgrades git diff, git show, git log -p, and git add -p automatically.',
    ],
    whenBWins: [
      'Scripts, logs, CI, and copy-paste into issues (`git --no-pager diff` keeps plain output clean).',
      'Minimal environments without extra binaries — or workflows that stay inside an IDE/GitHub diff UI.',
    ],
    migrationPath: [
      { title: 'Install git-delta (not a package literally named delta)', command: 'brew install git-delta  # or apt / dnf / pacman / cargo' },
      { title: 'Set core.pager and interactive.diffFilter', command: 'git config --global core.pager delta && git config --global interactive.diffFilter "delta --color-only"' },
      { title: 'Enable navigate, line numbers, zdiff3 conflicts, and colorMoved', command: 'git config --global delta.navigate true && git config --global delta.line-numbers true' },
      { title: 'Keep conflictStyle and colorMoved in ~/.gitconfig', command: 'git config --global merge.conflictStyle zdiff3 && git config --global diff.colorMoved default' },
    ],
    faqs: [
      {
        question: 'Does delta replace git diff?',
        answer: 'No. Git computes the diff; delta formats it. Remove delta and everything still works, just plainer.',
      },
      {
        question: 'Will it break git add -p?',
        answer: 'Not with interactive.diffFilter = delta --color-only — that is the documented setup for interactive staging.',
      },
      {
        question: 'Does it work outside git?',
        answer: 'Yes: delta file1 file2 compares two files, and it can format plain diff and grep-style output too.',
      },
      {
        question: 'Light terminal theme?',
        answer: 'Set light = true in the [delta] section, or pick a syntax theme; delta --show-syntax-themes lists options in current versions.',
      },
      {
        question: 'Is it worth it if I use an IDE diff view?',
        answer:
          "Only for the diffs you still read in a terminal — git show while debugging, reviewing an agent's changes over SSH, checking a stash. If that is never, skip it.",
      },
    ],
    sources: [
      { label: 'Terminal Guide, "delta (Git) — Beautiful Diff Display"', url: 'https://www.terminal.guide/tools/git-tool/git-delta/' },
      { label: 'Linuxtastic, "delta vs diff: Making Changes Readable"', url: 'https://linuxtastic.com/tools/delta-vs-diff/' },
    ],
    methodNote:
      "Example diffs and baseline git timings are our own, run 22 Dec 2026 with git 2.43.0 in a throwaway repo (delta was not installed). Independent review by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Check the delta project's documentation for the current release and options before installing.",
    relatedComparisons: ['bat-vs-cat', 'ripgrep-vs-grep', 'copilot-cli-vs-claude-code'],
    relatedToolPath: '/tools/text-diff',
  },
];

export function getComparisonBySlug(slug: string): ComparisonEntry | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

export const COMPARISON_CATEGORIES = [
  'All',
  'Search & Files',
  'Python & Packages',
  'Shell & Navigation',
  'Git & Diff',
  'AI Coding CLIs',
  'JSON & Logs',
] as const;
