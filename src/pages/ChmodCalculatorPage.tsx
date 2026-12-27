import React, { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  CHMOD_PRESETS,
  PERMISSION_BITS,
  PERMISSION_CLASSES,
  SPECIAL_BITS,
  applySymbolicClause,
  describeMode,
  hasPermission,
  modeToOctal,
  modeToSymbolic,
  parseOctalMode,
  parseSymbolicMode,
  setPermission,
} from '../utils/chmodUtils';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  ghostBtn,
  hintClass,
  inputClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

const CLASS_LABELS = { owner: 'Owner (u)', group: 'Group (g)', other: 'Other (o)' } as const;
const BIT_LABELS = { read: 'Read (r = 4)', write: 'Write (w = 2)', execute: 'Execute (x = 1)' } as const;

export const ChmodCalculatorPage: React.FC = () => {
  useDocumentMeta({
    title: 'Chmod Calculator — Octal & Symbolic Permissions | DevBench',
    description:
      'Convert Unix file permissions between octal (755) and symbolic (rwxr-xr-x), toggle read/write/execute per owner/group/other, apply clauses like u+x, and copy the chmod command.',
    canonicalPath: '/tools/chmod-calculator',
  });

  const [mode, setMode] = useState(0o755);
  const [octalText, setOctalText] = useState('755');
  const [symbolicText, setSymbolicText] = useState('rwxr-xr-x');
  const [clause, setClause] = useState('u+x');
  const [clauseError, setClauseError] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'-' | 'd'>('-');
  const [filename, setFilename] = useState('deploy.sh');

  const applyMode = (next: number) => {
    setMode(next);
    setOctalText(modeToOctal(next));
    setSymbolicText(modeToSymbolic(next));
  };

  const octalValid = parseOctalMode(octalText) !== null;
  const symbolicValid = parseSymbolicMode(symbolicText) !== null;
  const description = useMemo(() => describeMode(mode), [mode]);
  const octal = modeToOctal(mode);
  const symbolic = modeToSymbolic(mode, fileType);
  const safeName = filename.trim() || 'file';
  // Symbolic `=` clauses don't reliably set special bits, so only offer the
  // symbolic command for plain modes; octal always works.
  const symbolicClause = PERMISSION_CLASSES.map((cls, i) => {
    const who = ['u', 'g', 'o'][i];
    const perms = PERMISSION_BITS.filter((bit) => hasPermission(mode, cls, bit))
      .map((bit) => (bit === 'read' ? 'r' : bit === 'write' ? 'w' : 'x'))
      .join('');
    return `${who}=${perms}`;
  }).join(',');
  const commands =
    mode & 0o7000
      ? [`chmod ${octal} ${safeName}`]
      : [`chmod ${octal} ${safeName}`, `chmod ${symbolicClause} ${safeName}`];

  const onApplyClause = () => {
    const next = applySymbolicClause(mode, clause);
    if (next === null) {
      setClauseError('Not a valid clause — try u+x, go-w, a=rx or u=rw,go=r.');
    } else {
      setClauseError(null);
      applyMode(next);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Chmod Calculator">
        Convert Unix permissions between octal and symbolic form, toggle the bits, and copy the
        exact <code className="font-mono">chmod</code> command. Runs locally — nothing is uploaded.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-36 space-y-1.5">
            <label htmlFor="octal-input" className={labelClass}>
              Octal
            </label>
            <input
              id="octal-input"
              className={monoInputClass}
              value={octalText}
              onChange={(e) => {
                setOctalText(e.target.value);
                const parsed = parseOctalMode(e.target.value);
                if (parsed !== null) {
                  setMode(parsed);
                  setSymbolicText(modeToSymbolic(parsed));
                }
              }}
              placeholder="755"
              spellCheck={false}
            />
          </div>
          <div className="w-48 space-y-1.5">
            <label htmlFor="symbolic-input" className={labelClass}>
              Symbolic
            </label>
            <input
              id="symbolic-input"
              className={monoInputClass}
              value={symbolicText}
              onChange={(e) => {
                setSymbolicText(e.target.value);
                const parsed = parseSymbolicMode(e.target.value);
                if (parsed !== null) {
                  setMode(parsed);
                  setOctalText(modeToOctal(parsed));
                }
              }}
              placeholder="rwxr-xr-x"
              spellCheck={false}
            />
          </div>
          <label className="w-36 space-y-1.5">
            <span className={labelClass}>Type (ls -l)</span>
            <select
              className={inputClass}
              value={fileType}
              onChange={(e) => setFileType(e.target.value as '-' | 'd')}
            >
              <option value="-">File (-)</option>
              <option value="d">Directory (d)</option>
            </select>
          </label>
          <div className="min-w-40 flex-1 rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] px-4 py-3 text-center dark:border-[#282B30] dark:bg-[#1C1E22]">
            <span className="font-mono text-lg font-bold text-[#111827] dark:text-white">
              {symbolic}
            </span>
            <span className="ml-3 font-mono text-lg font-bold text-[#138850] dark:text-[#2AC984]">
              {octal}
            </span>
          </div>
        </div>

        {(!octalValid || !symbolicValid) && (
          <ErrorBanner
            message={
              !octalValid
                ? 'Octal must be 3–4 digits, each 0–7 (e.g. 755 or 4755).'
                : 'Symbolic must be 9 characters like rwxr-xr-x (s/S/t/T allowed for special bits).'
            }
          />
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          {PERMISSION_CLASSES.map((cls) => (
            <fieldset
              key={cls}
              className="space-y-2 rounded-xl border border-[#E8ECF0] p-4 dark:border-[#22252A]"
            >
              <legend className="px-1 text-xs font-bold text-[#111827] dark:text-white">
                {CLASS_LABELS[cls]}
              </legend>
              {PERMISSION_BITS.map((bit) => (
                <label
                  key={bit}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#2AC984]"
                    checked={hasPermission(mode, cls, bit)}
                    onChange={(e) => applyMode(setPermission(mode, cls, bit, e.target.checked))}
                  />
                  {BIT_LABELS[bit]}
                </label>
              ))}
            </fieldset>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {SPECIAL_BITS.map((special) => (
            <label
              key={special.id}
              className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]"
            >
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#2AC984]"
                checked={(mode & special.value) !== 0}
                onChange={(e) =>
                  applyMode(e.target.checked ? mode | special.value : mode & ~special.value)
                }
              />
              {special.label}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CHMOD_PRESETS.map((preset) => (
            <button
              key={preset.octal}
              type="button"
              onClick={() => applyMode(parseOctalMode(preset.octal) ?? mode)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                octal === preset.octal
                  ? 'border-[#2AC984]/60 bg-[#2AC984]/10 text-[#138850] dark:text-[#2AC984]'
                  : 'border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <section className={`${cardSurface} space-y-4`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="filename-input" className={labelClass}>
              File or directory name
            </label>
            <input
              id="filename-input"
              className={monoInputClass}
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="deploy.sh"
              spellCheck={false}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="clause-input" className={labelClass}>
              Apply a symbolic clause to {octal}
            </label>
            <div className="flex gap-2">
              <input
                id="clause-input"
                className={monoInputClass}
                value={clause}
                onChange={(e) => setClause(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onApplyClause()}
                placeholder="u+x"
                spellCheck={false}
              />
              <button type="button" className={ghostBtn} onClick={onApplyClause}>
                Apply
              </button>
            </div>
          </div>
        </div>
        {clauseError && <ErrorBanner message={clauseError} />}

        <div className="divide-y divide-[#E8ECF0] dark:divide-[#22252A]">
          {commands.map((command) => (
            <div key={command} className="flex items-center gap-3 py-2">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                {command}
              </code>
              <CopyButton text={command} />
            </div>
          ))}
        </div>

        <div className="space-y-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {description.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {description.special.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {fileType === 'd' && (
            <p className={hintClass}>
              On a directory, execute means “can enter / access files inside”; read means “can list
              names”. Both are usually needed together.
            </p>
          )}
        </div>

        {description.warnings.map((warning) => (
          <div
            key={warning}
            className="flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{warning}</span>
          </div>
        ))}
      </section>
    </div>
  );
};
