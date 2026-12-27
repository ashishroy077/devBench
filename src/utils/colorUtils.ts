// Pure color conversion helpers for the Color Converter tool.
// Everything is sRGB; alpha is carried through conversions untouched.

export interface RgbaColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

export interface HslColor {
  h: number; // 0-359
  s: number; // 0-100 (%)
  l: number; // 0-100 (%)
}

export interface HsvColor {
  h: number; // 0-359
  s: number; // 0-100 (%)
  v: number; // 0-100 (%)
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
// Epsilon nudges exact halves (127.5 from hsl(210,100%,50%)) that float
// arithmetic lands a hair below, so they round up as expected.
const round = (n: number) => Math.round(n + 1e-9);

function parseChannel(token: string): number | null {
  const t = token.trim();
  if (t.endsWith('%')) {
    const pct = Number(t.slice(0, -1));
    return Number.isFinite(pct) ? clamp(round((pct / 100) * 255), 0, 255) : null;
  }
  const n = Number(t);
  return Number.isFinite(n) ? clamp(round(n), 0, 255) : null;
}

function parseAlpha(token: string | undefined): number | null {
  if (token === undefined) return 1;
  const t = token.trim();
  if (t.endsWith('%')) {
    const pct = Number(t.slice(0, -1));
    return Number.isFinite(pct) ? clamp(pct / 100, 0, 1) : null;
  }
  const n = Number(t);
  return Number.isFinite(n) ? clamp(n, 0, 1) : null;
}

function parsePercent(token: string): number | null {
  const t = token.trim().replace(/%$/, '');
  const n = Number(t);
  return Number.isFinite(n) ? clamp(n, 0, 100) : null;
}

function parseHue(token: string): number | null {
  const t = token.trim().replace(/deg$/i, '');
  const n = Number(t);
  if (!Number.isFinite(n)) return null;
  return ((n % 360) + 360) % 360;
}

/** Split a functional notation body on commas, or on whitespace + optional `/ alpha`. */
function splitFunctionArgs(body: string): string[] {
  if (body.includes(',')) return body.split(',').map((p) => p.trim());
  return body.replace('/', ' ').split(/\s+/).filter(Boolean);
}

/**
 * Parse HEX (#rgb, #rgba, #rrggbb, #rrggbbaa, `#` optional),
 * rgb()/rgba(), hsl()/hsla() and hsv()/hsb() (comma or space syntax).
 * Returns null for anything unrecognized.
 */
export function parseColor(input: string): RgbaColor | null {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;

  const hex = raw.replace(/^#/, '');
  if (/^[0-9a-f]+$/.test(hex) && [3, 4, 6, 8].includes(hex.length)) {
    const expanded =
      hex.length <= 4 ? hex.split('').map((c) => c + c).join('') : hex;
    const r = parseInt(expanded.slice(0, 2), 16);
    const g = parseInt(expanded.slice(2, 4), 16);
    const b = parseInt(expanded.slice(4, 6), 16);
    const a = expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const fn = raw.match(/^(rgba?|hsla?|hsva?|hsba?)\((.+)\)$/);
  if (!fn) return null;
  const [, name, body] = fn;
  const args = splitFunctionArgs(body);
  if (args.length < 3 || args.length > 4) return null;
  const a = parseAlpha(args[3]);
  if (a === null) return null;

  if (name.startsWith('rgb')) {
    const channels = args.slice(0, 3).map(parseChannel);
    if (channels.some((c) => c === null)) return null;
    const [r, g, b] = channels as number[];
    return { r, g, b, a };
  }

  const h = parseHue(args[0]);
  const s = parsePercent(args[1]);
  const third = parsePercent(args[2]);
  if (h === null || s === null || third === null) return null;
  const rgb = name.startsWith('hsl')
    ? hslToRgb({ h, s, l: third })
    : hsvToRgb({ h, s, v: third });
  return { ...rgb, a };
}

export function rgbToHsl({ r, g, b }: RgbaColor): HslColor {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: round(h) % 360, s: round(s * 100), l: round(l * 100) };
}

export function rgbToHsv({ r, g, b }: RgbaColor): HsvColor {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return {
    h: round(h) % 360,
    s: max === 0 ? 0 : round((d / max) * 100),
    v: round(max * 100),
  };
}

function hueToRgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

export function hslToRgb({ h, s, l }: HslColor): Omit<RgbaColor, 'a'> {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: round(hueToRgb(p, q, hn + 1 / 3) * 255),
    g: round(hueToRgb(p, q, hn) * 255),
    b: round(hueToRgb(p, q, hn - 1 / 3) * 255),
  };
}

export function hsvToRgb({ h, s, v }: HsvColor): Omit<RgbaColor, 'a'> {
  const hn = (((h % 360) + 360) % 360) / 60;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs((hn % 2) - 1));
  const m = vn - c;
  const [rn, gn, bn] =
    hn < 1 ? [c, x, 0] : hn < 2 ? [x, c, 0] : hn < 3 ? [0, c, x]
    : hn < 4 ? [0, x, c] : hn < 5 ? [x, 0, c] : [c, 0, x];
  return {
    r: round((rn + m) * 255),
    g: round((gn + m) * 255),
    b: round((bn + m) * 255),
  };
}

