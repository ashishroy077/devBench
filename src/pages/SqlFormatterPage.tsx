import React, { useMemo, useState } from 'react';
import { Download, FileText, Trash2 } from 'lucide-react';
import type { SqlLanguage } from 'sql-formatter';
import { SQL_DIALECTS, formatSql, minifySql, type KeywordCase } from '../utils/sqlUtils';
import { downloadTextFile, formatBytes, getByteSize } from '../utils/fileHelpers';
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

const SAMPLE = `select u.id, u.email, count(o.id) as orders, sum(o.total) as revenue from users u left join orders o on o.user_id = u.id where u.created_at >= '2026-01-01' and u.status in ('active','trial') group by u.id, u.email having count(o.id) > 2 order by revenue desc limit 25;`;

export const SqlFormatterPage: React.FC = () => {
  useDocumentMeta({
    title: 'SQL Formatter & Minifier (Postgres, MySQL, SQLite — Local) | DevBench',
    description:
      'Format or minify SQL in your browser with dialect support for PostgreSQL, MySQL, SQLite, BigQuery, Snowflake and more. Keyword casing and indent controls, zero uploads.',
    canonicalPath: '/tools/sql-formatter',
  });

  const [input, setInput] = useState(SAMPLE);
  const [dialect, setDialect] = useState<SqlLanguage>('postgresql');
  const [keywordCase, setKeywordCase] = useState<KeywordCase>('upper');
  const [tabWidth, setTabWidth] = useState(2);
  const [mode, setMode] = useState<'format' | 'minify'>('format');

  const result = useMemo(() => {
    if (mode === 'minify') return { ok: true, output: minifySql(input), error: undefined };
    return formatSql(input, { dialect, keywordCase, tabWidth });
  }, [input, dialect, keywordCase, tabWidth, mode]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="SQL Formatter & Minifier">
        Beautify or minify SQL for PostgreSQL, MySQL, SQLite, BigQuery and 11 more dialects.
        Formatting runs locally in your browser — queries (and the table names in them) are never
        uploaded.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-4`}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex gap-1" role="tablist" aria-label="Mode">
            {(['format', 'minify'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  mode === m
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'border border-[#E8ECF0] bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                }`}>
                {m}
              </button>
            ))}
          </div>
          <label className="space-y-1">
            <span className={labelClass}>Dialect</span>
            <select value={dialect} onChange={(e) => setDialect(e.target.value as SqlLanguage)}
              className={inputClass} disabled={mode === 'minify'}>
              {SQL_DIALECTS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={labelClass}>Keywords</span>
            <select value={keywordCase} onChange={(e) => setKeywordCase(e.target.value as KeywordCase)}
              className={inputClass} disabled={mode === 'minify'}>
              <option value="upper">UPPERCASE</option>
              <option value="lower">lowercase</option>
              <option value="preserve">Preserve</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={labelClass}>Indent</span>
            <select value={tabWidth} onChange={(e) => setTabWidth(Number(e.target.value))}
              className={inputClass} disabled={mode === 'minify'}>
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </label>
          <div className="ml-auto flex gap-2">
            <button type="button" className={ghostBtn} onClick={() => setInput(SAMPLE)}>
              <FileText className="h-3.5 w-3.5" /> Sample
            </button>
            <button type="button" className={ghostBtn} onClick={() => setInput('')}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="sql-input" className={labelClass}>
              Input SQL <span className={hintClass}>({formatBytes(getByteSize(input))})</span>
            </label>
            <textarea id="sql-input" value={input} onChange={(e) => setInput(e.target.value)}
              rows={16} spellCheck={false} placeholder="Paste your SQL here…"
              className={monoInputClass} />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={labelClass}>
                {mode === 'format' ? 'Formatted' : 'Minified'}{' '}
                <span className={hintClass}>({formatBytes(getByteSize(result.output))})</span>
              </span>
              <div className="flex gap-2">
                <CopyButton text={result.output} />
                <button type="button" className={ghostBtn} disabled={!result.output}
                  onClick={() => downloadTextFile(result.output, 'query.sql', 'text/plain;charset=utf-8')}>
                  <Download className="h-3.5 w-3.5" /> .sql
                </button>
              </div>
            </div>
            <textarea readOnly value={result.output} rows={16} spellCheck={false}
              aria-label="Formatted SQL output"
              placeholder="Formatted SQL appears here…"
              className={monoInputClass} />
          </div>
        </div>

        {!result.ok && result.error && (
          <ErrorBanner message={`Could not format this SQL: ${result.error} Check the dialect selection — syntax valid in one dialect may not parse in another.`} />
        )}
        <p className={hintClass}>
          Formatting only changes whitespace and keyword casing — it never rewrites your query
          logic. The minifier preserves string literals and comments verbatim. This is not a SQL
          validator: a query can format cleanly and still fail against your schema.
        </p>
      </section>
    </div>
  );
};
