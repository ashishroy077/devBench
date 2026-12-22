import type { FaqItem } from '../types/content';

export interface ErrorFixEntry {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: 'Shell & PATH' | 'Permissions' | 'Networking' | 'Git';
  quickFix: string;
  quickCommand: string;
  whyItHappens: string;
  fixes: {
    heading: string;
    platform: 'Linux / macOS' | 'Windows' | 'Cross-platform';
    explanation: string;
    command: string;
  }[];
  verifyCommand: string;
  prevention: string;
  faqs: FaqItem[];
  relatedComparisons: string[];
  relatedGuides: string[];
  relatedToolPath?: string;
}

export const ERROR_FIXES: ErrorFixEntry[] = [
  {
    slug: 'command-not-found',
    title: 'Fix "command not found" (Linux, macOS & Windows)',
    seoTitle: 'Fix "command not found" Error (PATH, Alias & Install Fixes) | DevBench',
    metaDescription:
      'Step-by-step fixes for bash/zsh "command not found" and PowerShell "not recognized": check install, PATH, shell reload, Debian binary renames (fdfind/batcat), and verify.',
    category: 'Shell & PATH',
    quickFix:
      'Confirm the tool is actually installed, check if its directory is on your PATH, and reload your shell config after installing.',
    quickCommand: 'echo "$PATH" | tr ":" "\\n"',
    whyItHappens:
      'Your shell searches the directories listed in PATH from left to right. If the binary is missing, installed in a user directory (like ~/.local/bin or ~/.cargo/bin) that is not in PATH, or shipped under a different package name on Debian/Ubuntu (like fdfind or batcat), you get "command not found".',
    fixes: [
      {
        heading: '1. Check if the binary exists anywhere on your machine',
        platform: 'Linux / macOS',
        explanation: 'Inspect what your shell sees, including aliases and functions.',
        command: 'type -a rg  # or: command -v fdfind batcat',
      },
      {
        heading: '2. Add common user bin directories to PATH',
        platform: 'Linux / macOS',
        explanation: 'Many modern CLI tools (uv, pipx, Cargo, npm) install into your home directory.',
        command: 'export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"',
      },
      {
        heading: '3. Reload your shell startup file',
        platform: 'Linux / macOS',
        explanation: 'Changes to ~/.bashrc or ~/.zshrc only apply to new terminals until sourced.',
        command: 'source ~/.bashrc  # or: source ~/.zshrc',
      },
      {
        heading: '4. Check PATH in Windows PowerShell',
        platform: 'Windows',
        explanation: 'Inspect each entry and restart your terminal after winget/choco installs.',
        command: '$env:Path -split ";"',
      },
    ],
    verifyCommand: 'which rg && rg --version',
    prevention:
      'After installing a CLI tool, always open a fresh terminal tab and run `<tool> --version`. Keep PATH edits in one clear place in ~/.bashrc or ~/.zshrc.',
    faqs: [
      {
        question: 'I just ran `apt install fd-find` — why does `fd` say command not found?',
        answer: 'Debian/Ubuntu ships the binary as `fdfind` due to a legacy package name conflict. The same applies to `bat` (`batcat`).',
      },
      {
        question: 'Why does a command work interactively but fail in cron or CI?',
        answer: 'Cron and non-interactive shells use a minimal PATH. Call binaries by absolute path (found with `which <cmd>`).',
      },
    ],
    relatedComparisons: ['ripgrep-vs-grep', 'fd-vs-find', 'zoxide-vs-cd'],
    relatedGuides: ['git-cheat-sheet', 'ssh-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'permission-denied',
    title: 'Fix "Permission denied" (Scripts, Files & SSH)',
    seoTitle: 'Fix "Permission denied" (chmod, Ownership & SSH publickey) | DevBench',
    metaDescription:
      'How to fix Linux/macOS "Permission denied": missing execute bit on scripts, file ownership, SSH authorized_keys permissions, and when (not) to use sudo.',
    category: 'Permissions',
    quickFix:
      'Check file permissions and ownership with `ls -la` before reaching for `sudo`. For scripts, add the execute bit; for SSH, lock down `.ssh` to 700 and keys to 600.',
    quickCommand: 'ls -la path/to/file',
    whyItHappens:
      'Unix checks read (r), write (w), and execute (x) permissions for owner, group, and others. Common triggers: running a shell script without +x, editing a file owned by root, or SSH rejecting overly open key permissions.',
    fixes: [
      {
        heading: '1. Make a script executable',
        platform: 'Linux / macOS',
        explanation: 'Use chmod +x when running `./script.sh` fails with Permission denied.',
        command: 'chmod +x ./script.sh && ./script.sh',
      },
      {
        heading: '2. Fix SSH key & folder permissions',
        platform: 'Linux / macOS',
        explanation: 'OpenSSH refuses private keys or authorized_keys files readable by group or others.',
        command: 'chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519 ~/.ssh/authorized_keys',
      },
      {
        heading: '3. Check who owns the file',
        platform: 'Linux / macOS',
        explanation: 'Reclaim files mistakenly created with sudo inside your project folder.',
        command: 'sudo chown "$USER":"$USER" path/to/file',
      },
    ],
    verifyCommand: 'ls -l ~/.ssh',
    prevention:
      'Avoid running `chmod -R 777` — it breaks SSH and creates security holes. Always diagnose with `ls -la` and fix only the specific bit or owner.',
    faqs: [
      {
        question: 'Why does SSH say "Permission denied (publickey)"?',
        answer: 'Run `ssh -v user@host` to see which key was offered. Most often the `.pub` key is missing from `~/.ssh/authorized_keys`, or permissions on `~/.ssh` are too open.',
      },
      {
        question: 'Should I run `sudo` on npm/pip installs?',
        answer: 'No — use a user-scoped manager (`nvm`, `uv venv`, `pipx`) so project files stay owned by your user.',
      },
    ],
    relatedComparisons: ['uv-vs-pip', 'ripgrep-vs-grep'],
    relatedGuides: ['ssh-cheat-sheet', 'systemd-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'port-already-in-use',
    title: 'Fix "Port already in use" / EADDRINUSE',
    seoTitle: 'Fix "Port Already in Use" (EADDRINUSE) on Linux, macOS & Windows | DevBench',
    metaDescription:
      'Find and stop the process holding port 3000, 5173, or 8080 on Linux (ss/lsof), macOS (lsof), and Windows (netstat/Stop-Process), plus verify the port is free.',
    category: 'Networking',
    quickFix:
      'Find the PID listening on that port, confirm what it is before stopping it, and terminate cleanly — or bind your dev server to a different port.',
    quickCommand: 'lsof -i :3000',
    whyItHappens:
      'Another process (often a previous dev server, crashed background task, or Docker container) is already bound to the same TCP port. Only one socket can listen on a given IP + port at a time.',
    fixes: [
      {
        heading: '1. Find what is holding the port (macOS / Linux)',
        platform: 'Linux / macOS',
        explanation: 'Replace 3000 with your blocked port (e.g. 5173, 8000, 8080).',
        command: 'lsof -nP -iTCP:3000 -sTCP:LISTEN',
      },
      {
        heading: '2. Linux alternative using ss',
        platform: 'Linux / macOS',
        explanation: 'Works even when lsof is not installed on minimal servers.',
        command: 'ss -ltnp | grep :3000',
      },
      {
        heading: '3. Stop the process cleanly (then force only if needed)',
        platform: 'Linux / macOS',
        explanation: 'Replace <PID> with the number from the previous step.',
        command: 'kill <PID>  # if it hangs: kill -9 <PID>',
      },
      {
        heading: '4. Find & stop on Windows PowerShell',
        platform: 'Windows',
        explanation: 'List the owning PID, then stop it.',
        command: 'Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object OwningProcess',
      },
    ],
    verifyCommand: 'lsof -nP -iTCP:3000 -sTCP:LISTEN  # empty output = port is free',
    prevention:
      'Check `docker ps` too if a container holds the port. For dev servers, pass `--port` or keep one terminal dedicated to each server so Ctrl+C stops it cleanly.',
    faqs: [
      {
        question: 'I killed the process but EADDRINUSE came back immediately.',
        answer: 'Either a process supervisor (Docker, systemd, nodemon) restarted it, or you killed a child worker instead of the parent.',
      },
      {
        question: 'Is killing a port process safe?',
        answer: 'Always read the process name first — do not blindly kill a database or system service listening on a shared port.',
      },
    ],
    relatedComparisons: ['ripgrep-vs-grep', 'bat-vs-cat'],
    relatedGuides: ['docker-cheat-sheet', 'curl-cheat-sheet', 'systemd-cheat-sheet'],
    relatedToolPath: '/tools/config-generator',
  },
  {
    slug: 'merge-conflict',
    title: 'Fix Git Merge Conflicts Without Losing Work',
    seoTitle: 'Fix Git Merge Conflicts Step-by-Step (<<<<<<< HEAD Explained) | DevBench',
    metaDescription:
      'Resolve Git merge conflicts safely: inspect unmerged files, understand HEAD vs incoming markers, abort cleanly if needed, verify, and finish the merge or rebase.',
    category: 'Git',
    quickFix:
      'List conflicted files with `git status`, edit each file to remove `<<<<<<<`, `=======`, and `>>>>>>>` markers keeping the right code, `git add` the resolved files, and commit.',
    quickCommand: 'git status --short',
    whyItHappens:
      'Two branches edited the same lines (or one deleted a file the other edited). Git stops automatically rather than guessing which change should win.',
    fixes: [
      {
        heading: '1. Find every conflicted file',
        platform: 'Cross-platform',
        explanation: 'Unmerged files show as UU (both modified) in short status.',
        command: 'git diff --name-only --diff-filter=U',
      },
      {
        heading: '2. Read the conflict with extra context (zdiff3)',
        platform: 'Cross-platform',
        explanation: 'zdiff3 shows the common ancestor between HEAD and incoming changes.',
        command: 'git config --global merge.conflictStyle zdiff3',
      },
      {
        heading: '3. Mark resolved and finish the merge',
        platform: 'Cross-platform',
        explanation: 'After editing out all conflict markers and running tests:',
        command: 'git add path/to/file && git commit',
      },
      {
        heading: '4. Abort safely and start over',
        platform: 'Cross-platform',
        explanation: 'Returns your working tree to exactly where it was before the merge or rebase.',
        command: 'git merge --abort  # or: git rebase --abort',
      },
    ],
    verifyCommand: 'git diff --check  # prints nothing when no conflict markers remain',
    prevention:
      'Pull/fetch frequently, keep branches small, and enable `git config --global merge.conflictStyle zdiff3` so future conflicts are much easier to read.',
    faqs: [
      {
        question: 'Which side is HEAD?',
        answer: 'During `git merge`, `HEAD` is the branch you are currently on. During `git rebase`, `HEAD` is the base branch being replayed onto — so the sides feel swapped.',
      },
      {
        question: 'Can I accept only one side for a single file?',
        answer: 'Yes: `git checkout --ours <file>` keeps your current branch version; `git checkout --theirs <file>` takes the incoming version. Always review before staging.',
      },
    ],
    relatedComparisons: ['delta-vs-git-diff', 'copilot-cli-vs-claude-code'],
    relatedGuides: ['git-cheat-sheet'],
    relatedToolPath: '/tools/text-diff',
  },
];

export function getErrorFixBySlug(slug: string): ErrorFixEntry | undefined {
  return ERROR_FIXES.find((e) => e.slug === slug);
}
