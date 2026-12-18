import React, { useCallback, useMemo, useState } from 'react';
import { AlertCircle, Check, Clock, Copy } from 'lucide-react';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { downloadTextFile } from '../utils/fileHelpers';
import { explainAndComputeCron, parseTimestampInput } from '../utils/timeCronUtils';

const CRON_PRESETS = [
  { label: 'Every 5 min', expr: '*/5 * * * *' },
  { label: 'Weekdays 9 AM', expr: '0 9 * * 1-5' },
  { label: 'Daily Midnight', expr: '0 0 * * *' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
];

interface ShareTimeCronState extends Record<string, unknown> {
  timestampInput: string;
  cronExpr: string;
}

export const TimeCronPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [timestampInput, setTimestampInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [cronExpr, setCronExpr] = useState('0 9 * * 1-5');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleRestore = useCallback((state: ShareTimeCronState) => {
    if (typeof state.timestampInput === 'string') setTimestampInput(state.timestampInput);
    if (typeof state.cronExpr === 'string') setCronExpr(state.cronExpr);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareTimeCronState>(
    '/time-cron',
    handleRestore
  );

  const tsResult = useMemo(() => parseTimestampInput(timestampInput), [timestampInput]);
  const cronResult = useMemo(() => explainAndComputeCron(cronExpr), [cronExpr]);

  const copyField = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Ignore
    }
  };

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="Timestamp & Cron Explainer"
        onLoadSample={() => {
          setTimestampInput(String(Math.floor(Date.now() / 1000)));
          setCronExpr('0 9 * * 1-5');
        }}
        onCopy={async () => {
          const text = tsResult.valid ? tsResult.isoUtc : timestampInput;
          await navigator.clipboard.writeText(text);
        }}
        onDownload={() => {
          const summary = {
            timestamp: tsResult,
            cron: cronResult,
          };
          downloadTextFile(JSON.stringify(summary, null, 2), 'time-cron.json', 'application/json');
        }}
        onShare={() => copyShareLink({ timestampInput, cronExpr })}
        shareFeedback={shareFeedback}
        onClear={() => {
          setTimestampInput('');
          setCronExpr('');
        }}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Bento Card: Unix Epoch & ISO Timestamp Converter */}
        <section className={`flex flex-col gap-4 ${cardSurface}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">
              Unix Epoch &amp; Date Converter
            </h2>
            <button
              type="button"
              onClick={() => setTimestampInput(String(Math.floor(Date.now() / 1000)))}
              className="rounded-lg bg-emerald-gradient px-2.5 py-1 text-[11px] font-semibold text-white shadow-emerald-glow"
            >
              Use Now
            </button>
          </div>

          <div className="space-y-1.5">
            <input
              type="text"
              value={timestampInput}
              onChange={(e) => setTimestampInput(e.target.value)}
              placeholder="e.g. 1766000000 or 2026-12-18T15:30:00Z"
              aria-label="Timestamp input"
              className="w-full rounded-lg bg-[#F7F8FA] px-3 py-2.5 font-mono text-xs text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
            />
            {tsResult.valid && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#8C95A6]">Detected: {tsResult.detectedAs}</span>
                <span className="font-semibold text-[#2AC984]">{tsResult.relative}</span>
              </div>
            )}
          </div>

          {!tsResult.valid && tsResult.error ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{tsResult.error}</span>
            </div>
          ) : (
            <div className="divide-y divide-[#EDF0F4] dark:divide-[#202328] text-xs">
              {[
                { key: 'sec', label: 'Unix Seconds', value: String(tsResult.seconds) },
                { key: 'ms', label: 'Unix Milliseconds', value: String(tsResult.milliseconds) },
                { key: 'iso', label: 'ISO-8601 (UTC)', value: tsResult.isoUtc },
                { key: 'local', label: 'Local Time', value: tsResult.localFormatted },
                { key: 'rfc', label: 'RFC-2822 (UTC)', value: tsResult.rfc2822 },
              ].map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[#8C95A6] dark:text-[#7C8492]">{row.label}</span>
                  <button
                    type="button"
                    onClick={() => copyField(row.key, row.value)}
                    title="Click to copy"
                    className="group inline-flex items-center gap-1.5 text-right font-mono font-semibold text-[#111827] hover:text-[#25B979] dark:text-white dark:hover:text-[#2AC984]"
                  >
                    <span>{row.value}</span>
                    {copiedKey === row.key ? (
                      <Check className="h-3.5 w-3.5 text-[#2AC984]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 opacity-0 group-hover:opacity-70 transition-opacity" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Bento Card: Cron Expression Explainer */}
        <section className={`flex flex-col gap-4 ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">
              Cron Expression Explainer
            </h2>
            <div className="flex flex-wrap gap-1">
              {CRON_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setCronExpr(p.expr)}
                  className="rounded-md bg-[#F7F8FA] px-2 py-1 text-[10.5px] font-medium text-[#4B5563] hover:text-[#138850] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-[#2AC984] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={cronExpr}
            onChange={(e) => setCronExpr(e.target.value)}
            placeholder="* * * * * (min hour dom month dow)"
            aria-label="Cron expression"
            className="w-full rounded-lg bg-[#F7F8FA] px-3 py-2.5 font-mono text-sm font-semibold tracking-wider text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
          />

          {!cronResult.valid && cronResult.error ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{cronResult.error}</span>
            </div>
          ) : (
            <>
              <div className="rounded-lg bg-emerald-gradient px-3.5 py-2.5 text-xs font-semibold text-white shadow-emerald-glow">
                {cronResult.summary}
              </div>

              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-[10.5px]">
                {[
                  { label: 'MIN', val: cronResult.fields.minute },
                  { label: 'HOUR', val: cronResult.fields.hour },
                  { label: 'DOM', val: cronResult.fields.dayOfMonth },
                  { label: 'MON', val: cronResult.fields.month },
                  { label: 'DOW', val: cronResult.fields.dayOfWeek },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="rounded-lg bg-[#F7F8FA] p-2 dark:bg-[#1C1E22]"
                  >
                    <div className="text-[9px] text-[#8C95A6]">{f.label}</div>
                    <div className="mt-0.5 font-semibold text-[#111827] dark:text-white truncate" title={f.val}>
                      {f.val}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6]">
                  <Clock className="h-3.5 w-3.5 text-[#4A6CF7]" />
                  Next Scheduled Runs (Local)
                </div>
                <div className="max-h-44 overflow-y-auto divide-y divide-[#EDF0F4] rounded-lg bg-[#F7F8FA] px-3 dark:divide-[#24272C] dark:bg-[#1C1E22] font-mono text-[11.5px]">
                  {cronResult.nextRuns.map((run, idx) => (
                    <div key={run.iso} className="flex items-center justify-between py-1.5">
                      <span className="text-[#111827] dark:text-white">{run.local}</span>
                      <span className="text-[10.5px] text-[#8C95A6]">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
