export type ImageOutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export const MAX_IMAGE_BYTES = 50 * 1024 * 1024; // 50 MB — browser memory guard

export interface ImageFileCheck {
  ok: boolean;
  error?: string;
}

export function checkImageFile(file: { type: string; size: number; name: string }): ImageFileCheck {
  if (file.size === 0) return { ok: false, error: 'That file is empty.' };
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB — the in-browser limit here is 50 MB so the tab does not run out of memory.`,
    };
  }
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    return {
      ok: false,
      error: 'HEIC/HEIF cannot be decoded by most browsers. Convert it to JPEG or PNG first (e.g. in your phone’s share/export options).',
    };
  }
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    return {
      ok: false,
      error: 'SVG is a vector format — rasterizing it here would lose its scalability. Export a PNG from your editor instead.',
    };
  }
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'That does not look like an image file. Pick a JPEG, PNG, WebP, GIF, BMP or AVIF.' };
  }
  return { ok: true };
}

export interface ResizeOptions {
  /** Percentage of original size, 1–200. Ignored if width/height set. */
  percent?: number;
  width?: number;
  height?: number;
  keepAspect: boolean;
}

export function computeTargetSize(
  origWidth: number,
  origHeight: number,
  opts: ResizeOptions
): { width: number; height: number } {
  const clamp = (n: number) => Math.max(1, Math.round(n));
  if (opts.width && opts.height && !opts.keepAspect) {
    return { width: clamp(opts.width), height: clamp(opts.height) };
  }
  if (opts.width && opts.keepAspect) {
    return { width: clamp(opts.width), height: clamp((origHeight * opts.width) / origWidth) };
  }
  if (opts.height && opts.keepAspect) {
    return { width: clamp((origWidth * opts.height) / origHeight), height: clamp(opts.height) };
  }
  if (opts.width) return { width: clamp(opts.width), height: clamp(origHeight) };
  if (opts.height) return { width: clamp(origWidth), height: clamp(opts.height) };
  const pct = Math.min(200, Math.max(1, opts.percent ?? 100));
  return { width: clamp((origWidth * pct) / 100), height: clamp((origHeight * pct) / 100) };
}

export function percentSaved(beforeBytes: number, afterBytes: number): number {
  if (beforeBytes <= 0) return 0;
  return Math.round(((beforeBytes - afterBytes) / beforeBytes) * 1000) / 10;
}

export function outputFilename(originalName: string, format: ImageOutputFormat): string {
  const base = originalName.replace(/\.[^.]+$/, '') || 'image';
  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/png' ? 'png' : 'webp';
  return `${base}-compressed.${ext}`;
}

/**
 * Detect whether this browser can actually ENCODE WebP via canvas.
 * Safari historically decodes WebP but silently falls back to PNG when
 * encoding — so we test the produced blob type, not just toDataURL.
 */
export async function canvasSupportsWebpEncode(): Promise<boolean> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.8)
    );
    return blob?.type === 'image/webp';
  } catch {
    return false;
  }
}
