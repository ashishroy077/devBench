import React, { useRef, useState } from 'react';
import { Check, Copy, Download, FileText, Link2, Trash2, Upload } from 'lucide-react';

interface ToolHeaderProps {
  title: string;
  description?: string;
  onClear?: () => void;
  onLoadSample?: () => void;
  onCopy?: () => Promise<void> | void;
  onDownload?: () => void;
  onUploadFile?: (file: File) => void;
  onShare?: () => void;
  shareFeedback?: { status: 'idle' | 'copied' | 'warning' | 'error'; message?: string };
  acceptFiles?: string;
  extraActions?: React.ReactNode;
}

export const ToolHeader: React.FC<ToolHeaderProps> = ({
  title,
  onClear,
  onLoadSample,
  onCopy,
  onDownload,
  onUploadFile,
  onShare,
  shareFeedback,
  acceptFiles = '.json,.yaml,.yml,.txt,.log',
  extraActions,
}) => {
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCopy = async () => {
    if (!onCopy) return;
    await onCopy();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const btnClass =
    'inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#EDF0F4] hover:text-[#111827] dark:bg-[#1E2024] dark:text-[#9CA3AF] dark:hover:bg-[#25282D] dark:hover:text-white transition-colors';

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-bold tracking-tight text-[#111827] dark:text-white">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-1.5">
          {extraActions}

          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className={btnClass}
              title="Load sample input"
            >
              <FileText className="h-3.5 w-3.5" />
              Sample
            </button>
          )}

          {onUploadFile && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptFiles}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadFile(file);
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={btnClass}
                title="Open local file"
              >
                <Upload className="h-3.5 w-3.5" />
                Open
              </button>
            </>
          )}

          {onCopy && (
            <button type="button" onClick={handleCopy} className={btnClass} title="Copy output">
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2AC984]" />
                  <span className="text-[#2AC984]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          )}

          {onDownload && (
            <button type="button" onClick={onDownload} className={btnClass} title="Download output">
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
          )}

          {onShare && (
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3 py-1.5 text-xs font-semibold text-white shadow-emerald-glow hover:opacity-95 transition-opacity"
              title="Copy shareable URL permalink"
            >
              <Link2 className="h-3.5 w-3.5" />
              Share
            </button>
          )}

          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#8C95A6] hover:bg-rose-500/10 hover:text-rose-500 dark:bg-[#1E2024] dark:text-[#7C8492] dark:hover:text-rose-400 transition-colors"
              title="Clear workspace"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {shareFeedback && shareFeedback.status !== 'idle' && shareFeedback.message && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs font-mono ${
            shareFeedback.status === 'error'
              ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
              : shareFeedback.status === 'warning'
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'border-[#2AC984]/30 bg-[#2AC984]/10 text-[#138850] dark:text-[#2AC984]'
          }`}
        >
          {shareFeedback.message}
        </div>
      )}
    </div>
  );
};
