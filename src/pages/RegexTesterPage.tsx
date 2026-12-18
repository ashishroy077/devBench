import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  OctagonX,
  ShieldAlert,
} from 'lucide-react';
import { LargePayloadBanner } from '../components/LargePayloadBanner';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { useRegexWorker } from '../hooks/useWorkers';
import { downloadTextFile, getByteSize } from '../utils/fileHelpers';

const FLAG_DOCS: { flag: string; name: string; desc: string }[] = [
  { flag: 'g', name: 'Global', desc: 'Find all matches rather than stopping after the first' },
  { flag: 'i', name: 'Case-insensitive', desc: 'Ignore uppercase/lowercase differences' },
  { flag: 'm', name: 'Multiline', desc: '^ and $ match start/end of each line' },
  { flag: 's', name: 'DotAll', desc: 'Dot (.) matches newline characters as well' },
  { flag: 'u', name: 'Unicode', desc: 'Enable full Unicode code-point matching' },
];

const REGEX_PRESETS = [
  {
    label: 'SemVer',
    pattern: '(?<major>\\d+)\\.(?<minor>\\d+)\\.(?<patch>\\d+)(?:-(?<prerelease>[0-9A-Za-z.-]+))?',
    flags: 'gm',
    testString: 'v1.0.0\nrelease 2.14.3-beta.1\ninvalid 1.2',
    replacement: 'v$1.$2.$3',
  },
  {
    label: 'Email',
    pattern: '(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: 'g',
    testString: 'Contact alice@devbench.io or support@example.org for details.',
    replacement: '$<user> [at] $<domain>',
  },
  {
    label: 'ISO-8601',
    pattern: '(\\d{4}-\\d{2}-\\d{2})T(\\d{2}:\\d{2}:\\d{2})(Z|[+-]\\d{2}:\\d{2})',
    flags: 'g',
    testString: 'Started at 2026-12-18T18:42:51+05:30 and finished at 2026-12-18T19:00:00Z.',
    replacement: '$1 $2 ($3)',
  },
];

const QUICK_REFERENCE = [
  { token: '.', meaning: 'Any char (except \\n without /s)' },
  { token: '\\d / \\w / \\s', meaning: 'Digit, word [A-Za-z0-9_], whitespace' },
  { token: '^ / $', meaning: 'Start / end of string (or line with /m)' },
  { token: '* / + / ?', meaning: '0+, 1+, or 0–1 times' },
  { token: '{m,n}', meaning: 'Between m and n times' },
  { token: '(...) / (?:...)', meaning: 'Capturing / non-capturing group' },
  { token: '(?<name>...)', meaning: 'Named capturing group' },
  { token: '(?=...) / (?!...)', meaning: 'Positive / negative lookahead' },
];

const MATCH_PALETTE = [
  'bg-[#2AC984]/25 text-[#064E3B] dark:text-[#D1FAE5] border-b-2 border-[#2AC984]',
  'bg-[#F7931A]/25 text-[#78350F] dark:text-[#FEF3C7] border-b-2 border-[#F7931A]',
  'bg-[#4A6CF7]/25 text-[#1E3A8A] dark:text-[#DBEAFE] border-b-2 border-[#4A6CF7]',
  'bg-[#A78BFA]/25 text-[#4C1D95] dark:text-[#EDE9FE] border-b-2 border-[#A78BFA]',
];

interface ShareRegexState extends Record<string, unknown> {
  pattern: string;
  flags: string;
  testString: string;
  replacement: string;
}

