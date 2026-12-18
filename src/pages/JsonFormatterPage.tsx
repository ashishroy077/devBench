import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { SyntaxErrorBanner } from '../components/SyntaxErrorBanner';
import { ToolHeader } from '../components/ToolHeader';
import { usePreferences } from '../contexts/PreferencesContext';
import { useShareableState } from '../hooks/useShareableState';
import { useComputeWorker } from '../hooks/useWorkers';
import type { TabWidthOption } from '../types/tools';
import { downloadTextFile, formatBytes, getByteSize, readFileAsText } from '../utils/fileHelpers';
import type { JsonFormatResult } from '../utils/jsonUtils';

const SAMPLE_JSON = `{
  "service": "devbench-api",
  "version": "1.0.0",
  "privacy": {
    "clientSideOnly": true,
    "outboundRequests": 0
  },
  "features": ["json-formatter", "yaml-diff", "regex-worker"],
  "limits": {
    "maxUrlLength": 32000,
    "regexTimeoutMs": 2000
  }
}`;

interface ShareJsonState extends Record<string, unknown> {
  input: string;
  indent: TabWidthOption;
  sortKeys: boolean;
  minify: boolean;
}

export const JsonFormatterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { prefs } = usePreferences();
  const { runTask } = useComputeWorker();
  const editorRef = useRef<CodeEditorHandle | null>(null);

  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<TabWidthOption>(prefs.tabWidth);
  const [sortKeys, setSortKeys] = useState(false);
  const [minify, setMinify] = useState(false);
  const [result, setResult] = useState<JsonFormatResult | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleRestore = useCallback((state: ShareJsonState) => {
    if (typeof state.input === 'string') setInput(state.input);
    if (state.indent === 2 || state.indent === 4 || state.indent === 'tab') {
      setIndent(state.indent);
    }
    if (typeof state.sortKeys === 'boolean') setSortKeys(state.sortKeys);
    if (typeof state.minify === 'boolean') setMinify(state.minify);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareJsonState>('/json', handleRestore);

  useEffect(() => {
    let cancelled = false;
    setProcessing(true);
    const timer = window.setTimeout(async () => {
      const res = await runTask<JsonFormatResult>({
        type: 'json-format',
        input,
        options: { indent, sortKeys, minify },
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
  }, [input, indent, sortKeys, minify, runTask]);

  const inputBytes = getByteSize(input);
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
        title="JSON Formatter & Validator"
        onLoadSample={() => {
          setInput(SAMPLE_JSON);
          setMinify(false);
        }}
        onUploadFile={handleUpload}
        acceptFiles=".json,.txt"
        onCopy={async () => {
          const textToCopy = result?.valid ? result.output : input;
          await navigator.clipboard.writeText(textToCopy);
        }}
        onDownload={() => {
          const content = result?.valid ? result.output : input;
          downloadTextFile(content, 'formatted.json', 'application/json;charset=utf-8');
        }}
        onShare={() => copyShareLink({ input, indent, sortKeys, minify })}
        shareFeedback={shareFeedback}
        onClear={() => setInput('')}
      />

      {/* Bento Control Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {([2, 4, 'tab'] as TabWidthOption[]).map((opt) => (
              <button
                key={String(opt)}
                type="button"
                onClick={() => {
                  setIndent(opt);
                  setMinify(false);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-all ${
                  !minify && indent === opt
                    ? 'bg-emerald-gradient text-white font-semibold shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {opt === 'tab' ? 'Tab' : `${opt}sp`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMinify((m) => !m)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-all ${
                minify
                  ? 'bg-emerald-gradient text-white font-semibold shadow-sm'
                  : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
              }`}
            >
              Minify
            </button>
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

          {result?.valid && result.output !== input && (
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
            {result?.valid ? ` · ${result.stats.keys} keys · depth ${result.stats.maxDepth}` : ''}
          </span>
          {processing ? (
            <span className="text-[#8C95A6]">Parsing...</span>
          ) : result?.valid ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#25B979] dark:text-[#2AC984]">
              <span className="h-2 w-2 rounded-full bg-[#2AC984]" />
              Valid JSON
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#EF4444]">
              <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
              Invalid JSON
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

      {/* Split Bento Editor Cards */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Input JSON</span>
            <span className="font-mono lowercase text-[#2AC984]">{formatBytes(inputBytes)}</span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              ref={editorRef}
              value={input}
              onChange={setInput}
              language="json"
              borderless
              placeholder="Paste or drop JSON..."
              errorLine={result && !result.valid ? result.error?.line : null}
              ariaLabel="JSON input editor"
            />
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Formatted Output</span>
            <span className="font-mono lowercase text-[#2AC984]">
              {result?.valid ? formatBytes(result.stats.bytes) : '—'}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={result?.valid ? result.output : ''}
              language="json"
              readOnly
              borderless
              placeholder="Formatted JSON appears here..."
              ariaLabel="JSON output viewer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
