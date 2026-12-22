import type { FaqItem } from '../types/content';

export interface ErrorFixEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Shell & PATH' | 'Permissions' | 'Networking' | 'Git' | 'SSH' | 'Python' | 'Docker' | 'Kubernetes' | 'System & Disk';
  lastTested?: string;
  status: 'verified' | 'partial' | 'documented';
  sampleError?: string;
  quickFix: string;
  quickCommand: string;
  whyItHappens: string;
  fixes: {
    heading: string;
    platform: 'Linux / macOS' | 'Windows' | 'Cross-platform' | 'Linux';
    explanation: string;
    command: string;
    output?: string;
  }[];
  verifyCommand: string;
  prevention: string;
  whatNotToDo?: string[];
  faqs: FaqItem[];
  sources?: { label: string; url: string }[];
  methodNote?: string;
  relatedComparisons: string[];
  relatedGuides: string[];
  relatedToolPath?: string;
}

export const ERROR_FIXES: ErrorFixEntry[] = [
  {
    slug: 'command-not-found',
    title: '"command not found" in bash and zsh: what it means and how to fix it',
    seoTitle: 'Fix "command not found" in bash and zsh (Exit 127, PATH & hash -r) | DevBench',
    metaDescription:
      'Verified fix for bash/zsh "command not found" (exit 127): type -a, command -v, PATH checks, ./ for local scripts, hash -r, Windows/WSL notes, and FAQs.',
    category: 'Shell & PATH',
    lastTested: '22 Dec 2026 · bash 5.2.21 & zsh',
    status: 'verified',
    sampleError: '$ gti status\nbash: gti: command not found\n$ definitely-not-a-real-cmd-xyz\nzsh: command not found: definitely-not-a-real-cmd-xyz',
    quickFix:
      'The shell is not saying the program crashed — it searched every directory in your PATH and found no executable with that name (exit code 127). Check `type`, `command -v`, `PATH`, and clear any stale hash table before reinstalling anything.',
    quickCommand: 'type -a <command>  # or: command -v <command>',
    whyItHappens:
      'One of four small causes: (1) a typo or the tool is not installed, (2) installed in a directory not on PATH (e.g. ~/.local/bin, ~/go/bin), (3) it is in the current directory (use ./), or (4) bash/zsh has a stale hash table after moving or reinstalling a binary.',
    fixes: [
      {
        heading: '1. Inspect what the shell sees (prefer type over which)',
        platform: 'Linux / macOS',
        explanation: 'type reveals aliases, functions, and builtins that external `which` cannot see. Exit code 1 from command -v means absent.',
        command: 'command -v ls && command -v definitely-not-a-real-cmd-xyz; echo $?',
        output: '/usr/bin/ls\n1',
      },
      {
        heading: '2. Check which directories are on PATH & add missing user bin dirs',
        platform: 'Linux / macOS',
        explanation: 'Persist the export in ~/.bashrc (bash) or ~/.zshrc (zsh) and open a new terminal.',
        command: 'echo $PATH | tr \':\' \'\\n\' && export PATH="$HOME/.local/bin:$PATH"',
      },
      {
        heading: '3. Local script in the current directory? Prefix ./',
        platform: 'Linux / macOS',
        explanation: 'The current directory is deliberately omitted from PATH for security.',
        command: './mytool-local',
        output: 'hello-from-mytool',
      },
      {
        heading: '4. Clear a stale shell hash table',
        platform: 'Linux / macOS',
        explanation: 'After moving, deleting, or reinstalling a binary mid-session, forget remembered locations.',
        command: 'hash -r   # bash  |  rehash   # zsh',
      },
      {
        heading: '5. Windows & WSL (documented)',
        platform: 'Windows',
        explanation: 'Check your Windows PATH entries and restart the terminal. Inside WSL, Linux has its own PATH and installs separate from Windows.',
        command: '$env:Path -split ";"',
      },
    ],
    verifyCommand: 'command -v <command> && <command> --version',
    prevention:
      'In cron jobs and systemd units, shells do not read your .bashrc — always call binaries by absolute path or set PATH explicitly.',
    whatNotToDo: [
      'Do not add `.` (current directory) to PATH — it re-opens the exact attack the default protects against.',
      'Do not `sudo` your way out — root’s PATH usually lacks the same tool.',
      'Do not symlink random binaries into `/usr/bin` as a first resort — fix PATH instead.',
    ],
    faqs: [
      {
        question: 'Why does it work with sudo but not without (or the reverse)?',
        answer: 'sudo uses a restricted `secure_path` on many distros, different from your PATH. Compare `echo $PATH` with `sudo sh -c \'echo $PATH\'`.',
      },
      {
        question: 'I edited .bashrc and nothing changed.',
        answer: 'Already-open shells do not re-read it. Run `source ~/.bashrc` or open a new terminal. Over SSH, bash login shells read `~/.bash_profile` instead.',
      },
      {
        question: '`which` finds it but bash says not found?',
        answer: 'Rare, and usually a stale hash (`hash -r`) or an alias/function shadowing it (`type -a` shows all matches).',
      },
      {
        question: 'What do exit codes 127 vs 126 mean?',
        answer: '127 means command not found; 126 means found but not executable (Permission denied).',
      },
    ],
    sources: [
      { label: 'GNU Bash manual — command search and execution', url: 'https://www.gnu.org/software/bash/manual/bash.html' },
      { label: 'zsh documentation (rehash, PATH)', url: 'https://zsh.sourceforge.io/Doc/' },
      { label: 'Microsoft WSL documentation', url: 'https://learn.microsoft.com/en-us/windows/wsl/' },
    ],
    methodNote: 'All Linux commands and outputs run live on 22 Dec 2026 with bash 5.2.21; Windows/WSL behaviour is documented, not tested here.',
    relatedComparisons: ['ripgrep-vs-grep', 'fd-vs-find', 'zoxide-vs-cd'],
    relatedGuides: ['git-cheat-sheet', 'systemd-cheat-sheet', 'ssh-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'permission-denied',
    title: '"Permission denied" when running a script: chmod, ownership, and when sudo is not the fix',
    seoTitle: 'Fix "Permission denied" (Exit 126, chmod +x, Ownership & noexec) | DevBench',
    metaDescription:
      'Verified fix for "Permission denied" (exit 126) tested as unprivileged user `nobody`: chmod +x, file ownership, parent directory x bit, and real `noexec` tmpfs mounts.',
    category: 'Permissions',
    lastTested: '22 Dec 2026 · bash 5.2.21 (tested as nobody + real noexec mount)',
    status: 'verified',
    sampleError: '$ ./deploy.sh\nbash: ./deploy.sh: Permission denied',
    quickFix:
      'Exit code 126 means the shell found the file, but the kernel refused to execute it. Check `ls -l` and add `+x` for scripts you own — if `+x` is already set, check ownership, parent directory `x` bits, or a `noexec` mount.',
    quickCommand: 'ls -l deploy.sh && chmod +x deploy.sh && ./deploy.sh',
    whyItHappens:
      'Four distinct causes: (1) missing execute bit (`x`), (2) you do not own the file, (3) a parent directory lacks the traverse (`x`) bit, or (4) the filesystem is mounted `noexec` (common on `/tmp`, shared folders, and hardened servers).',
    fixes: [
      {
        heading: '1. Missing execute bit (verified as nobody)',
        platform: 'Linux / macOS',
        explanation: 'Editors and browsers do not set the execute bit on new or downloaded files. Use `chmod u+x` for owner-only or `chmod 755` for shared scripts.',
        command: 'chmod +x deploy.sh && ls -l deploy.sh && ./deploy.sh',
        output: '-rwxr-xr-x 1 nobody nogroup 24 Dec 22 04:09 deploy.sh\nit-works',
      },
      {
        heading: '2. Not the owner (fix with chown, not repeated sudo)',
        platform: 'Linux / macOS',
        explanation: 'Files extracted with sudo or from tarballs often end up root-owned in your home folder.',
        command: 'sudo chown "$USER" path/to/file',
      },
      {
        heading: '3. Parent directory missing the traverse (x) bit',
        platform: 'Linux / macOS',
        explanation: 'On directories, `r` lets you list names while `x` lets you access files inside. Check the chain with `ls -ld` or `namei -l`.',
        command: 'chmod 600 secret-dir && ls secret-dir && cat secret-dir/file.txt',
        output: 'file.txt\ncat: secret-dir/file.txt: Permission denied',
      },
      {
        heading: '4. Filesystem mounted noexec (verified on real tmpfs)',
        platform: 'Linux',
        explanation: 'When `x` bits are present and execution still fails (yet `bash run.sh` works), check `findmnt` for `noexec` and move the script to an exec-allowed filesystem.',
        command: 'findmnt -T run.sh -no OPTIONS,TARGET',
        output: 'rw,noexec,relatime,size=10240k,... /tmp/devbench-test/noexec-mnt',
      },
    ],
    verifyCommand: 'ls -l deploy.sh && ./deploy.sh',
    prevention:
      'Use `755` for shared scripts and `700` for sensitive ones. Git tracks the execute bit so committed scripts stay executable on clone.',
    whatNotToDo: [
      'Never `chmod 777` — it makes files writable and executable by everyone to solve a problem `u+x` or `755` fixes.',
      'Do not `chmod -R 777` a project directory — it breaks SSH keys and git hooks.',
      'Do not disable SELinux/AppArmor before checking `ls -l`, ownership, and `findmnt`.',
    ],
    faqs: [
      {
        question: 'Why did the file lose its x bit after download or unzip?',
        answer: 'Browsers and many archive tools do not preserve execute bits. `chmod +x` after extracting is normal.',
      },
      {
        question: 'chmod +x succeeded but it still says Permission denied.',
        answer: 'Check parent-directory `x`, `noexec` mount (`findmnt`), and the shebang line (`head -1 script.sh`).',
      },
      {
        question: 'macOS Gatekeeper differences? (documented)',
        answer: 'Downloaded binaries may trigger a separate Gatekeeper prompt cleared via Finder or `xattr -d com.apple.quarantine <file>`.',
      },
    ],
    sources: [
      { label: 'GNU Coreutils manual — chmod / file permissions', url: 'https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html' },
      { label: 'man7.org — chmod(2)', url: 'https://man7.org/linux/man-pages/man2/chmod.2.html' },
      { label: 'util-linux findmnt documentation', url: 'https://man7.org/linux/man-pages/man8/findmnt.8.html' },
    ],
    methodNote: 'All commands and outputs run live on 22 Dec 2026, permission demos as user `nobody`, plus a real `noexec` tmpfs mount. macOS behaviour is documented, not tested here.',
    relatedComparisons: ['uv-vs-pip', 'ripgrep-vs-grep'],
    relatedGuides: ['systemd-cheat-sheet', 'docker-cheat-sheet', 'ssh-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'port-already-in-use',
    title: 'EADDRINUSE: "address already in use" — find the process, kill it safely, or move ports',
    seoTitle: 'Fix EADDRINUSE "address already in use" (ss, lsof, fuser & TIME_WAIT) | DevBench',
    metaDescription:
      'Verified fix for Node EADDRINUSE and Python Errno 98: find the PID with ss, lsof, or fuser, stop cleanly with SIGTERM, plus the TIME_WAIT myth explained.',
    category: 'Networking',
    lastTested: '22 Dec 2026 · Node v24.22.1 & Python 3.12.3',
    status: 'verified',
    sampleError: "Error: listen EADDRINUSE: address already in use 127.0.0.1:18098\n    code: 'EADDRINUSE', errno: -98, syscall: 'listen', address: '127.0.0.1', port: 18098",
    quickFix:
      'Another process is already listening on that IP and port (usually an earlier dev server from another terminal). Find the PID, stop it with `kill <PID>` (SIGTERM), verify it is gone, or bind your app to another port.',
    quickCommand: "ss -tlnp 'sport = :3000'",
    whyItHappens:
      'The kernel refuses two listeners on the same IP + port. Common culprits: a forgotten dev server, a system service (nginx/postgres), a published Docker container port, or an IPv6 listener blocking `[::]:3000`.',
    fixes: [
      {
        heading: '1. Find the owning PID on Linux with ss',
        platform: 'Linux',
        explanation: 'Re-run with sudo if the Process column is empty (owned by another user).',
        command: "ss -tlnp 'sport = :18099'",
        output: 'State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\nLISTEN 0      0          127.0.0.1:18099      0.0.0.0:*    users:(("python3",pid=4090,fd=3))',
      },
      {
        heading: '2. Find the PID with lsof (macOS & Linux)',
        platform: 'Linux / macOS',
        explanation: 'Always include `-sTCP:LISTEN` so you do not accidentally list connected clients.',
        command: 'lsof -nP -iTCP:18099 -sTCP:LISTEN',
        output: 'COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\npython3 4090 root    3u  IPv4 105621      0t0  TCP 127.0.0.1:18099 (LISTEN)',
      },
      {
        heading: '3. Find the PID quickly with fuser',
        platform: 'Linux',
        explanation: 'Prints just the owning PID.',
        command: 'fuser 18099/tcp',
        output: '18099/tcp:            4090',
      },
      {
        heading: '4. Stop cleanly with SIGTERM & verify',
        platform: 'Linux / macOS',
        explanation: 'Check `ps -p <PID> -o pid,cmd` first. Only use `kill -9` if SIGTERM is ignored. For Docker containers use `docker ps` / `docker stop`.',
        command: 'kill 4090 && ss -tlnp \'sport = :18099\'',
        output: 'State Recv-Q Send-Q Local Address:Port Peer Address:Port Process',
      },
      {
        heading: '5. Windows alternative (documented)',
        platform: 'Windows',
        explanation: 'Find the PID with netstat and end it with taskkill.',
        command: 'netstat -ano | findstr :3000  # then: taskkill /PID <pid>',
      },
    ],
    verifyCommand: "ss -tlnp 'sport = :3000'  # empty table = port is free",
    prevention:
      'TIME_WAIT myth busted: after killing a server with SO_REUSEADDR (Node and Python both set it), the listening port is immediately reusable even while old closed connections show TIME-WAIT. If rebind still fails, look for a second listener (including IPv6 `[::]`).',
    whatNotToDo: [
      'Do not `kill -9` first — send SIGTERM, verify, escalate only if ignored.',
      'Do not kill by name blindly (`pkill node`) on a shared machine.',
      'Do not run your dev server with `sudo` — the port is still taken, now with root-owned files.',
    ],
    faqs: [
      {
        question: 'How do I find what is on a port without ss or lsof?',
        answer: '`fuser 3000/tcp` prints just the PID. In minimal containers, check from the host or decode `/proc/net/tcp`.',
      },
      {
        question: 'The port is free but my app still says EADDRINUSE.',
        answer: 'Check the exact address/port pair in the error (e.g. `127.0.0.1` vs `[::]`) and verify with `curl`.',
      },
      {
        question: 'Can two processes share a port on purpose?',
        answer: 'Yes, with `SO_REUSEPORT` on Linux for load-balancing — an architecture choice, not a conflict fix.',
      },
    ],
    sources: [
      { label: 'Node.js net documentation — EADDRINUSE', url: 'https://nodejs.org/api/net.html' },
      { label: 'man7.org — ss(8)', url: 'https://man7.org/linux/man-pages/man8/ss.8.html' },
      { label: 'man7.org — tcp(7) (TIME_WAIT, SO_REUSEADDR)', url: 'https://man7.org/linux/man-pages/man7/tcp.7.html' },
    ],
    methodNote: 'All Linux commands and outputs run live on 22 Dec 2026 (Node v24.22.1, Python 3.12.3). macOS/Windows variants are documented, not tested here.',
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat'],
    relatedGuides: ['systemd-cheat-sheet', 'docker-cheat-sheet', 'curl-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'git-merge-conflict',
    title: 'CONFLICT (content): Merge conflict in <file> — how to fix a git merge conflict',
    seoTitle: 'Fix Git Merge Conflicts (<<<<<<< HEAD, Rebase & Abort) | DevBench',
    metaDescription:
      'Verified walkthrough on git 2.43.0: read conflict markers, resolve and stage with git add, abort cleanly, handle the rebase marker flip, and check for leftover markers.',
    category: 'Git',
    lastTested: '22 Dec 2026 · git 2.43.0 (scratch repo)',
    status: 'verified',
    sampleError: 'Auto-merging config.txt\nCONFLICT (content): Merge conflict in config.txt\nAutomatic merge failed; fix conflicts and then commit the result.',
    quickFix:
      'Two branches changed the same lines and git paused the merge rather than guessing. Open each conflicted file, delete the `<<<<<<<`, `=======`, and `>>>>>>>` markers keeping the right code, `git add` the resolved files, and `git commit`. Use `git merge --abort` to cancel safely.',
    quickCommand: 'git status',
    whyItHappens:
      'Both branches modified overlapping lines of the same file. Nothing is broken or lost — git wrote both versions into the file so you can choose one, the other, or a combination.',
    fixes: [
      {
        heading: '1. Inspect conflicted files',
        platform: 'Cross-platform',
        explanation: 'Unmerged paths are listed under "both modified:".',
        command: 'git status',
        output: 'Unmerged paths:\n  (use "git add <file>..." to mark resolution)\n\tboth modified:   config.txt',
      },
      {
        heading: '2. Remove conflict markers and keep the final code',
        platform: 'Cross-platform',
        explanation: 'Between `<<<<<<< HEAD` and `=======` is your current branch; between `=======` and `>>>>>>> feature` is the incoming branch. Check for leftover markers with `git diff --check`.',
        command: 'git diff --check',
      },
      {
        heading: '3. Mark resolved and finish the merge',
        platform: 'Cross-platform',
        explanation: '`git add` is how you tell git the conflict is resolved; run tests before committing.',
        command: 'git add config.txt && git status --short && git commit',
        output: 'M  config.txt\nOn branch main\nnothing to commit, working tree clean',
      },
      {
        heading: '4. Rebase variant (HEAD label flips!)',
        platform: 'Cross-platform',
        explanation: 'During `git rebase`, `HEAD` is the branch you are rebasing ONTO and incoming is your own commit being replayed. Finish with `git rebase --continue` (or `git rebase --abort` / `--skip`).',
        command: 'git rebase --continue',
      },
    ],
    verifyCommand: 'git diff --check && git status',
    prevention:
      'Merge or rebase from main frequently, keep branches short-lived, and avoid two people reformatting the same file.',
    whatNotToDo: [
      'Don’t `git reset --hard` first — `git merge --abort` cancels cleanly and reversibly.',
      'Don’t delete the markers and blindly keep both sides.',
      'Don’t run `git checkout --ours .` repo-wide unless you truly mean to discard one side everywhere.',
    ],
    faqs: [
      {
        question: 'Can I see the two original versions while unresolved?',
        answer: 'Yes: `git show :2:config.txt` is your branch’s version and `git show :3:config.txt` is the incoming one.',
      },
      {
        question: 'What if the conflict is in a binary or lockfile?',
        answer: 'Don’t hand-edit. Take one side with `git checkout --ours <file>` or `--theirs <file>`, regenerate lockfiles, then `git add`.',
      },
      {
        question: 'I resolved it but git commit says nothing to commit.',
        answer: 'You probably committed already or the merge fast-forwarded. Check `git status` and `git log --oneline -3`.',
      },
    ],
    sources: [
      { label: 'git-mergetool documentation', url: 'https://git-scm.com/docs/git-mergetool' },
      { label: 'git-merge documentation (conflict stages)', url: 'https://git-scm.com/docs/git-merge' },
      { label: 'Pro Git — Basic Merge Conflicts', url: 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging' },
    ],
    methodNote: 'Conflict, abort, resolution, and rebase were reproduced live on 22 Dec 2026 with git 2.43.0 in a scratch repository.',
    relatedComparisons: ['delta-vs-git-diff', 'copilot-cli-vs-claude-code'],
    relatedGuides: ['git-cheat-sheet'],
    relatedToolPath: '/tools/text-diff',
  },
  {
    slug: 'ssh-permission-denied-publickey',
    title: 'Permission denied (publickey): how to fix SSH key authentication',
    seoTitle: 'Fix SSH "Permission denied (publickey)" (700/600, ssh-add & ssh -v) | DevBench',
    metaDescription:
      'Fix OpenSSH "Permission denied (publickey)": read ssh -v, fix 700/600 key permissions, load ssh-agent, verify user/authorized_keys, and test GitHub SSH.',
    category: 'SSH',
    lastTested: '22 Dec 2026 · OpenSSH 9.6p1 client (no live SSH server)',
    status: 'partial',
    sampleError: 'debug1: Connecting to 127.0.0.1 [127.0.0.1] port 1.\ndebug1: connect to address 127.0.0.1 port 1: Connection refused\nssh: connect to host 127.0.0.1 port 1: Connection refused',
    quickFix:
      'You reached the SSH server, and it rejected every key you offered. Check `ssh -v`, tighten `~/.ssh` to 700 and private keys to 600, load the key into `ssh-agent`, and verify the `.pub` line exists in the server’s `~/.ssh/authorized_keys`.',
    quickCommand: 'chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519 && ssh-add ~/.ssh/id_ed25519',
    whyItHappens:
      'Connection refused/timed out means reachability failed; `Permission denied (publickey)` means the server answered and refused your keys — usually due to too-open private key permissions (0644), an empty agent, wrong username, missing `.pub` in `authorized_keys`, or too many keys offered.',
    fixes: [
      {
        heading: '1. Read ssh -v & effective config (ssh -G)',
        platform: 'Cross-platform',
        explanation: '`type 3` means the key file was found; `type -1` means missing. `ssh -G` prints resolved user, host, port, and identity files without connecting.',
        command: 'ssh -G user@host && ssh -v user@host',
      },
      {
        heading: '2. Fix too-open private key permissions (verified refusal)',
        platform: 'Linux / macOS',
        explanation: 'SSH ignores private keys readable by others (0644). Tighten to 700/600.',
        command: 'chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519 && chmod 644 ~/.ssh/id_ed25519.pub',
        output: 'Permissions 0644 for \'id_test\' are too open.\nThis private key will be ignored.',
      },
      {
        heading: '3. Start ssh-agent & load your key',
        platform: 'Linux / macOS',
        explanation: 'On macOS, `ssh-add --apple-use-keychain` stores the passphrase in Keychain (documented).',
        command: 'eval "$(ssh-agent -s)" && ssh-add ~/.ssh/id_ed25519 && ssh-add -l',
        output: 'The agent has no identities.  # before ssh-add',
      },
      {
        heading: '4. Pin the key & test GitHub',
        platform: 'Cross-platform',
        explanation: 'Prevents "Too many authentication failures" when the agent holds several keys. GitHub returns a greeting saying no shell access on success.',
        command: 'ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes user@host  # GitHub: ssh -T git@github.com',
      },
    ],
    verifyCommand: 'ssh-add -l && ls -l ~/.ssh',
    prevention:
      'Use Ed25519 (`ssh-keygen -t ed25519 -C "you@example.com"`) and pin `IdentityFile` + `IdentitiesOnly yes` per host in `~/.ssh/config`.',
    whatNotToDo: [
      'Don’t `chmod 777 ~/.ssh` — SSH refuses overly open keys outright.',
      'Don’t delete and regenerate keys as a first step — diagnose with `ssh -v` first.',
      'Never copy the private key (`id_ed25519`) to a server — only `.pub` ever leaves your machine.',
      'Don’t disable `StrictModes` or host-key checking.',
    ],
    faqs: [
      {
        question: 'Password login works but keys don’t.',
        answer: 'Reachability and account are fine — install your public key with `ssh-copy-id user@host` while you still have password access.',
      },
      {
        question: 'Permission denied (publickey,password) — what’s different?',
        answer: 'The list in parentheses shows methods still allowed. If `password` appears, you have a fallback.',
      },
    ],
    sources: [
      { label: 'ssh(1) manual', url: 'https://man.openbsd.org/ssh' },
      { label: 'sshd_config(5) manual', url: 'https://man.openbsd.org/sshd_config' },
      { label: 'GitHub Docs — Testing your SSH connection', url: 'https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection' },
    ],
    methodNote: 'Key generation, permission refusal, agent behaviour, and `ssh -G` run live on 22 Dec 2026 (OpenSSH 9.6p1); server-side behaviour is documented, not live-tested.',
    relatedComparisons: ['fzf-vs-ctrl-r', 'zoxide-vs-cd'],
    relatedGuides: ['ssh-cheat-sheet'],
    relatedToolPath: '/tools/base64-url',
  },
  {
    slug: 'python-modulenotfounderror',
    title: '"ModuleNotFoundError: No module named \'x\'" in Python — fix',
    seoTitle: 'Fix Python ModuleNotFoundError: No module named x (venv & python -m pip) | DevBench',
    metaDescription:
      'Verified fix on Python 3.12.3: check sys.executable, install via python3 -m pip, fix unactivated virtualenvs, import vs install name mismatches, and PEP 668.',
    category: 'Python',
    lastTested: '22 Dec 2026 · Python 3.12.3 (real venv created)',
    status: 'verified',
    sampleError: "$ python3 -c \"import nonexistent_pkg_xyz\"\nTraceback (most recent call last):\n  File \"<string>\", line 1, in <module>\nModuleNotFoundError: No module named 'nonexistent_pkg_xyz'",
    quickFix:
      'Far more often than a missing package, it was installed into a DIFFERENT Python than the one running your code. Print `sys.executable`, activate your `.venv`, and install via `python -m pip install <package>`.',
    quickCommand: 'python3 -c "import sys; print(sys.executable)" && python3 -m pip install <package>',
    whyItHappens:
      'Common causes: (1) `.venv` not activated in this terminal or editor, (2) bare `pip` targets a different Python, (3) import name differs from install name (`PIL` vs `Pillow`, `yaml` vs `PyYAML`), or (4) importing a local file from the wrong working directory.',
    fixes: [
      {
        heading: '1. Confirm which Python interpreter is running',
        platform: 'Cross-platform',
        explanation: 'Should point inside your `.venv` for project work.',
        command: 'python3 -c "import sys; print(sys.executable)"',
        output: '/usr/bin/python3',
      },
      {
        heading: '2. Activate the venv & install with python -m pip',
        platform: 'Cross-platform',
        explanation: 'Verified on a fresh venv: isolation keeps system Python packages separate (we saw `six` 1.17.0 in venv vs 1.16.0 in system Python).',
        command: 'source .venv/bin/activate && python -m pip install <package>',
        output: 'pip 24.0 from /tmp/devbench-venv/lib/python3.12/site-packages/pip (python 3.12)',
      },
      {
        heading: '3. Local module not found outside the project directory',
        platform: 'Cross-platform',
        explanation: 'Run from the project root, install in editable mode (`python -m pip install -e .`), or pass `PYTHONPATH`.',
        command: 'PYTHONPATH=/tmp/devbench-proj python3 -c "import mymod; print(mymod.hello())"',
        output: 'hello from mymod',
      },
    ],
    verifyCommand: 'python -m pip show <package>',
    prevention:
      'Always use a venv (modern Debian/Ubuntu enforces PEP 668 `externally-managed-environment`) and keep a `requirements.txt` or `uv.lock`.',
    whatNotToDo: [
      'Never run `sudo pip install <package>` — it can break OS tools and still does not help your venv.',
      'Avoid `--break-system-packages` — creating a venv takes ten seconds.',
      'Don’t install into every Python on your machine until the error stops — align on one `sys.executable`.',
    ],
    faqs: [
      {
        question: 'Works in my editor but not my terminal (or vice versa)?',
        answer: 'They are using different interpreters. Print `sys.executable` in both and align them on `.venv`.',
      },
      {
        question: 'pip list shows it, but import still fails.',
        answer: '`pip list` is reporting on pip’s Python, not yours. Use `python -m pip list`.',
      },
    ],
    sources: [
      { label: 'Python docs — Installing Python modules', url: 'https://docs.python.org/3/installing/index.html' },
      { label: 'Python docs — venv', url: 'https://docs.python.org/3/tutorial/venv.html' },
      { label: 'Python docs — sys.executable', url: 'https://docs.python.org/3/library/sys.html#sys.executable' },
    ],
    methodNote: 'All commands and outputs run live on 22 Dec 2026 with Python 3.12.3, including creating `/tmp/devbench-venv`.',
    relatedComparisons: ['uv-vs-pip'],
    relatedGuides: ['docker-cheat-sheet', 'kubectl-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'docker-daemon-not-running',
    title: '"Cannot connect to the Docker daemon at unix:///var/run/docker.sock" — fix',
    seoTitle: 'Fix "Cannot connect to the Docker daemon" (Linux, Mac & Windows) | DevBench',
    metaDescription:
      'Fix Docker daemon socket errors: start dockerd with systemctl, add user to the docker group safely, check docker context/DOCKER_HOST, and Docker Desktop troubleshooting.',
    category: 'Docker',
    lastTested: '22 Dec 2026 · Documented only (Docker not installed on test host)',
    status: 'documented',
    sampleError: 'Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?',
    quickFix:
      '`docker` is only a client talking to the background daemon (`dockerd`). On Linux, start and enable the service with `systemctl`; on macOS/Windows, open Docker Desktop and wait for "running".',
    quickCommand: 'sudo systemctl enable --now docker && docker ps',
    whyItHappens:
      'Usually one of: daemon stopped after reboot, Docker Desktop not running, your user is missing from the `docker` group (`permission denied ... docker.sock`), or a stale `docker context` / `DOCKER_HOST`.',
    fixes: [
      {
        heading: '1. Check & start the daemon (Linux)',
        platform: 'Linux',
        explanation: 'Inspect journal logs if the service fails immediately after starting.',
        command: 'systemctl status docker && journalctl -u docker -n 50 --no-pager',
      },
      {
        heading: '2. Fix socket permission denied (docker group)',
        platform: 'Linux',
        explanation: 'Membership in `docker` is effectively root-equivalent (security caveat from Docker docs). Log out and back in for the group change to stick.',
        command: 'sudo usermod -aG docker $USER  # then log out & back in; verify: groups',
      },
      {
        heading: '3. Check Docker context & DOCKER_HOST',
        platform: 'Cross-platform',
        explanation: 'Switch back to `default` (or `desktop-linux` on Desktop) if pointed at a dead remote context.',
        command: 'docker context ls && docker context use default && echo $DOCKER_HOST',
      },
    ],
    verifyCommand: 'docker ps',
    prevention: 'On Linux servers, enable the service at boot with `sudo systemctl enable docker`.',
    whatNotToDo: [
      'Never `sudo chmod 666 /var/run/docker.sock` — gives every local user root-equivalent access.',
      'Don’t reinstall Docker first — check service, group, and context before risking images/volumes.',
      'Don’t delete `/var/run/docker.sock`.',
    ],
    faqs: [
      {
        question: 'sudo docker ps works but docker ps does not.',
        answer: 'Confirmed permission variant — add your user to the `docker` group and log back in.',
      },
      {
        question: 'Does this mean my container crashed?',
        answer: 'No. The client never reached the daemon, so container state was not queried yet.',
      },
    ],
    sources: [
      { label: 'Docker daemon troubleshooting', url: 'https://docs.docker.com/engine/daemon/troubleshoot/' },
      { label: 'Linux post-install (docker group & security)', url: 'https://docs.docker.com/engine/install/linux-postinstall/' },
      { label: 'Docker Desktop troubleshooting', url: 'https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/' },
      { label: 'Docker contexts', url: 'https://docs.docker.com/engine/manage-resources/contexts/' },
    ],
    methodNote: 'Documented only: Docker was not installed on our test host on 22 Dec 2026; no commands were executed.',
    relatedComparisons: ['uv-vs-pip'],
    relatedGuides: ['docker-cheat-sheet', 'kubectl-cheat-sheet', 'systemd-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'git-local-changes-overwritten',
    title: 'error: Your local changes to the following files would be overwritten by merge (or checkout)',
    seoTitle: 'Fix Git "Your local changes would be overwritten" (Stash, Commit or Restore) | DevBench',
    metaDescription:
      'Verified fix on git 2.43.0 for both checkout and merge overwrite errors: stash with -u, commit as WIP, or discard with git restore.',
    category: 'Git',
    lastTested: '22 Dec 2026 · git 2.43.0 (scratch repo)',
    status: 'verified',
    sampleError: 'error: Your local changes to the following files would be overwritten by checkout:\n\tnotes.txt\nPlease commit your changes or stash them before you switch branches.\nAborting',
    quickFix:
      'Git stopped rather than destroy your uncommitted edits. Pick one: stash with `-u -m "wip"` (reversible), commit as WIP (safest), or `git restore <file>` to discard (irreversible).',
    quickCommand: 'git stash push -u -m "wip" && git switch <branch> && git stash pop',
    whyItHappens:
      'Your working tree has uncommitted edits in a file whose contents differ on the target branch. Uncommitted edits to non-overlapping files simply ride along without triggering this error.',
    fixes: [
      {
        heading: '1. Option A: Stash (including untracked files with -u)',
        platform: 'Cross-platform',
        explanation: 'Always add `-m "message"` so future-you knows what the stash contains.',
        command: 'git stash push -u -m "wip before switch" && git stash list',
        output: 'Saved working directory and index state On main: wip before switch\nstash@{0}: On main: wip before switch',
      },
      {
        heading: '2. Option B: Commit as WIP (hardest state to lose)',
        platform: 'Cross-platform',
        explanation: 'You can amend, squash, or cherry-pick later — or create a new branch directly with `git switch -c <new-branch>`.',
        command: 'git add -A && git commit -m "wip: save work"',
      },
      {
        heading: '3. Option C: Discard edits (only after reading git diff)',
        platform: 'Cross-platform',
        explanation: 'There is no undo for discarded uncommitted edits.',
        command: 'git diff <file> && git restore <file>',
      },
    ],
    verifyCommand: 'git status',
    prevention: 'Stash with descriptive messages or make small WIP commits before switching branches.',
    whatNotToDo: [
      'Don’t reach for `git reset --hard` or `git clean -fd` first — they destroy far more than the one file named.',
      'Don’t force checkout (`git switch -f`) unless discarding everything is truly intended.',
    ],
    faqs: [
      {
        question: 'I stashed, switched, and git stash pop conflicts. Is my work lost?',
        answer: 'No. Resolve markers, `git add`, and the stash entry remains until you `git stash drop` it.',
      },
      {
        question: 'The error names a file I did not edit.',
        answer: 'Line-ending conversion or a build step may have touched it. Check `git diff <file>`.',
      },
    ],
    sources: [
      { label: 'git-restore documentation', url: 'https://git-scm.com/docs/git-restore' },
      { label: 'git-stash documentation', url: 'https://git-scm.com/docs/git-stash' },
      { label: 'git-switch documentation', url: 'https://git-scm.com/docs/git-switch' },
    ],
    methodNote: 'Both error forms and all three remedies reproduced live on 22 Dec 2026 with git 2.43.0 in a scratch repository.',
    relatedComparisons: ['delta-vs-git-diff'],
    relatedGuides: ['git-cheat-sheet'],
    relatedToolPath: '/tools/text-diff',
  },
  {
    slug: 'no-space-left-on-device',
    title: '"No space left on device": find what filled the disk and reclaim it safely',
    seoTitle: 'Fix "No space left on device" (df, du, Inodes & lsof +L1) | DevBench',
    metaDescription:
      'Verified fix for ENOSPC (Errno 28): check df -h and df -i, drill down with du, clean systemd journal/apt/Docker, and catch deleted-but-open files with lsof +L1.',
    category: 'System & Disk',
    lastTested: '22 Dec 2026 · GNU coreutils 9.4',
    status: 'verified',
    sampleError: 'OSError: [Errno 28] No space left on device\nwrite /var/lib/...: no space left on device',
    quickFix:
      'Errno 28 (`ENOSPC`) is usually a full disk, but can also be exhausted inodes or deleted files still held open by a running process. Run `df -h`, `df -i`, and `du` against the mount that failed.',
    quickCommand: 'df -h / /tmp && df -i / /tmp',
    whyItHappens:
      'Three causes: (1) disk bytes truly at 100% (or tmpfs cap reached on `/tmp`), (2) inodes exhausted by millions of tiny files, or (3) a large deleted file still held open by a process (`lsof +L1`).',
    fixes: [
      {
        heading: '1. Check bytes (df -h) & inodes (df -i)',
        platform: 'Linux / macOS',
        explanation: 'Run against the exact mount that failed — a full `/tmp` tmpfs hides behind a healthy `/`.',
        command: 'df -h / /tmp && df -i / /tmp',
        output: 'Filesystem      Size  Used Avail Use% Mounted on\noverlay         7.5G   61M  7.5G   1% /\ntmpfs           512M  2.2M  510M   1% /tmp',
      },
      {
        heading: '2. Drill into the largest directory with du',
        platform: 'Linux / macOS',
        explanation: 'Repeat inside the largest folder (often `/var/log`, `/var/lib/docker`, `~/.cache`, or `node_modules`).',
        command: 'du -h --max-depth=1 /var 2>/dev/null | sort -hr | head',
      },
      {
        heading: '3. Find deleted-but-open files (verified with lsof +L1)',
        platform: 'Linux',
        explanation: 'When `df` says full but `du` totals much less, restart the holding process to release `NLINK 0` space.',
        command: 'sudo lsof +L1 | sort -k7 -n',
        output: 'python3 3738 root    3w   REG   0,90  2000000     0  377  /tmp/devbench-test/deleted.bin (deleted)',
      },
      {
        heading: '4. Safe cleanups: journal, apt cache & active logs',
        platform: 'Linux',
        explanation: 'Truncate active logs instead of deleting them. For Docker, check `docker system df` before pruning.',
        command: 'sudo journalctl --vacuum-size=500M && sudo truncate -s 0 /var/log/big.log',
      },
    ],
    verifyCommand: 'df -h / /tmp',
    prevention: 'Alert on disk usage at 80–85%, configure `SystemMaxUse=` for journald, and keep logrotate active.',
    whatNotToDo: [
      'Do not delete random files from `/var/lib` (databases, package state).',
      'Do not `rm` an active huge log — truncate it so space is freed immediately.',
      'Do not run `docker system prune -a --volumes` blind without reading the prompt.',
    ],
    faqs: [
      {
        question: 'df says 100% but Avail shows space left?',
        answer: 'Ext4 reserves blocks for root (traditionally 5%), so unprivileged writes fail before literally hitting zero.',
      },
      {
        question: 'What about quotas?',
        answer: 'Per-user quotas trigger ENOSPC on a half-empty disk — check with `quota -s`.',
      },
    ],
    sources: [
      { label: 'GNU Coreutils manual — df / du', url: 'https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html' },
      { label: 'systemd journalctl docs', url: 'https://www.freedesktop.org/software/systemd/man/journalctl.html' },
      { label: 'Docker — prune unused objects', url: 'https://docs.docker.com/engine/manage-resources/pruning/' },
    ],
    methodNote: '`df`, `du`, `journalctl --disk-usage`, and `lsof +L1` run live on 22 Dec 2026 (GNU coreutils 9.4). Docker cleanup and destructive vacuum/apt steps are documented, not executed.',
    relatedComparisons: ['fd-vs-find', 'ripgrep-vs-grep'],
    relatedGuides: ['systemd-cheat-sheet', 'docker-cheat-sheet'],
    relatedToolPath: '/tools/time-cron',
  },
  {
    slug: 'kubectl-crashloopbackoff',
    title: 'CrashLoopBackOff in Kubernetes: what it means and how to find the real error',
    seoTitle: 'Fix Kubernetes CrashLoopBackOff (Events, --previous Logs & Exit Codes) | DevBench',
    metaDescription:
      'Step-by-step CrashLoopBackOff debugging from official Kubernetes docs: describe pod events, --previous logs, exit codes (137/127/126/143), liveness probes, and what not to do.',
    category: 'Kubernetes',
    lastTested: '22 Dec 2026 · Documented only (kubectl not installed on test host)',
    status: 'documented',
    sampleError: 'Last State:  Terminated\n  Reason:    OOMKilled\n  Exit Code: 137',
    quickFix:
      '`CrashLoopBackOff` is not the error — it means your container keeps starting and exiting, and Kubernetes is backing off (10s → 20s → 40s up to ~5 min). Read `describe pod` Events and `logs --previous` to find the real exit cause.',
    quickCommand: 'kubectl describe pod <pod-name> && kubectl logs <pod-name> --previous',
    whyItHappens:
      'Common causes: `OOMKilled` (exit 137), app crash on startup (exit 1), bad `command:`/`args:` (127/126), missing ConfigMap/Secret/env, dependency not ready, or an aggressive liveness probe killing a healthy slow-starting pod.',
    fixes: [
      {
        heading: '1. Inspect pod state & Events section',
        platform: 'Cross-platform',
        explanation: 'Check `Last State` and bottom `Events` for OOMKilled, probe failures, or missing secrets/volumes.',
        command: 'kubectl describe pod <pod-name> -n <namespace>',
      },
      {
        heading: '2. Read logs from the crashed instance (--previous)',
        platform: 'Cross-platform',
        explanation: 'Plain `kubectl logs` shows the new starting instance, often empty. Add `-c <container>` for multi-container pods.',
        command: 'kubectl logs <pod-name> --previous -n <namespace>',
      },
      {
        heading: '3. Fix, apply, and watch RESTARTS stop climbing',
        platform: 'Cross-platform',
        explanation: 'Change one thing per iteration and keep the working YAML in version control.',
        command: 'kubectl rollout status deployment/<name> && kubectl get pods -w',
      },
    ],
    verifyCommand: 'kubectl get pods -n <namespace>',
    prevention:
      'Use startup/readiness probes for slow-starting apps so liveness probes do not restart containers prematurely, and test images locally with Docker first.',
    whatNotToDo: [
      'Don’t delete the pod and hope — the Deployment recreates it from the same spec and you lose `--previous` logs.',
      'Don’t blindly raise memory limits without confirming `OOMKilled`.',
      'Don’t leave `sleep infinity` as a production command.',
    ],
    faqs: [
      {
        question: 'CrashLoopBackOff vs ImagePullBackOff?',
        answer: '`ImagePullBackOff` means the image could not be pulled and the container never started; `CrashLoopBackOff` means it started and keeps exiting.',
      },
      {
        question: 'How long until Kubernetes gives up?',
        answer: 'It does not give up — backoff caps at ~5 minutes between restarts until the spec changes or the pod is deleted.',
      },
    ],
    sources: [
      { label: 'Kubernetes docs — Debug Pods', url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/' },
      { label: 'kubectl logs reference', url: 'https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/' },
      { label: 'Pod lifecycle (restart backoff)', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/' },
      { label: 'Configure liveness, readiness & startup probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/' },
    ],
    methodNote: 'Documented only: kubectl was not installed and no cluster was available on 22 Dec 2026; example shapes are illustrative.',
    relatedComparisons: ['ripgrep-vs-grep', 'uv-vs-pip'],
    relatedGuides: ['kubectl-cheat-sheet', 'docker-cheat-sheet'],
    relatedToolPath: '/tools/yaml-formatter',
  },
];

export function getErrorFixBySlug(slug: string): ErrorFixEntry | undefined {
  return ERROR_FIXES.find((e) => e.slug === slug);
}
