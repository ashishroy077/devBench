// Hashing + secret generation. 100% client-side via WebCrypto.
// Randomness comes only from crypto.getRandomValues — never Math.random.

export type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';
export const HASH_ALGORITHMS: HashAlgorithm[] = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function hashText(text: string, algorithm: HashAlgorithm): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return bytesToHex(new Uint8Array(digest));
}

export async function hashAllAlgorithms(
  text: string
): Promise<Record<HashAlgorithm, string>> {
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(async (algo) => [algo, await hashText(text, algo)] as const)
  );
  return Object.fromEntries(entries) as Record<HashAlgorithm, string>;
}

export async function hmacSha256(text: string, key: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(text));
  return bytesToHex(new Uint8Array(sig));
}

/** Uniform random integer in [0, max) via rejection sampling. */
export function secureRandomInt(max: number): number {
  if (max <= 0) throw new Error('max must be positive');
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const CHARSETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
} as const;

const AMBIGUOUS = new Set('Il1O0|`\'"'.split(''));

export function selectedCharsets(opts: PasswordOptions): string[] {
  const sets: string[] = [];
  (Object.keys(CHARSETS) as (keyof typeof CHARSETS)[]).forEach((key) => {
    if (!opts[key]) return;
    const chars = opts.excludeAmbiguous
      ? CHARSETS[key].split('').filter((c) => !AMBIGUOUS.has(c)).join('')
      : CHARSETS[key];
    if (chars) sets.push(chars);
  });
  return sets;
}

export function passwordCharsetSize(opts: PasswordOptions): number {
  return selectedCharsets(opts).join('').length;
}

export function entropyBits(length: number, charsetSize: number): number {
  if (length <= 0 || charsetSize <= 1) return 0;
  return Math.round(length * Math.log2(charsetSize) * 10) / 10;
}

export function generatePassword(opts: PasswordOptions): string {
  const sets = selectedCharsets(opts);
  if (sets.length === 0) throw new Error('Select at least one character class.');
  const length = Math.max(opts.length, sets.length);
  const all = sets.join('');
  const chars: string[] = sets.map((set) => set[secureRandomInt(set.length)]);
  while (chars.length < length) chars.push(all[secureRandomInt(all.length)]);
  // Fisher–Yates shuffle with secure randomness so guaranteed-class
  // characters are not predictably at the front.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

// 128 concrete, easy-to-type words → exactly 7 bits of entropy per word.
export const PASSPHRASE_WORDS = [
  'anchor', 'apple', 'arrow', 'atlas', 'autumn', 'bacon', 'badge', 'bamboo',
  'banana', 'basket', 'beacon', 'beaver', 'birch', 'bison', 'blanket', 'blossom',
  'breeze', 'bridge', 'bronze', 'bubble', 'bucket', 'button', 'cabin', 'cactus',
  'camera', 'candle', 'canyon', 'carpet', 'castle', 'cedar', 'chalk', 'cherry',
  'chimney', 'cinder', 'circus', 'citrus', 'cliff', 'clover', 'cobalt', 'coffee',
  'compass', 'copper', 'coral', 'cosmos', 'cotton', 'cradle', 'crane', 'crater',
  'cricket', 'crystal', 'curtain', 'cypress', 'daisy', 'dancer', 'delta', 'desert',
  'diamond', 'dolphin', 'domino', 'dragon', 'drift', 'eagle', 'echo', 'ember',
  'emerald', 'engine', 'falcon', 'feather', 'fennel', 'fern', 'fjord', 'flame',
  'flint', 'forest', 'fossil', 'fountain', 'foxglove', 'frost', 'galaxy', 'garden',
  'garnet', 'geyser', 'ginger', 'glacier', 'golden', 'granite', 'grape', 'harbor',
  'harvest', 'hazel', 'heron', 'hickory', 'hollow', 'honey', 'horizon', 'hornet',
  'iceberg', 'indigo', 'iris', 'island', 'ivory', 'jacket', 'jasmine', 'jasper',
  'juniper', 'kayak', 'kettle', 'lagoon', 'lantern', 'larch', 'laurel', 'lava',
  'lemon', 'leopard', 'lighthouse', 'lilac', 'linen', 'lion', 'lotus', 'lumber',
  'magnet', 'mango', 'maple', 'marble', 'meadow', 'melon', 'mercury', 'mesa',
];

export interface PassphraseOptions {
  words: number;
  separator: string;
  capitalize: boolean;
  includeDigit: boolean;
}

export function passphraseEntropyBits(opts: PassphraseOptions): number {
  const base = opts.words * Math.log2(PASSPHRASE_WORDS.length);
  return Math.round((base + (opts.includeDigit ? Math.log2(10) : 0)) * 10) / 10;
}

export function generatePassphrase(opts: PassphraseOptions): string {
  const words: string[] = [];
  for (let i = 0; i < Math.max(1, opts.words); i++) {
    const word = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
    words.push(opts.capitalize ? word[0].toUpperCase() + word.slice(1) : word);
  }
  let phrase = words.join(opts.separator);
  if (opts.includeDigit) phrase += opts.separator + String(secureRandomInt(10));
  return phrase;
}

export function generateApiKey(byteLength: number, format: 'hex' | 'base64url'): string {
  const bytes = new Uint8Array(Math.max(8, byteLength));
  crypto.getRandomValues(bytes);
  return format === 'hex' ? bytesToHex(bytes) : bytesToBase64Url(bytes);
}

export function strengthLabel(bits: number): string {
  if (bits < 40) return 'Weak';
  if (bits < 64) return 'Fair';
  if (bits < 90) return 'Strong';
  return 'Excellent';
}
