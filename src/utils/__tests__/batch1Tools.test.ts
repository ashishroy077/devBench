// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  PASSPHRASE_WORDS,
  entropyBits,
  generateApiKey,
  generatePassphrase,
  generatePassword,
  hashText,
  hmacSha256,
  passphraseEntropyBits,
  passwordCharsetSize,
} from '../hashUtils';
import { formatSql, minifySql } from '../sqlUtils';
import { countWords, renderMarkdownToSafeHtml, wrapHtmlDocument } from '../markdownUtils';
import { jsonToToml, maskEnvValues, parseEnv, parseToml } from '../tomlEnvUtils';
import { checkImageFile, computeTargetSize, outputFilename, percentSaved } from '../imageUtils';

describe('hashUtils', () => {
  it('matches known SHA test vectors for "abc"', async () => {
    expect(await hashText('abc', 'SHA-256')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
    expect(await hashText('abc', 'SHA-1')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(await hashText('', 'SHA-512')).toBe(
      'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e'
    );
  });

  it('computes HMAC-SHA-256 (RFC 4231-style known answer)', async () => {
    // key="key", message="The quick brown fox jumps over the lazy dog"
    expect(await hmacSha256('The quick brown fox jumps over the lazy dog', 'key')).toBe(
      'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8'
    );
  });

  it('generates passwords honoring classes, length and ambiguous exclusion', () => {
    const opts = {
      length: 24, lowercase: true, uppercase: true, digits: true,
      symbols: false, excludeAmbiguous: true,
    };
    for (let i = 0; i < 50; i++) {
      const pw = generatePassword(opts);
      expect(pw).toHaveLength(24);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).not.toMatch(/[Il1O0]/);
    }
    expect(() =>
      generatePassword({ length: 12, lowercase: false, uppercase: false, digits: false, symbols: false, excludeAmbiguous: false })
    ).toThrow();
  });

  it('computes entropy from charset size', () => {
    expect(entropyBits(10, 64)).toBe(60);
    expect(passwordCharsetSize({
      length: 16, lowercase: true, uppercase: true, digits: true, symbols: false, excludeAmbiguous: false,
    })).toBe(62);
  });

  it('passphrase uses the 128-word list (7 bits/word)', () => {
    expect(PASSPHRASE_WORDS).toHaveLength(128);
    expect(new Set(PASSPHRASE_WORDS).size).toBe(128);
    const phrase = generatePassphrase({ words: 4, separator: '-', capitalize: true, includeDigit: true });
    expect(phrase.split('-')).toHaveLength(5);
    expect(passphraseEntropyBits({ words: 4, separator: '-', capitalize: false, includeDigit: false })).toBe(28);
  });

  it('generates API keys in hex and base64url', () => {
    expect(generateApiKey(32, 'hex')).toMatch(/^[0-9a-f]{64}$/);
    expect(generateApiKey(32, 'base64url')).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe('sqlUtils', () => {
  it('formats with dialect, keyword case and indent', () => {
    const res = formatSql('select a,b from users where id=1', {
      dialect: 'postgresql', keywordCase: 'upper', tabWidth: 2,
    });
    expect(res.ok).toBe(true);
    expect(res.output).toContain('SELECT');
    expect(res.output).toContain('FROM');
  });

  it('minifies without touching string literals', () => {
    expect(minifySql("SELECT  a , b\nFROM t WHERE name = 'a  b , c'  AND x = 1 ;"))
      .toBe("SELECT a,b FROM t WHERE name = 'a  b , c' AND x = 1;");
    expect(minifySql('SELECT * FROM t -- keep  comment\nWHERE a=1'))
      .toContain('-- keep  comment');
  });
});

describe('markdownUtils', () => {
  it('renders markdown and strips scripts / event handlers', () => {
    const html = renderMarkdownToSafeHtml(
      '# Title\n\n**bold** and [link](https://example.com)\n\n<script>alert(1)</script>\n\n<img src="x" onerror="alert(2)">'
    );
    expect(html).toContain('<h1');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('alert(1)');
  });

  it('counts words and wraps a standalone HTML document', () => {
    expect(countWords('one two\nthree')).toBe(3);
    expect(countWords('   ')).toBe(0);
    expect(wrapHtmlDocument('My <Doc>', '<p>hi</p>')).toContain('<title>My &lt;Doc&gt;</title>');
  });
});

describe('tomlEnvUtils', () => {
  it('parses TOML to JSON and round-trips JSON to TOML', () => {
    const res = parseToml('title = "app"\n[server]\nport = 8080\ntags = ["a", "b"]\n');
    expect(res.ok).toBe(true);
    expect(JSON.parse(res.json!)).toEqual({ title: 'app', server: { port: 8080, tags: ['a', 'b'] } });

    const back = jsonToToml('{"title":"app","server":{"port":8080}}');
    expect(back.ok).toBe(true);
    expect(parseToml(back.toml!).ok).toBe(true);
    expect(jsonToToml('[1,2]').ok).toBe(false);
  });

  it('reports TOML errors with line/column', () => {
    const res = parseToml('a = 1\nb = \n');
    expect(res.ok).toBe(false);
    expect(res.error?.line).toBe(2);
    expect(res.error?.column).toBeGreaterThan(1);
  });

  it('parses .env: export, quotes, comments, duplicates, errors', () => {
    const res = parseEnv([
      '# comment',
      'export API_KEY=abc123',
      'NAME="hello \\nworld" # trailing',
      "LITERAL='no \\n escape'",
      'PLAIN=value # inline comment',
      'API_KEY=override',
      'NOT A LINE',
      '9BAD=x',
      'EMPTY=',
    ].join('\n'));
    expect(res.values.API_KEY).toBe('override');
    expect(res.values.NAME).toBe('hello \nworld');
    expect(res.values.LITERAL).toBe('no \\n escape');
    expect(res.values.PLAIN).toBe('value');
    expect(res.values.EMPTY).toBe('');
    expect(res.warnings.some((w) => w.message.includes('Duplicate key API_KEY'))).toBe(true);
    expect(res.errors).toHaveLength(2);
    expect(maskEnvValues(res.values).API_KEY).toBe('••••••••');
  });
});

describe('imageUtils', () => {
  it('computes target sizes for percent / width / exact modes', () => {
    expect(computeTargetSize(2000, 1000, { percent: 50, keepAspect: true }))
      .toEqual({ width: 1000, height: 500 });
    expect(computeTargetSize(2000, 1000, { width: 800, keepAspect: true }))
      .toEqual({ width: 800, height: 400 });
    expect(computeTargetSize(2000, 1000, { width: 800, height: 800, keepAspect: false }))
      .toEqual({ width: 800, height: 800 });
  });

  it('validates files and computes savings / filenames', () => {
    expect(checkImageFile({ type: 'image/png', size: 1000, name: 'a.png' }).ok).toBe(true);
    expect(checkImageFile({ type: 'application/pdf', size: 1000, name: 'a.pdf' }).ok).toBe(false);
    expect(checkImageFile({ type: 'image/heic', size: 1000, name: 'a.heic' }).ok).toBe(false);
    expect(checkImageFile({ type: 'image/png', size: 60 * 1024 * 1024, name: 'a.png' }).ok).toBe(false);
    expect(percentSaved(1000, 250)).toBe(75);
    expect(outputFilename('photo.jpeg', 'image/webp')).toBe('photo-compressed.webp');
  });
});

import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  computePlacement,
  describePageSizePt,
  mmToPt,
  ptToMm,
  resizePdfLossless,
  targetPagePt,
} from '../pdfUtils';
import { mergePdfs, parsePageRange } from '../pdfMergeUtils';

async function makePdf(pageCount: number, widthPt: number, heightPt: number, label: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([widthPt, heightPt]);
    page.drawText(`${label} page ${i + 1}`, { x: 50, y: heightPt - 60, size: 14, font });
  }
  doc.setTitle(label);
  return doc.save();
}

describe('pdfUtils math', () => {
  it('converts mm and points', () => {
    expect(mmToPt(25.4)).toBeCloseTo(72);
    expect(ptToMm(72)).toBeCloseTo(25.4);
    expect(targetPagePt('A4', { width: 0, height: 0 }, 'portrait').width).toBeCloseTo(595.28, 1);
    const landscape = targetPagePt('A4', { width: 0, height: 0 }, 'landscape');
    expect(landscape.width).toBeGreaterThan(landscape.height);
    expect(describePageSizePt(612, 792)).toContain('Letter');
  });

  it('fit letterboxes and fill covers, both centred with margins', () => {
    const fit = computePlacement(612, 792, 595.28, 841.89, { mode: 'fit', marginPt: 0 });
    expect(fit.width).toBeLessThanOrEqual(595.28);
    expect(fit.height).toBeLessThanOrEqual(841.89);
    expect(fit.x).toBeCloseTo((595.28 - fit.width) / 2);
    const fill = computePlacement(612, 792, 595.28, 841.89, { mode: 'fill', marginPt: 0 });
    expect(fill.height).toBeCloseTo(841.89);
    expect(fill.width).toBeGreaterThan(595.28);
    const margined = computePlacement(612, 792, 595.28, 841.89, { mode: 'fit', marginPt: mmToPt(10) });
    expect(margined.width).toBeLessThan(fit.width);
  });
});

describe('pdf resize + merge with generated PDFs', () => {
  it('resizes Letter to A4 losslessly: page count, size and text objects kept', async () => {
    const src = await makePdf(3, 612, 792, 'LetterDoc');
    const target = targetPagePt('A4', { width: 0, height: 0 }, 'portrait');
    const out = await resizePdfLossless(src.buffer as ArrayBuffer, target, {
      mode: 'fit', marginPt: 0, stripMetadata: false, title: 'LetterDoc',
    });
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(3);
    const size = doc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(target.width, 1);
    expect(size.height).toBeCloseTo(target.height, 1);
    // Lossless embed: the original content stream (with its text-showing
    // operators) is embedded as a Form XObject, not rasterized to an image.
    const raw = Buffer.from(out).toString('latin1');
    expect(raw).toContain('/XObject');
    expect(raw).not.toContain('/Subtype /Image');
    expect(doc.getTitle()).toBe('LetterDoc');
  });

  it('merges PDFs preserving page count and order, honoring ranges', async () => {
    const a = await makePdf(2, 612, 792, 'Alpha');
    const b = await makePdf(3, 595, 842, 'Beta');
    const merged = await mergePdfs([
      { bytes: a.buffer as ArrayBuffer, pages: [0, 1] },
      { bytes: b.buffer as ArrayBuffer, pages: parsePageRange('2-3', 3).pages },
    ]);
    const doc = await PDFDocument.load(merged);
    expect(doc.getPageCount()).toBe(4);
    // Order: first two pages Letter-sized (Alpha), last two A4-ish (Beta).
    expect(doc.getPage(0).getSize().width).toBe(612);
    expect(doc.getPage(1).getSize().width).toBe(612);
    expect(doc.getPage(2).getSize().width).toBe(595);
    expect(doc.getPage(3).getSize().width).toBe(595);
  });
});

describe('parsePageRange', () => {
  it('parses singles, ranges, open-ended and duplicates', () => {
    expect(parsePageRange('', 5).pages).toEqual([0, 1, 2, 3, 4]);
    expect(parsePageRange('1-3, 5, 8-', 10).pages).toEqual([0, 1, 2, 4, 7, 8, 9]);
    expect(parsePageRange('-3', 10).pages).toEqual([0, 1, 2]);
    expect(parsePageRange('2, 2, 1-2', 5).pages).toEqual([1, 0]);
    expect(parsePageRange('3', 5).pages).toEqual([2]);
  });

  it('rejects invalid syntax and out-of-range pages', () => {
    expect(parsePageRange('abc', 5).ok).toBe(false);
    expect(parsePageRange('1,,2', 5).ok).toBe(false);
    expect(parsePageRange('6', 5).ok).toBe(false);
    expect(parsePageRange('4-9', 5).ok).toBe(false);
    expect(parsePageRange('3-1', 5).ok).toBe(false);
    expect(parsePageRange('0', 5).ok).toBe(false);
    expect(parsePageRange('-', 5).ok).toBe(false);
  });
});

describe('pdf shrink rebuild path', () => {
  it('rebuilds a valid PDF from JPEG page images at target size', async () => {
    // 1x1 white JPEG, standing in for a pdf.js-rendered page.
    const jpegB64 =
      '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwcJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==';
    const jpeg = Uint8Array.from(Buffer.from(jpegB64, 'base64'));
    const doc = await PDFDocument.create();
    const target = targetPagePt('A4', { width: 0, height: 0 }, 'portrait');
    for (let i = 0; i < 2; i++) {
      const img = await doc.embedJpg(jpeg);
      const page = doc.addPage([target.width, target.height]);
      page.drawImage(img, { x: 0, y: 0, width: target.width, height: target.height });
    }
    const out = await doc.save();
    const loaded = await PDFDocument.load(out);
    expect(loaded.getPageCount()).toBe(2);
    expect(loaded.getPage(0).getSize().width).toBeCloseTo(target.width, 1);
    expect(Buffer.from(out).toString('latin1')).toContain('/Subtype /Image');
  });
});
