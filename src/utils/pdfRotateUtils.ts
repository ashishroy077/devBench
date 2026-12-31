export type RotationAngle = 90 | 180 | 270;

export function normalizeRotation(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * Rotate selected pages (0-based indices; empty = all pages) by 90/180/270
 * degrees clockwise, added to each page's existing rotation. Lossless:
 * only the page /Rotate entry changes, content streams are untouched.
 */
export async function rotatePdf(
  bytes: ArrayBuffer,
  angle: RotationAngle,
  pages: number[] = []
): Promise<Uint8Array> {
  const { PDFDocument, degrees } = await import('pdf-lib');
  const doc = await PDFDocument.load(bytes.slice(0));
  const all = doc.getPages();
  if (all.length === 0) throw new Error('This PDF has no pages.');
  const targets = pages.length ? pages : all.map((_, i) => i);
  for (const index of targets) {
    const page = all[index];
    if (!page) throw new Error(`Page ${index + 1} does not exist — this PDF has ${all.length} pages.`);
    page.setRotation(degrees(normalizeRotation(page.getRotation().angle + angle)));
  }
  doc.setProducer('DevBench Rotate PDF (devbench.cv)');
  return doc.save();
}

export async function readPdfRotations(bytes: ArrayBuffer): Promise<number[]> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(bytes.slice(0));
  return doc.getPages().map((page) => normalizeRotation(page.getRotation().angle));
}
