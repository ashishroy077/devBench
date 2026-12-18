import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Eye, EyeOff, Wand2 } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { StructuralDiffView } from '../components/StructuralDiffView';
import { SyntaxErrorBanner } from '../components/SyntaxErrorBanner';
import { TextDiffView } from '../components/TextDiffView';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { useComputeWorker } from '../hooks/useWorkers';
import { downloadTextFile, getByteSize } from '../utils/fileHelpers';
import { validateAndFormatJson, type JsonDiffResult } from '../utils/jsonUtils';

const SAMPLE_LEFT = `{
  "service": "checkout-api",
  "version": "1.4.0",
  "replicas": 3,
  "features": {
    "darkMode": true,
    "betaSearch": false
  },
  "tags": ["prod", "us-east"]
}`;

const SAMPLE_RIGHT = `{
  "version": "1.5.0",
  "service": "checkout-api",
  "replicas": 5,
  "features": {
    "betaSearch": true,
    "darkMode": true,
    "auditLog": true
  },
  "tags": ["prod", "eu-west", "canary"]
}`;

interface ShareJsonDiffState extends Record<string, unknown> {
  left: string;
  right: string;
  ignoreKeyOrder: boolean;
  viewMode: 'structural' | 'side-by-side' | 'unified';
}

export const JsonDiffPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { runTask } = useComputeWorker();
  const leftRef = useRef<CodeEditorHandle | null>(null);
  const rightRef = useRef<CodeEditorHandle | null>(null);

  const [left, setLeft] = useState(SAMPLE_LEFT);
  const [right, setRight] = useState(SAMPLE_RIGHT);
  const [ignoreKeyOrder, setIgnoreKeyOrder] = useState(true);
  const [viewMode, setViewMode] = useState<'structural' | 'side-by-side' | 'unified'>('structural');
  const [showInputs, setShowInputs] = useState(true);
  const [result, setResult] = useState<JsonDiffResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleRestore = useCallback((state: ShareJsonDiffState) => {
    if (typeof state.left === 'string') setLeft(state.left);
    if (typeof state.right === 'string') setRight(state.right);
    if (typeof state.ignoreKeyOrder === 'boolean') setIgnoreKeyOrder(state.ignoreKeyOrder);
    if (
      state.viewMode === 'structural' ||
      state.viewMode === 'side-by-side' ||
      state.viewMode === 'unified'
    ) {
      setViewMode(state.viewMode);
    }
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareJsonDiffState>(
    '/json-diff',
    handleRestore
  );

  useEffect(() => {
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      const res = await runTask<JsonDiffResult>({
        type: 'json-diff',
        left,
        right,
        options: { ignoreKeyOrder, indent: 2 },
      });
      if (!cancelled) {
        setResult(res);
        setProcessing(false);
      }
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [left, right, ignoreKeyOrder, runTask]);

  const totalBytes = getByteSize(left) + getByteSize(right);

  const formatSide = (side: 'left' | 'right') => {
    const raw = side === 'left' ? left : right;
    const formatted = validateAndFormatJson(raw, { indent: 2 });
    if (formatted.valid) {
      if (side === 'left') setLeft(formatted.output);
      else setRight(formatted.output);
    }
  };

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="JSON Compare / Diff"
        onLoadSample={() => {
          setLeft(SAMPLE_LEFT);
          setRight(SAMPLE_RIGHT);
        }}
        onCopy={async () => {
          const text =
            result?.textDiff?.unifiedPatch ??
            JSON.stringify(result?.nodes ?? [], null, 2);
          await navigator.clipboard.writeText(text);
        }}
        onDownload={() => {
          const content =
            result?.textDiff?.unifiedPatch ??
            JSON.stringify(result?.nodes ?? [], null, 2);
          downloadTextFile(content, 'json-diff.patch');
        }}
        onShare={() => copyShareLink({ left, right, ignoreKeyOrder, viewMode })}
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

      {/* Control Bento Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {(
              [
                { id: 'structural', label: 'Structural' },
                { id: 'side-by-side', label: 'Side-by-Side' },
                { id: 'unified', label: 'Unified' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  viewMode === tab.id
                    ? 'bg-emerald-gradient text-white shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={ignoreKeyOrder}
              onChange={(e) => setIgnoreKeyOrder(e.target.checked)}
              className="rounded border-[#E8ECF0] accent-[#2AC984]"
            />
            Ignore key order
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
            <span className="text-[#8C95A6]">Comparing...</span>
          ) : result?.valid ? (
            result.summary.totalDifferences === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#25B979] dark:text-[#2AC984]">
                <span className="h-2 w-2 rounded-full bg-[#2AC984]" />
                Structurally identical
              </span>
            ) : (
              <span className="font-semibold text-[#F7931A]">
                {result.summary.totalDifferences} differences
              </span>
            )
          ) : (
            <span className="font-semibold text-[#EF4444]">Syntax error in JSON</span>
          )}
        </div>
      </div>

      <LargePayloadBanner bytes={totalBytes} />

      {showInputs && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            {result?.leftError && (
              <SyntaxErrorBanner
                label="Left"
                error={result.leftError}
                onJumpToError={(l, c) => leftRef.current?.jumpTo(l, c)}
              />
            )}
            <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
              <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
                <span>Left · Original</span>
                <button
                  type="button"
                  onClick={() => formatSide('left')}
                  className="inline-flex items-center gap-1 font-sans normal-case text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  <Wand2 className="h-3 w-3" />
                  Format
                </button>
              </div>
              <div className="h-56">
                <CodeEditor
                  ref={leftRef}
                  value={left}
                  onChange={setLeft}
                  language="json"
                  borderless
                  placeholder="Paste original JSON..."
                  errorLine={result?.leftError?.line ?? null}
                  ariaLabel="Left JSON editor"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {result?.rightError && (
              <SyntaxErrorBanner
                label="Right"
                error={result.rightError}
                onJumpToError={(l, c) => rightRef.current?.jumpTo(l, c)}
              />
            )}
            <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
              <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
                <span>Right · Modified</span>
                <button
                  type="button"
                  onClick={() => formatSide('right')}
                  className="inline-flex items-center gap-1 font-sans normal-case text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  <Wand2 className="h-3 w-3" />
                  Format
                </button>
              </div>
              <div className="h-56">
                <CodeEditor
                  ref={rightRef}
                  value={right}
                  onChange={setRight}
                  language="json"
                  borderless
                  placeholder="Paste modified JSON..."
                  errorLine={result?.rightError?.line ?? null}
                  ariaLabel="Right JSON editor"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {result?.valid && (
        viewMode === 'structural' ? (
          <StructuralDiffView
            nodes={result.nodes}
            summary={result.summary}
            pathLabel="JSONPath"
          />
        ) : result.textDiff ? (
          <TextDiffView
            diff={result.textDiff}
            mode={viewMode === 'unified' ? 'unified' : 'side-by-side'}
            leftLabel="Left JSON (Normalized)"
            rightLabel="Right JSON (Normalized)"
          />
        ) : null
      )}
    </div>
  );
};
