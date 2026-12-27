// Pure Unix permission (chmod) helpers for the Chmod Calculator tool.
// A mode is a number 0..0o7777: setuid/setgid/sticky + rwx for owner/group/other.

export type PermissionClass = 'owner' | 'group' | 'other';
export type PermissionBit = 'read' | 'write' | 'execute';

export const PERMISSION_CLASSES: PermissionClass[] = ['owner', 'group', 'other'];
export const PERMISSION_BITS: PermissionBit[] = ['read', 'write', 'execute'];

const CLASS_SHIFT: Record<PermissionClass, number> = { owner: 6, group: 3, other: 0 };
const BIT_VALUE: Record<PermissionBit, number> = { read: 4, write: 2, execute: 1 };

export const SPECIAL_BITS = [
  { id: 'setuid', label: 'Setuid (s)', value: 0o4000 },
  { id: 'setgid', label: 'Setgid (s)', value: 0o2000 },
  { id: 'sticky', label: 'Sticky (t)', value: 0o1000 },
] as const;

export function hasPermission(mode: number, cls: PermissionClass, bit: PermissionBit): boolean {
  return (mode & (BIT_VALUE[bit] << CLASS_SHIFT[cls])) !== 0;
}

export function setPermission(
  mode: number,
  cls: PermissionClass,
  bit: PermissionBit,
  on: boolean
): number {
  const mask = BIT_VALUE[bit] << CLASS_SHIFT[cls];
  return on ? mode | mask : mode & ~mask;
}

/** Octal string: 3 digits, or 4 when a special bit is set ("755", "4755"). */
export function modeToOctal(mode: number): string {
  const octal = (mode & 0o7777).toString(8).padStart(3, '0');
  return octal;
}

/**
 * Symbolic string like "rwxr-xr-x" (9 chars), with s/S/t/T for special bits.
 * Pass `fileType` ('-', 'd', 'l', …) to prefix the `ls -l` type character.
 */
export function modeToSymbolic(mode: number, fileType?: string): string {
  let out = fileType ?? '';
  for (const cls of PERMISSION_CLASSES) {
    out += hasPermission(mode, cls, 'read') ? 'r' : '-';
    out += hasPermission(mode, cls, 'write') ? 'w' : '-';
    const exec = hasPermission(mode, cls, 'execute');
    if (cls === 'owner' && mode & 0o4000) out += exec ? 's' : 'S';
    else if (cls === 'group' && mode & 0o2000) out += exec ? 's' : 'S';
    else if (cls === 'other' && mode & 0o1000) out += exec ? 't' : 'T';
    else out += exec ? 'x' : '-';
  }
  return out;
}

/** Parse "755", "0755", "4755". Returns null outside 0..7777 octal. */
export function parseOctalMode(input: string): number | null {
  const raw = input.trim();
  if (!/^[0-7]{3,4}$/.test(raw)) return null;
  return parseInt(raw, 8);
}

/**
 * Parse a symbolic mode: "rwxr-xr-x", optionally prefixed with an
 * `ls -l` file-type character ("-rwxr-xr-x", "drwxr-xr-x").
 */
export function parseSymbolicMode(input: string): number | null {
  let raw = input.trim();
  if (raw.length === 10) raw = raw.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(raw)) return null;
  let mode = 0;
  PERMISSION_CLASSES.forEach((cls, i) => {
    const [r, w, x] = [raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]];
    if (r === 'r') mode = setPermission(mode, cls, 'read', true);
    if (w === 'w') mode = setPermission(mode, cls, 'write', true);
    if (x === 'x' || x === 's' || x === 't')
      mode = setPermission(mode, cls, 'execute', true);
    if ((x === 's' || x === 'S') && cls === 'owner') mode |= 0o4000;
    if ((x === 's' || x === 'S') && cls === 'group') mode |= 0o2000;
    if ((x === 't' || x === 'T') && cls === 'other') mode |= 0o1000;
  });
  return mode;
}

/**
 * Apply a symbolic chmod clause list to a mode: "u+x", "go-w", "a=rx",
 * "u=rw,go=r", "+x" (treated as `a`, ignoring umask), "u+s", "o+t".
 * Returns null for anything unparseable.
 */
