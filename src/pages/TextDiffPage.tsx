import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, Eye, EyeOff } from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { TextDiffView } from '../components/TextDiffView';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { useComputeWorker } from '../hooks/useWorkers';
import type { DiffGranularity, TextDiffResult } from '../utils/diffUtils';
import { downloadTextFile, getByteSize } from '../utils/fileHelpers';

const SAMPLE_LEFT_TEXT = `server {
  listen 80;
  server_name devbench.local;
  gzip off;

  location / {
    root /var/www/html;
    try_files $uri /index.html;
  }
}`;

const SAMPLE_RIGHT_TEXT = `server {
  listen 443 ssl http2;
  server_name devbench.app;
  gzip on;

  location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
  }
}`;

interface ShareTextDiffState extends Record<string, unknown> {
  left: string;
  right: string;
  mode: 'side-by-side' | 'unified';
  granularity: DiffGranularity;
  ignoreWhitespace: boolean;
  ignoreCase: boolean;
}

export const TextDiffPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { runTask } = useComputeWorker();

  const [left, setLeft] = useState(SAMPLE_LEFT_TEXT);
  const [right, setRight] = useState(SAMPLE_RIGHT_TEXT);
  const [mode, setMode] = useState<'side-by-side' | 'unified'>('side-by-side');
  const [granularity, setGranularity] = useState<DiffGranularity>('line');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [showInputs, setShowInputs] = useState(true);
  const [result, setResult] = useState<TextDiffResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleRestore = useCallback((state: ShareTextDiffState) => {
    if (typeof state.left === 'string') setLeft(state.left);
    if (typeof state.right === 'string') setRight(state.right);
    if (state.mode === 'side-by-side' || state.mode === 'unified') setMode(state.mode);
    if (state.granularity === 'line' || state.granularity === 'word' || state.granularity === 'char') {
      setGranularity(state.granularity);
    }
    if (typeof state.ignoreWhitespace === 'boolean') setIgnoreWhitespace(state.ignoreWhitespace);
    if (typeof state.ignoreCase === 'boolean') setIgnoreCase(state.ignoreCase);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareTextDiffState>(
    '/text-diff',
    handleRestore
  );

  useEffect(() => {
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      const res = await runTask<TextDiffResult>({
        type: 'text-diff',
        left,
        right,
        options: { granularity, ignoreWhitespace, ignoreCase },
      });
      if (!cancelled) {
        setResult(res);
        setProcessing(false);
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [left, right, granularity, ignoreWhitespace, ignoreCase, runTask]);

  const totalBytes = getByteSize(left) + getByteSize(right);

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="Text Compare / Diff Checker"
        onLoadSample={() => {
          setLeft(SAMPLE_LEFT_TEXT);
          setRight(SAMPLE_RIGHT_TEXT);
        }}
        onCopy={async () => {
          if (result) await navigator.clipboard.writeText(result.unifiedPatch);
        }}
        onDownload={() => {
          if (result) downloadTextFile(result.unifiedPatch, 'changes.diff');
        }}
        onShare={() =>
          copyShareLink({ left, right, mode, granularity, ignoreWhitespace, ignoreCase })
        }
        shareFeedback={shareFeedback}
        onClear={() => {
          setLeft('');
          setRight('');
        }}
        extraActions={
          <button
            type="button"
            onClick={() => setShowInputs((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#4B5563] hover:bg-[#EDF0F4] hover:text-[#111827] dark:bg-[#1E2024] dark:text-[#9CA3AF] dark:hover:bg-[#25282D] dark:hover:text-white transition-colors"
          >
            {showInputs ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showInputs ? 'Hide inputs' : 'Show inputs'}
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          {granularity === 'line' && (
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {(['side-by-side', 'unified'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    mode === m
                      ? 'bg-emerald-gradient text-white shadow-sm'
                      : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                  }`}
                >
                  {m === 'side-by-side' ? 'Side-by-Side' : 'Unified'}
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {(['line', 'word', 'char'] as DiffGranularity[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-all ${
                  granularity === g
                    ? 'bg-emerald-gradient text-white shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="rounded border-[#E8ECF0] accent-[#2AC984]"
            />
            Ignore whitespace
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="rounded border-[#E8ECF0] accent-[#2AC984]"
            />
            Ignore case
          </label>

          <button
            type="button"
            onClick={() => {
              const prevLeft = left;
              setLeft(right);
              setRight(prevLeft);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
          >
            <ArrowLeftRight className="h-3 w-3" />
            Swap
          </button>
        </div>

        <div className="font-mono text-[11px]">
          {processing ? (
            <span className="text-[#8C95A6]">Diffing...</span>
          ) : result ? (
            <span className="font-semibold">
              <span className="text-[#2AC984]">+{result.stats.additions}</span>
              {' / '}
              <span className="text-[#EF4444]">-{result.stats.deletions}</span>
            </span>
          ) : null}
        </div>
      </div>

      <LargePayloadBanner bytes={totalBytes} />

      {showInputs && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
            <div className="flex h-9 items-center px-4 border-b border-[#EDF0F4] text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
              Original · Left
            </div>
            <div className="h-48">
              <CodeEditor
                value={left}
                onChange={setLeft}
                language="text"
                borderless
                placeholder="Paste original text..."
                ariaLabel="Original text editor"
              />
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
            <div className="flex h-9 items-center px-4 border-b border-[#EDF0F4] text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
              Modified · Right
            </div>
            <div className="h-48">
              <CodeEditor
                value={right}
                onChange={setRight}
                language="text"
                borderless
                placeholder="Paste modified text..."
                ariaLabel="Modified text editor"
              />
            </div>
          </div>
        </div>
      )}

      {result && <TextDiffView diff={result} mode={mode} />}
    </div>
  );
};
