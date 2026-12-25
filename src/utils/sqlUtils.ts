import { format, type SqlLanguage } from 'sql-formatter';

export const SQL_DIALECTS: { value: SqlLanguage; label: string }[] = [
  { value: 'sql', label: 'Standard SQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'mariadb', label: 'MariaDB' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'transactsql', label: 'SQL Server (T-SQL)' },
  { value: 'bigquery', label: 'BigQuery' },
  { value: 'snowflake', label: 'Snowflake' },
  { value: 'duckdb', label: 'DuckDB' },
  { value: 'clickhouse', label: 'ClickHouse' },
  { value: 'plsql', label: 'Oracle PL/SQL' },
  { value: 'spark', label: 'Spark SQL' },
  { value: 'trino', label: 'Trino' },
  { value: 'redshift', label: 'Redshift' },
  { value: 'hive', label: 'Hive' },
];

export type KeywordCase = 'upper' | 'lower' | 'preserve';

export interface SqlFormatResult {
  ok: boolean;
  output: string;
  error?: string;
}

export function formatSql(
  sql: string,
  opts: { dialect: SqlLanguage; keywordCase: KeywordCase; tabWidth: number }
): SqlFormatResult {
  if (!sql.trim()) return { ok: true, output: '' };
  try {
    const output = format(sql, {
      language: opts.dialect,
      keywordCase: opts.keywordCase,
      tabWidth: opts.tabWidth,
      linesBetweenQueries: 2,
    });
    return { ok: true, output };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Could not format this SQL.',
    };
  }
}

/**
 * Minify SQL: collapse whitespace and drop spaces around , ; ( ) .
 * String literals ('...', with '' escapes), quoted identifiers ("...", `...`)
 * and comments are preserved verbatim so semantics never change.
 */
export function minifySql(sql: string): string {
  let out = '';
  let i = 0;
  let pendingSpace = false;
  const push = (chunk: string) => {
    if (pendingSpace && out && !/[(,.;]$/.test(out) && !/^[,;).]/.test(chunk)) out += ' ';
    pendingSpace = false;
    out += chunk;
  };
  while (i < sql.length) {
    const ch = sql[i];
    if (/\s/.test(ch)) {
      pendingSpace = true;
      i++;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === ch) {
          if (sql[j + 1] === ch) {
            j += 2;
            continue;
          }
          j++;
          break;
        }
        j++;
      }
      push(sql.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '-' && sql[i + 1] === '-') {
      const end = sql.indexOf('\n', i);
      const comment = end === -1 ? sql.slice(i) : sql.slice(i, end);
      push(comment.trimEnd());
      pendingSpace = true;
      i = end === -1 ? sql.length : end;
      continue;
    }
    if (ch === '/' && sql[i + 1] === '*') {
      const end = sql.indexOf('*/', i + 2);
      const stop = end === -1 ? sql.length : end + 2;
      push(sql.slice(i, stop));
      pendingSpace = true;
      i = stop;
      continue;
    }
    push(ch);
    i++;
  }
  return out.trim();
}
