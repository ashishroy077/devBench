import { parse as parseTomlLib, stringify as stringifyTomlLib } from 'smol-toml';

export interface TomlResult {
  ok: boolean;
  value?: unknown;
  json?: string;
  toml?: string;
  error?: { message: string; line?: number; column?: number };
}

function toPlain(value: unknown): unknown {
  // smol-toml returns null-prototype objects and TomlDate instances;
  // normalize so JSON.stringify shows plain data.
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, toPlain(v)])
    );
  }
  return value;
}

export function parseToml(text: string): TomlResult {
  if (!text.trim()) return { ok: true, value: {}, json: '{}' };
  try {
    const value = toPlain(parseTomlLib(text));
    return { ok: true, value, json: JSON.stringify(value, null, 2) };
  } catch (err) {
    const e = err as Error & { line?: number; column?: number };
    return {
      ok: false,
      error: {
        message: e.message.split('\n')[0].replace(/^Invalid TOML document:\s*/i, ''),
        line: typeof e.line === 'number' ? e.line : undefined,
        column: typeof e.column === 'number' ? e.column : undefined,
      },
    };
  }
}

export function jsonToToml(jsonText: string): TomlResult {
  if (!jsonText.trim()) return { ok: true, toml: '' };
  let value: unknown;
  try {
    value = JSON.parse(jsonText);
  } catch (err) {
    return { ok: false, error: { message: `Invalid JSON: ${(err as Error).message}` } };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {
      ok: false,
      error: { message: 'TOML documents are tables — the JSON root must be an object.' },
    };
  }
  try {
    return { ok: true, value, toml: stringifyTomlLib(value as Record<string, unknown>) };
  } catch (err) {
    return { ok: false, error: { message: (err as Error).message } };
  }
}

export interface EnvEntry {
  key: string;
  value: string;
  line: number;
}

export interface EnvResult {
  entries: EnvEntry[];
  values: Record<string, string>;
  errors: { line: number; message: string }[];
  warnings: { line: number; message: string }[];
}

const KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function parseEnv(text: string): EnvResult {
  const entries: EnvEntry[] = [];
  const values: Record<string, string> = {};
  const errors: EnvResult['errors'] = [];
  const warnings: EnvResult['warnings'] = [];
  const seen = new Map<string, number>();

  text.split(/\r?\n/).forEach((rawLine, idx) => {
    const lineNo = idx + 1;
    let line = rawLine.trim();
    if (!line || line.startsWith('#')) return;
    if (line.startsWith('export ')) line = line.slice('export '.length).trimStart();

    const eq = line.indexOf('=');
    if (eq === -1) {
      errors.push({ line: lineNo, message: `No "=" found: "${rawLine.trim()}"` });
      return;
    }
    const key = line.slice(0, eq).trim();
    let rest = line.slice(eq + 1).trim();

    if (!KEY_RE.test(key)) {
      errors.push({
        line: lineNo,
        message: `Invalid key "${key}" — use letters, digits and underscores, not starting with a digit.`,
      });
      return;
    }

    let value: string;
    if (rest.startsWith('"')) {
      const match = rest.match(/^"((?:\\.|[^"\\])*)"\s*(#.*)?$/);
      if (!match) {
        errors.push({ line: lineNo, message: `Unterminated double-quoted value for ${key}.` });
        return;
      }
      value = match[1].replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t')
        .replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    } else if (rest.startsWith("'")) {
      const match = rest.match(/^'([^']*)'\s*(#.*)?$/);
      if (!match) {
        errors.push({ line: lineNo, message: `Unterminated single-quoted value for ${key}.` });
        return;
      }
      value = match[1]; // single quotes: literal, no escape processing
    } else {
      // Unquoted: an inline comment starts at whitespace + '#'.
      const commentAt = rest.search(/\s#/);
      if (commentAt !== -1) rest = rest.slice(0, commentAt).trimEnd();
      value = rest;
      if (/\s/.test(value)) {
        warnings.push({
          line: lineNo,
          message: `${key} has spaces in an unquoted value — most loaders keep them, but quoting is safer.`,
        });
      }
    }

    if (seen.has(key)) {
      warnings.push({
        line: lineNo,
        message: `Duplicate key ${key} (first set on line ${seen.get(key)}) — later value wins in most loaders.`,
      });
    }
    seen.set(key, lineNo);
    entries.push({ key, value, line: lineNo });
    values[key] = value;
  });

  return { entries, values, errors, warnings };
}

export function maskEnvValues(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.keys(values).map((k) => [k, '••••••••']));
}
