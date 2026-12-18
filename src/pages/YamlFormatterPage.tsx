import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { SyntaxErrorBanner } from '../components/SyntaxErrorBanner';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { useComputeWorker } from '../hooks/useWorkers';
import { downloadTextFile, formatBytes, getByteSize, readFileAsText } from '../utils/fileHelpers';
import type { YamlFormatResult } from '../utils/yamlUtils';

const SAMPLE_YAML = `# Application deployment manifest
apiVersion: apps/v1
kind: Deployment
metadata:
  name: devbench-web
  labels:
    app: devbench
    tier: frontend # static SPA
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: web
          image: ghcr.io/ashishroy077/devbench:1.0.0
          ports:
            - containerPort: 80
`;

interface ShareYamlState extends Record<string, unknown> {
  input: string;
  indent: 2 | 4;
  sortKeys: boolean;
}

export const YamlFormatterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { runTask } = useComputeWorker();
  const editorRef = useRef<CodeEditorHandle | null>(null);

  const [input, setInput] = useState(SAMPLE_YAML);
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [outputTab, setOutputTab] = useState<'yaml' | 'json'>('yaml');
  const [result, setResult] = useState<YamlFormatResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleRestore = useCallback((state: ShareYamlState) => {
    if (typeof state.input === 'string') setInput(state.input);
    if (state.indent === 2 || state.indent === 4) setIndent(state.indent);
    if (typeof state.sortKeys === 'boolean') setSortKeys(state.sortKeys);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareYamlState>('/yaml', handleRestore);

  useEffect(() => {
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      const res = await runTask<YamlFormatResult>({
        type: 'yaml-format',
        input,
        options: { indent, sortKeys },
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
  }, [input, indent, sortKeys, runTask]);

  const inputBytes = getByteSize(input);
  const activeOutput =
    result?.valid
      ? outputTab === 'json'
        ? (result.asJson ?? '')
        : result.output
      : '';
  const lineCount = result?.stats.lines ?? 0;

  const handleUpload = async (file: File) => {
    const { text } = await readFileAsText(file);
    setInput(text);
  };

  return (
    <div
      className={
        embedded
          ? 'flex flex-1 flex-col gap-4'
          : 'mx-auto flex flex-1 w-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="YAML Formatter & Validator"
        onLoadSample={() => setInput(SAMPLE_YAML)}
        onUploadFile={handleUpload}
        acceptFiles=".yaml,.yml,.txt"
        onCopy={async () => {
          await navigator.clipboard.writeText(activeOutput || input);
        }}
        onDownload={() => {
          const ext = outputTab === 'json' ? 'converted.json' : 'formatted.yaml';
          downloadTextFile(activeOutput || input, ext);
        }}
        onShare={() => copyShareLink({ input, indent, sortKeys })}
        shareFeedback={shareFeedback}
        onClear={() => setInput('')}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {([2, 4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setIndent(sp)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-all ${
                  indent === sp
                    ? 'bg-emerald-gradient text-white font-semibold shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {sp}sp
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="rounded border-[#E8ECF0] accent-[#2AC984]"
            />
            Sort keys
          </label>

          {result?.valid && result.output !== input && outputTab === 'yaml' && (
            <button
              type="button"
              onClick={() => setInput(result.output)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              <ArrowLeft className="h-3 w-3" />
              Apply to input
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-[#8C95A6] dark:text-[#7C8492]">
            {formatBytes(result?.stats.bytes ?? inputBytes)} · {lineCount}{' '}
            {lineCount === 1 ? 'line' : 'lines'}
            {result?.valid ? ` · ${result.commentsPreserved ? 'comments preserved' : 'sorted'}` : ''}
          </span>
          {processing ? (
            <span className="text-[#8C95A6]">Validating...</span>
          ) : result?.valid ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#25B979] dark:text-[#2AC984]">
              <span className="h-2 w-2 rounded-full bg-[#2AC984]" />
              Valid YAML
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#EF4444]">
              <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
              Invalid YAML
            </span>
          )}
        </div>
      </div>

      <LargePayloadBanner bytes={inputBytes} />
      {result && !result.valid && result.error && (
        <SyntaxErrorBanner
          error={result.error}
          onJumpToError={(line, col) => editorRef.current?.jumpTo(line, col)}
        />
      )}

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Input YAML</span>
            <span className="font-mono lowercase text-[#2AC984]">{formatBytes(inputBytes)}</span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              ref={editorRef}
              value={input}
              onChange={setInput}
              language="yaml"
              borderless
              placeholder="Paste or drop YAML..."
              errorLine={result && !result.valid ? result.error?.line : null}
              ariaLabel="YAML input editor"
            />
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 dark:border-[#22252A]">
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              <button
                type="button"
                onClick={() => setOutputTab('yaml')}
                className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  outputTab === 'yaml'
                    ? 'bg-emerald-gradient text-white'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                YAML Output
              </button>
              <button
                type="button"
                onClick={() => setOutputTab('json')}
                className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  outputTab === 'json'
                    ? 'bg-emerald-gradient text-white'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                As JSON
              </button>
            </div>
            <span className="font-mono text-[11px] text-[#2AC984]">
              {activeOutput ? formatBytes(getByteSize(activeOutput)) : '—'}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={activeOutput}
              language={outputTab}
              readOnly
              borderless
              placeholder="Formatted output appears here..."
              ariaLabel="YAML output viewer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
