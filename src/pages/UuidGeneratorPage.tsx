import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, RefreshCw, XCircle } from 'lucide-react';
import {
  generateUuidBatch,
  validateUuid,
  type UuidVersion,
} from '../utils/uuidUtils';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const UuidGeneratorPage: React.FC = () => {
  useDocumentMeta({
    title: 'UUID Generator & Validator (v4 & v7) — 100% Client-Side | DevBench',
    description:
      'Generate random UUID v4 and time-ordered UUID v7 identifiers in bulk, toggle uppercase/hyphens/braces, download as TXT, and validate any UUID offline in your browser.',
    canonicalPath: '/tools/uuid-generator',
  });

  const [version, setVersion] = useState<UuidVersion>('v4');
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [seed, setSeed] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [validateInput, setValidateInput] = useState('');

  const uuids = useMemo(
    () => generateUuidBatch(version, count, { uppercase, hyphens, braces }),
    [version, count, uppercase, hyphens, braces, seed]
  );

  const validation = useMemo(() => validateUuid(validateInput), [validateInput]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // Clipboard may be blocked
    }
  };

  const downloadTxt = () => {
    const blob = new Blob([uuids.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uuids-${version}-${uuids.length}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
          UUID Generator &amp; Validator
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Generate cryptographically strong UUID v4 or time-ordered UUID v7 IDs locally with{' '}
          <code className="font-mono">crypto.getRandomValues()</code>. Nothing leaves your browser.
        </p>
      </header>

      <section className={`${cardSurface} space-y-5`}>
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(['v4', 'v7'] as UuidVersion[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVersion(v)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  version === v
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'border border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                }`}
              >
                UUID {v} {v === 'v4' ? '(Random)' : '(Time-ordered)'}
              </button>
            ))}

            <label className="ml-1 flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <span>Count:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
                className="w-16 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-2 py-1 font-mono text-xs text-[#111827] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3.5 py-1.5 text-xs font-semibold text-white shadow-emerald-glow hover:opacity-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </button>
            <button
              type="button"
              onClick={() => copyText(uuids.join('\n'), 'all')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
            >
              {copiedId === 'all' ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
              Copy all
            </button>
            <button
              type="button"
              onClick={downloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              .txt
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-[#2AC984]" />
            Uppercase
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} className="accent-[#2AC984]" />
            Hyphens
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={braces} onChange={(e) => setBraces(e.target.checked)} className="accent-[#2AC984]" />
            Braces {'{...}'}
          </label>
        </div>

        <div className="divide-y divide-[#F0F2F5] rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] dark:divide-[#22252A] dark:border-[#24272C] dark:bg-[#101214]">
          {uuids.map((id, i) => (
            <div key={`${seed}-${i}`} className="flex items-center justify-between gap-3 px-3.5 py-2">
              <code className="overflow-x-auto font-mono text-xs sm:text-sm text-[#111827] dark:text-[#E5E7EB]">
                {id}
              </code>
              <button
                type="button"
                onClick={() => copyText(id, `${i}`)}
                aria-label={`Copy ${id}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E8ECF0] bg-white text-[#8C95A6] hover:border-[#2AC984]/50 hover:text-[#2AC984] dark:border-[#282B30] dark:bg-[#181A1D]"
              >
                {copiedId === `${i}` ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className={`${cardSurface} space-y-3`}>
        <h2 className="text-base font-bold text-[#111827] dark:text-white">Validate a UUID</h2>
        <input
          type="text"
          value={validateInput}
          onChange={(e) => setValidateInput(e.target.value)}
          placeholder="Paste a UUID (with or without hyphens or braces)..."
          aria-label="UUID to validate"
          className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 font-mono text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
        />
        {validateInput.trim() && (
          <div
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
              validation.valid
                ? 'bg-[#2AC984]/10 text-[#065F46] dark:text-[#6EE7B7]'
                : 'bg-[#EF4444]/10 text-[#991B1B] dark:text-[#FCA5A5]'
            }`}
          >
            {validation.valid ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Valid ({validation.version}) — canonical:{' '}
                  <code className="font-mono">{validation.normalized}</code>
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{validation.reason}</span>
              </>
            )}
          </div>
        )}
      </section>

      <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
        <h2 className="text-sm font-bold text-[#111827] dark:text-white">UUID v4 vs UUID v7</h2>
        <p>
          <strong>UUID v4</strong> is fully random (122 bits of entropy) — ideal for general IDs, tokens, and URLs where ordering doesn&apos;t matter.{' '}
          <strong>UUID v7</strong> (RFC 9562) puts a 48-bit Unix millisecond timestamp first so new IDs sort chronologically, dramatically reducing B-tree index fragmentation in Postgres and MySQL.
        </p>
      </section>
    </div>
  );
};
