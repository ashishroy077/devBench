import React, { useMemo, useState } from 'react';
import { Download, Eye, EyeOff, FileText, Trash2 } from 'lucide-react';
import { jsonToToml, maskEnvValues, parseEnv, parseToml } from '../utils/tomlEnvUtils';
import { downloadTextFile } from '../utils/fileHelpers';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

type Mode = 'toml-to-json' | 'json-to-toml' | 'env';

const SAMPLES: Record<Mode, string> = {
  'toml-to-json': `title = "my-service"
debug = true

[server]
host = "0.0.0.0"
port = 8080

[database]
url = "postgres://localhost/app"
pool = 10
tags = ["api", "worker"]
`,
  'json-to-toml': `{
  "title": "my-service",
  "debug": true,
  "server": { "host": "0.0.0.0", "port": 8080 }
}`,
  env: `# App config
export DATABASE_URL=postgres://localhost/app
API_KEY="sk-live-example"
DEBUG=true
EMPTY=
QUOTED='literal $HOME stays literal'
API_KEY=sk-live-rotated
`,
};

export const TomlEnvPage: React.FC = () => {
  useDocumentMeta({
    title: 'TOML & .env Validator and Converter (Local, Secrets Stay Put) | DevBench',
    description:
      'Validate TOML with line/column errors, convert TOML to JSON and back, and parse .env files with duplicate-key and quoting checks — entirely in your browser, so secrets are never uploaded.',
    canonicalPath: '/tools/toml-env',
  });

  const [mode, setMode] = useState<Mode>('toml-to-json');
  const [input, setInput] = useState(SAMPLES['toml-to-json']);
  const [mask, setMask] = useState(true);

  const switchMode = (next: Mode) => {
    setMode(next);
    setInput(SAMPLES[next]);
  };

  const tomlResult = useMemo(
    () => (mode === 'toml-to-json' ? parseToml(input) : mode === 'json-to-toml' ? jsonToToml(input) : null),
    [mode, input]
  );
  const envResult = useMemo(() => (mode === 'env' ? parseEnv(input) : null), [mode, input]);

  const output =
    mode === 'toml-to-json'
      ? tomlResult?.json ?? ''
      : mode === 'json-to-toml'
        ? tomlResult?.toml ?? ''
        : envResult
          ? JSON.stringify(mask ? maskEnvValues(envResult.values) : envResult.values, null, 2)
          : '';

  const outputName =
    mode === 'json-to-toml' ? 'config.toml' : mode === 'env' ? 'env.json' : 'config.json';

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="TOML & .env Validator / Converter">
        Validate TOML with exact line/column errors, convert between TOML and JSON, and sanity-check{' '}
        <code className="font-mono">.env</code> files for duplicate keys and quoting traps. Parsing
        happens locally — the secrets in your config never leave this tab.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Mode">
            {([
              ['toml-to-json', 'TOML → JSON'],
              ['json-to-toml', 'JSON → TOML'],
              ['env', '.env check'],
            ] as [Mode, string][]).map(([m, label]) => (
              <button key={m} type="button" onClick={() => switchMode(m)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  mode === m
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'border border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                }`}>
                {label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            {mode === 'env' && (
              <button type="button" className={ghostBtn} onClick={() => setMask((v) => !v)}>
                {mask ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {mask ? 'Show values' : 'Mask values'}
              </button>
            )}
            <button type="button" className={ghostBtn} onClick={() => setInput(SAMPLES[mode])}>
              <FileText className="h-3.5 w-3.5" /> Sample
            </button>
            <button type="button" className={ghostBtn} onClick={() => setInput('')}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="toml-env-input" className={labelClass}>
              {mode === 'env' ? '.env input' : mode === 'toml-to-json' ? 'TOML input' : 'JSON input'}
            </label>
            <textarea id="toml-env-input" value={input} onChange={(e) => setInput(e.target.value)}
              rows={16} spellCheck={false} autoComplete="off"
              placeholder={mode === 'env' ? 'KEY=value' : 'Paste config here…'}
              className={monoInputClass} />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={labelClass}>
                {mode === 'json-to-toml' ? 'TOML output' : 'JSON output'}
                {mode === 'env' && mask && <span className={hintClass}> (values masked)</span>}
              </span>
              <div className="flex gap-2">
                <CopyButton text={output} />
                <button type="button" className={ghostBtn} disabled={!output}
                  onClick={() => downloadTextFile(output, outputName)}>
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
              </div>
            </div>
            <textarea readOnly value={output} rows={16} spellCheck={false}
              aria-label="Converted output" placeholder="Output appears here…"
              className={monoInputClass} />
          </div>
        </div>

        {tomlResult && !tomlResult.ok && tomlResult.error && (
          <ErrorBanner
            message={`${tomlResult.error.message}${
              tomlResult.error.line
                ? ` (line ${tomlResult.error.line}, column ${tomlResult.error.column})`
                : ''
            }`}
          />
        )}
        {tomlResult?.ok && input.trim() && (
          <p className="text-xs font-medium text-[#10844D] dark:text-[#2AC984]">
            ✓ Valid {mode === 'toml-to-json' ? 'TOML' : 'JSON'} — converted cleanly.
          </p>
        )}

        {envResult && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#111827] dark:text-white">
              {Object.keys(envResult.values).length} variables · {envResult.errors.length} errors ·{' '}
              {envResult.warnings.length} warnings
            </p>
            {envResult.errors.map((e) => (
              <ErrorBanner key={`${e.line}-${e.message}`} message={`Line ${e.line}: ${e.message}`} />
            ))}
            {envResult.warnings.map((w) => (
              <div key={`${w.line}-${w.message}`}
                className="rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                Line {w.line}: {w.message}
              </div>
            ))}
          </div>
        )}

        <p className={hintClass}>
          .env rules vary slightly between loaders (dotenv, Docker, systemd); this checker follows
          the common denominator — <code className="font-mono">export</code> prefixes, single
          quotes literal, double quotes with escapes, inline comments after unquoted values.
          Values are masked by default so a screenshot does not leak a key.
        </p>
      </section>
    </div>
  );
};
