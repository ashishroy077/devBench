import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import {
  classifyUnlockError,
  unlockErrorMessage,
  unlockPdf,
  unlockedFilename,
} from '../pdfUnlockUtils';

const wasmPath = path.resolve(
  process.cwd(),
  'node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm'
);
const locateWasm = () => wasmPath;

async function makePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage([300, 400]);
  return doc.save();
}

/** Encrypt with the same qpdf WASM the tool ships, so the fixture is real. */
async function encryptPdf(bytes: Uint8Array, userPassword: string): Promise<Uint8Array> {
  const { default: createModule } = await import('@neslinesli93/qpdf-wasm');
  const qpdf = (await createModule({
    locateFile: locateWasm,
    noInitialRun: true,
    print: () => {},
    printErr: () => {},
  } as never)) as unknown as {
    callMain: (args: string[]) => number;
    FS: { writeFile: (p: string, d: Uint8Array) => void; readFile: (p: string) => Uint8Array };
  };
  qpdf.FS.writeFile('/in.pdf', bytes);
  const code = qpdf.callMain([
    '--encrypt',
    userPassword,
    'owner-secret',
    '256',
    '--',
    '/in.pdf',
    '/out.pdf',
  ]);
  expect([0, 3]).toContain(code);
  return qpdf.FS.readFile('/out.pdf');
}

describe('unlockedFilename', () => {
  it('appends -unlocked and keeps the base name', () => {
    expect(unlockedFilename('statement-jan.pdf')).toBe('statement-jan-unlocked.pdf');
    expect(unlockedFilename('Report.PDF')).toBe('Report-unlocked.pdf');
    expect(unlockedFilename('.pdf')).toBe('document-unlocked.pdf');
  });
});

describe('classifyUnlockError', () => {
  it('recognises wrong-password and corrupt output', () => {
    expect(classifyUnlockError('qpdf: invalid password', 2)).toBe('wrong-password');
    expect(classifyUnlockError('damaged PDF', 2)).toBe('not-encrypted-or-corrupt');
    expect(classifyUnlockError('something else', 2)).toBe('failed');
    expect(unlockErrorMessage('wrong-password')).toMatch(/case-sensitive/);
  });
});

describe('unlockPdf (qpdf WASM, local)', () => {
  it('removes a known password and returns a readable PDF', async () => {
    const encrypted = await encryptPdf(await makePdf(), 'hunter2');
    // Encrypted output must not open with pdf-lib…
    await expect(PDFDocument.load(encrypted.slice(0))).rejects.toThrow(/encrypt/i);
    // …and the unlocked output must.
    const unlocked = await unlockPdf(encrypted, 'hunter2', locateWasm);
    const doc = await PDFDocument.load(unlocked.slice(0));
    expect(doc.getPageCount()).toBe(1);
  }, 30_000);

  it('rejects a wrong password with a clear message', async () => {
    const encrypted = await encryptPdf(await makePdf(), 'hunter2');
    await expect(unlockPdf(encrypted, 'wrong', locateWasm)).rejects.toThrow(
      /did not open this PDF/
    );
  }, 30_000);

  it('unlocks restrictions-only PDFs with an empty password', async () => {
    const encrypted = await encryptPdf(await makePdf(), '');
    const unlocked = await unlockPdf(encrypted, '', locateWasm);
    const doc = await PDFDocument.load(unlocked.slice(0));
    expect(doc.getPageCount()).toBe(1);
  }, 30_000);
});