export function applySymbolicClause(mode: number, clause: string): number | null {
  const parts = clause.trim().split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;
  let result = mode;
  for (const part of parts) {
    const m = part.match(/^([ugoa]*)([+\-=])([rwxXst]*)$/);
    if (!m) return null;
    const [, whoRaw, op, perms] = m;
    const who = whoRaw === '' || whoRaw.includes('a') ? 'ugo' : whoRaw;
    const classes: PermissionClass[] = [];
    if (who.includes('u')) classes.push('owner');
    if (who.includes('g')) classes.push('group');
    if (who.includes('o')) classes.push('other');

    // Special bits: s = setuid (u) / setgid (g), t = sticky (o/a).
    const applySpecial = (bitValue: number) => {
      if (op === '+') result |= bitValue;
      else if (op === '-') result &= ~bitValue;
    };
    if (perms.includes('s')) {
      if (classes.includes('owner')) applySpecial(0o4000);
      if (classes.includes('group')) applySpecial(0o2000);
    }
    if (perms.includes('t') && classes.includes('other')) applySpecial(0o1000);

    for (const cls of classes) {
      for (const bit of PERMISSION_BITS) {
        const letter = bit === 'read' ? 'r' : bit === 'write' ? 'w' : 'x';
        // X = execute only if some execute bit is already set (files);
        // directories always qualify, which a mode alone cannot tell.
        const wanted =
          perms.includes(letter) ||
          (bit === 'execute' && perms.includes('X') && (result & 0o111) !== 0);
        if (op === '+') {
          if (wanted) result = setPermission(result, cls, bit, true);
        } else if (op === '-') {
          if (wanted) result = setPermission(result, cls, bit, false);
        } else {
          result = setPermission(result, cls, bit, wanted);
        }
      }
      // `=` also clears the special bit for the classes it names.
      if (op === '=') {
        if (cls === 'owner' && !perms.includes('s')) result &= ~0o4000;
        if (cls === 'group' && !perms.includes('s')) result &= ~0o2000;
        if (cls === 'other' && !perms.includes('t')) result &= ~0o1000;
      }
    }
  }
  return result & 0o7777;
}

export interface ModeDescription {
  /** One plain-English line per class. */
  lines: string[];
  special: string[];
  warnings: string[];
}

const CLASS_LABEL: Record<PermissionClass, string> = {
  owner: 'Owner',
  group: 'Group',
  other: 'Everyone else',
};

export function describeMode(mode: number): ModeDescription {
  const lines = PERMISSION_CLASSES.map((cls) => {
    const granted = PERMISSION_BITS.filter((bit) => hasPermission(mode, cls, bit));
    if (granted.length === 0) return `${CLASS_LABEL[cls]}: no access`;
    const words = granted.map((bit) =>
      bit === 'read' ? 'read' : bit === 'write' ? 'write' : 'execute'
    );
    return `${CLASS_LABEL[cls]}: ${words.join(', ')}`;
  });

  const special: string[] = [];
  if (mode & 0o4000) special.push('Setuid: runs with the file owner’s privileges');
  if (mode & 0o2000) special.push('Setgid: runs with the group’s privileges (or new files inherit the group, on a directory)');
  if (mode & 0o1000) special.push('Sticky: only the owner can delete files in this directory (e.g. /tmp)');

  const warnings: string[] = [];
  if (hasPermission(mode, 'other', 'write'))
    warnings.push('World-writable: every user on the system can modify this. Rarely what you want — avoid 777/666.');
  if (mode & 0o4000)
    warnings.push('Setuid is a privilege-escalation surface; only set it on binaries you fully trust.');
  if (
    hasPermission(mode, 'group', 'write') &&
    !hasPermission(mode, 'group', 'read')
  )
    warnings.push('Group can write but not read — unusual; check this is intentional.');
  if ((mode & 0o777) === 0) warnings.push('No one has any access (000). Root can still read it.');

  return { lines, special, warnings };
}

export const CHMOD_PRESETS: { octal: string; label: string }[] = [
  { octal: '644', label: '644 · files (web, docs)' },
  { octal: '755', label: '755 · scripts & directories' },
  { octal: '600', label: '600 · private keys & secrets' },
  { octal: '700', label: '700 · private directory' },
  { octal: '664', label: '664 · group-shared files' },
  { octal: '775', label: '775 · group-shared directory' },
  { octal: '400', label: '400 · read-only for owner' },
  { octal: '777', label: '777 · everyone, everything (avoid)' },
];