export const RegexTesterPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
  const [flags, setFlags] = useState(REGEX_PRESETS[0].flags);
  const [testString, setTestString] = useState(REGEX_PRESETS[0].testString);
  const [replacement, setReplacement] = useState(REGEX_PRESETS[0].replacement);
  const [activeTab, setActiveTab] = useState<'matches' | 'replace' | 'reference'>('matches');
  const [copiedReplace, setCopiedReplace] = useState(false);

  const { running, timedOut, terminatedManually, result, evaluate, terminate } =
    useRegexWorker(2000);

  const handleRestore = useCallback((state: ShareRegexState) => {
    if (typeof state.pattern === 'string') setPattern(state.pattern);
    if (typeof state.flags === 'string') setFlags(state.flags);
    if (typeof state.testString === 'string') setTestString(state.testString);
    if (typeof state.replacement === 'string') setReplacement(state.replacement);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareRegexState>(
    '/regex',
    handleRestore
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      evaluate(pattern, flags, testString, replacement);
    }, 100);
    return () => window.clearTimeout(timer);
  }, [pattern, flags, testString, replacement, evaluate]);

  const toggleFlag = (flag: string) => {
    setFlags((prev) =>
      prev.includes(flag) ? prev.replace(flag, '') : prev + flag
    );
  };

  const highlightedSegments = useMemo(() => {
    if (!result || !result.valid || timedOut || terminatedManually || result.matches.length === 0) {
      return [{ text: testString, matchIndex: -1 }];
    }

    const segments: { text: string; matchIndex: number }[] = [];
    let cursor = 0;

    for (const m of result.matches) {
      if (m.start > cursor) {
        segments.push({ text: testString.slice(cursor, m.start), matchIndex: -1 });
      }
      if (m.end > m.start) {
        segments.push({
          text: testString.slice(m.start, m.end),
          matchIndex: m.matchIndex,
        });
      }
      cursor = Math.max(cursor, m.end);
    }
    if (cursor < testString.length) {
      segments.push({ text: testString.slice(cursor), matchIndex: -1 });
    }
    return segments;
  }, [result, testString, timedOut, terminatedManually]);

  const testBytes = getByteSize(testString);

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="Regex Tester & Debugger"
        onLoadSample={() => {
          const preset = REGEX_PRESETS[0];
          setPattern(preset.pattern);
          setFlags(preset.flags);
          setTestString(preset.testString);
          setReplacement(preset.replacement);
        }}
        onCopy={async () => {
          const out =
            activeTab === 'replace'
              ? (result?.replacedText ?? '')
              : JSON.stringify(result?.matches ?? [], null, 2);
          await navigator.clipboard.writeText(out);
        }}
        onDownload={() => {
          const out =
            activeTab === 'replace'
              ? (result?.replacedText ?? '')
              : JSON.stringify(result?.matches ?? [], null, 2);
          downloadTextFile(
            out,
            activeTab === 'replace' ? 'regex-replaced.txt' : 'regex-matches.json'
          );
        }}
        onShare={() => copyShareLink({ pattern, flags, testString, replacement })}
        shareFeedback={shareFeedback}
        onClear={() => {
          setPattern('');
          setTestString('');
          setReplacement('');
        }}
      />

      {/* Pattern Bento Card */}
      <div className="rounded-xl border border-[#E8ECF0] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center rounded-lg bg-[#F7F8FA] px-3 py-2 focus-within:ring-1 focus-within:ring-[#2AC984] dark:bg-[#1C1E22]">
            <span className="font-mono text-xs text-[#8C95A6] select-none">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Regular expression..."
              aria-label="Regular expression pattern"
              className="mx-1.5 flex-1 bg-transparent font-mono text-[13px] text-[#111827] placeholder:text-[#8C95A6] focus:outline-none dark:text-white"
            />
            <span className="font-mono text-xs font-semibold text-[#2AC984] select-none">/{flags}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
              {FLAG_DOCS.map((item) => {
                const active = flags.includes(item.flag);
                return (
                  <button
                    key={item.flag}
                    type="button"
                    onClick={() => toggleFlag(item.flag)}
                    title={`${item.name}: ${item.desc}`}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                      active
                        ? 'bg-emerald-gradient text-white shadow-sm'
                        : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                    }`}
                  >
                    {item.flag}
                  </button>
                );
              })}
            </div>

            {running && (
              <button
                type="button"
                onClick={terminate}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#DC3545] hover:bg-[#EF4444]/20 dark:text-[#FCA5A5]"
              >
                <OctagonX className="h-3.5 w-3.5" />
                Terminate
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#8C95A6]">Presets:</span>
            {REGEX_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPattern(preset.pattern);
                  setFlags(preset.flags);
                  setTestString(preset.testString);
                  setReplacement(preset.replacement);
                }}
                className="rounded-md bg-[#F7F8FA] px-2 py-0.5 font-mono text-[#4B5563] hover:text-[#138850] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-[#2AC984] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="font-mono font-semibold text-[#25B979] dark:text-[#2AC984]">
            {running ? (
              <span>Evaluating in worker...</span>
            ) : result?.valid && !timedOut && !terminatedManually ? (
              <span>
                {result.matches.length} {result.matches.length === 1 ? 'match' : 'matches'}
                {result.truncated ? ' (capped)' : ''} · {result.elapsedMs.toFixed(1)} ms
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <LargePayloadBanner bytes={testBytes} />

      {result && !result.valid && result.error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-mono">{result.error}</span>
        </div>
      )}

      {timedOut && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#F7931A]/30 bg-[#F7931A]/10 px-4 py-2.5 text-xs text-[#B45309] dark:text-[#FCD34D]"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#F7931A]" />
          <span>
            <strong>ReDoS guard triggered:</strong> Execution exceeded 2,000 ms and the worker was
            terminated. Simplify nested quantifiers such as <code className="font-mono">(a+)+</code>.
          </span>
        </div>
      )}

      {terminatedManually && (
        <div className="flex items-center gap-2 rounded-xl border border-[#E8ECF0] bg-white px-4 py-2 text-xs text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#F7931A]" />
          <span>Regex worker terminated. Edit the pattern or test string to re-run.</span>
        </div>
      )}

      {/* Split Test String & Live Match Highlighting Bento Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <label
            htmlFor="regex-test-input"
            className="flex h-9 items-center border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]"
          >
            Test String
          </label>
          <textarea
            id="regex-test-input"
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            rows={8}
            placeholder="Enter text to match..."
            className="w-full resize-none bg-white p-4 font-mono text-[13px] leading-relaxed text-[#111827] placeholder:text-[#8C95A6] focus:outline-none dark:bg-[#151719] dark:text-white"
          />
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:border-[#22252A] dark:text-[#7C8492]">
            <span>Live Match Highlighting</span>
            <span className="font-mono lowercase text-[#2AC984]">
              {result?.matches.length ?? 0} hits
            </span>
          </div>
          <div className="min-h-[12.5rem] max-h-72 overflow-auto bg-white p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words dark:bg-[#151719] dark:text-white">
            {testString === '' ? (
              <span className="text-[#8C95A6]">Test string is empty...</span>
            ) : (
              highlightedSegments.map((seg, idx) =>
                seg.matchIndex === -1 ? (
                  <span key={idx}>{seg.text}</span>
                ) : (
                  <mark
                    key={idx}
                    title={`Match #${seg.matchIndex + 1}`}
                    className={`rounded-sm px-0.5 ${MATCH_PALETTE[seg.matchIndex % MATCH_PALETTE.length]}`}
                  >
                    {seg.text}
                  </mark>
                )
              )
            )}
          </div>
        </div>
      </div>

      {/* Inspector Bento Card */}
      <div className="flex-1 rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#EDF0F4] px-4 py-2.5 dark:border-[#22252A]">
          <div className="inline-flex rounded-lg bg-[#F7F8FA] p-0.5 dark:bg-[#1C1E22]">
            {(
              [
                { id: 'matches', label: `Matches & Groups (${result?.matches.length ?? 0})` },
                { id: 'replace', label: 'Replace Preview' },
                { id: 'reference', label: 'Quick Reference' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-emerald-gradient text-white shadow-sm'
                    : 'text-[#8C95A6] hover:text-[#111827] dark:text-[#7C8492] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'matches' && (
          <div className="divide-y divide-[#EDF0F4] dark:divide-[#202328]">
            {!result?.matches.length ? (
              <div className="px-4 py-8 text-center font-mono text-xs text-[#8C95A6]">
                No matches found.
              </div>
            ) : (
              result.matches.map((m) => {
                const namedEntries = Object.entries(m.namedGroups);
                return (
                  <div
                    key={m.matchIndex}
                    className="flex flex-col gap-2 px-4 py-3 text-xs hover:bg-[#F7F8FA] dark:hover:bg-[#1C1E22]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-md bg-emerald-gradient px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          #{m.matchIndex + 1}
                        </span>
                        <code className="rounded-md bg-[#F7F8FA] px-2 py-0.5 font-mono text-[#111827] dark:bg-[#1C1E22] dark:text-white">
                          {m.text === '' ? '(empty)' : m.text}
                        </code>
                      </div>
                      <span className="font-mono text-[11px] text-[#8C95A6]">
                        [{m.start}..{m.end}]
                      </span>
                    </div>

                    {(m.groups.length > 0 || namedEntries.length > 0) && (
                      <div className="flex flex-wrap gap-1.5 pl-1">
                        {m.groups.map((grp, gIdx) => (
                          <span
                            key={gIdx}
                            className="inline-flex items-center gap-1 rounded-md bg-[#F7F8FA] px-2 py-0.5 font-mono text-[11px] dark:bg-[#1C1E22]"
                          >
                            <span className="text-[#8C95A6]">${gIdx + 1}:</span>
                            <span className="text-[#111827] dark:text-white">
                              {grp ?? 'undefined'}
                            </span>
                          </span>
                        ))}
                        {namedEntries.map(([name, val]) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-1 rounded-md bg-[#4A6CF7]/10 px-2 py-0.5 font-mono text-[11px]"
                          >
                            <span className="text-[#2F76E8] dark:text-[#60A5FA]">{name}:</span>
                            <span className="text-[#111827] dark:text-white">
                              {val ?? 'undefined'}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'replace' && (
          <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="regex-replace-input"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]"
              >
                Replacement Template ($1, $&lt;name&gt;, $&amp;)
              </label>
              <input
                id="regex-replace-input"
                type="text"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                placeholder="Replacement template..."
                className="w-full rounded-lg bg-[#F7F8FA] px-3 py-2.5 font-mono text-[13px] text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]">
                  Replaced Output
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(result?.replacedText ?? '');
                    setCopiedReplace(true);
                    window.setTimeout(() => setCopiedReplace(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  {copiedReplace ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="min-h-[5rem] max-h-56 overflow-auto rounded-lg bg-[#F7F8FA] p-3 font-mono text-[13px] text-[#111827] whitespace-pre-wrap break-words dark:bg-[#1C1E22] dark:text-white">
                {result?.replacedText ?? ''}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'reference' && (
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_REFERENCE.map((item) => (
              <div
                key={item.token}
                className="rounded-lg bg-[#F7F8FA] p-3 dark:bg-[#1C1E22]"
              >
                <div className="font-mono text-xs font-semibold text-[#2AC984]">
                  {item.token}
                </div>
                <div className="mt-1 text-[11.5px] text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.meaning}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
