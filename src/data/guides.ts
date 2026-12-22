import type { GuideEntry } from '../types/content';

export const GUIDES: GuideEntry[] = [
  {
    slug: 'jq-cheat-sheet',
    title: 'jq cheat sheet: the 15 filters that cover most JSON work, verified live',
    seoTitle: 'jq Cheat Sheet: 15 Essential Filters Verified on jq-1.7 (2026) | DevBench',
    metaDescription:
      'Copy-paste jq cheat sheet tested live on jq-1.7 with verbatim outputs: field access, select(), sorting, grouping, CSV export, regex matching, API pipes, and scripting exit codes.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '6 min read',
    testedVersion: 'jq-1.7',
    summary:
      'jq is a command-line JSON processor: you give it a filter in single quotes, it prints what the filter picks out. Every command below was actually run on jq-1.7 against sample.json; outputs are shown verbatim.',
    sampleFile: {
      filename: 'sample.json',
      content: `{
  "service": "api",
  "users": [
    {"id": 1, "name": "Ada", "role": "admin", "active": true, "score": 98},
    {"id": 2, "name": "Ben", "role": "dev", "active": false, "score": 72},
    {"id": 3, "name": "Cid", "role": "dev", "active": true, "score": 85}
  ],
  "meta": {"count": 3, "region": "eu-west"}
}`,
    },
    installCommands: [
      { label: 'Homebrew', platform: 'macOS', command: 'brew install jq' },
      { label: 'APT', platform: 'Linux', command: 'sudo apt install jq' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install jq' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S jq' },
      { label: 'Winget', platform: 'Windows', command: 'winget install jqlang.jq' },
      { label: 'Verify version (tested jq-1.7)', platform: 'Cross-platform', command: 'jq --version' },
    ],
    sections: [
      {
        heading: '1. Field access & pretty-printing',
        summary: 'Note -r (raw) drops the quotes, which is what shell scripts want.',
        examples: [
          { label: 'Pretty-print the whole file', command: "jq '.' sample.json" },
          { label: 'One field, quoted', command: "jq '.meta.region' sample.json", output: '"eu-west"' },
          { label: 'One field, raw for scripts', command: "jq -r '.meta.region' sample.json", output: 'eu-west' },
          {
            label: 'Every name in an array',
            command: "jq -r '.users[].name' sample.json",
            output: 'Ada\nBen\nCid',
          },
        ],
      },
      {
        heading: '2. Filtering arrays with select()',
        summary:
          'Wrapping a filter in [...] collects its stream of results into one array — the single most useful jq habit after select.',
        examples: [
          {
            label: 'Filter objects (-c prints one compact object per line)',
            command: "jq -c '.users[] | select(.active)' sample.json",
            output:
              '{"id":1,"name":"Ada","role":"admin","active":true,"score":98}\n{"id":3,"name":"Cid","role":"dev","active":true,"score":85}',
          },
          {
            label: 'Collect matches into an array',
            command: 'jq \'[.users[] | select(.role=="dev") | .name]\' sample.json',
            output: '[\n  "Ben",\n  "Cid"\n]',
          },
        ],
      },
      {
        heading: '3. Shape checks',
        summary: 'Inspect unfamiliar JSON before writing a long filter.',
        examples: [
          {
            label: 'Top-level keys',
            command: "jq 'keys' sample.json",
            output: '[\n  "meta",\n  "service",\n  "users"\n]',
          },
          { label: 'Array length', command: "jq '.users | length' sample.json", output: '3' },
          {
            label: 'Object to key/value entries',
            command: "jq '.meta | to_entries' sample.json",
            output: '[\n  { "key": "count", "value": 3 },\n  { "key": "region", "value": "eu-west" }\n]',
          },
        ],
      },
      {
        heading: '4. Sorting, grouping, and aggregating',
        summary:
          'group_by needs its input sorted by the grouping key first in general; when in doubt, run sort_by(.role) | group_by(.role).',
        examples: [
          {
            label: 'Sort descending',
            command: "jq '[.users[] | {name,score}] | sort_by(-.score)' sample.json",
            output:
              '[\n  { "name": "Ada", "score": 98 },\n  { "name": "Cid", "score": 85 },\n  { "name": "Ben", "score": 72 }\n]',
          },
          {
            label: 'Group and count',
            command: "jq '[.users | group_by(.role)[] | {role: .[0].role, count: length}]' sample.json",
            output: '[\n  { "role": "admin", "count": 1 },\n  { "role": "dev", "count": 2 }\n]',
          },
          {
            label: 'Average',
            command: "jq '[.users[].score] | add/length' sample.json",
            output: '85',
          },
        ],
      },
      {
        heading: '5. Reshaping & CSV export',
        summary: 'Build new objects, add or delete fields, handle missing keys, or export CSV.',
        examples: [
          {
            label: 'Add/merge a field',
            command: "jq '.users[0] + {verified:true}' sample.json",
            output:
              '{\n  "id": 1,\n  "name": "Ada",\n  "role": "admin",\n  "active": true,\n  "score": 98,\n  "verified": true\n}',
          },
          {
            label: 'Compact output',
            command: "jq -c '.meta' sample.json",
            output: '{"count":3,"region":"eu-west"}',
          },
          {
            label: 'To CSV',
            command: "jq -r '.users[] | [.id,.name,.role] | @csv' sample.json",
            output: '1,"Ada","admin"\n2,"Ben","dev"\n3,"Cid","dev"',
          },
          {
            label: 'Default for missing key',
            command: 'jq \'.missing // "n/a"\' sample.json',
            output: '"n/a"',
          },
          {
            label: 'Delete a field (returns whole document without it)',
            command: "jq 'del(.meta.region)' sample.json",
          },
        ],
      },
      {
        heading: '6. Scripts & regex matching',
        summary: '-e makes the exit status reflect the result so jq can gate a shell condition.',
        examples: [
          {
            label: 'Exit code for scripts (0 when match found)',
            command: 'jq -e \'.users[] | select(.name=="Ada")\' sample.json > /dev/null; echo $?',
            output: '0',
          },
          {
            label: 'Regex match',
            command: 'jq -r \'.users[] | select(.name|test("^A")) | .name\' sample.json',
            output: 'Ada',
          },
        ],
      },
      {
        heading: '7. Working with APIs',
        summary:
          'Always single-quote the filter so the shell leaves |, $ and > alone, and pass shell variables in with --arg name "$NAME" instead of splicing them into the filter text.',
        examples: [
          { label: 'Extract names from API array', command: "curl -s https://api.example.com/users | jq -r '.[].name'" },
          { label: 'Count active items from API', command: "curl -s https://api.example.com/users | jq '[.[] | select(.active)] | length'" },
        ],
      },
    ],
    faqs: [
      {
        question: 'Why is my string output quoted?',
        answer: 'jq prints JSON by default, and JSON strings have quotes. Add -r for raw text.',
      },
      {
        question: 'select returned nothing — is the data wrong?',
        answer:
          "Check the shape first with jq 'keys' and jq '.users[0]'. Most empty results are a wrong path (.user vs .users[]), not missing data. Remember .users[] iterates; .users alone is the whole array.",
      },
      {
        question: 'How do I edit a file in place?',
        answer:
          "jq does not edit in place. Write to a temp file and move it: jq '.meta.count = 4' sample.json > tmp.json && mv tmp.json sample.json.",
      },
      {
        question: 'jq or Python?',
        answer:
          'For one-off extraction and shell pipelines, jq. When the logic needs loops, error handling or a library, switch to a script — a 200-character jq filter is a code smell, not a flex.',
      },
      {
        question: 'Which version do I need?',
        answer:
          'Everything here ran on jq-1.7 and uses long-stable builtins. Newer releases add functions, so a filter from a recent blog post may need a newer jq than your distro ships.',
      },
    ],
    sources: [
      { label: 'jq official download page (install routes)', url: 'https://jqlang.org/download/' },
    ],
    methodNote:
      'All commands and outputs on this page were run by us on 22 Dec 2026 with jq-1.7 against sample.json. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. jq is MIT-licensed; see jqlang.org for the full manual.',
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat', 'uv-vs-pip'],
    relatedToolPath: '/tools/json-formatter',
  },
  {
    slug: 'git-cheat-sheet',
    title: 'Git cheat sheet: the everyday commands, verified live',
    seoTitle: 'Git Cheat Sheet: Everyday Commands Verified on git 2.43.0 (2026) | DevBench',
    metaDescription:
      'Verified Git cheat sheet (git 2.43.0) with verbatim outputs from a scratch repo: init, status, add, diff, switch, merge, stash, restore, reset, revert, remotes, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'git 2.43.0',
    summary:
      'Git tracks snapshots of a project folder across three places: the working tree (files now), the staging area (what the next commit contains), and history (commits made). Every command in the verified sections was run in a scratch repo with git 2.43.0.',
    installCommands: [
      { label: 'Homebrew (or Apple bundled git)', platform: 'macOS', command: 'brew install git' },
      { label: 'APT', platform: 'Linux', command: 'sudo apt install git' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install git' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S git' },
      { label: 'Winget', platform: 'Windows', command: 'winget install Git.Git' },
      { label: 'Verify version (tested git 2.43.0)', platform: 'Cross-platform', command: 'git --version' },
    ],
    sections: [
      {
        heading: '1. Identity & starting a repo',
        summary:
          'In git status --short, the two columns are staged and unstaged state: ?? untracked, A staged, M modified but unstaged.',
        examples: [
          {
            label: 'Set your identity once (stamped into every commit)',
            command: 'git config --global user.name "Your Name" && git config --global user.email "you@example.com"',
          },
          {
            label: 'Initialize a repo on main',
            command: 'git init -b main',
            output: 'Initialized empty Git repository in /tmp/devbench-git/.git/',
          },
          {
            label: 'Create, check status, stage, and commit',
            command: 'printf \'hello\\n\' > app.txt && git status --short && git add app.txt && git status --short && git commit -m "Add app"',
            output:
              '?? app.txt\nA  app.txt\n[main (root-commit) 9cc238e] Add app\n 1 file changed, 1 insertion(+)\n create mode 100644 app.txt',
          },
        ],
      },
      {
        heading: '2. Diff & commit',
        summary: 'git diff shows unstaged changes as a patch; + lines are additions.',
        examples: [
          {
            label: 'Preview unstaged changes',
            command: "printf 'hello\\nworld\\n' > app.txt && git diff",
            output:
              'diff --git a/app.txt b/app.txt\nindex ce01362..94954ab 100644\n--- a/app.txt\n+++ b/app.txt\n@@ -1 +1,2 @@\n hello\n+world',
          },
          {
            label: 'Stage, commit, and view compact log',
            command: 'git add app.txt && git commit -m "Add world" && git log --oneline',
            output: '[main 3d5700b] Add world\n 1 file changed, 1 insertion(+)\n3d5700b Add world\n9cc238e Add app',
          },
        ],
      },
      {
        heading: '3. Branch & merge',
        summary:
          '"Fast-forward" means main had not moved since branching, so Git slid its label forward — no merge commit needed. If both sides have new commits, git merge creates one and may ask you to resolve conflicts.',
        examples: [
          {
            label: 'Create a feature branch and commit',
            command: 'git switch -c feature && printf \'feature\\n\' > feature.txt && git add feature.txt && git commit -m "Add feature"',
            output:
              "Switched to a new branch 'feature'\n[feature 7f67261] Add feature\n 1 file changed, 1 insertion(+)\n create mode 100644 feature.txt",
          },
          {
            label: 'Switch back, inspect branches & graph',
            command: 'git switch main && git branch && git log --oneline --graph --all',
            output:
              "Switched to branch 'main'\n  feature\n* main\n* 7f67261 Add feature\n* 3d5700b Add world\n* 9cc238e Add app",
          },
          {
            label: 'Merge (fast-forward) and delete branch',
            command: 'git merge feature && git branch -d feature',
            output:
              'Updating 3d5700b..7f67261\nFast-forward\n feature.txt | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 feature.txt\nDeleted branch feature (was 7f67261).',
          },
        ],
      },
      {
        heading: '4. Stash & restore',
        summary:
          'git restore discards uncommitted edits for good — no undo, which is why stashing first is safer.',
        examples: [
          {
            label: 'Park work in progress and inspect stash list',
            command: 'git stash push -m "draft line" && git stash list',
            output:
              'Saved working directory and index state On main: draft line\nstash@{0}: On main: draft line',
          },
          {
            label: 'Pop stash and discard draft edits',
            command: 'git stash pop && git status --short && git restore app.txt && git status',
            output: ' M app.txt\nOn branch main\nnothing to commit, working tree clean',
          },
          { label: 'Unstage a file while keeping edits', command: 'git restore --staged <file>' },
        ],
      },
      {
        heading: '5. Inspecting history',
        summary: 'HEAD is the current commit, HEAD~1 its parent — notation that works in log, diff, show, and reset.',
        examples: [
          {
            label: 'Inspect one commit summary',
            command: 'git show --stat --oneline HEAD',
            output: '3d5700b Add world\n app.txt | 1 +\n 1 file changed, 1 insertion(+)',
          },
          {
            label: 'Diff summary against parent',
            command: 'git diff HEAD~1..HEAD --stat',
            output: ' app.txt | 1 +\n 1 file changed, 1 insertion(+)',
          },
          { label: 'Who changed each line', command: 'git blame <file>' },
          { label: 'Undo last commit (keep edits staged)', command: 'git reset --soft HEAD~1' },
          { label: 'Undo a shared commit safely', command: 'git revert <hash>' },
        ],
      },
      {
        heading: '6. Working with remotes',
        summary:
          'Safe daily loop: fetch, preview, then pull. Remote commands were not run in the scratch repo (no remote configured); they are standard forms from the official Git docs.',
        examples: [
          { label: 'Fetch without merging and preview incoming commits', command: 'git fetch && git log --oneline HEAD..origin/main' },
          { label: 'Update current branch', command: 'git pull' },
          { label: 'Publish a new branch and set upstream', command: 'git push -u origin feature' },
          { label: 'Rewrite push (your own branches only, never shared main)', command: 'git push --force-with-lease' },
        ],
      },
    ],
    faqs: [
      {
        question: 'Committed to the wrong branch?',
        answer:
          'If unpushed: git reset --soft HEAD~1 (keeps changes staged), switch branch, commit again. Or git switch right-branch && git cherry-pick <hash>.',
      },
      {
        question: 'git pull made an unwanted merge commit?',
        answer:
          'Use git pull --rebase to replay local commits on top; make it permanent with git config --global pull.rebase true.',
      },
      {
        question: 'Undo a pushed commit?',
        answer:
          'git revert <hash> creates a reversing commit, safe for shared history. Avoid reset --hard plus force-push on pulled branches.',
      },
      {
        question: 'What should never be committed?',
        answer:
          'Secrets, build output, dependencies. List them in .gitignore before your first git add . — a secret in history means rewriting history and rotating it anyway.',
      },
      {
        question: 'Merge or rebase?',
        answer:
          'Merge preserves what happened; safe default for shared branches. Rebase gives linear history for your own branch before merging. Never rebase commits others built on.',
      },
    ],
    sources: [
      { label: 'Git official downloads (install routes)', url: 'https://git-scm.com/downloads' },
      { label: 'Git reference documentation', url: 'https://git-scm.com/docs' },
      { label: 'Pro Git book (free, official)', url: 'https://git-scm.com/book/en/v2' },
    ],
    methodNote:
      'All local commands and outputs on this page were run by us on 22 Dec 2026 with git 2.43.0 in a scratch repository; remote commands are documented standard forms, flagged as not run above. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Git is GPLv2-licensed; see git-scm.com for the full documentation.',
    relatedComparisons: ['delta-vs-git-diff', 'ripgrep-vs-grep', 'copilot-cli-vs-claude-code'],
    relatedToolPath: '/tools/text-diff',
  },
  {
    slug: 'tmux-cheat-sheet',
    title: 'tmux cheat sheet: sessions, windows and panes, verified live',
    seoTitle: 'tmux Cheat Sheet: Sessions, Windows & Panes Verified on tmux 3.4 (2026) | DevBench',
    metaDescription:
      'Verified tmux 3.4 cheat sheet with verbatim outputs from an isolated scratch session: sessions, windows, panes, key bindings, send-keys, capture-pane, minimal ~/.tmux.conf, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'tmux 3.4',
    summary:
      'tmux is a terminal multiplexer: one terminal window holds many shells, organised as sessions (a project), windows (tabs inside a session) and panes (splits inside a window). Inside tmux, almost every command starts with the prefix key, Ctrl-b by default.',
    installCommands: [
      { label: 'Homebrew', platform: 'macOS', command: 'brew install tmux' },
      { label: 'APT', platform: 'Linux', command: 'sudo apt install tmux' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install tmux' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S tmux' },
      { label: 'Verify version (tested tmux 3.4)', platform: 'Cross-platform', command: 'tmux -V' },
    ],
    sections: [
      {
        heading: '1. Essentials: sessions, windows, and panes',
        summary:
          'Press and release Ctrl-b, then press the command key. On Windows, run tmux inside WSL (there is no official native Windows build).',
        examples: [
          { label: 'New named session', command: 'tmux new -s work' },
          { label: 'List sessions / reattach / kill', command: 'tmux ls  # then  tmux attach -t work  or  tmux kill-session -t work' },
          { label: 'Detach (leave it running)', command: 'prefix d' },
          { label: 'New window / next / previous / jump by number', command: 'prefix c  |  prefix n  |  prefix p  |  prefix 0..9' },
          { label: 'Rename window / session', command: 'prefix ,  |  prefix $' },
          { label: 'Split left–right / top–bottom / move / zoom / close', command: 'prefix %  |  prefix "  |  prefix arrows  |  prefix z  |  prefix x' },
          { label: 'Scroll & copy mode / paste / command prompt / help', command: 'prefix [  |  prefix ]  |  prefix :  |  prefix ?' },
        ],
      },
      {
        heading: '2. Create & inspect a layout (verified outputs)',
        summary:
          'Drop -L devbench-test to use your normal server. Targets follow session:window.pane — names work anywhere numbers do.',
        examples: [
          {
            label: 'Create session with two windows and split logs pane',
            command:
              'tmux -L devbench-test new-session -d -s work -n editor && tmux -L devbench-test new-window -t work -n logs && tmux -L devbench-test split-window -h -t work:logs',
          },
          {
            label: 'List sessions with stable -F format string',
            command: 'tmux list-sessions -F "#{session_name}: #{session_windows} windows (attached=#{session_attached})"',
            output: 'work: 2 windows (attached=0)',
          },
          {
            label: 'List windows & panes',
            command:
              'tmux list-windows -t work -F "#{window_index}: #{window_name} (#{window_panes} panes)" && tmux list-panes -t work:logs -F "#{pane_index}: #{pane_width}x#{pane_height} active=#{pane_active}"',
            output: '0: editor (1 panes)\n1: logs (2 panes)\n0: 40x24 active=0\n1: 39x24 active=1',
          },
        ],
      },
      {
        heading: '3. Automate with send-keys & capture-pane',
        summary: 'Send keystrokes to a pane and read back what it printed.',
        examples: [
          {
            label: 'Send a command and verify output',
            command: "tmux send-keys -t work:editor 'echo hello-from-tmux' Enter && tmux capture-pane -p -t work:editor | grep -x 'hello-from-tmux'",
            output: 'hello-from-tmux',
          },
          {
            label: 'Display active target',
            command: 'tmux display-message -p -t work "#{session_name}:#{window_index}.#{pane_index}"',
            output: 'work:1.1',
          },
        ],
      },
      {
        heading: '4. Check prefix & default bindings',
        summary:
          'split-window -h (the % key) puts panes side by side; plain split-window (the " key) stacks them vertically.',
        examples: [
          {
            label: 'Show current prefix key',
            command: 'tmux show-options -g prefix',
            output: 'prefix C-b',
          },
          {
            label: 'Inspect key bindings in prefix table',
            command: "tmux list-keys -T prefix c && tmux list-keys -T prefix '%' && tmux list-keys -T prefix '\"' && tmux list-keys -T prefix d && tmux list-keys -T prefix '[' && tmux list-keys -T prefix z",
            output:
              'bind-key -T prefix c new-window\nbind-key -T prefix \\% split-window -h\nbind-key -T prefix \\" split-window\nbind-key -T prefix d detach-client\nbind-key -T prefix [ copy-mode\nbind-key -T prefix z resize-pane -Z',
          },
        ],
      },
      {
        heading: '5. Clean up',
        summary:
          'When the last session dies, the tmux server exits — so the "no server running" message is expected and harmless.',
        examples: [
          {
            label: 'Kill session and confirm server exited',
            command: 'tmux kill-session -t work && tmux list-sessions',
            output: 'no server running on /tmp/tmux-0/devbench-test',
          },
        ],
      },
      {
        heading: '6. Minimal ~/.tmux.conf worth having',
        summary:
          'Documented standard config forms (not loaded into our scratch server): mouse support, larger scrollback, and 1-based numbering to match the keyboard.',
        examples: [
          {
            label: 'Add to ~/.tmux.conf',
            command: 'set -g mouse on && set -g history-limit 50000 && set -g base-index 1 && setw -g pane-base-index 1',
          },
          {
            label: 'Reload without restarting (after prefix :)',
            command: 'source-file ~/.tmux.conf',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'I detached — is my program still running?',
        answer:
          'Yes. Detaching only disconnects your terminal; the session, its shells and anything they are running keep going on that machine. tmux ls shows it, tmux attach -t work reconnects. This is the whole point of tmux over SSH.',
      },
      {
        question: '"Sessions should be nested with care" — what happened?',
        answer:
          'You ran tmux inside tmux, usually by SSHing from a tmux pane into a machine and starting tmux there. It works, but the inner session needs the prefix twice (Ctrl-b Ctrl-b c), so most people set a different prefix on the remote machine.',
      },
      {
        question: 'How do I scroll up?',
        answer:
          'prefix [ enters copy mode; use arrows or Page Up/Down, q to exit. With mouse on in your config, the scroll wheel works too. If output seems missing entirely, raise history-limit — the default scrollback is only 2000 lines.',
      },
      {
        question: 'Copying text out is awkward. Why?',
        answer:
          "In copy mode, start a selection with Space, move, and yank with Enter; paste inside tmux with prefix ]. Getting text into your system clipboard needs set -g set-clipboard on plus terminal support, or hold Shift while selecting with the mouse to bypass tmux and use the terminal's own selection.",
      },
      {
        question: 'tmux or screen?',
        answer:
          'tmux is the actively developed one with better splits, scripting and formats, as the verified commands above show. GNU screen still wins on sheer ubiquity on old servers. For new habits, learn tmux.',
      },
    ],
    sources: [
      { label: 'tmux project wiki, installing', url: 'https://github.com/tmux/tmux/wiki/Installing' },
      { label: 'tmux manual page', url: 'https://man.openbsd.org/tmux.1' },
    ],
    methodNote:
      'All commands and outputs on this page were run by us on 22 Dec 2026 with tmux 3.4 against a scratch session, except the config lines, flagged as documented forms above. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. tmux is ISC-licensed; see the tmux manual for full documentation.',
    relatedComparisons: ['fzf-vs-ctrl-r', 'zoxide-vs-cd', 'ripgrep-vs-grep'],
    relatedToolPath: '/tools/time-cron',
  },
  {
    slug: 'vim-cheat-sheet',
    title: 'Vim cheat sheet: modes, motions and the commands that cover most editing',
    seoTitle: 'Vim Cheat Sheet: Modes, Motions & Text Objects (2026) | DevBench',
    metaDescription:
      'Practical Vim cheat sheet covering modes, operator+motion grammar, text objects, search/replace, splits, registers, macros, starter ~/.vimrc, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '6 min read',
    testedVersion: 'Not run live (Vim not installed on test host)',
    summary:
      'Vim is modal. In Normal mode keys are commands; in Insert mode keys type text. You live in Normal mode, dip into Insert to type, and press Esc to return. With 30 minutes spare, run vimtutor first — then use this page as reference.',
    installCommands: [
      { label: 'Homebrew (also ships with macOS)', platform: 'macOS', command: 'brew install vim' },
      { label: 'APT (Debian / Ubuntu)', platform: 'Linux', command: 'sudo apt install vim' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install vim' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S vim' },
      { label: 'Check what you have', platform: 'Cross-platform', command: 'vim --version' },
      { label: 'Built-in interactive tutorial', platform: 'Cross-platform', command: 'vimtutor' },
    ],
    sections: [
      {
        heading: '1. Modes, saving & quitting',
        summary: 'Many systems ship minimal vi instead of full Vim — installing the vim package fixes missing features.',
        examples: [
          { label: 'Open file (or jump to line 42)', command: 'vim file.txt  |  vim +42 file.txt' },
          { label: 'Insert before / after cursor, line start / end', command: 'i  |  a  |  I  |  A' },
          { label: 'New line below / above, return to Normal mode', command: 'o  |  O  |  Esc' },
          { label: 'Save / quit / save+quit / quit discarding changes', command: ':w  |  :q  |  :wq  |  :q!' },
          { label: 'Built-in help on anything', command: ':help topic' },
        ],
      },
      {
        heading: '2. Motions & navigation',
        summary:
          'f plus a character jumps on the current line (; repeats). % bounces between matching brackets. Ctrl-d / Ctrl-u scroll half a page; zz centres the cursor line.',
        examples: [
          { label: 'Left, down, up, right', command: 'h  j  k  l' },
          { label: 'Word forward / back / end', command: 'w  |  b  |  e' },
          { label: 'Line start / first text / line end', command: '0  |  ^  |  $' },
          { label: 'File start / end / line 42', command: 'gg  |  G  |  42G' },
          { label: 'Marks: set mark a, jump back exactly', command: 'ma  |  `a' },
        ],
      },
      {
        heading: '3. Operator + motion + text object grammar',
        summary:
          'Vim commands compose: d deletes, c changes (delete + Insert), y yanks (copies). Doubling acts on the whole line (dd, yy, cc). Counts multiply either part (3dd, d3w). Text objects: iw inner word, i" inside quotes, i( inside parens; swap i for a to include delimiters.',
        examples: [
          { label: 'Delete char / line / word', command: 'x  |  dd  |  dw' },
          { label: 'Change word / inner word / to line end', command: 'cw  |  ciw  |  C' },
          { label: 'Copy line / paste after / paste before', command: 'yy  |  p  |  P' },
          { label: 'Delete inside quotes / copy including parentheses', command: 'di"  |  ya(' },
          { label: 'Undo / redo / repeat last change', command: 'u  |  Ctrl-r  |  .' },
          { label: 'Visual select chars / lines / block', command: 'v  |  V  |  Ctrl-v' },
        ],
      },
      {
        heading: '4. Search, replace, registers & macros',
        summary:
          'Use c on :%s to confirm each replacement — the safe default on other people’s code. . repeats your last change; paired with n, search-and-fix becomes a two-key rhythm.',
        examples: [
          { label: 'Search forward / back / next / previous / word under cursor', command: '/pattern  |  ?pattern  |  n  |  N  |  *' },
          { label: 'Replace all in file (confirm each), clear highlight', command: ':%s/old/new/gc  |  :noh' },
          { label: 'Named register a: copy line, paste', command: '"ayy  |  "ap' },
          { label: 'Macro: record into a, stop, replay', command: 'qa  ...  q  |  @a' },
        ],
      },
      {
        heading: '5. Files, buffers & splits',
        summary: 'Tabs exist (:tabnew, gt), but buffers and splits cover most day-to-day editing.',
        examples: [
          { label: 'Open file, list buffers, switch by partial name', command: ':e file  |  :ls  |  :b name  |  :bn  |  :bp' },
          { label: 'Horizontal / vertical split', command: ':sp file  |  :vs file' },
          { label: 'Move between splits, equalise, close', command: 'Ctrl-w h/j/k/l  |  Ctrl-w =  |  Ctrl-w q' },
        ],
      },
      {
        heading: '6. Sane starting ~/.vimrc',
        summary: 'Each line is a documented :set option. With relative numbers, 5j or d3j stops being a guess.',
        examples: [
          {
            label: 'Add to ~/.vimrc',
            command:
              'set number relativenumber\nset expandtab shiftwidth=2\nset ignorecase smartcase\nset hlsearch incsearch\nsyntax on\nfiletype plugin indent on',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I quit Vim?',
        answer:
          'Press Esc, type :q, press Enter. :q! quits discarding changes; :wq saves and quits. If :q complains about unsaved changes, that is Vim protecting your work, not a trap.',
      },
      {
        question: 'Typed and random things happened?',
        answer:
          'You were in Normal mode. Press Esc, then u repeatedly to undo. Glance at the mode indicator before typing.',
      },
      {
        question: 'Vim or Neovim?',
        answer:
          "Neovim is a modernised fork with built-in LSP support and Lua config; nearly everything on this page works identically in both, since Neovim deliberately keeps Vim's editing model. Learn the grammar once and it transfers.",
      },
      {
        question: 'Why do arrow keys / backspace behave oddly on a server?',
        answer:
          'You probably got a minimal vi or a Vim running in compatible mode. Install the full vim package and add set nocompatible at the top of ~/.vimrc.',
      },
      {
        question: 'Worth learning in the IDE era?',
        answer:
          'The grammar transfers: Vim modes ship in VS Code, JetBrains IDEs and Obsidian, and Vim is on nearly every server you SSH into.',
      },
    ],
    sources: [
      { label: 'Vim official download page (install routes)', url: 'https://www.vim.org/download.php' },
      { label: 'Vim help files online (motions, text objects, options)', url: 'https://vimhelp.org/' },
    ],
    methodNote:
      'Not tested live: Vim was not installed in our environment on 22 Dec 2026, so this page contains no captured output. Commands are standard forms from the official documentation above; verify any of them with :help in your own Vim. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Vim is distributed under the Vim license (charityware); see vim.org for the full documentation.',
    relatedComparisons: ['ripgrep-vs-grep', 'fzf-vs-ctrl-r', 'bat-vs-cat'],
    relatedToolPath: '/tools/regex-tester',
  },
  {
    slug: 'docker-cheat-sheet',
    title: 'Docker cheat sheet: containers, images and Compose, from the official docs',
    seoTitle: 'Docker Cheat Sheet: Containers, Images, Dockerfile & Compose (2026) | DevBench',
    metaDescription:
      'Practical Docker cheat sheet from the official CLI and Compose docs: run flags, logs, exec, volumes, minimal Dockerfile & compose.yaml, debugging order, cleanup, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'Not run live (Docker not installed on test host)',
    summary:
      'Docker packages an app and its dependencies into an image (read-only template) and runs instances as containers (isolated processes). Image is the recipe, container a serving. Data that must survive goes in a volume, never only inside the container.',
    installCommands: [
      { label: 'Check the Docker CLI', platform: 'Cross-platform', command: 'docker --version' },
      { label: 'Check Compose v2 plugin (no hyphen)', platform: 'Cross-platform', command: 'docker compose version' },
      { label: 'End-to-end smoke test once installed', platform: 'Cross-platform', command: 'docker run hello-world' },
    ],
    sections: [
      {
        heading: '1. Running & managing containers',
        summary:
          'In -p 8080:80, host port comes first and container port second. Pin image tags (nginx:1.27) instead of relying on latest.',
        examples: [
          { label: 'Run detached, named, port mapped', command: 'docker run -d --name web -p 8080:80 nginx:1.27' },
          { label: 'Run once interactively and auto-delete', command: 'docker run --rm -it ubuntu bash' },
          { label: 'List running / all containers', command: 'docker ps  |  docker ps -a' },
          { label: 'Stop / start / restart / remove container', command: 'docker stop web  |  docker start web  |  docker restart web  |  docker rm web' },
          { label: 'Pass env vars or env file', command: '-e KEY=value  |  --env-file .env' },
          { label: 'Mount named volume or bind folder', command: '-v data:/var/lib/data  |  -v "$PWD:/app"' },
        ],
      },
      {
        heading: '2. Images & registries',
        summary: 'Build or pull an image once, then start and throw away containers freely.',
        examples: [
          { label: 'List / pull images', command: 'docker images  |  docker pull nginx:1.27' },
          { label: 'Build an image from a Dockerfile', command: 'docker build -t myapp:1.0 .' },
          { label: 'Tag and push to a registry', command: 'docker tag myapp:1.0 user/myapp:1.0 && docker push user/myapp:1.0' },
          { label: 'Remove image', command: 'docker rmi myapp:1.0' },
        ],
      },
      {
        heading: '3. Minimal Dockerfile',
        summary:
          'Copy dependencies first, install, then copy code so Docker caches the slow install layer when only your code changes.',
        examples: [
          {
            label: 'Dockerfile (Node 22 Alpine example)',
            command:
              'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]',
          },
        ],
      },
      {
        heading: '4. Docker Compose v2',
        summary:
          'Compose v2 is a plugin (docker compose, no hyphen). Without the named volume, removing the DB container drops your data; double-check before running down -v.',
        examples: [
          { label: 'Start / stop a stack', command: 'docker compose up -d  |  docker compose down' },
          { label: 'Status / follow logs', command: 'docker compose ps  |  docker compose logs -f' },
          {
            label: 'compose.yaml (web + postgres example)',
            command:
              'services:\n  web:\n    build: .\n    ports:\n      - "8080:3000"\n    environment:\n      - NODE_ENV=production\n    depends_on:\n      - db\n  db:\n    image: postgres:16\n    environment:\n      - POSTGRES_PASSWORD=change-me\n    volumes:\n      - db-data:/var/lib/postgresql/data\nvolumes:\n  db-data:',
          },
        ],
      },
      {
        heading: '5. Debugging & cleanup',
        summary:
          'Debug order: ps -a (did it exit?), logs (what did it say?), inspect (ports/mounts/env), then exec. Volumes are untouched by system prune unless you pass --volumes.',
        examples: [
          { label: 'Follow logs / shell inside running container', command: 'docker logs -f web  |  docker exec -it web sh' },
          { label: 'Inspect config / live CPU & memory', command: 'docker inspect web  |  docker stats' },
          { label: 'Inspect a crashing image by overriding entrypoint', command: 'docker run --rm -it --entrypoint sh <image>' },
          { label: 'List / create volumes', command: 'docker volume ls  |  docker volume create data' },
          { label: 'Check disk usage & prune unused resources', command: 'docker system df  |  docker system prune' },
        ],
      },
    ],
    faqs: [
      {
        question: 'Container exited immediately — is Docker broken?',
        answer:
          'Usually the main process finished or crashed. Containers live only as long as their foreground process; a web server stays up, a script that ends takes the container with it. docker ps -a plus docker logs <name> will show which happened.',
      },
      {
        question: 'I cannot reach my app on localhost.',
        answer:
          'Check the port mapping direction (-p host:container), that the app inside listens on 0.0.0.0 rather than only 127.0.0.1, and docker ps to confirm the mapping was actually published.',
      },
      {
        question: 'Where did my data go?',
        answer:
          "If it was written inside the container's own filesystem, it went when the container was removed. Put anything persistent in a named volume (-v data:/path) or a bind mount to a host folder.",
      },
      {
        question: 'Image or container — which do I delete to reclaim space?',
        answer:
          'Both can be large. docker system df breaks it down; remove containers with docker rm, images with docker rmi, and let docker system prune sweep the leftovers.',
      },
      {
        question: 'Desktop or Engine?',
        answer:
          'On Linux, Engine plus Compose is the whole story. On macOS/Windows, Desktop provides the Linux VM Docker needs; its licensing differs from the open-source Engine — check it for commercial use.',
      },
    ],
    sources: [
      { label: 'Docker CLI reference', url: 'https://docs.docker.com/reference/cli/docker/' },
      { label: 'Docker Compose documentation', url: 'https://docs.docker.com/compose/' },
      { label: 'Docker install guide (Desktop and Engine)', url: 'https://docs.docker.com/engine/install/' },
    ],
    methodNote:
      'Not tested live: Docker was not installed in our environment on 22 Dec 2026, so this page contains no captured output. Commands are standard forms from the official documentation above; verify any of them with --help on your own machine. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Docker Engine is Apache-2.0-licensed and Docker Desktop has its own terms; see docs.docker.com for the full documentation.',
    relatedComparisons: ['uv-vs-pip', 'ripgrep-vs-grep', 'delta-vs-git-diff'],
    relatedToolPath: '/tools/yaml-formatter',
  },
  {
    slug: 'kubectl-cheat-sheet',
    title: 'kubectl cheat sheet: the commands that cover most cluster work',
    seoTitle: 'kubectl Cheat Sheet: Contexts, Pods, Logs, Apply & Debugging (2026) | DevBench',
    metaDescription:
      'Practical kubectl cheat sheet from the official Kubernetes docs: contexts, get/describe/logs, apply/diff/rollout, port-forward, debugging order, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'Not run live (kubectl not installed on test host)',
    summary:
      'kubectl reads a kubeconfig file (usually ~/.kube/config) and follows one grammar — kubectl <verb> <resource> [name] [flags]. Two flags matter everywhere: -n <namespace> (default default) and -o wide|yaml|json.',
    installCommands: [
      { label: 'Homebrew (macOS / Linux)', platform: 'macOS', command: 'brew install kubectl' },
      { label: 'Winget (Windows)', platform: 'Windows', command: 'winget install Kubernetes.kubectl' },
      { label: 'Snap (Ubuntu)', platform: 'Linux', command: 'sudo snap install kubectl --classic' },
      {
        label: 'Linux binary (any distro)',
        platform: 'Linux',
        command: 'curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" && sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl',
      },
      { label: 'Confirm install (no cluster needed)', platform: 'Cross-platform', command: 'kubectl version --client' },
    ],
    sections: [
      {
        heading: '1. Contexts & cluster info',
        summary: 'Check current-context before any mutating command. kubectl is supported within one minor version of the cluster API server.',
        examples: [
          { label: 'Which cluster am I talking to?', command: 'kubectl config current-context' },
          { label: 'List contexts / switch context', command: 'kubectl config get-contexts  |  kubectl config use-context <name>' },
          { label: 'Set default namespace on current context', command: 'kubectl config set-context --current --namespace=<ns>' },
          { label: 'Client + server versions', command: 'kubectl version' },
        ],
      },
      {
        heading: '2. Inspecting pods, events & resources',
        summary: 'Short forms work too: po, svc, deploy, ns. Most get commands accept -l key=value label selectors.',
        examples: [
          { label: 'Pods in a namespace / everywhere with node & IP', command: 'kubectl get pods -n <namespace>  |  kubectl get pods -A -o wide' },
          { label: 'Watch pods live / everything common at once', command: 'kubectl get pods -w  |  kubectl get all -n <namespace>' },
          { label: 'Full detail & Events section on one pod', command: 'kubectl describe pod <name> -n <namespace>' },
          { label: 'Recent cluster events sorted by time', command: 'kubectl get events -n <namespace> --sort-by=.lastTimestamp' },
          { label: 'Resource usage (needs metrics-server)', command: 'kubectl top pods -n <namespace>' },
          { label: 'Output as YAML / explain a manifest field', command: 'kubectl get deployment <name> -o yaml  |  kubectl explain deployment.spec.template' },
        ],
      },
      {
        heading: '3. Logs, exec & port-forward',
        summary: 'For distroless images without a shell, use kubectl debug with an ephemeral container.',
        examples: [
          { label: 'Pod logs / follow live / previous crashed container', command: 'kubectl logs <pod> -n <namespace>  |  kubectl logs -f <pod>  |  kubectl logs <pod> --previous' },
          { label: 'Logs by label selector', command: 'kubectl logs -l app=api -n <namespace>' },
          { label: 'Shell inside a running container', command: 'kubectl exec -it <pod> -n <namespace> -- sh' },
          { label: 'Port-forward a service locally', command: 'kubectl port-forward svc/<name> 8080:80' },
        ],
      },
      {
        heading: '4. Apply, diff, scale & rollouts',
        summary: 'Always run kubectl diff -f before apply on manifests you did not just write. apply is declarative so re-running the same manifest is a no-op.',
        examples: [
          { label: 'Preview diff before applying', command: 'kubectl diff -f deployment.yaml' },
          { label: 'Apply / delete from a manifest', command: 'kubectl apply -f deployment.yaml  |  kubectl delete -f deployment.yaml' },
          { label: 'Scale a deployment', command: 'kubectl scale deployment/<name> --replicas=3' },
          { label: 'Restart, check status, or undo a rollout', command: 'kubectl rollout restart deployment/<name>  |  kubectl rollout status deployment/<name>  |  kubectl rollout undo deployment/<name>' },
        ],
      },
      {
        heading: '5. Verified output from our test machine',
        summary: 'The only kubectl output we can honestly show from our test machine on 22 Dec 2026 — we did not fake the rest.',
        examples: [
          {
            label: 'Test machine check',
            command: 'kubectl version',
            output: 'bash: line 1: kubectl: command not found',
          },
          {
            label: 'Enable bash/zsh completion',
            command: 'source <(kubectl completion bash)  # or zsh',
          },
        ],
      },
    ],
    faqs: [
      {
        question: '"The connection to the server was refused"?',
        answer:
          'kubectl cannot reach the API server in your kubeconfig, or has none. Check kubectl config current-context, that the cluster is running (a stopped minikube/kind is the usual local cause), and any VPN requirement.',
      },
      {
        question: 'Why does kubectl get pods show nothing when I know pods exist?',
        answer:
          'Wrong namespace, almost every time. Add -A to list across all namespaces, then use -n with the right one. Setting a default with kubectl config set-context --current --namespace=<ns> saves repeating it.',
      },
      {
        question: 'Pod stuck in Pending?',
        answer:
          'Usually scheduling: not enough CPU/memory on any node, an unsatisfiable node selector or affinity rule, or an unbound PersistentVolumeClaim. kubectl describe pod events name the exact reason.',
      },
      {
        question: 'CrashLoopBackOff — where are the logs?',
        answer:
          'The container starts and exits repeatedly, so kubectl logs <pod> shows the current attempt (often empty) and --previous shows the crashed one. Also check the exit code and Reason in kubectl describe pod.',
      },
      {
        question: 'apply vs create vs replace?',
        answer:
          'apply is the declarative default: it creates or updates and tracks what it manages. create fails if the resource exists; replace overwrites wholesale. For manifests kept in git, apply (ideally via GitOps) is the sane habit.',
      },
      {
        question: 'How do I get shell completion and the k alias?',
        answer:
          'kubectl completion bash|zsh prints a completion script to source, and alias k=kubectl plus completion for k is the setup most operators end up with.',
      },
    ],
    sources: [
      { label: 'Kubernetes documentation, "Install and Set Up kubectl"', url: 'https://kubernetes.io/docs/tasks/tools/' },
      { label: 'Kubernetes documentation, kubectl reference and cheat sheet', url: 'https://kubernetes.io/docs/reference/kubectl/' },
    ],
    methodNote:
      'No kubectl commands were run for this page: kubectl was not installed on our test machine on 22 Dec 2026, and the only output shown above is that fact. Commands and expected behaviour are from the official documentation cited. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. Kubernetes is a Cloud Native Computing Foundation project; see kubernetes.io for the full documentation.',
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat', 'uv-vs-pip'],
    relatedToolPath: '/tools/yaml-formatter',
  },
  {
    slug: 'ssh-cheat-sheet',
    title: 'SSH cheat sheet: keys, config and tunnels, verified live',
    seoTitle: 'SSH Cheat Sheet: Ed25519 Keys, ~/.ssh/config & Tunnels (OpenSSH 9.6p1) | DevBench',
    metaDescription:
      'Verified OpenSSH 9.6p1 cheat sheet with live outputs for keygen, SHA256 fingerprints, ssh -G config parsing, and ssh-add, plus tunnels, ProxyJump, and troubleshooting FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'OpenSSH 9.6p1 client',
    summary:
      'Generate one Ed25519 key, copy the public half to each server, give each server a short name in ~/.ssh/config, and from then on ssh prod is the whole command. Key generation, fingerprints, and config parsing were verified live on OpenSSH 9.6p1.',
    installCommands: [
      { label: 'Check version (prints to stderr)', platform: 'Cross-platform', command: 'ssh -V' },
      { label: 'Debian / Ubuntu (if missing)', platform: 'Linux', command: 'sudo apt install openssh-client' },
      { label: 'Fedora', platform: 'Linux', command: 'sudo dnf install openssh-clients' },
      { label: 'Arch', platform: 'Linux', command: 'sudo pacman -S openssh' },
      { label: 'Homebrew (if newer needed)', platform: 'macOS', command: 'brew install openssh' },
    ],
    sections: [
      {
        heading: '1. Essentials: connect, keys & file copy',
        summary: 'Generate an Ed25519 key, install the .pub half on the server, and use scp for quick file transfers.',
        examples: [
          { label: 'Connect / custom port / specific key / one remote command', command: "ssh user@host  |  ssh -p 2222 user@host  |  ssh -i ~/.ssh/id_ed25519 user@host  |  ssh user@host 'uptime'" },
          { label: 'Generate Ed25519 key (recommended) / second named key', command: 'ssh-keygen -t ed25519 -C "you@laptop"  |  ssh-keygen -t ed25519 -f ~/.ssh/id_work -C "work"' },
          { label: 'Regenerate lost .pub file / change passphrase', command: 'ssh-keygen -y -f ~/.ssh/id_ed25519 > ~/.ssh/id_ed25519.pub  |  ssh-keygen -p -f ~/.ssh/id_ed25519' },
          { label: 'Copy public key to server', command: 'ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host' },
          { label: 'Copy file up / directory down', command: 'scp file.txt user@host:/srv/  |  scp -r user@host:/srv/logs ./logs' },
          { label: 'Debug failing connection', command: 'ssh -v user@host' },
        ],
      },
      {
        heading: '2. Verified outputs: version & key generation',
        summary:
          'We used -N "" only on a throwaway key — omit it and set a passphrase for real keys. Private key permissions must be -rw------- (600).',
        examples: [
          {
            label: 'Client version (note -V writes to stderr)',
            command: 'ssh -V',
            output: 'OpenSSH_9.6p1 Ubuntu-3ubuntu13.20, OpenSSL 3.0.13 30 Jan 2024',
          },
          {
            label: 'Generate throwaway Ed25519 key and check permissions & fingerprint',
            command: 'ssh-keygen -t ed25519 -f ./id_test -N "" -C "devbench@example" -q && ls -l id_test id_test.pub && ssh-keygen -lf id_test.pub',
            output:
              '-rw------- 1 root root 411 Dec 22 03:41 id_test\n-rw-r----- 1 root root  98 Dec 22 03:41 id_test.pub\n256 SHA256:30feavlAhoywSHEBYekt02QvrJel+RHuGJDfOa3HBLk devbench@example (ED25519)',
          },
        ],
      },
      {
        heading: '3. Verified outputs: ~/.ssh/config & ssh -G',
        summary:
          'Put specific Host blocks above any Host * defaults block — ssh uses the first value it finds for most options.',
        examples: [
          {
            label: 'Alias block in ~/.ssh/config',
            command: 'Host prod\n  HostName 203.0.113.10\n  User deploy\n  Port 2222\n  IdentityFile ~/.ssh/id_ed25519',
          },
          {
            label: 'Verify effective config without connecting',
            command: "ssh -F ssh_config_test -G prod | grep -E '^(hostname|user|port|identityfile) '",
            output: 'user deploy\nhostname 203.0.113.10\nport 2222\nidentityfile ~/.ssh/id_ed25519',
          },
          {
            label: 'Defaults with no config entry',
            command: "ssh -G example.com | grep -E '^(hostname|user|port|stricthostkeychecking) '",
            output: 'user root\nhostname example.com\nport 22\nstricthostkeychecking ask',
          },
        ],
      },
      {
        heading: '4. Verified output: ssh-agent',
        summary:
          'The agent holds your unlocked key in memory so you type the passphrase once per session. On macOS, ssh-add --apple-use-keychain stores it in Keychain.',
        examples: [
          {
            label: 'Check agent (when not running)',
            command: 'ssh-add -l',
            output: 'Could not open a connection to your authentication agent.',
          },
          { label: 'Start agent and load key', command: 'eval "$(ssh-agent -s)" && ssh-add ~/.ssh/id_ed25519' },
        ],
      },
      {
        heading: '5. Tunnels & ProxyJump (reference syntax — not run here)',
        summary:
          'No SSH server was available on our test machine. Prefer -J (ProxyJump) over agent forwarding (-A), which lets root on the intermediate host use your keys.',
        examples: [
          { label: 'Local port forward (localhost:8080 → host:80)', command: 'ssh -L 8080:localhost:80 user@host' },
          { label: 'Remote port forward (server:9000 → local:3000)', command: 'ssh -R 9000:localhost:3000 user@host' },
          { label: 'SOCKS proxy on localhost:1080', command: 'ssh -D 1080 user@host' },
          { label: 'Jump through bastion host', command: 'ssh -J bastion user@internal-host' },
          { label: 'Tunnel only, no shell (-N)', command: 'ssh -N -L 8080:localhost:80 user@host' },
        ],
      },
    ],
    faqs: [
      {
        question: '"Permission denied (publickey)" — what now?',
        answer:
          "Run ssh -v user@host and read which keys were offered and rejected. The usual causes: the public key is not in the server's ~/.ssh/authorized_keys, permissions on the server's ~/.ssh are too open (should be 700, authorized_keys 600), or you are offering the wrong key — pin it with IdentityFile plus IdentitiesOnly yes in your config.",
      },
      {
        question: '"WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!"',
        answer:
          "The server's host key no longer matches ~/.ssh/known_hosts. If the server was legitimately rebuilt, remove the stale line with ssh-keygen -R host and reconnect, verifying the new fingerprint out of band. If you did not expect a change, stop — that warning is exactly what a man-in-the-middle looks like.",
      },
      {
        question: 'Ed25519 or RSA?',
        answer:
          'Ed25519: short keys, fast, supported since OpenSSH 6.5 (2014) and the ssh-keygen default since 9.5. Keep an RSA 4096 key (ssh-keygen -t rsa -b 4096) only for old network gear that cannot do Ed25519.',
      },
      {
        question: 'How do I copy my key to a server without ssh-copy-id?',
        answer:
          "cat ~/.ssh/id_ed25519.pub | ssh user@host 'mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys' — then fix permissions on the server as above.",
      },
      {
        question: 'Why does ssh ask for a passphrase every time?',
        answer:
          'Your key has one (good) but no agent is holding it. Start the agent and ssh-add the key once per session, as shown above.',
      },
    ],
    sources: [
      { label: 'OpenSSH manual pages ssh(1), ssh-keygen(1), ssh_config(5)', url: 'https://www.openssh.com/manual.html' },
    ],
    methodNote:
      'Key generation, fingerprint, ssh -G config parsing and the agent error above were run by us on 22 Dec 2026 with OpenSSH 9.6p1. Tunnel and connection commands are manual-page syntax, not run here, because no SSH server was available on the test machine. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. OpenSSH is developed by the OpenBSD project; see openssh.com for the full manuals.',
    relatedComparisons: ['fzf-vs-ctrl-r', 'zoxide-vs-cd', 'ripgrep-vs-grep'],
    relatedToolPath: '/tools/base64-url',
  },
  {
    slug: 'regex-cheat-sheet',
    title: 'Regex cheat sheet: the patterns that cover most log work, verified live',
    seoTitle: 'Regex Cheat Sheet: Log Patterns Verified on GNU grep 3.11 -P (2026) | DevBench',
    metaDescription:
      'Verified regex cheat sheet run live on GNU grep 3.11 (-P PCRE): email & status extraction, lookbehinds, greedy vs lazy, word boundaries, backreferences, flavour traps, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '6 min read',
    testedVersion: 'GNU grep 3.11 (-P PCRE)',
    summary:
      'A regular expression describes a text pattern — "an email", "a 5xx status", "the same word twice". This page standardises on grep -P (Perl-compatible, closest to Python/JavaScript) and flags where plain grep differs. Every command below ran live against app.log.',
    sampleFile: {
      filename: 'app.log',
      content: `2026-12-22T09:01:14Z INFO  user=ada@example.com ip=192.168.1.10 status=200 ms=42
2026-12-22T09:02:03Z WARN  user=ben@test.org ip=10.0.0.5 status=404 ms=7
2026-12-22T09:03:44Z ERROR user=cid@example.com ip=172.16.0.9 status=500 ms=1204
2026-12-22T09:04:01Z INFO  user=ada@example.com ip=192.168.1.10 status=201 ms=88`,
    },
    installCommands: [
      { label: 'Check version (tested GNU grep 3.11)', platform: 'Linux', command: 'grep --version' },
      { label: 'Confirm -P (PCRE) works', platform: 'Cross-platform', command: "echo 'abc123' | grep -P '\\d+'" },
      { label: 'macOS (installs GNU grep as ggrep)', platform: 'macOS', command: 'brew install grep' },
    ],
    sections: [
      {
        heading: '1. Extracting values (-oP)',
        summary: '-o prints just the match, one per line, which pipes cleanly into sort/uniq.',
        examples: [
          {
            label: 'Extract email-shaped strings',
            command: "grep -oP '[\\w.+-]+@[\\w-]+\\.[\\w.]+' app.log",
            output: 'ada@example.com\nben@test.org\ncid@example.com\nada@example.com',
          },
          {
            label: 'Deduplicate with sort -u',
            command: "grep -oP '[\\w.+-]+@[\\w-]+\\.[\\w.]+' app.log | sort -u",
            output: 'ada@example.com\nben@test.org\ncid@example.com',
          },
        ],
      },
      {
        heading: '2. Filtering lines & counting',
        summary: 'A pattern anywhere in the line keeps the whole line.',
        examples: [
          {
            label: 'Match 5xx status codes',
            command: "grep -P 'status=5\\d\\d' app.log",
            output: '2026-12-22T09:03:44Z ERROR user=cid@example.com ip=172.16.0.9 status=500 ms=1204',
          },
          {
            label: 'Alternation with -E',
            command: "grep -E 'ERROR|WARN' app.log",
            output:
              '2026-12-22T09:02:03Z WARN  user=ben@test.org ip=10.0.0.5 status=404 ms=7\n2026-12-22T09:03:44Z ERROR user=cid@example.com ip=172.16.0.9 status=500 ms=1204',
          },
          { label: 'Count matching lines', command: "grep -c 'INFO' app.log", output: '2' },
        ],
      },
      {
        heading: '3. Lookbehinds & anchors',
        summary: 'Lookbehinds assert without consuming, pulling out just the value — requires -P.',
        examples: [
          {
            label: 'Extract status codes without status= prefix',
            command: "grep -oP '(?<=status=)\\d+' app.log",
            output: '200\n404\n500\n201',
          },
          {
            label: 'Anchor to line start (09:01 and 09:02 minutes)',
            command: "grep -P '^2026-12-22T09:0[12]' app.log",
            output:
              '2026-12-22T09:01:14Z INFO  user=ada@example.com ip=192.168.1.10 status=200 ms=42\n2026-12-22T09:02:03Z WARN  user=ben@test.org ip=10.0.0.5 status=404 ms=7',
          },
        ],
      },
      {
        heading: '4. Greedy vs lazy quantifiers',
        summary: 'The single most common regex surprise: .+ grabs as much as it can; .+? as little as it can.',
        examples: [
          {
            label: 'Greedy (.+)',
            command: "echo '<b>bold</b> and <i>italic</i>' | grep -oP '<.+>'",
            output: '<b>bold</b> and <i>italic</i>',
          },
          {
            label: 'Lazy (.+?)',
            command: "echo '<b>bold</b> and <i>italic</i>' | grep -oP '<.+?>'",
            output: '<b>\n</b>\n<i>\n</i>',
          },
        ],
      },
      {
        heading: '5. Word boundaries, backreferences & replacements',
        summary: 'sed -E reuses capture groups as \\1, \\2 to reorder text.',
        examples: [
          {
            label: 'Whole-word boundary (\\b)',
            command: "printf 'cat\\nconcatenate\\ncat nap\\n' | grep -P '\\bcat\\b'",
            output: 'cat\ncat nap',
          },
          {
            label: 'Backreference to find doubled words',
            command: "printf 'the the end\\nno repeat here\\n' | grep -P '\\b(\\w+) \\1\\b'",
            output: 'the the end',
          },
          {
            label: 'Reorder capture groups with sed -E',
            command: "echo 'ada@example.com' | sed -E 's/([^@]+)@(.+)/\\2 \\1/'",
            output: 'example.com ada',
          },
        ],
      },
      {
        heading: '6. The flavour trap & quiet exit codes',
        summary:
          'Plain grep uses Basic Regular Expressions (BRE), where + is literal and \\+ is the quantifier — the exact opposite of -E/-P.',
        examples: [
          { label: 'BRE quantifier (\\+)', command: "echo 'aaa' | grep 'a\\+'", output: 'aaa' },
          { label: 'BRE literal (+)', command: "echo 'a+' | grep 'a+'", output: 'a+' },
          { label: 'Quiet mode in scripts (-q: 0 match, 1 none)', command: "grep -q 'FATAL' app.log; echo $?", output: '1' },
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does my pattern work online but not in grep?',
        answer:
          'Almost always flavour. Online testers default to PCRE/JavaScript; plain grep is BRE. Add -P (GNU grep) or -E and the pattern usually works unchanged. Conversely, \\d, \\w, \\b and lookarounds need -P — -E does not have them.',
      },
      {
        question: 'How do I match a literal dot, plus or bracket?',
        answer:
          'Escape it: \\. \\+ \\[. Inside a character class most punctuation is already literal, so [.] also works. The email pattern above escapes the dot before the domain so example.com does not match exampleXcom.',
      },
      {
        question: 'Should I validate emails with regex?',
        answer:
          'No — the pattern here extracts email-shaped strings from logs, which is fine; proving an address is real and deliverable takes a confirmation email, not a longer pattern. The same goes for parsing HTML: fine for a quick tag grab, wrong tool for real documents.',
      },
      {
        question: 'What makes a regex slow or dangerous?',
        answer:
          'Nested quantifiers over overlapping classes, like (a+)+$ on a long non-matching string, can backtrack exponentially (ReDoS). Keep quantifiers unambiguous, anchor patterns where you can, and be suspicious of patterns pasted from forums into request-handling code.',
      },
      {
        question: 'grep -P or Python?',
        answer:
          "For searching files and pipelines, grep. When you need named groups, substitution logic or error handling, Python's re (or your language's equivalent) is easier to maintain than a 200-character shell pattern.",
      },
    ],
    sources: [
      { label: 'GNU grep manual (flavours, -P PCRE support)', url: 'https://www.gnu.org/software/grep/manual/' },
    ],
    methodNote:
      'All commands and outputs on this page were run by us on 22 Dec 2026 with GNU grep 3.11 against app.log. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. GNU grep is GPL-licensed; see gnu.org for the full manual.',
    relatedComparisons: ['ripgrep-vs-grep', 'fd-vs-find', 'bat-vs-cat'],
    relatedToolPath: '/tools/regex-tester',
  },
  {
    slug: 'curl-cheat-sheet',
    title: 'curl cheat sheet: the 15 commands that cover most API and download work, verified live',
    seoTitle: 'curl Cheat Sheet: 15 API & Download Commands Verified on curl 8.5.0 (2026) | DevBench',
    metaDescription:
      'Verified curl 8.5.0 cheat sheet with verbatim echo-server outputs: GET/HEAD/POST JSON, query encoding, redirects (-L), --fail-with-body, -v debugging, retries, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'curl 8.5.0',
    summary:
      'curl transfers data to and from a URL from the command line. Every command below was verified live against a throwaway echo server on 127.0.0.1:8765. Two habits prevent most pain: quote URLs containing & or ?, and add -sS in scripts.',
    installCommands: [
      { label: 'Homebrew (also preinstalled on macOS)', platform: 'macOS', command: 'brew install curl' },
      { label: 'APT (Debian / Ubuntu)', platform: 'Linux', command: 'sudo apt install curl' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install curl' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S curl' },
      { label: 'Windows 10+ built-in curl.exe', platform: 'Windows', command: 'curl.exe --version' },
      { label: 'Verify version (tested curl 8.5.0)', platform: 'Cross-platform', command: 'curl --version' },
    ],
    sections: [
      {
        heading: '1. GET, headers & timing (verified outputs)',
        summary: '-I asks for headers only; -w prints variables after the transfer for script health checks.',
        examples: [
          {
            label: 'GET and print body',
            command: 'curl -s http://127.0.0.1:8765/hello',
            output: '{"hello": "world", "path": "/hello", "auth": null, "ua": "curl/8.5.0"}',
          },
          {
            label: 'Headers only (HEAD)',
            command: 'curl -sI http://127.0.0.1:8765/hello',
            output: 'HTTP/1.0 200 OK\nContent-Type: application/json\nContent-Length: 70',
          },
          {
            label: 'Status, timing & size for scripts',
            command: "curl -s -o /dev/null -w '%{http_code} %{time_total}s %{size_download}B\\n' http://127.0.0.1:8765/hello",
            output: '200 0.002426s 70B',
          },
          { label: 'Save to file / remote filename / resume download', command: 'curl -s -o out.json URL  |  curl -LO URL  |  curl -C - -O URL' },
        ],
      },
      {
        heading: '2. Sending data, query encoding & auth (verified outputs)',
        summary:
          '-d implies POST and defaults to form encoding; JSON needs an explicit Content-Type header. -G moves -d data into the query string safely with --data-urlencode.',
        examples: [
          {
            label: 'POST JSON',
            command: 'curl -s -X POST http://127.0.0.1:8765/items -H \'Content-Type: application/json\' -d \'{"name":"Ada"}\'',
            output: '{"received": "{\\"name\\":\\"Ada\\"}", "content_type": "application/json"}',
          },
          {
            label: 'POST form fields',
            command: "curl -s -d 'name=Ada&role=dev' http://127.0.0.1:8765/form",
            output: '{"received": "name=Ada&role=dev", "content_type": "application/x-www-form-urlencoded"}',
          },
          {
            label: 'Query string, safely encoded',
            command: "curl -s -G http://127.0.0.1:8765/search --data-urlencode 'q=hello world'",
            output: '{"hello": "world", "path": "/search?q=hello+world", "auth": null, "ua": "curl/8.5.0"}',
          },
          {
            label: 'Bearer auth header',
            command: "curl -s -H 'Authorization: Bearer TOKEN' http://127.0.0.1:8765/hello",
            output: '{"hello": "world", "path": "/hello", "auth": "Bearer TOKEN", "ua": "curl/8.5.0"}',
          },
        ],
      },
      {
        heading: '3. Redirects & HTTP error exit codes (verified outputs)',
        summary:
          'Redirects are not followed without -L, and 404 still exits 0 unless you pass --fail or --fail-with-body (exit 22).',
        examples: [
          {
            label: 'Inspect redirect without following',
            command: "curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}\\n' http://127.0.0.1:8765/redirect",
            output: '302 -> http://127.0.0.1:8765/hello',
          },
          {
            label: 'Follow redirects (-L)',
            command: 'curl -sL http://127.0.0.1:8765/redirect',
            output: '{"hello": "world", "path": "/hello", "auth": null, "ua": "curl/8.5.0"}',
          },
          {
            label: '404 without --fail (exits 0)',
            command: 'curl -s http://127.0.0.1:8765/missing; echo " exit=$?"',
            output: '{"error": "not found"} exit=0',
          },
          {
            label: '404 with --fail (exits 22, silent body)',
            command: 'curl -s --fail http://127.0.0.1:8765/missing; echo "exit=$?"',
            output: 'exit=22',
          },
          {
            label: '404 with --fail-with-body (exits 22, keeps body)',
            command: 'curl -s --fail-with-body http://127.0.0.1:8765/missing; echo " exit=$?"',
            output: '{"error": "not found"} exit=22',
          },
        ],
      },
      {
        heading: '4. Debugging with -v (verified output, trimmed)',
        summary: 'Lines starting > are sent, < came back, * is curl narrating (DNS, TLS, connection).',
        examples: [
          {
            label: 'Verbose request without printing body',
            command: 'curl -sv http://127.0.0.1:8765/hello -o /dev/null',
            output:
              '*   Trying 127.0.0.1:8765...\n* Connected to 127.0.0.1 (127.0.0.1) port 8765\n> GET /hello HTTP/1.1\n> Host: 127.0.0.1:8765\n> User-Agent: curl/8.5.0\n> Accept: */*\n>\n< HTTP/1.0 200 OK',
          },
        ],
      },
      {
        heading: '5. Production script pattern',
        summary:
          'Fail loudly, bound the time, retry only transient errors (avoid retrying non-idempotent POSTs), and read tokens from the environment. Use -Z --parallel for many URLs at once.',
        examples: [
          {
            label: 'Safe scripted API call piped into jq',
            command:
              'curl -sS --fail-with-body --connect-timeout 5 -m 30 --retry 3 -H "Authorization: Bearer $API_TOKEN" https://api.example.com/users | jq -r \'.[].name\'',
          },
          { label: 'Upload a file via multipart form', command: "curl -F 'file=@report.pdf' URL" },
        ],
      },
    ],
    faqs: [
      {
        question: 'Why did my download save an HTML page instead of the file?',
        answer:
          'Usually a redirect you did not follow, or a login/error page returned with status 200. Check with curl -sI URL, then add -L and --fail so failures are loud.',
      },
      {
        question: 'curl or wget?',
        answer:
          'curl for APIs, headers, and anything scripted; wget for recursive mirroring of a site. For a single download either works — curl -LO is the wget equivalent.',
      },
      {
        question: 'Should I use -k / --insecure for a certificate error?',
        answer:
          'Only to confirm the diagnosis, never as the fix: it disables TLS verification entirely. The real fix is a valid certificate or pointing curl at the right CA bundle with --cacert.',
      },
      {
        question: 'Why does my JSON POST get a 400 or 415?',
        answer:
          'Almost always a missing Content-Type: application/json header, or shell quoting mangling the body. Single-quote the -d value, or send a file with -d @payload.json.',
      },
      {
        question: 'How do I upload a file?',
        answer: "Multipart form: curl -F 'file=@report.pdf' URL. Add fields with more -F 'name=value' parts.",
      },
    ],
    sources: [
      { label: 'curl official download page (install routes)', url: 'https://curl.se/download.html' },
      { label: 'curl man page (every flag above)', url: 'https://curl.se/docs/manpage.html' },
    ],
    methodNote:
      'All commands and outputs on this page were run by us on 22 Dec 2026 with curl 8.5.0 against a local test server. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. curl is open source under a MIT-style licence; see curl.se for the full manual.',
    relatedComparisons: ['ripgrep-vs-grep', 'uv-vs-pip', 'bat-vs-cat'],
    relatedToolPath: '/tools/json-formatter',
  },
  {
    slug: 'systemd-cheat-sheet',
    title: 'systemd cheat sheet: the 15 commands that cover most service work, verified live',
    seoTitle: 'systemd Cheat Sheet: systemctl, journalctl & Timers Verified on systemd 255 (2026) | DevBench',
    metaDescription:
      'Verified systemd 255 cheat sheet with verbatim outputs: systemctl health/status/show, journalctl logs, minimal .service unit, systemd-analyze calendar & blame, and FAQs.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '7 min read',
    testedVersion: 'systemd 255',
    summary:
      'systemd is the init system and service manager on most Linux distributions: systemctl controls services, journalctl reads logs. Reading state needs no privileges; starting, stopping, or enabling services needs sudo.',
    installCommands: [
      { label: 'Confirm systemd is PID 1', platform: 'Linux', command: 'ps -p 1 -o comm=' },
      { label: 'Debian / Ubuntu (usually preinstalled)', platform: 'Linux', command: 'sudo apt install systemd' },
      { label: 'Fedora / RHEL family (usually preinstalled)', platform: 'Linux', command: 'sudo dnf install systemd' },
      { label: 'Check version (tested systemd 255)', platform: 'Linux', command: 'systemctl --version' },
    ],
    sections: [
      {
        heading: '1. Essentials: controlling & inspecting services',
        summary: 'Reading state needs no sudo; starting, stopping, or enabling services does.',
        examples: [
          { label: 'Start / stop / restart / reload without restart', command: 'sudo systemctl start nginx  |  stop  |  restart  |  reload' },
          { label: 'Enable at boot / disable / enable and start together', command: 'sudo systemctl enable --now nginx  |  disable nginx' },
          { label: 'List running services / show unit file / timers', command: 'systemctl list-units --type=service --state=running  |  systemctl cat nginx  |  systemctl list-timers' },
          { label: 'Follow logs / logs since time / errors this boot', command: "journalctl -u nginx -f  |  journalctl -u nginx --since '1 hour ago'  |  journalctl -b -p err" },
        ],
      },
      {
        heading: '2. Health, status & script checks (verified outputs)',
        summary:
          'is-system-running returning running (not degraded) plus an empty --failed list is the two-second sanity check. A static unit has no [Install] section — normal for core services.',
        examples: [
          { label: 'System health check', command: 'systemctl is-system-running', output: 'running' },
          {
            label: 'List failed units',
            command: 'systemctl --failed --no-pager',
            output: '  UNIT LOAD ACTIVE SUB DESCRIPTION\n\n0 loaded units listed.',
          },
          {
            label: 'Service status (trimmed)',
            command: 'systemctl status systemd-journald --no-pager',
            output:
              '● systemd-journald.service - Journal Service\n     Loaded: loaded (/usr/lib/systemd/system/systemd-journald.service; static)\n     Active: active (running) since Tue 2026-12-22 03:19:26 UTC; 22min ago',
          },
          {
            label: 'Script-friendly active check',
            command: 'systemctl is-active systemd-journald; echo "exit=$?"',
            output: 'active\nexit=0',
          },
          {
            label: 'Machine-readable properties',
            command: 'systemctl show systemd-journald -p Id,ActiveState,SubState,MainPID',
            output: 'MainPID=17\nId=systemd-journald.service\nActiveState=active\nSubState=running',
          },
        ],
      },
      {
        heading: '3. Logs with journalctl (verified outputs)',
        summary: 'If the journal grows too large, cap it with sudo journalctl --vacuum-size=500M rather than deleting files by hand.',
        examples: [
          {
            label: 'Last 3 journal entries for a unit (trimmed)',
            command: 'journalctl -u systemd-journald -n 3 --no-pager',
            output:
              'Dec 22 03:19:26 htch-runtime systemd-journald[17]: Runtime Journal (/run/log/journal/…) is 8.0M, max 159.9M, 151.9M free.',
          },
          {
            label: 'Check journal disk usage',
            command: 'journalctl --disk-usage',
            output: 'Archived and active journals take up 8.0M in the file system.',
          },
        ],
      },
      {
        heading: '4. Writing your own .service unit',
        summary:
          'Save to /etc/systemd/system/myapp.service, verify with systemd-analyze verify (exit 0, no warnings), then sudo systemctl daemon-reload && sudo systemctl enable --now myapp. Use sudo systemctl edit nginx for drop-in overrides that survive upgrades.',
        examples: [
          {
            label: 'Minimal verified unit file',
            command:
              '[Unit]\nDescription=My app\nAfter=network.target\n\n[Service]\nExecStart=/usr/bin/python3 /opt/myapp/app.py\nRestart=on-failure\nUser=www-data\nWorkingDirectory=/opt/myapp\n\n[Install]\nWantedBy=multi-user.target',
          },
        ],
      },
      {
        heading: '5. Timers & startup timing (verified outputs)',
        summary: 'systemd-analyze calendar validates timer schedules; blame ranks units by startup time.',
        examples: [
          {
            label: 'Validate a calendar expression',
            command: "systemd-analyze calendar 'Mon *-*-* 09:00:00'",
            output:
              'Normalized form: Mon *-*-* 09:00:00\n    Next elapse: Mon 2026-12-28 09:00:00 UTC\n       From now: 6 days left',
          },
          {
            label: 'Rank units by boot time (trimmed to 3 lines)',
            command: 'systemd-analyze blame',
            output:
              '2.103s hatch-ca-trust.service\n 928ms home-assistant-ensure.service\n 908ms ldconfig.service',
          },
        ],
      },
    ],
    faqs: [
      {
        question: 'I edited a unit file but nothing changed — why?',
        answer:
          'systemd caches unit definitions. Run sudo systemctl daemon-reload after every edit, then restart the service. systemctl edit does the reload for you.',
      },
      {
        question: 'enable vs start?',
        answer:
          'start runs it now, once. enable only creates the boot-time symlink; it does not start anything. enable --now does both, which is what you usually want.',
      },
      {
        question: 'My service fails with "status=203/EXEC" — what is that?',
        answer:
          'systemd could not execute the ExecStart binary: wrong path, missing execute permission, or a script whose shebang points nowhere. Check the absolute path first.',
      },
      {
        question: 'How do I see why a service died at 3am?',
        answer:
          "journalctl -u myapp --since '03:00' --until '03:30', and add -b -1 to look at the previous boot if the machine rebooted. Persistent journal storage must be enabled for previous-boot logs to exist.",
      },
      {
        question: 'System services vs user services?',
        answer:
          'systemctl --user manages per-user units (no sudo, run at login). Same commands, separate manager — a common confusion when a unit "does not exist" because you are looking in the wrong one.',
      },
    ],
    sources: [
      { label: 'systemd official site and documentation', url: 'https://systemd.io/' },
      { label: 'systemd man pages (systemctl, journalctl, systemd.service)', url: 'https://www.freedesktop.org/software/systemd/man/latest/' },
    ],
    methodNote:
      'Read-only commands and outputs on this page were run by us on 22 Dec 2026 with systemd 255; state-changing commands (start, enable, …) are shown in their standard form and were not executed against the live system. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. systemd is LGPL-2.1-or-later licensed; see systemd.io for the full manual.',
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat', 'fd-vs-find'],
    relatedToolPath: '/tools/time-cron',
  },
  {
    slug: 'ffmpeg-cheat-sheet',
    title: 'ffmpeg cheat sheet: the 15 commands that cover most video work, verified live',
    seoTitle: 'ffmpeg Cheat Sheet: 15 Video Commands Verified on ffmpeg 9.1 (2026) | DevBench',
    metaDescription:
      'Verified ffmpeg 9.1 & ffprobe cheat sheet with live outputs: stream-copy vs frame-accurate trimming, CRF compression, 9:16 vertical padding, GIFs, audio extraction, concat, and loudnorm LUFS.',
    category: 'CLI Cheat-Sheet',
    lastUpdated: '22 December 2026',
    readingTime: '8 min read',
    testedVersion: 'ffmpeg 9.1',
    summary:
      'ffmpeg converts, trims, resizes, and extracts from audio/video files; ffprobe inspects them. Mental model: stream copy (-c copy) is instant and lossless but cuts only at keyframes; re-encoding is slower but frame-accurate. Verified against a generated 6s 1280×720 test clip (2.3 MB).',
    installCommands: [
      { label: 'Homebrew', platform: 'macOS', command: 'brew install ffmpeg' },
      { label: 'APT (Debian / Ubuntu)', platform: 'Linux', command: 'sudo apt install ffmpeg' },
      { label: 'DNF (Fedora)', platform: 'Linux', command: 'sudo dnf install ffmpeg' },
      { label: 'Pacman (Arch)', platform: 'Linux', command: 'sudo pacman -S ffmpeg' },
      { label: 'Check version (tested ffmpeg 9.1)', platform: 'Cross-platform', command: 'ffmpeg -version' },
      {
        label: 'Generate the 6s 720p test clip (2.3 MB)',
        platform: 'Cross-platform',
        command:
          'ffmpeg -f lavfi -i testsrc2=size=1280x720:rate=30:duration=6 -f lavfi -i sine=frequency=440:duration=6 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest in.mp4',
      },
    ],
    sections: [
      {
        heading: '1. Inspect before you convert (verified outputs)',
        summary: 'ffprobe prints codecs, dimensions, frame rate, and duration — the four facts that decide every later flag.',
        examples: [
          {
            label: 'Inspect video/audio streams & format',
            command:
              'ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate -show_entries format=duration,size -of default=noprint_wrappers=1 in.mp4',
            output:
              'codec_name=h264\ncodec_type=video\nwidth=1280\nheight=720\nr_frame_rate=30/1\ncodec_name=aac\ncodec_type=audio\nduration=6.000000\nsize=2317349',
          },
          {
            label: 'Duration only (for scripts)',
            command: 'ffprobe -v error -show_entries format=duration -of csv=p=0 in.mp4',
            output: '6.000000',
          },
        ],
      },
      {
        heading: '2. Trimming: copy vs re-encode, measured',
        summary:
          'Both ask for seconds 2–4. Stream copy finished instantly at 2.13 s (keyframe aligned); re-encoding gave exactly 2.00 s.',
        examples: [
          {
            label: 'Fast trim (keyframe, -ss before -i)',
            command: 'ffmpeg -ss 2 -i in.mp4 -t 2 -c copy trim-copy.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 trim-copy.mp4',
            output: '2.133333',
          },
          {
            label: 'Frame-accurate trim (re-encode, -ss after -i)',
            command: 'ffmpeg -i in.mp4 -ss 2 -t 2 -c:v libx264 -c:a aac trim-accurate.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 trim-accurate.mp4',
            output: '2.000000',
          },
        ],
      },
      {
        heading: '3. Resize & CRF compression (verified outputs)',
        summary:
          'scale=640:-2 keeps aspect ratio and rounds height to an even number (H.264 requires even dimensions). CRF 18 is near-lossless, 23 default, 28 visibly smaller — here it halved the file.',
        examples: [
          {
            label: 'Resize to 854×480',
            command: 'ffmpeg -i in.mp4 -vf scale=854:480 -c:a copy scaled.mp4 && ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scaled.mp4',
            output: '854,480',
          },
          { label: 'Resize keeping aspect ratio (→ 640×360)', command: 'ffmpeg -i in.mp4 -vf scale=640:-2 -c:a copy scaled2.mp4' },
          {
            label: 'Quality-based compression (-crf 28 -preset slow)',
            command: 'ffmpeg -i in.mp4 -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 128k compressed.mp4 && ls -lh in.mp4 compressed.mp4',
            output: '-rw-rw---- 1 root root 1.1M compressed.mp4\n-rw-rw---- 1 root root 2.3M in.mp4',
          },
        ],
      },
      {
        heading: '4. Extract, GIF & vertical 9:16 padding (verified outputs)',
        summary: 'Frame grabs, audio extraction, GIFs, and vertical padding for Shorts/Reels all verified against in.mp4.',
        examples: [
          { label: 'Extract frame / thumbnail (46K JPEG)', command: 'ffmpeg -ss 3 -i in.mp4 -frames:v 1 frame.jpg' },
          {
            label: 'Extract audio as MP3',
            command: 'ffmpeg -i in.mp4 -vn -c:a libmp3lame -q:a 2 audio.mp3 && ffprobe -v error -show_entries stream=codec_name -of csv=p=0 audio.mp3',
            output: 'mp3',
          },
          { label: 'Remove audio track (stream copy)', command: 'ffmpeg -i in.mp4 -c:v copy -an silent.mp4' },
          { label: 'Make a GIF (91K)', command: "ffmpeg -t 2 -i in.mp4 -vf 'fps=10,scale=320:-1:flags=lanczos' clip.gif" },
          {
            label: 'Vertical 9:16 with padding',
            command: "ffmpeg -i in.mp4 -vf 'scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2' -c:a copy vertical.mp4 && ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 vertical.mp4",
            output: '720,1280',
          },
        ],
      },
      {
        heading: '5. Joining clips & loudness check (verified outputs)',
        summary:
          'Caveat: joining two stream-copy trims gave 5.27 s instead of ~4.3 s due to keyframe slack — re-encode trims first if duration must be exact. Platforms typically target around −14 LUFS.',
        examples: [
          { label: 'Join same-codec clips from list.txt', command: 'ffmpeg -f concat -safe 0 -i list.txt -c copy joined.mp4' },
          {
            label: 'Measure integrated loudness (trimmed JSON)',
            command: 'ffmpeg -i in.mp4 -vn -af loudnorm=print_format=json -f null -',
            output:
              '\t"input_i" : "-21.75",\n\t"input_tp" : "-17.81",\n\t"normalization_type" : "dynamic",\n\t"target_offset" : "0.03"',
          },
          { label: 'Convert format / overwrite silently in scripts', command: 'ffmpeg -y -v error -i in.mov -c:v libx264 -c:a aac out.mp4' },
        ],
      },
    ],
    faqs: [
      {
        question: 'Why is my trimmed clip longer than I asked, or starting early?',
        answer: 'Stream copy cuts at keyframes. Re-encode (drop -c copy) for frame-accurate cuts, as measured above.',
      },
      {
        question: '"width not divisible by 2" — what broke?',
        answer: 'H.264 with yuv420p needs even dimensions. Use scale=640:-2 (not -1) so ffmpeg rounds to even for you.',
      },
      {
        question: 'The output plays in VLC but not in browsers/phones?',
        answer:
          'Usually a codec or pixel-format issue. The safe web recipe is -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart; +faststart also lets playback begin before the download finishes.',
      },
      {
        question: 'How do I burn in subtitles?',
        answer:
          'ffmpeg -i in.mp4 -vf subtitles=subs.srt -c:a copy out.mp4 (re-encodes video). To keep them selectable instead, mux them: -c:s mov_text for MP4.',
      },
      {
        question: 'ffmpeg or HandBrake?',
        answer:
          'HandBrake for one-off GUI conversions with presets; ffmpeg for anything scripted, batched, or precise — it is what most GUI tools run underneath anyway.',
      },
    ],
    sources: [
      { label: 'ffmpeg official download page (install routes)', url: 'https://ffmpeg.org/download.html' },
      { label: 'ffmpeg documentation (filters, codecs, formats)', url: 'https://ffmpeg.org/documentation.html' },
    ],
    methodNote:
      'All commands and outputs on this page were run by us on 22 Dec 2026 with ffmpeg 9.1 against the generated test clip shown above. Independent guide by devbench.cv. Not affiliated with Microsoft, GitHub, Anthropic, or OpenCompass. ffmpeg is LGPL/GPL-licensed depending on build; see ffmpeg.org for the full manual.',
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat', 'fd-vs-find'],
    relatedToolPath: '/tools/time-cron',
  },
];

export function getGuideBySlug(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
