export const MM_PER_INCH = 25.4;
export const PT_PER_INCH = 72;

export const mmToPt = (mm: number): number => (mm / MM_PER_INCH) * PT_PER_INCH;
export const ptToMm = (pt: number): number => (pt / PT_PER_INCH) * MM_PER_INCH;

export type PageSizeName = 'A4' | 'Letter' | 'Legal' | 'A5' | 'custom';

export const PAGE_SIZES_MM: Record<Exclude<PageSizeName, 'custom'>, { width: number; height: number }> = {
  A4: { width: 210, height: 297 },
  Letter: { width: 215.9, height: 279.4 },
  Legal: { width: 215.9, height: 355.6 },
  A5: { width: 148, height: 210 },
};

export function targetPagePt(
  size: PageSizeName,
  customMm: { width: number; height: number },
  orientation: 'portrait' | 'landscape'
): { width: number; height: number } {
  const mm = size === 'custom' ? customMm : PAGE_SIZES_MM[size];
  let width = mmToPt(mm.width);
  let height = mmToPt(mm.height);
  if (orientation === 'landscape' && width < height) [width, height] = [height, width];
  if (orientation === 'portrait' && width > height) [width, height] = [height, width];
  return { width, height };
}

export interface Placement {
  width: number;
  height: number;
  x: number;
  y: number;
  scale: number;
}

/**
 * Where to draw a source page (pt) onto a target page (pt).
 * fit: whole page visible inside margins, letterboxed.
 * fill: page covers the target (inside margins), overflow cropped.
 * Coordinates are PDF bottom-left origin, content centred.
 */
export function computePlacement(
  srcWidthPt: number,
  srcHeightPt: number,
  targetWidthPt: number,
  targetHeightPt: number,
  opts: { mode: 'fit' | 'fill'; marginPt: number }
): Placement {
  const availW = Math.max(1, targetWidthPt - opts.marginPt * 2);
  const availH = Math.max(1, targetHeightPt - opts.marginPt * 2);
  const scale =
    opts.mode === 'fit'
      ? Math.min(availW / srcWidthPt, availH / srcHeightPt)
      : Math.max(availW / srcWidthPt, availH / srcHeightPt);
  const width = srcWidthPt * scale;
  const height = srcHeightPt * scale;
  return {
    width,
    height,
    x: (targetWidthPt - width) / 2,
    y: (targetHeightPt - height) / 2,
    scale,
  };
}

export const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB in-browser guard

export function checkPdfFile(file: { type: string; size: number; name: string }): {
  ok: boolean;
  error?: string;
} {
  if (file.size === 0) return { ok: false, error: 'That file is empty.' };
  if (file.size > MAX_PDF_BYTES) {
    return {
      ok: false,
      error: `That PDF is ${(file.size / 1024 / 1024).toFixed(1)} MB — the in-browser limit here is 100 MB so the tab does not run out of memory.`,
    };
  }
  if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
    return { ok: false, error: 'That does not look like a PDF file.' };
  }
  return { ok: true };
}

export function pdfOutputFilename(originalName: string, suffix: string): string {
  const base = originalName.replace(/\.pdf$/i, '') || 'document';
  return `${base}-${suffix}.pdf`;
}

export function describePageSizePt(widthPt: number, heightPt: number): string {
  const wMm = Math.round(ptToMm(widthPt));
  const hMm = Math.round(ptToMm(heightPt));
  for (const [name, mm] of Object.entries(PAGE_SIZES_MM)) {
    if (Math.abs(mm.width - wMm) <= 2 && Math.abs(mm.height - hMm) <= 2) return `${name} (${wMm}×${hMm} mm)`;
    if (Math.abs(mm.height - wMm) <= 2 && Math.abs(mm.width - hMm) <= 2)
      return `${name} landscape (${wMm}×${hMm} mm)`;
  }
  return `${wMm}×${hMm} mm`;
}

/**
 * Lossless page resize: embed each source page as a Form XObject and draw
 * it scaled onto the target page size. Text/vectors stay intact.
 * pdf-lib is dynamically imported so only PDF pages pay for it.
 */
export async function resizePdfLossless(
  bytes: ArrayBuffer,
  target: { width: number; height: number },
  opts: { mode: 'fit' | 'fill'; marginPt: number; stripMetadata: boolean; title?: string; author?: string }
): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const outDoc = await PDFDocument.create();
  // embedPdf defaults to the first page only — pass every index.
  const srcDoc = await PDFDocument.load(bytes.slice(0));
  const indices = Array.from({ length: srcDoc.getPageCount() }, (_, i) => i);
  const embedded = await outDoc.embedPdf(bytes.slice(0), indices);
  for (const page of embedded) {
    const placement = computePlacement(page.width, page.height, target.width, target.height, {
      mode: opts.mode,
      marginPt: opts.marginPt,
    });
    const newPage = outDoc.addPage([target.width, target.height]);
    newPage.drawPage(page, {
      x: placement.x,
      y: placement.y,
      width: placement.width,
      height: placement.height,
    });
  }
  if (opts.stripMetadata) {
    outDoc.setTitle('');
    outDoc.setAuthor('');
    outDoc.setSubject('');
    outDoc.setKeywords([]);
    outDoc.setCreator('');
    outDoc.setProducer('');
    outDoc.setCreationDate(new Date(0));
    outDoc.setModificationDate(new Date(0));
  } else {
    if (opts.title) outDoc.setTitle(opts.title);
    if (opts.author) outDoc.setAuthor(opts.author);
    outDoc.setProducer('DevBench PDF Resizer (devbench.cv)');
  }
  return outDoc.save();
}
