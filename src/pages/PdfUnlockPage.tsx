import React, { useCallback, useRef, useState } from 'react';
import { Download, Eye, EyeOff, FileUp, LockOpen, ShieldCheck } from 'lucide-react';
import { checkPdfFile } from '../utils/pdfUtils';
import { unlockPdf, unlockedFilename } from '../utils/pdfUnlockUtils';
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

export const PdfUnlockPage: React.FC = () => {
  useDocumentMeta({
    title: 'Unlock PDF — Remove a Known Password Locally, No Upload | DevBench',
    description:
      'Remove the password from your own PDF in your browser with qpdf WebAssembly. Enter the password you know, download an unlocked copy. No upload, no signup, password never leaves your device.',
    canonicalPath: '/tools/unlock-pdf',
  });

  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pickFile = useCallback((candidate: File | undefined) => {
    if (!candidate) return;
    setError('');
    setOutput(null);
    const check = checkPdfFile(candidate);
    if (!check.ok) {
      setFile(null);
      setError(check.error ?? 'That file could not be used.');
      return;
    }
    setFile(candidate);
  }, []);

  const unlock = useCallback(async () => {
    if (!file || !authorized || busy) return;
    setBusy(true);
    setError('');
    setOutput(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const unlocked = await unlockPdf(bytes, password);
      const blob = new Blob([unlocked as BlobPart], { type: 'application/pdf' });
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { blob, url: URL.createObjectURL(blob), name: unlockedFilename(file.name) };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlocking failed for this PDF.');
    } finally {
      setBusy(false);
    }
  }, [file, password, authorized, busy]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Unlock PDF — Remove a Known Password Locally">
        Pick a password-protected PDF you own, enter the password you already know, and download
        an unlocked copy. Decryption runs with qpdf (WebAssembly) inside this tab — the file and
        the password are never uploaded anywhere.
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
            pickFile(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragOver
              ? 'border-[#2AC984] bg-[#2AC984]/[0.06]'
              : 'border-[#E8ECF0] hover:border-[#2AC984]/60 dark:border-[#282B30]'
          }`}
        >
          <FileUp className="h-6 w-6 text-[#2AC984]" />
          <p className="text-xs font-semibold text-[#111827] dark:text-white">
            {file ? file.name : 'Drop your PDF here, or click to choose'}
          </p>
          <p className={hintClass}>
            {file
              ? `${formatBytes(file.size)} · processed locally, never uploaded`
              : 'Up to 100 MB · processed locally, never uploaded'}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            aria-label="Choose a PDF file"
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pdf-password" className={labelClass}>
            PDF password (the one you already know)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="pdf-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              autoComplete="off"
              placeholder="Leave empty if the PDF only has print/copy restrictions"
              onChange={(e) => {
                setPassword(e.target.value);
                setOutput(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && unlock()}
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              className={ghostBtn}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className={hintClass}>
            This tool removes a password you know — it does not crack, guess or recover unknown
            passwords. The password stays in this tab and is never sent anywhere.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-xs text-[#111827] dark:text-white">
          <input
            type="checkbox"
            checked={authorized}
            onChange={(e) => setAuthorized(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            This is my PDF, or I am authorized by its owner to remove its password.
          </span>
        </label>

        {error && <ErrorBanner message={error} />}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={primaryBtn}
            disabled={!file || !authorized || busy}
            onClick={unlock}
          >
            <LockOpen className="h-3.5 w-3.5" />
            {busy ? 'Unlocking…' : 'Unlock PDF'}
          </button>
          {output && (
            <>
              <a href={output.url} download={output.name} className={ghostBtn}>
                <Download className="h-3.5 w-3.5" /> Download {output.name}
              </a>
              <span className="text-xs font-medium text-[#111827] dark:text-white">
                {formatBytes(output.blob.size)} · password removed
              </span>
            </>
          )}
        </div>

        <p className={`flex items-start gap-1.5 ${hintClass}`}>
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
          Only unlock PDFs you own or have permission to unlock. The unlocked copy keeps its pages,
          text and layout; anyone who gets that copy can open it without a password, so store and
          share it accordingly. Then merge or resize it with the{' '}
          <a href="/tools/pdf-merger" className="font-semibold text-[#10844D] underline dark:text-[#2AC984]">
            PDF Merger
          </a>{' '}
          or{' '}
          <a href="/tools/pdf-resizer" className="font-semibold text-[#10844D] underline dark:text-[#2AC984]">
            PDF Resizer
          </a>
          .
        </p>
      </section>
    </div>
  );
};
