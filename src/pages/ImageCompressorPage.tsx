import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, ImagePlus, Trash2 } from 'lucide-react';
import {
  canvasSupportsWebpEncode,
  checkImageFile,
  computeTargetSize,
  outputFilename,
  percentSaved,
  type ImageOutputFormat,
} from '../utils/imageUtils';
import { formatBytes } from '../utils/fileHelpers';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  inputClass,
  labelClass,
  primaryBtn,
} from '../components/toolUi';

interface LoadedImage {
  file: File;
  bitmap: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  previewUrl: string;
}

async function decodeImage(file: File): Promise<LoadedImage> {
  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    // imageOrientation: 'from-image' applies EXIF rotation so phone
    // photos are not sideways after re-encoding.
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('decode failed'));
      img.src = url;
    });
  }
  const width = 'naturalWidth' in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = 'naturalHeight' in bitmap ? bitmap.naturalHeight : bitmap.height;
  return { file, bitmap, width, height, previewUrl: URL.createObjectURL(file) };
}

export const ImageCompressorPage: React.FC = () => {
  useDocumentMeta({
    title: 'Image Compressor & Converter (JPEG/PNG/WebP, No Upload) | DevBench',
    description:
      'Compress, resize and convert images to JPEG, PNG or WebP entirely in your browser. EXIF metadata is stripped by re-encoding and your photos are never uploaded.',
    canonicalPath: '/tools/image-compressor',
  });

  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [format, setFormat] = useState<ImageOutputFormat>('image/jpeg');
  const [quality, setQuality] = useState(80);
  const [percent, setPercent] = useState(100);
  const [targetWidth, setTargetWidth] = useState('');
  const [webpSupported, setWebpSupported] = useState<boolean | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; url: string; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    canvasSupportsWebpEncode().then(setWebpSupported);
  }, []);

  const handleFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    const check = checkImageFile(file);
    if (!check.ok) {
      setError(check.error ?? 'Unsupported file.');
      return;
    }
    try {
      const img = await decodeImage(file);
      setLoaded((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return img;
      });
      setError('');
      setPercent(100);
      setTargetWidth('');
    } catch {
      setError('This browser could not decode that image. Try a JPEG, PNG or WebP export instead.');
    }
  }, []);

  useEffect(() => {
    if (!loaded) {
      setOutput(null);
      return;
    }
    let cancelled = false;
    setBusy(true);
    const timer = window.setTimeout(async () => {
      try {
        const widthNum = targetWidth ? Number(targetWidth) : undefined;
        const size = computeTargetSize(loaded.width, loaded.height, {
          percent,
          width: widthNum && widthNum > 0 ? widthNum : undefined,
          keepAspect: true,
        });
        const canvas = document.createElement('canvas');
        canvas.width = size.width;
        canvas.height = size.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no 2d context');
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, size.width, size.height);
        }
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(loaded.bitmap, 0, 0, size.width, size.height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, format, format === 'image/png' ? undefined : quality / 100)
        );
        if (!blob) throw new Error('encode failed');
        if (blob.type !== format) {
          throw new Error(
            `This browser cannot encode ${format.replace('image/', '').toUpperCase()} — it silently produced ${blob.type.replace('image/', '').toUpperCase()} instead, so nothing was saved. Pick JPEG or PNG.`
          );
        }
        if (!cancelled) {
          setOutput((prev) => {
            if (prev) URL.revokeObjectURL(prev.url);
            return { blob, url: URL.createObjectURL(blob), width: size.width, height: size.height };
          });
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setOutput(null);
          setError(err instanceof Error ? err.message : 'Compression failed.');
        }
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [loaded, format, quality, percent, targetWidth]);

  const saved = loaded && output ? percentSaved(loaded.file.size, output.blob.size) : null;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Image Compressor & Converter">
        Compress, resize and convert to JPEG, PNG or WebP with canvas — entirely on your device.
        Re-encoding strips EXIF metadata (including GPS), and EXIF rotation is applied first so
        phone photos stay upright. Nothing is uploaded.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop an image here or click to choose a file"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragOver
              ? 'border-[#2AC984] bg-[#2AC984]/[0.06]'
              : 'border-[#E8ECF0] hover:border-[#2AC984]/60 dark:border-[#282B30]'
          }`}
        >
          <ImagePlus className="h-6 w-6 text-[#2AC984]" />
          <p className="text-xs font-semibold text-[#111827] dark:text-white">
            {loaded ? loaded.file.name : 'Drop an image here, or click to choose'}
          </p>
          <p className={hintClass}>JPEG, PNG, WebP, GIF, BMP or AVIF · up to 50 MB · stays on your device</p>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
            aria-label="Choose an image file"
            onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>

        {error && <ErrorBanner message={error} />}

        {loaded && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="space-y-1.5">
                <span className={labelClass}>Output format</span>
                <select value={format} onChange={(e) => setFormat(e.target.value as ImageOutputFormat)}
                  className={inputClass}>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG (lossless)</option>
                  <option value="image/webp" disabled={webpSupported === false}>
                    WebP{webpSupported === false ? ' — not supported in this browser' : ''}
                  </option>
                </select>
              </label>
              <label className="space-y-1.5">
                <span className={labelClass}>
                  Quality: {quality}{format === 'image/png' ? ' (ignored for PNG)' : ''}
                </span>
                <input type="range" min={10} max={100} value={quality}
                  disabled={format === 'image/png'}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#2AC984] disabled:opacity-40" />
              </label>
              <label className="space-y-1.5">
                <span className={labelClass}>Resize to width (px, optional)</span>
                <input type="number" min={1} value={targetWidth}
                  placeholder={`${loaded.width}`}
                  onChange={(e) => setTargetWidth(e.target.value)} className={inputClass} />
              </label>
            </div>
            <label className="block space-y-1.5">
              <span className={labelClass}>
                Scale: {percent}%{targetWidth ? ' (width above takes precedence)' : ''}
              </span>
              <input type="range" min={5} max={100} value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                className="w-full accent-[#2AC984]" />
            </label>

            {webpSupported === false && (
              <p className={hintClass}>
                Note: this browser (Safari, historically) can display WebP but cannot encode it via
                canvas, so the WebP option is disabled rather than silently saving a PNG with a
                .webp name. JPEG at quality 80 is the closest equivalent.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <figure className="space-y-1.5">
                <figcaption className={labelClass}>
                  Original · {loaded.width}×{loaded.height} · {formatBytes(loaded.file.size)}
                </figcaption>
                <img src={loaded.previewUrl} alt="Original uploaded image"
                  className="max-h-72 w-full rounded-lg border border-[#E8ECF0] object-contain dark:border-[#282B30]" />
              </figure>
              <figure className="space-y-1.5">
                <figcaption className={labelClass}>
                  {busy
                    ? 'Compressing…'
                    : output
                      ? `Output · ${output.width}×${output.height} · ${formatBytes(output.blob.size)}${
                          saved !== null
                            ? saved >= 0
                              ? ` · ${saved}% smaller`
                              : ` · ${Math.abs(saved)}% larger (try lower quality or JPEG/WebP)`
                            : ''
                        }`
                      : 'Output'}
                </figcaption>
                {output && (
                  <img src={output.url} alt="Compressed output preview"
                    className="max-h-72 w-full rounded-lg border border-[#E8ECF0] object-contain dark:border-[#282B30]" />
                )}
              </figure>
            </div>

            <div className="flex flex-wrap gap-2">
              <a href={output?.url} download={outputFilename(loaded.file.name, format)}
                aria-disabled={!output}
                className={`${primaryBtn} ${!output ? 'pointer-events-none opacity-50' : ''}`}>
                <Download className="h-3.5 w-3.5" />
                Download {outputFilename(loaded.file.name, format)}
              </a>
              <button type="button" className={ghostBtn}
                onClick={() => {
                  setLoaded(null);
                  setOutput(null);
                  setError('');
                }}>
                <Trash2 className="h-3.5 w-3.5" /> Remove image
              </button>
            </div>
          </>
        )}

        <p className={hintClass}>
          Animated GIFs become a single still frame, and PNG re-encoding is lossless so it rarely
          shrinks photos — JPEG or WebP with quality 75–85 is the sweet spot. Very large images are
          capped at 50 MB to protect the tab from running out of memory.
        </p>
      </section>
    </div>
  );
};
