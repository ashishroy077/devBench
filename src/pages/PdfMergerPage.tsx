import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileUp, Trash2, TriangleAlert } from 'lucide-react';
import { checkPdfFile } from '../utils/pdfUtils';
import { mergePdfs, parsePageRange } from '../utils/pdfMergeUtils';
import { formatBytes } from '../utils/fileHelpers';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  inputClass,
  primaryBtn,
} from '../components/toolUi';

const MAX_TOTAL_BYTES = 100 * 1024 * 1024; // 100 MB across the queue

interface QueueItem {
  id: number;
  file: File;
  bytes?: ArrayBuffer;
  pageCount?: number;
  range: string;
  error?: string;
}

let nextId = 1;

export const PdfMergerPage: React.FC = () => {
  useDocumentMeta({
    title: 'PDF Merger — Combine PDFs Locally, No Upload | DevBench',
    description:
      'Merge multiple PDFs into one in your browser: reorder files, pick page ranges per file, lossless copy. No uploads, no page limits, no signup.',
    canonicalPath: '/tools/pdf-merger',
  });

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState('');
  const [mergeError, setMergeError] = useState('');
  const [output, setOutput] = useState<{ blob: Blob; url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (incoming.length === 0) return;
    setOutput(null);
    setMergeError('');
    const { PDFDocument } = await import('pdf-lib');
    const items: QueueItem[] = [];
    for (const file of incoming) {
      const id = nextId++;
      const check = checkPdfFile(file);
      if (!check.ok) {
        items.push({ id, file, range: '', error: check.error });
        continue;
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes.slice(0));
        items.push({ id, file, bytes, pageCount: doc.getPageCount(), range: '' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        items.push({
          id,
          file,
          range: '',
          error: /encrypt/i.test(msg)
            ? 'Password-protected/encrypted — remove the password first, then re-add it.'
            : 'Could not be read — the file may be corrupt.',
        });
      }
    }
    setQueue((prev) => [...prev, ...items]);
  }, []);

  const move = (index: number, delta: -1 | 1) => {
    setQueue((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setOutput(null);
  };

  const validItems = useMemo(
    () =>
      queue.map((item) => {
        if (item.error || !item.bytes || !item.pageCount) return { item, range: null };
        return { item, range: parsePageRange(item.range, item.pageCount) };
      }),
    [queue]
  );

  const totalBytes = queue.reduce((sum, i) => sum + i.file.size, 0);
  const readyItems = validItems.filter((v) => v.range?.ok);
  const blockedCount = validItems.length - readyItems.length;
  const totalPages = readyItems.reduce((sum, v) => sum + (v.range?.pages.length ?? 0), 0);
  const overLimit = totalBytes > MAX_TOTAL_BYTES;
  const canMerge = readyItems.length > 0 && blockedCount === 0 && !overLimit && !busy;

  const merge = useCallback(async () => {
    setBusy('Merging…');
    setMergeError('');
    try {
      const bytes = await mergePdfs(
        readyItems.map((v) => ({ bytes: v.item.bytes!, pages: v.range!.pages }))
      );
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { blob, url: URL.createObjectURL(blob) };
      });
    } catch (err) {
      setMergeError(
        err instanceof Error
          ? `Merge failed: ${err.message}`
          : 'Merge failed — one of the PDFs may use unsupported features.'
      );
    } finally {
      setBusy('');
    }
  }, [readyItems]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="PDF Merger — Combine PDFs Locally">
        Drop in multiple PDFs, reorder them, optionally pick a page range per file, and merge
        losslessly — pages are copied, never re-rendered, so text stays selectable. Files never
        leave your browser.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop PDFs here or click to choose files"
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
            addFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragOver
              ? 'border-[#2AC984] bg-[#2AC984]/[0.06]'
              : 'border-[#E8ECF0] hover:border-[#2AC984]/60 dark:border-[#282B30]'
          }`}
        >
          <FileUp className="h-6 w-6 text-[#2AC984]" />
          <p className="text-xs font-semibold text-[#111827] dark:text-white">
            Drop PDFs here, or click to choose (multiple allowed)
          </p>
          <p className={hintClass}>Up to 100 MB total across the queue · processed locally, never uploaded</p>
          <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" multiple className="hidden"
            aria-label="Choose PDF files"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = '';
            }} />
        </div>

        {queue.length > 0 && (
          <>
            <p className="text-xs font-medium text-[#111827] dark:text-white">
              {queue.length} file{queue.length === 1 ? '' : 's'} · {totalPages} page
              {totalPages === 1 ? '' : 's'} selected · {formatBytes(totalBytes)} total
              {overLimit && (
                <span className="text-red-600 dark:text-red-400">
                  {' '}— over the 100 MB in-browser limit, remove a file to continue
                </span>
              )}
            </p>
            <ol className="space-y-2">
              {validItems.map(({ item, range }, index) => (
                <li key={item.id}
                  className="flex flex-col gap-2 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2.5 dark:border-[#282B30] dark:bg-[#1C1E22] sm:flex-row sm:items-center">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-gradient text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-[#111827] dark:text-white">
                      {item.file.name}
                    </span>
                    <span className={hintClass}>
                      {item.error
                        ? item.error
                        : `${item.pageCount} pages · ${formatBytes(item.file.size)}`}
                    </span>
                    {range && !range.ok && (
                      <span className="block text-[11px] font-medium text-red-600 dark:text-red-400">
                        {range.error}
                      </span>
                    )}
                  </span>
                  {!item.error && (
                    <label className="flex items-center gap-1.5">
                      <span className={hintClass}>Pages</span>
                      <input value={item.range} placeholder="All (e.g. 1-3, 5, 8-)"
                        aria-label={`Page range for ${item.file.name}`}
                        onChange={(e) => {
                          const value = e.target.value;
                          setQueue((prev) =>
                            prev.map((q) => (q.id === item.id ? { ...q, range: value } : q))
                          );
                          setOutput(null);
                        }}
                        className={`${inputClass} w-40`} />
                    </label>
                  )}
                  <span className="flex shrink-0 gap-1">
                    <button type="button" className={ghostBtn} disabled={index === 0}
                      aria-label={`Move ${item.file.name} up`} onClick={() => move(index, -1)}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className={ghostBtn} disabled={index === queue.length - 1}
                      aria-label={`Move ${item.file.name} down`} onClick={() => move(index, 1)}>
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className={ghostBtn}
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => {
                        setQueue((prev) => prev.filter((q) => q.id !== item.id));
                        setOutput(null);
                      }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </li>
              ))}
            </ol>

            {blockedCount > 0 && (
              <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {blockedCount} file{blockedCount === 1 ? ' is' : 's are'} blocked (see above) —
                fix the page range or remove the file to merge. The rest of your queue is untouched.
              </p>
            )}
          </>
        )}

        {mergeError && <ErrorBanner message={mergeError} />}

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryBtn} disabled={!canMerge} onClick={merge}>
            {busy || `Merge ${readyItems.length || ''} PDF${readyItems.length === 1 ? '' : 's'}`}
          </button>
          {output && (
            <>
              <a href={output.url} download="merged.pdf" className={ghostBtn}>
                <Download className="h-3.5 w-3.5" /> Download merged.pdf
              </a>
              <span className="text-xs font-medium text-[#111827] dark:text-white">
                {totalPages} pages · {formatBytes(output.blob.size)}
              </span>
            </>
          )}
          {queue.length > 0 && (
            <button type="button" className={ghostBtn}
              onClick={() => {
                setQueue([]);
                setOutput(null);
              }}>
              Clear queue
            </button>
          )}
        </div>

        <p className={hintClass}>
          Merging copies pages losslessly, but bookmarks, form fields and document-level metadata
          from the source files do not carry over. Password-protected PDFs must be unlocked first.
          Need a different page size afterwards? Run the result through the{' '}
          <a href="/tools/pdf-resizer" className="font-semibold text-[#10844D] underline dark:text-[#2AC984]">
            PDF Resizer
          </a>
          .
        </p>
      </section>
    </div>
  );
};
