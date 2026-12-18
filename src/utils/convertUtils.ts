import { parseDocument, stringify } from 'yaml';
import type { SyntaxErrorInfo } from '../types/tools';
import { extractJsonError } from './jsonUtils';

export type DataFormat = 'json' | 'yaml' | 'csv';

export interface ConvertResult {
  valid: boolean;
  output: string;
  error?: SyntaxErrorInfo;
  note?: string;
}

export function parseCsv(input: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Unterminated quoted field in CSV');
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => !(r.length === 1 && r[0] === ''));
  if (nonEmpty.length === 0) return [];
  const headers = nonEmpty[0].map((h, idx) => h.trim() || `column_${idx + 1}`);

  return nonEmpty.slice(1).map((vals) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      obj[header] = vals[idx] ?? '';
    });
    return obj;
  });
}

function flattenObject(
  value: unknown,
  prefix = '',
  out: Record<string, string> = {}
): Record<string, string> {
  if (value === null || value === undefined) {
    if (prefix) out[prefix] = '';
    return out;
  }
  if (typeof value !== 'object') {
    if (prefix) out[prefix] = String(value);
    return out;
  }
  if (Array.isArray(value)) {
    if (prefix) out[prefix] = JSON.stringify(value);
    return out;
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flattenObject(v, nextKey, out);
    } else if (Array.isArray(v)) {
      out[nextKey] = JSON.stringify(v);
    } else {
      out[nextKey] = v === undefined || v === null ? '' : String(v);
    }
  }
  return out;
}

function escapeCsvCell(val: string): string {
  if (/[",\n\r]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function toCsv(data: unknown): { csv: string; note?: string } {
  const items = Array.isArray(data) ? data : [data];
  if (items.length === 0) return { csv: '' };

  const flattened = items.map((item) =>
    item !== null && typeof item === 'object'
      ? flattenObject(item)
      : { value: item === null || item === undefined ? '' : String(item) }
  );

  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of flattened) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...flattened.map((row) => headers.map((h) => escapeCsvCell(row[h] ?? '')).join(',')),
  ];

  return {
    csv: lines.join('\n'),
    note: Array.isArray(data) ? undefined : 'Wrapped single object as 1-row CSV',
  };
}

export function convertFormat(
  input: string,
  from: DataFormat,
  to: DataFormat,
  options: { indent?: 2 | 4; minify?: boolean } = {}
): ConvertResult {
  if (input.trim() === '') {
    return {
      valid: false,
      output: '',
      error: { message: `Input ${from.toUpperCase()} is empty.`, line: 1, column: 1 },
    };
  }

  let parsed: unknown;

  if (from === 'json') {
    try {
      parsed = JSON.parse(input);
    } catch (err) {
      return { valid: false, output: '', error: extractJsonError(input, err) };
    }
  } else if (from === 'yaml') {
    const doc = parseDocument(input, { prettyErrors: true });
    if (doc.errors.length > 0) {
      const err = doc.errors[0];
      const pos = err.linePos?.[0];
      return {
        valid: false,
        output: '',
        error: {
          message: err.message.split('\n')[0] || 'Invalid YAML syntax',
          line: pos?.line ?? 1,
          column: pos?.col ?? 1,
        },
      };
    }
    parsed = doc.toJS();
  } else {
    try {
      parsed = parseCsv(input);
    } catch (err) {
      return {
        valid: false,
        output: '',
        error: {
          message: err instanceof Error ? err.message : 'Invalid CSV',
          line: 1,
          column: 1,
        },
      };
    }
  }

  const indent = options.indent ?? 2;

  if (to === 'json') {
    return {
      valid: true,
      output: JSON.stringify(parsed, null, options.minify ? undefined : indent),
    };
  }

  if (to === 'yaml') {
    return {
      valid: true,
      output: stringify(parsed, { indent }),
    };
  }

  const { csv, note } = toCsv(parsed);
  return { valid: true, output: csv, note };
}
