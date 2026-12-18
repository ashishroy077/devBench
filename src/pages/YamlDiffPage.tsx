import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Eye, EyeOff } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { StructuralDiffView } from '../components/StructuralDiffView';
import { SyntaxErrorBanner } from '../components/SyntaxErrorBanner';
import { TextDiffView } from '../components/TextDiffView';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { useComputeWorker } from '../hooks/useWorkers';
import { downloadTextFile, getByteSize } from '../utils/fileHelpers';
import type { YamlDiffResult } from '../utils/yamlUtils';

const SAMPLE_LEFT_YAML = `# Production config v1
service: auth-gateway
replicas: 2
env:
  LOG_LEVEL: info
  RATE_LIMIT: 100
ports:
  - 8080
`;

const SAMPLE_RIGHT_YAML = `# Production config v2
replicas: 4
service: auth-gateway
env:
  RATE_LIMIT: 250
  LOG_LEVEL: warn
  STRICT_CSP: true
ports:
  - 8080
  - 8443
`;

interface ShareYamlDiffState extends Record<string, unknown> {
  left: string;
  right: string;
  compareMode: 'structural' | 'raw';
  rawLayout: 'side-by-side' | 'unified';
  ignoreKeyOrder: boolean;
}

export const YamlDiffPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { runTask } = useComputeWorker();
  const leftRef = useRef<CodeEditorHandle | null>(null);
  const rightRef = useRef<CodeEditorHandle | null>(null);

  const [left, setLeft] = useState(SAMPLE_LEFT_YAML);
  const [right, setRight] = useState(SAMPLE_RIGHT_YAML);
  const [compareMode, setCompareMode] = useState<'structural' | 'raw'>('structural');
  const [rawLayout, setRawLayout] = useState<'side-by-side' | 'unified'>('side-by-side');
  const [ignoreKeyOrder, setIgnoreKeyOrder] = useState(true);
  const [showInputs, setShowInputs] = useState(true);
  const [result, setResult] = useState<YamlDiffResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleRestore = useCallback((state: ShareYamlDiffState) => {
    if (typeof state.left === 'string') setLeft(state.left);
    if (typeof state.right === 'string') setRight(state.right);
    if (state.compareMode === 'structural' || state.compareMode === 'raw') {
      setCompareMode(state.compareMode);
    }
    if (state.rawLayout === 'side-by-side' || state.rawLayout === 'unified') {
      setRawLayout(state.rawLayout);
    }
    if (typeof state.ignoreKeyOrder === 'boolean') setIgnoreKeyOrder(state.ignoreKeyOrder);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareYamlDiffState>(
    '/yaml-diff',
    handleRestore
  );

  useEffect(() => {
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      const res = await runTask<YamlDiffResult>({
        type: 'yaml-diff',
        left,
        right,
        options: { ignoreKeyOrder },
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

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="YAML Compare / Diff"
        onLoadSample={() => {
          setLeft(SAMPLE_LEFT_YAML);
          setRight(SAMPLE_RIGHT_YAML);
        }}
        onCopy={async () => {
          const patch =
            compareMode === 'structural'
              ? (result?.structuralTextDiff?.unifiedPatch ?? '')
              : (result?.rawTextDiff.unifiedPatch ?? '');
          await navigator.clipboard.writeText(patch);
        }}
        onDownload={() => {
          const patch =
            compareMode === 'structural'
              ? (result?.structuralTextDiff?.unifiedPatch ?? '')
              : (result?.rawTextDiff.unifiedPatch ?? '');
          downloadTextFile(patch, 'yaml-diff.patch');
        }}
        onShare={() =>
          copyShareLink({ left, right, compareMode, rawLayout, ignoreKeyOrder })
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
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            <button
              type="button"
              onClick={() => setCompareMode('structural')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                compareMode === 'structural'
                  ? 'bg-emerald-gradient text-white shadow-sm'
                  : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
              }`}
            >
              Structural (Parsed)
            </button>
            <button
              type="button"
              onClick={() => setCompareMode('raw')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                compareMode === 'raw'
                  ? 'bg-emerald-gradient text-white shadow-sm'
                  : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
              }`}
            >
              Raw Text
            </button>
          </div>

          {compareMode === 'structural' ? (
            <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={ignoreKeyOrder}
                onChange={(e) => setIgnoreKeyOrder(e.target.checked)}
                className="rounded border-[#E8ECF0] accent-[#2AC984]"
              />
              Ignore key order
            </label>
          ) : (
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {(['side-by-side', 'unified'] as const).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  onClick={() => setRawLayout(layout)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                    rawLayout === layout
                      ? 'bg-emerald-gradient text-white shadow-sm'
                      : 'text-[#8C95A6] dark:text-[#7C8492]'
                  }`}
                >
                  {layout === 'side-by-side' ? 'Side-by-Side' : 'Unified'}
                </button>
              ))}
            </div>
          )}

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
          ) : compareMode === 'raw' ? (
            <span className="font-semibold text-[#2AC984]">
              +{result?.rawTextDiff.stats.additions ?? 0} / -
              {result?.rawTextDiff.stats.deletions ?? 0}
            </span>
          ) : result?.valid ? (
            result.summary.totalDifferences === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#25B979] dark:text-[#2AC984]">
                <span className="h-2 w-2 rounded-full bg-[#2AC984]" />
                Semantically equivalent
              </span>
            ) : (
              <span className="font-semibold text-[#F7931A]">
                {result.summary.totalDifferences} differences
              </span>
            )
          ) : (
            <span className="font-semibold text-[#EF4444]">Syntax error in YAML</span>
          )}
        </div>
      </div>

      <LargePayloadBanner bytes={totalBytes} />

      {showInputs && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-2">
            {compareMode === 'structural' && result?.leftError && (
              <SyntaxErrorBanner
                label="Left"
                error={result.leftError}
                onJumpToError={(l, c) => leftRef.current?.jumpTo(l, c)}
              />
            )}
            <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
              <div className="flex h-9 items-center px-4 border-b border-[#EDF0F4] text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
                Left · Original
              </div>
              <div className="h-56">
                <CodeEditor
                  ref={leftRef}
                  value={left}
                  onChange={setLeft}
                  language="yaml"
                  borderless
                  placeholder="Paste original YAML..."
                  errorLine={compareMode === 'structural' ? (result?.leftError?.line ?? null) : null}
                  ariaLabel="Left YAML editor"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {compareMode === 'structural' && result?.rightError && (
              <SyntaxErrorBanner
                label="Right"
                error={result.rightError}
                onJumpToError={(l, c) => rightRef.current?.jumpTo(l, c)}
              />
            )}
            <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
              <div className="flex h-9 items-center px-4 border-b border-[#EDF0F4] text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
                Right · Modified
              </div>
              <div className="h-56">
                <CodeEditor
                  ref={rightRef}
                  value={right}
                  onChange={setRight}
                  language="yaml"
                  borderless
                  placeholder="Paste modified YAML..."
                  errorLine={compareMode === 'structural' ? (result?.rightError?.line ?? null) : null}
                  ariaLabel="Right YAML editor"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {compareMode === 'structural' && result?.valid && (
        <div className="space-y-4">
          <StructuralDiffView
            nodes={result.nodes}
            summary={result.summary}
            pathLabel="YAML Path"
          />
          {result.structuralTextDiff && (
            <TextDiffView
              diff={result.structuralTextDiff}
              mode="side-by-side"
              leftLabel="Normalized Left YAML"
              rightLabel="Normalized Right YAML"
            />
          )}
        </div>
      )}

      {compareMode === 'raw' && result && (
        <TextDiffView
          diff={result.rawTextDiff}
          mode={rawLayout}
          leftLabel="Left YAML (Raw)"
          rightLabel="Right YAML (Raw)"
        />
      )}
    </div>
  );
};
