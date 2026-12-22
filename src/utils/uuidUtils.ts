export type UuidVersion = 'v4' | 'v7';

export interface UuidFormatOptions {
  uppercase: boolean;
  hyphens: boolean;
  braces: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UUID_NIL = '00000000-0000-0000-0000-000000000000';

function bytesToHex(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToHex(bytes);
}

/** RFC 9562 time-ordered UUID v7 (Unix ms timestamp in top 48 bits). */
export function generateUuidV7(nowMs = Date.now()): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const ts = BigInt(nowMs);
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToHex(bytes);
}

export function formatUuid(uuid: string, opts: UuidFormatOptions): string {
  let out = uuid;
  if (!opts.hyphens) out = out.replace(/-/g, '');
  if (opts.uppercase) out = out.toUpperCase();
  if (opts.braces) out = `{${out}}`;
  return out;
}

export function generateUuidBatch(
  version: UuidVersion,
  count: number,
  opts: UuidFormatOptions
): string[] {
  const clamped = Math.min(Math.max(Math.floor(count) || 1, 1), 100);
  const out: string[] = [];
  for (let i = 0; i < clamped; i += 1) {
    const raw = version === 'v7' ? generateUuidV7() : generateUuidV4();
    out.push(formatUuid(raw, opts));
  }
  return out;
}

export interface UuidValidationResult {
  valid: boolean;
  version?: string;
  normalized?: string;
  reason?: string;
}

export function validateUuid(input: string): UuidValidationResult {
  const cleaned = input.trim().replace(/^\{|\}$/g, '');
  if (!cleaned) {
    return { valid: false, reason: 'Paste a UUID to validate.' };
  }
  let canonical = cleaned.toLowerCase();
  if (/^[0-9a-f]{32}$/.test(canonical)) {
    canonical = `${canonical.slice(0, 8)}-${canonical.slice(8, 12)}-${canonical.slice(12, 16)}-${canonical.slice(16, 20)}-${canonical.slice(20)}`;
  }
  if (canonical === UUID_NIL) {
    return { valid: true, version: 'Nil UUID (all zeros)', normalized: canonical };
  }
  if (!UUID_REGEX.test(canonical)) {
    return { valid: false, reason: 'Not a valid RFC 4122 / 9562 UUID.' };
  }
  const versionDigit = canonical[14];
  return {
    valid: true,
    version: `Version ${versionDigit}`,
    normalized: canonical,
  };
}
