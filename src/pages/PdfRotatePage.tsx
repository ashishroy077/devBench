import React, { useCallback, useRef, useState } from 'react';
import { Download, FileUp, RotateCw } from 'lucide-react';
import { checkPdfFile } from '../utils/pdfUtils';
import { parsePageRange } from '../utils/pdfMergeUtils';
import { readPdfRotations, rotatePdf, type RotationAngle } from '../utils/pdfRotateUtils';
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

const MAX_BYTES = 100 * 1024 * 1024;

export const PdfRotatePage: React.FC = () => {
  useDocumentMeta({
    title: 'Rotate PDF — Turn Pages 90°, 180° or 270° Locally | DevBench',
    description:
      'Rotate all PDF pages or a page range by 90, 180 or 270 degrees in your browser. Lossless, no upload, no page limits, no signup.',
    canonicalPath: '/tools/rotate-pdf',
  });

  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [rotations, setRotations] = useState<number[]>([]);
  const [angle, setAngle] = useState<RotationAngle>(90);
  const [range, setRange] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<{ url: string; size: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFile = useCallback(async (incoming: File) => {
    setError('');
    setOutput(null);
    const check = checkPdfFile(incoming);
    if (!check.ok) {
      setError(check.error ?? 'That file is not a PDF.');
      return;
    }
    if (incoming.size > MAX_BYTES) {
      setError('That PDF is over the 100 MB in-browser limit.');
      return;
    }
    try {
      const buf = await incoming.arrayBuffer();
      setRotations(await readPdfRotations(buf));
      setFile(incoming);
      setBytes(buf);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        /encrypt/i.test(msg)
          ? 'Password-protected/encrypted — remove the password with Unlock PDF first, then re-add it.'
          : 'Could not be read — the file may be corrupt.'
      );
    }
  }, []);

  const rangeResult = rotations.length ? parsePageRange(range, rotations.length) : null;
  const canRotate = !!bytes && !!rangeResult?.ok && !busy;

  const rotate = useCallback(async () => {
    if (!bytes || !rangeResult?.ok) return;
    setBusy(true);
    setError('');
    try {
      const out = await rotatePdf(bytes, angle, range.trim() ? rangeResult.pages : []);
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url: URL.createObjectURL(blob), size: blob.size };
      });
    } catch (err) {
      setError(err instanceof Error ? `Rotation failed: ${err.message}` : 'Rotation failed.');
    } finally {
      setBusy(false);
    }
  }, [bytes, angle, range, rangeResult]);

  const downloadName = file ? file.name.replace(/\.pdf$/i, '') + '-rotated.pdf' : 'rotated.pdf';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Rotate PDF — Turn Pages Locally">
        Scanned sideways? Rotate every page, or just a range like <code className="font-mono">2-4</code>,
        by 90°, 180° or 270° clockwise. Only each page&apos;s rotation entry changes — text stays
        selectable and the file never leaves your browser.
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
            const dropped = e.dataTransfer.files[0];
            if (dropped) addFile(dropped);
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragOver
              ? 'border-[#2AC984] bg-[#2AC984]/[0.06]'
              : 'border-[#E8ECF0] hover:border-[#2AC984]/60 dark:border-[#282B30]'
          }`}
        >
          <FileUp className="h-6 w-6 text-[#2AC984]" />
          <p className="text-xs font-semibold text-[#111827] dark:text-white">
            {file ? file.name : 'Drop a PDF here, or click to choose'}
          </p>
          <p className={hintClass}>
            {file
              ? `${rotations.length} page${rotations.length === 1 ? '' : 's'} · ${formatBytes(file.size)} · current rotation: ${[...new Set(rotations)].join('°, ')}°`
              : 'Up to 100 MB · processed locally, never uploaded'}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            aria-label="Choose a PDF file"
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              if (chosen) addFile(chosen);
              e.target.value = '';
            }}
          />
        </div>

        {error && <ErrorBanner message={error} />}
        {rangeResult && !rangeResult.ok && <ErrorBanner message={rangeResult.error ?? 'Invalid page range.'} />}

        <div className="flex flex-wrap items-end gap-4">
          <fieldset className="space-y-1.5">
            <legend className={labelClass}>Rotate clockwise</legend>
            <div className="flex gap-1.5">
              {([90, 180, 270] as RotationAngle[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    setAngle(a);
                    setOutput(null);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    angle === a
                      ? 'border-[#2AC984]/60 bg-[#2AC984]/10 text-[#138850] dark:text-[#2AC984]'
                      : 'border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                  }`}
                >
                  {a}°
                </button>
              ))}
            </div>
          </fieldset>
          <label className="w-52 space-y-1.5">
            <span className={labelClass}>Pages (blank = all)</span>
            <input
              className={inputClass}
              value={range}
              onChange={(e) => {
                setRange(e.target.value);
                setOutput(null);
              }}
              placeholder="e.g. 1, 3-5"
              spellCheck={false}
            />
          </label>
          <button type="button" className={primaryBtn} disabled={!canRotate} onClick={rotate}>
            <RotateCw className="h-3.5 w-3.5" />
            {busy ? 'Rotating…' : `Rotate ${angle}°`}
          </button>
          {output && (
            <a href={output.url} download={downloadName} className={ghostBtn}>
              <Download className="h-3.5 w-3.5" />
              Download {downloadName} ({formatBytes(output.size)})
            </a>
          )}
        </div>
        <p className={hintClass}>
          Rotation is added to each page&apos;s existing rotation, so a page already at 90° rotated by
          another 90° ends at 180°. Encrypted PDFs need unlocking first.
        </p>
      </section>
    </div>
  );
};