const hexByte = (n: number) => clamp(round(n), 0, 255).toString(16).padStart(2, '0');

export function rgbToHex(color: RgbaColor, includeAlpha = color.a < 1): string {
  const base = `#${hexByte(color.r)}${hexByte(color.g)}${hexByte(color.b)}`;
  return includeAlpha ? `${base}${hexByte(color.a * 255)}` : base;
}

const fmtAlpha = (a: number) => String(Math.round(a * 100) / 100);

export function formatRgb(c: RgbaColor): string {
  return c.a < 1 ? `rgba(${c.r}, ${c.g}, ${c.b}, ${fmtAlpha(c.a)})` : `rgb(${c.r}, ${c.g}, ${c.b})`;
}

export function formatHsl(c: RgbaColor): string {
  const { h, s, l } = rgbToHsl(c);
  return c.a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${fmtAlpha(c.a)})` : `hsl(${h}, ${s}%, ${l}%)`;
}

export function formatHsv(c: RgbaColor): string {
  const { h, s, v } = rgbToHsv(c);
  return `hsv(${h}, ${s}%, ${v}%)`;
}

/** Mix a color toward black (shade), white (tint) or grey (tone) by `amount` 0-1. */
export function mixColor(c: RgbaColor, target: Omit<RgbaColor, 'a'>, amount: number): RgbaColor {
  const t = clamp(amount, 0, 1);
  return {
    r: round(c.r + (target.r - c.r) * t),
    g: round(c.g + (target.g - c.g) * t),
    b: round(c.b + (target.b - c.b) * t),
    a: c.a,
  };
}

export interface ColorPalette {
  /** Darkest last; excludes the base color itself. */
  shades: RgbaColor[];
  /** Lightest last; excludes the base color itself. */
  tints: RgbaColor[];
  /** Toward mid-grey; excludes the base color itself. */
  tones: RgbaColor[];
  complementary: RgbaColor;
  analogous: RgbaColor[];
  triadic: RgbaColor[];
}

export function generatePalette(c: RgbaColor, steps = 5): ColorPalette {
  const amounts = Array.from({ length: steps }, (_, i) => (i + 1) / (steps + 1));
  const hsl = rgbToHsl(c);
  const rotate = (deg: number): RgbaColor => ({
    ...hslToRgb({ ...hsl, h: hsl.h + deg }),
    a: c.a,
  });
  return {
    shades: amounts.map((t) => mixColor(c, { r: 0, g: 0, b: 0 }, t)),
    tints: amounts.map((t) => mixColor(c, { r: 255, g: 255, b: 255 }, t)),
    tones: amounts.map((t) => mixColor(c, { r: 128, g: 128, b: 128 }, t)),
    complementary: rotate(180),
    analogous: [rotate(-30), rotate(30)],
    triadic: [rotate(120), rotate(240)],
  };
}

/** WCAG 2.x relative luminance (alpha ignored). */
export function relativeLuminance({ r, g, b }: RgbaColor): number {
  const linear = (n: number) => {
    const v = n / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrastRatio(a: RgbaColor, b: RgbaColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export const BLACK: RgbaColor = { r: 0, g: 0, b: 0, a: 1 };
export const WHITE: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

/** Whether black or white text reads better on this color. */
export function bestTextColor(c: RgbaColor): '#000000' | '#ffffff' {
  return contrastRatio(c, BLACK) >= contrastRatio(c, WHITE) ? '#000000' : '#ffffff';
}
