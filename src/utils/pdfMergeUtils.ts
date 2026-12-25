export interface PageRangeResult {
  ok: boolean;
  /** 0-based page indices, in requested order, duplicates removed. */
  pages: number[];
  error?: string;
}

/**
 * Parse a 1-based page range like "1-3, 5, 8-" (open-ended = to last page)
 * or "-3" (from first page). Empty string means all pages.
 */
export function parsePageRange(spec: string, totalPages: number): PageRangeResult {
  const all = Array.from({ length: totalPages }, (_, i) => i);
  const trimmed = spec.trim();
  if (!trimmed) return { ok: true, pages: all };
  if (totalPages <= 0) return { ok: false, pages: [], error: 'This PDF has no pages.' };

  const pages: number[] = [];
  const seen = new Set<number>();
  const add = (n: number) => {
    if (!seen.has(n)) {
      seen.add(n);
      pages.push(n);
    }
  };

  for (const rawToken of trimmed.split(',')) {
    const token = rawToken.trim();
    if (!token) {
      return { ok: false, pages: [], error: `Empty item in "${spec}" — remove the extra comma.` };
    }
    const match = token.match(/^(\d*)\s*-\s*(\d*)$/) || token.match(/^(\d+)$/);
    if (!match) {
      return {
        ok: false,
        pages: [],
        error: `"${token}" is not a page or range. Use forms like 3, 1-3, 8- or -3.`,
      };
    }
    let start: number;
    let end: number;
    if (match.length === 2) {
      start = end = Number(match[1]);
    } else {
      if (match[1] === '' && match[2] === '') {
        return { ok: false, pages: [], error: `"${token}" needs a page number on at least one side of the dash.` };
      }
      start = match[1] === '' ? 1 : Number(match[1]);
      end = match[2] === '' ? totalPages : Number(match[2]);
    }
    if (start < 1 || end < 1) {
      return { ok: false, pages: [], error: `Page numbers start at 1 — "${token}" is invalid.` };
    }
    if (start > end) {
      return { ok: false, pages: [], error: `Range "${token}" goes backwards (${start} > ${end}).` };
    }
    if (end > totalPages) {
      return {
        ok: false,
        pages: [],
        error: `Page ${end} does not exist — this PDF has ${totalPages} page${totalPages === 1 ? '' : 's'}.`,
      };
    }
    for (let n = start; n <= end; n++) add(n - 1);
  }

  if (pages.length === 0) return { ok: false, pages: [], error: 'No pages selected.' };
  return { ok: true, pages };
}

export interface MergeInput {
  bytes: ArrayBuffer;
  /** 0-based page indices to include, in order. */
  pages: number[];
}

/**
 * Merge PDFs losslessly with pdf-lib copyPages (dynamically imported so
 * only the PDF tool pages pay for the library).
 */
export async function mergePdfs(inputs: MergeInput[]): Promise<Uint8Array> {
  if (inputs.length === 0) throw new Error('Nothing to merge.');
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (const input of inputs) {
    const src = await PDFDocument.load(input.bytes.slice(0));
    const copied = await out.copyPages(src, input.pages);
    copied.forEach((page) => out.addPage(page));
  }
  out.setProducer('DevBench PDF Merger (devbench.cv)');
  return out.save();
}
