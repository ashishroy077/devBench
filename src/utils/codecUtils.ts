export type CodecMode = 'base64' | 'url' | 'escape';
export type CodecDirection = 'encode' | 'decode';

export interface QueryParamEntry {
  key: string;
  value: string;
}

export interface CodecResult {
  valid: boolean;
  output: string;
  error?: string;
  queryParams?: QueryParamEntry[];
}

export function encodeBase64Utf8(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  if (!urlSafe) return b64;
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBase64Utf8(input: string, urlSafe = false): string {
  const trimmed = input.trim().replace(/\s+/g, '');
  if (trimmed === '') return '';
  let normalized = urlSafe ? trimmed.replace(/-/g, '+').replace(/_/g, '/') : trimmed;
  // Also tolerate url-safe characters even if toggle wasn't clicked
  normalized = normalized.replace(/-/g, '+').replace(/_/g, '/');
  const pad = (4 - (normalized.length % 4)) % 4;
  normalized += '='.repeat(pad);

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function parseQueryParams(raw: string): QueryParamEntry[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  let query = trimmed;
  const qIdx = trimmed.indexOf('?');
  if (qIdx !== -1) {
    query = trimmed.slice(qIdx + 1);
  } else if (!trimmed.includes('=')) {
    return [];
  }
  const hashIdx = query.indexOf('#');
  if (hashIdx !== -1) {
    query = query.slice(0, hashIdx);
  }
  if (!query) return [];

  const params = new URLSearchParams(query);
  const entries: QueryParamEntry[] = [];
  params.forEach((value, key) => {
    entries.push({ key, value });
  });
  return entries;
}

export function runCodec(
  input: string,
  mode: CodecMode,
  direction: CodecDirection,
  options: { urlSafeBase64?: boolean; fullUri?: boolean } = {}
): CodecResult {
  try {
    if (mode === 'base64') {
      const output =
        direction === 'encode'
          ? encodeBase64Utf8(input, Boolean(options.urlSafeBase64))
          : decodeBase64Utf8(input, Boolean(options.urlSafeBase64));
      return { valid: true, output };
    }

    if (mode === 'url') {
      const output =
        direction === 'encode'
          ? options.fullUri
            ? encodeURI(input)
            : encodeURIComponent(input)
          : options.fullUri
            ? decodeURI(input)
            : decodeURIComponent(input);
      const queryParams = parseQueryParams(direction === 'decode' ? input : output);
      return { valid: true, output, queryParams };
    }

    // String escape / unescape (JSON-compatible string escaping)
    if (direction === 'encode') {
      const quoted = JSON.stringify(input);
      return { valid: true, output: quoted.slice(1, -1) };
    } else {
      const wrapped =
        input.startsWith('"') && input.endsWith('"') && input.length >= 2
          ? input
          : `"${input.replace(/(?<!\\)"/g, '\\"')}"`;
      const unescaped = JSON.parse(wrapped) as string;
      return { valid: true, output: unescaped };
    }
  } catch (err) {
    return {
      valid: false,
      output: '',
      error: err instanceof Error ? err.message : 'Conversion failed',
    };
  }
}
