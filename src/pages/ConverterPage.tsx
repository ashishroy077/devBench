import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { SyntaxErrorBanner } from '../components/SyntaxErrorBanner';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { convertFormat, type DataFormat } from '../utils/convertUtils';
import { downloadTextFile, formatBytes, getByteSize, readFileAsText } from '../utils/fileHelpers';

const SAMPLE_BY_FORMAT: Record<DataFormat, string> = {
  json: `[
  { "service": "gateway", "port": 8080, "tls": true },
  { "service": "worker", "port": 9090, "tls": false }
]`,
  yaml: `- service: gateway
  port: 8080
  tls: true
- service: worker
  port: 9090
  tls: false
`,
  csv: `service,port,tls
gateway,8080,true
worker,9090,false`,
};

const FORMATS: DataFormat[] = ['json', 'yaml', 'csv'];

interface ShareConvertState extends Record<string, unknown> {
  input: string;
  from: DataFormat;
  to: DataFormat;
  indent: 2 | 4;
  minify: boolean;
}

export const ConverterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const editorRef = useRef<CodeEditorHandle | null>(null);

  const [input, setInput] = useState(SAMPLE_BY_FORMAT.json);
  const [from, setFrom] = useState<DataFormat>('json');
  const [to, setTo] = useState<DataFormat>('yaml');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [minify, setMinify] = useState(false);

  const handleRestore = useCallback((state: ShareConvertState) => {
    if (typeof state.input === 'string') setInput(state.input);
    if (state.from === 'json' || state.from === 'yaml' || state.from === 'csv') setFrom(state.from);
    if (state.to === 'json' || state.to === 'yaml' || state.to === 'csv') setTo(state.to);
    if (state.indent === 2 || state.indent === 4) setIndent(state.indent);
    if (typeof state.minify === 'boolean') setMinify(state.minify);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareConvertState>(
    '/convert',
    handleRestore
  );

  const result = useMemo(
    () => convertFormat(input, from, to, { indent, minify }),
    [input, from, to, indent, minify]
  );

  const inputBytes = getByteSize(input);

  const handleSwap = () => {
    const prevFrom = from;
    const prevTo = to;
    setFrom(prevTo);
    setTo(prevFrom);
    if (result.valid && result.output) {
      setInput(result.output);
    }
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
        title="JSON ↔ YAML ↔ CSV Converter"
        onLoadSample={() => setInput(SAMPLE_BY_FORMAT[from])}
        onUploadFile={async (file) => {
          const { text } = await readFileAsText(file);
          setInput(text);
        }}
        acceptFiles=".json,.yaml,.yml,.csv,.txt"
        onCopy={async () => {
          await navigator.clipboard.writeText(result.valid ? result.output : input);
        }}
        onDownload={() => {
          downloadTextFile(result.valid ? result.output : input, `converted.${to}`);
        }}
        onShare={() => copyShareLink({ input, from, to, indent, minify })}
        shareFeedback={shareFeedback}
        onClear={() => setInput('')}
      />

      {/* Control Bento Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]">
              From
            </span>
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFrom(fmt)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-mono uppercase transition-all ${
                    from === fmt
                      ? 'bg-emerald-gradient text-white font-semibold shadow-sm'
                      : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            title="Swap source and target formats"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#25B979] hover:bg-[#EDF0F4] dark:bg-[#1C1E22] dark:text-[#2AC984] transition-colors"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]">
              To
            </span>
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setTo(fmt)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-mono uppercase transition-all ${
                    to === fmt
                      ? 'bg-emerald-gradient text-white font-semibold shadow-sm'
                      : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {to !== 'csv' && (
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {([2, 4] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    setIndent(sp);
                    setMinify(false);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition-all ${
                    !minify && indent === sp
                      ? 'bg-white text-[#111827] shadow-sm dark:bg-[#25282D] dark:text-white font-semibold'
                      : 'text-[#8C95A6] dark:text-[#7C8492]'
                  }`}
                >
                  {sp}sp
                </button>
              ))}
              {to === 'json' && (
                <button
                  type="button"
                  onClick={() => setMinify((m) => !m)}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition-all ${
                    minify
                      ? 'bg-white text-[#111827] shadow-sm dark:bg-[#25282D] dark:text-white font-semibold'
                      : 'text-[#8C95A6] dark:text-[#7C8492]'
                  }`}
                >
                  Min
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          {result.note && (
            <span className="text-[#8C95A6]">{result.note}</span>
          )}
          {result.valid ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#25B979] dark:text-[#2AC984]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Converted to {to.toUpperCase()}
            </span>
          ) : (
            <span className="font-semibold text-[#EF4444]">Invalid {from.toUpperCase()}</span>
          )}
        </div>
      </div>

      <LargePayloadBanner bytes={inputBytes} />
      {!result.valid && result.error && (
        <SyntaxErrorBanner
          error={result.error}
          onJumpToError={(l, c) => editorRef.current?.jumpTo(l, c)}
        />
      )}

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Input ({from.toUpperCase()})</span>
            <span className="font-mono lowercase text-[#2AC984]">{formatBytes(inputBytes)}</span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              ref={editorRef}
              value={input}
              onChange={setInput}
              language={from === 'csv' ? 'text' : from}
              borderless
              placeholder={`Paste ${from.toUpperCase()} here...`}
              errorLine={!result.valid ? result.error?.line : null}
              ariaLabel="Converter input editor"
            />
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden min-h-[280px] lg:min-h-[460px]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Output ({to.toUpperCase()})</span>
            <span className="font-mono lowercase text-[#2AC984]">
              {result.valid ? formatBytes(getByteSize(result.output)) : '—'}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={result.valid ? result.output : ''}
              language={to === 'csv' ? 'text' : to}
              readOnly
              borderless
              placeholder="Converted output appears here..."
              ariaLabel="Converter output viewer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
