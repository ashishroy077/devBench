import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';

export const SHARE_PARAM_KEY = 's';
export const SAFE_URL_LENGTH = 8000;
export const MAX_URL_LENGTH = 32000;

export interface ShareBuildResult {
  encoded: string;
  url: string;
  length: number;
  isWarning: boolean;
  isTooLarge: boolean;
}

export function encodeStateToShareUrl<T extends Record<string, unknown>>(
  routePath: string,
  state: T,
  originAndBase?: string
): ShareBuildResult {
  const json = JSON.stringify(state);
  const encoded = compressToEncodedURIComponent(json);
  const base =
    originAndBase ??
    `${window.location.origin}${window.location.pathname}`;
  const normalizedPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const url = `${base}#${normalizedPath}?${SHARE_PARAM_KEY}=${encoded}`;
  const length = url.length;

  return {
    encoded,
    url,
    length,
    isWarning: length > SAFE_URL_LENGTH && length <= MAX_URL_LENGTH,
    isTooLarge: length > MAX_URL_LENGTH,
  };
}

export function decodeStateFromEncoded<T>(encoded: string | null): T | null {
  if (!encoded) return null;
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as T;
  } catch {
    return null;
  }
}
