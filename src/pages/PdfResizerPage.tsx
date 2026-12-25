import React, { useCallback, useRef, useState } from 'react';
import { Download, FileUp, TriangleAlert } from 'lucide-react';
import {
  checkPdfFile,
  computePlacement,
  describePageSizePt,
  mmToPt,
  pdfOutputFilename,
  resizePdfLossless,
  targetPagePt,
  type PageSizeName,
} from '../utils/pdfUtils';
import { percentSaved } from '../utils/imageUtils';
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

interface PdfInfo {
  file: File;
  bytes: ArrayBuffer;
  pageCount: number;
  firstPagePt: { width: number; height: number };
  title?: string;
  author?: string;
}

interface PdfOutput {
  blob: Blob;
  url: string;
  filename: string;
}

const ENCRYPTED_MSG =
  'This PDF is password-protected/encrypted, so it cannot be resized here. Remove the password in your PDF app first (you will need the password), then try again.';

export const PdfResizerPage: React.FC = () => {
  useDocumentMeta({
    title: 'PDF Resizer — Page Size & File Shrink (100% Local) | DevBench',
    description:
      'Resize PDF pages to A4, Letter, Legal, A5 or a custom size losslessly in your browser — text stays selectable. Optional shrink mode rasterizes pages to cut file size. Nothing is uploaded.',
    canonicalPath: '/tools/pdf-resizer',
  });

  const [info, setInfo] = useState<PdfInfo | null>(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [sizeName, setSizeName] = useState<PageSizeName>('A4');
  const [customMm, setCustomMm] = useState({ width: 210, height: 297 });
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [fitMode, setFitMode] = useState<'fit' | 'fill'>('fit');
  const [marginMm, setMarginMm] = useState(0);
  const [stripMetadata, setStripMetadata] = useState(false);
  const [shrink, setShrink] = useState(false);
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(75);
  const [busy, setBusy] = useState('');
  const [output, setOutput] = useState<PdfOutput | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    const check = checkPdfFile(file);
    if (!check.ok) {
      setError(check.error ?? 'Unsupported file.');
      return;
    }
    setBusy('Reading PDF…');
    setError('');
    setOutput(null);
    try {
      const bytes = await file.arrayBuffer();
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(bytes.slice(0));
      const pages = doc.getPages();
      if (pages.length === 0) throw new Error('This PDF has no pages.');
      const first = pages[0].getSize();
      setInfo({
        file,
        bytes,
        pageCount: pages.length,
        firstPagePt: first,
        title: doc.getTitle() || undefined,
        author: doc.getAuthor() || undefined,
      });
    } catch (err) {
      setInfo(null);
      const msg = err instanceof Error ? err.message : '';
      setError(
        /encrypt/i.test(msg)
          ? ENCRYPTED_MSG
          : 'Could not read that PDF — it may be corrupt or use features this in-browser parser cannot handle.'
      );
    } finally {
      setBusy('');
    }
  }, []);

  const process = useCallback(async () => {
    if (!info) return;
    setError('');
    setOutput(null);
    const target = targetPagePt(sizeName, customMm, orientation);
    const marginPt = mmToPt(Math.max(0, marginMm));
    try {
      const { PDFDocument } = await import('pdf-lib');
      const outDoc = await PDFDocument.create();

      if (!shrink) {
        setBusy('Resizing pages (lossless)…');
        const outBytes = await resizePdfLossless(info.bytes, target, {
          mode: fitMode,
          marginPt,
          stripMetadata,
          title: info.title,
          author: info.author,
        });
        const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
        setOutput((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return {
            blob,
            url: URL.createObjectURL(blob),
            filename: pdfOutputFilename(info.file.name, sizeName.toLowerCase()),
          };
        });
        return;
      }
      {
        // Shrink: render each page to a JPEG with pdf.js and rebuild.
        // This rasterizes — text is no longer selectable/searchable.
        const pdfjs = await import('pdfjs-dist');
        const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(info.bytes.slice(0)),
          cMapUrl: '/pdfjs/cmaps/',
          cMapPacked: true,
          standardFontDataUrl: '/pdfjs/standard_fonts/',
          wasmUrl: '/pdfjs/wasm/',
        });
        const pdf = await loadingTask.promise;
        try {
          for (let i = 1; i <= pdf.numPages; i++) {
            setBusy(`Shrinking page ${i} of ${pdf.numPages}…`);
            const page = await pdf.getPage(i);
            const baseViewport = page.getViewport({ scale: 1 });
            const placement = computePlacement(
              baseViewport.width,
              baseViewport.height,
              target.width,
              target.height,
              { mode: fitMode, marginPt }
            );
            const scale = (placement.width / baseViewport.width) * (dpi / 72);
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.floor(viewport.width));
            canvas.height = Math.max(1, Math.floor(viewport.height));
            await page.render({ canvas, viewport }).promise;
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, 'image/jpeg', quality / 100)
            );
            if (!blob) throw new Error(`Page ${i} could not be rendered to an image.`);
            const jpg = await outDoc.embedJpg(await blob.arrayBuffer());
            const newPage = outDoc.addPage([target.width, target.height]);
            newPage.drawImage(jpg, {
              x: placement.x,
              y: placement.y,
              width: placement.width,
              height: placement.height,
            });
            page.cleanup();
          }
        } finally {
          await loadingTask.destroy();
        }
      }

      if (stripMetadata) {
        outDoc.setTitle('');
        outDoc.setAuthor('');
        outDoc.setSubject('');
        outDoc.setKeywords([]);
        outDoc.setCreator('');
        outDoc.setProducer('');
        outDoc.setCreationDate(new Date(0));
        outDoc.setModificationDate(new Date(0));
      } else {
        if (info.title) outDoc.setTitle(info.title);
        if (info.author) outDoc.setAuthor(info.author);
        outDoc.setProducer('DevBench PDF Resizer (devbench.cv)');
      }

      const outBytes = await outDoc.save();
      const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
      const suffix = shrink ? `${sizeName.toLowerCase()}-shrunk` : sizeName.toLowerCase();
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { blob, url: URL.createObjectURL(blob), filename: pdfOutputFilename(info.file.name, suffix) };
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        /encrypt|password/i.test(msg)
          ? ENCRYPTED_MSG
          : msg || 'Processing failed — the PDF may be corrupt or use unsupported features.'
      );
    } finally {
      setBusy('');
    }
  }, [info, sizeName, customMm, orientation, fitMode, marginMm, stripMetadata, shrink, dpi, quality]);

  const saved = info && output ? percentSaved(info.file.size, output.blob.size) : null;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="PDF Resizer — Page Size & File Shrink">
        Change every page to A4, Letter, Legal, A5 or a custom size. The default resize is
        lossless — pages are embedded and scaled, so text stays selectable and vectors stay sharp.
        An optional shrink mode cuts file size by rasterizing pages. Everything runs in your
        browser; the PDF is never uploaded.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop a PDF here or click to choose a file"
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
          <FileUp className="h-6 w-6 text-[#2AC984]" />
          <p className="text-xs font-semibold text-[#111827] dark:text-white">
            {info ? info.file.name : 'Drop a PDF here, or click to choose'}
          </p>
          <p className={hintClass}>
            {info
              ? `${info.pageCount} page${info.pageCount === 1 ? '' : 's'} · first page ${describePageSizePt(info.firstPagePt.width, info.firstPagePt.height)} · ${formatBytes(info.file.size)}`
              : 'Up to 100 MB · processed locally, never uploaded'}
          </p>
          <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden"
            aria-label="Choose a PDF file"
            onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>

        {error && <ErrorBanner message={error} />}

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className={labelClass}>Target page size</span>
            <select value={sizeName} onChange={(e) => setSizeName(e.target.value as PageSizeName)}
              className={inputClass}>
              <option value="A4">A4 (210×297 mm)</option>
              <option value="Letter">Letter (8.5×11 in)</option>
              <option value="Legal">Legal (8.5×14 in)</option>
              <option value="A5">A5 (148×210 mm)</option>
              <option value="custom">Custom (mm)</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={labelClass}>Orientation</span>
            <select value={orientation}
              onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
              className={inputClass}>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={labelClass}>Content</span>
            <select value={fitMode} onChange={(e) => setFitMode(e.target.value as 'fit' | 'fill')}
              className={inputClass}>
              <option value="fit">Fit — whole page visible</option>
              <option value="fill">Fill — cover page, crop overflow</option>
            </select>
          </label>
          {sizeName === 'custom' && (
            <>
              <label className="space-y-1.5">
                <span className={labelClass}>Custom width (mm)</span>
                <input type="number" min={10} max={2000} value={customMm.width}
                  onChange={(e) => setCustomMm((c) => ({ ...c, width: Number(e.target.value) || 210 }))}
                  className={inputClass} />
              </label>
              <label className="space-y-1.5">
                <span className={labelClass}>Custom height (mm)</span>
                <input type="number" min={10} max={2000} value={customMm.height}
                  onChange={(e) => setCustomMm((c) => ({ ...c, height: Number(e.target.value) || 297 }))}
                  className={inputClass} />
              </label>
            </>
          )}
          <label className="space-y-1.5">
            <span className={labelClass}>Margin (mm)</span>
            <input type="number" min={0} max={50} value={marginMm}
              onChange={(e) => setMarginMm(Number(e.target.value) || 0)} className={inputClass} />
          </label>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <label className="flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <input type="checkbox" checked={stripMetadata}
              onChange={(e) => setStripMetadata(e.target.checked)} className="accent-[#2AC984]" />
            Strip metadata (title, author, dates)
          </label>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-white">
            <input type="checkbox" checked={shrink}
              onChange={(e) => setShrink(e.target.checked)} className="accent-[#2AC984]" />
            Shrink file size (rasterize pages)
          </label>
        </div>

        {shrink && (
          <div className="space-y-4 rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/40">
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                <strong>Shrink rasterizes every page into a JPEG image.</strong> The file usually
                gets much smaller, but text will no longer be selectable or searchable, and links
                stop working. Leave this off for a lossless resize that keeps text and vectors
                intact. Shrink only helps if the original is image-heavy — a text-only PDF can get
                bigger.
              </span>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className={labelClass}>Render resolution</span>
                <select value={dpi} onChange={(e) => setDpi(Number(e.target.value))} className={inputClass}>
                  <option value={100}>100 DPI — smallest</option>
                  <option value={150}>150 DPI — balanced</option>
                  <option value={200}>200 DPI — sharper, larger</option>
                </select>
              </label>
              <label className="space-y-1.5">
                <span className={labelClass}>JPEG quality: {quality}</span>
                <input type="range" min={30} max={95} value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#2AC984]" />
              </label>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryBtn} disabled={!info || Boolean(busy)}
            onClick={process}>
            {busy || (shrink ? 'Resize & shrink PDF' : 'Resize PDF (lossless)')}
          </button>
          {output && info && (
            <>
              <a href={output.url} download={output.filename} className={ghostBtn}>
                <Download className="h-3.5 w-3.5" /> Download {output.filename}
              </a>
              <span className="text-xs font-medium text-[#111827] dark:text-white">
                {formatBytes(info.file.size)} → {formatBytes(output.blob.size)}
                {saved !== null &&
                  (saved >= 0 ? ` · ${saved}% smaller` : ` · ${Math.abs(saved)}% larger`)}
              </span>
            </>
          )}
        </div>

        <p className={hintClass}>
          Password-protected PDFs cannot be processed here — remove the password first. Form fields,
          annotations and bookmarks are not carried into the resized file (pages are embedded as
          content). Very large or many-page PDFs are bounded by your device’s memory; the limit
          here is 100 MB.
        </p>
      </section>
    </div>
  );
};
