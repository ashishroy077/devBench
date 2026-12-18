import React, { useCallback, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeftRight } from 'lucide-react';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import {
  runCodec,
  type CodecDirection,
  type CodecMode,
} from '../utils/codecUtils';
import { downloadTextFile, formatBytes, getByteSize } from '../utils/fileHelpers';

const SAMPLES: Record<CodecMode, { encode: string; decode: string }> = {
  base64: {
    encode: 'devBench — 100% client-side workbench 🚀',
    decode: 'ZGV2QmVuY2gg4oCUIDEwMCUgY2xpZW50LXNpZGUgd29ya2JlbmNoIPCfmIA=',
  },
  url: {
    encode: 'https://devbench.app/#/json?filter=active users&sort=desc',
    decode: 'https://devbench.app/?tool=json-diff&left=%7B%22a%22%3A1%7D&right=%7B%22a%22%3A2%7D',
  },
  escape: {
    encode: 'Line 1: "hello"\nLine 2:\tC:\\Users\\devBench',
    decode: 'Line 1: \\"hello\\"\\nLine 2:\\tC:\\\\Users\\\\devBench',
  },
};

interface ShareCodecState extends Record<string, unknown> {
  input: string;
  mode: CodecMode;
  direction: CodecDirection;
  urlSafeBase64: boolean;
  fullUri: boolean;
}

export const CodecPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [input, setInput] = useState(SAMPLES.base64.encode);
  const [mode, setMode] = useState<CodecMode>('base64');
  const [direction, setDirection] = useState<CodecDirection>('encode');
  const [urlSafeBase64, setUrlSafeBase64] = useState(false);
  const [fullUri, setFullUri] = useState(false);

  const handleRestore = useCallback((state: ShareCodecState) => {
    if (typeof state.input === 'string') setInput(state.input);
    if (state.mode === 'base64' || state.mode === 'url' || state.mode === 'escape') {
      setMode(state.mode);
    }
    if (state.direction === 'encode' || state.direction === 'decode') {
      setDirection(state.direction);
    }
    if (typeof state.urlSafeBase64 === 'boolean') setUrlSafeBase64(state.urlSafeBase64);
    if (typeof state.fullUri === 'boolean') setFullUri(state.fullUri);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareCodecState>(
    '/codec',
    handleRestore
  );

  const result = useMemo(
    () => runCodec(input, mode, direction, { urlSafeBase64, fullUri }),
    [input, mode, direction, urlSafeBase64, fullUri]
  );

  const handleSwap = () => {
    const nextDir: CodecDirection = direction === 'encode' ? 'decode' : 'encode';
    setDirection(nextDir);
    if (result.valid) {
      setInput(result.output);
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
        title="Base64 / URL / Escape Codec"
        onLoadSample={() => setInput(SAMPLES[mode][direction])}
        onCopy={async () => {
          await navigator.clipboard.writeText(result.valid ? result.output : input);
        }}
        onDownload={() => {
          downloadTextFile(result.valid ? result.output : input, `${mode}-${direction}.txt`);
        }}
        onShare={() => copyShareLink({ input, mode, direction, urlSafeBase64, fullUri })}
        shareFeedback={shareFeedback}
        onClear={() => setInput('')}
      />

      {/* Mode & Options Bento Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {(
              [
                { id: 'base64', label: 'Base64' },
                { id: 'url', label: 'URL' },
                { id: 'escape', label: 'String Escape' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setInput(SAMPLES[tab.id][direction]);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  mode === tab.id
                    ? 'bg-emerald-gradient text-white shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {(['encode', 'decode'] as CodecDirection[]).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirection(dir)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-all ${
                  direction === dir
                    ? 'bg-white text-[#111827] shadow-sm dark:bg-[#25282D] dark:text-white'
                    : 'text-[#8C95A6] dark:text-[#7C8492]'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
          >
            <ArrowLeftRight className="h-3 w-3" />
            Swap
          </button>

          {mode === 'base64' && (
            <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={urlSafeBase64}
                onChange={(e) => setUrlSafeBase64(e.target.checked)}
                className="rounded border-[#E8ECF0] accent-[#2AC984]"
              />
              URL-safe (- / _)
            </label>
          )}

          {mode === 'url' && (
            <label className="inline-flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={fullUri}
                onChange={(e) => setFullUri(e.target.checked)}
                className="rounded border-[#E8ECF0] accent-[#2AC984]"
              />
              Preserve URI structure (encodeURI)
            </label>
          )}
        </div>

        <span className="font-mono text-[11px] text-[#2AC984]">
          {formatBytes(getByteSize(input))} → {result.valid ? formatBytes(getByteSize(result.output)) : 'error'}
        </span>
      </div>

      {!result.valid && result.error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-mono">{result.error}</span>
        </div>
      )}

      {/* Split Input / Output Cards */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A]">
            <span>Input ({direction === 'encode' ? 'Plain' : 'Encoded'})</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            placeholder="Paste text to encode or decode..."
            aria-label="Codec input"
            className="flex-1 w-full resize-none bg-white p-4 font-mono text-[13px] leading-relaxed text-[#111827] placeholder:text-[#8C95A6] focus:outline-none dark:bg-[#151719] dark:text-white"
          />
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A]">
            <span>Output ({direction === 'encode' ? 'Encoded' : 'Decoded'})</span>
          </div>
          <textarea
            value={result.valid ? result.output : ''}
            readOnly
            rows={10}
            placeholder="Result appears here..."
            aria-label="Codec output"
            className="flex-1 w-full resize-none bg-white p-4 font-mono text-[13px] leading-relaxed text-[#111827] placeholder:text-[#8C95A6] focus:outline-none dark:bg-[#151719] dark:text-white"
          />
        </div>
      </div>

      {/* URL Query Parameter Breakdown */}
      {mode === 'url' && result.queryParams && result.queryParams.length > 0 && (
        <div className="rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="border-b border-[#EDF0F4] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A]">
            Parsed Query Parameters ({result.queryParams.length})
          </div>
          <div className="divide-y divide-[#EDF0F4] dark:divide-[#202328] font-mono text-xs">
            {result.queryParams.map((p, idx) => (
              <div key={`${p.key}-${idx}`} className="grid grid-cols-12 gap-3 px-4 py-2">
                <span className="col-span-4 font-semibold text-[#2AC984] break-all">{p.key}</span>
                <span className="col-span-8 text-[#111827] dark:text-white break-all">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
