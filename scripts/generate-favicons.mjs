// Generate raster favicons into dist/ at build time.
// Google Search does not accept SVG favicons (supported: BMP, GIF, ICO, PNG,
// JPEG, PPM, TIFF) and ignores data-URI icons, so the site needs real,
// crawlable PNG/ICO files at stable URLs. Binaries are generated here rather
// than committed, keeping the repo text-only.
// Artwork matches public/favicon.svg: green gradient tile, white ">_" prompt.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

// --- PNG encoder (RGBA, filter 0) ---
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// --- Rasteriser: coordinates in the SVG's 32x32 viewBox ---
const SEGMENTS = [
  [9, 11, 14, 16], // chevron upper
  [14, 16, 9, 21], // chevron lower
  [16, 21, 23, 21], // underscore
];
const HALF_STROKE = 1.25;
function distToSegment(px, py, [x1, y1, x2, y2]) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
const FROM = [0x10, 0x84, 0x4d];
const TO = [0x47, 0xde, 0x97];
function render(size) {
  const SS = 4; // supersampling for anti-aliasing
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let white = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const vx = ((x + (sx + 0.5) / SS) / size) * 32;
          const vy = ((y + (sy + 0.5) / SS) / size) * 32;
          if (SEGMENTS.some((s) => distToSegment(vx, vy, s) <= HALF_STROKE)) white++;
        }
      }
      const t = (x + y) / (2 * (size - 1 || 1));
      const mix = white / (SS * SS);
      const o = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        const bg = FROM[c] + (TO[c] - FROM[c]) * t;
        rgba[o + c] = Math.round(bg + (255 - bg) * mix);
      }
      rgba[o + 3] = 255;
    }
  }
  return encodePng(size, rgba);
}

// --- ICO container with embedded PNGs ---
function encodeIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + pngs.length * 16;
  const entries = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e[0] = size >= 256 ? 0 : size;
    e[1] = size >= 256 ? 0 : size;
    e.writeUInt16LE(1, 4); // planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const files = {
  'favicon-48x48.png': render(48),
  'favicon-96x96.png': render(96),
  'android-chrome-192x192.png': render(192),
  'android-chrome-512x512.png': render(512),
  'apple-touch-icon.png': render(180),
  'favicon.ico': encodeIco([16, 32, 48].map((size) => ({ size, data: render(size) }))),
};
fs.mkdirSync(distDir, { recursive: true });
for (const [name, data] of Object.entries(files)) {
  fs.writeFileSync(path.join(distDir, name), data);
}
console.log(`Generated ${Object.keys(files).length} favicon files in dist/`);
