export interface JwtClaimInfo {
  key: string;
  label: string;
  value: string;
  formattedDate?: string;
}

export interface JwtDecodeResult {
  valid: boolean;
  error?: string;
  parts: {
    headerRaw: string;
    payloadRaw: string;
    signatureRaw: string;
  };
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  headerJson: string;
  payloadJson: string;
  algorithm: string;
  status: 'valid-time' | 'expired' | 'not-yet-valid' | 'no-exp' | 'invalid';
  statusDetail: string;
  claims: JwtClaimInfo[];
}

function base64UrlToUint8Array(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson(segment: string): Record<string, unknown> {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Segment is not a JSON object');
  }
  return parsed as Record<string, unknown>;
}

function formatRelativeSeconds(diffSeconds: number): string {
  const abs = Math.abs(Math.round(diffSeconds));
  const suffix = diffSeconds >= 0 ? 'from now' : 'ago';
  if (abs < 60) return `${abs}s ${suffix}`;
  const mins = Math.floor(abs / 60);
  if (mins < 60) return `${mins}m ${abs % 60}s ${suffix}`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h ${mins % 60}m ${suffix}`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h ${suffix}`;
}

export function decodeJwt(rawToken: string, nowSeconds = Math.floor(Date.now() / 1000)): JwtDecodeResult {
  const trimmed = rawToken.trim().replace(/^Bearer\s+/i, '');
  const emptyParts = { headerRaw: '', payloadRaw: '', signatureRaw: '' };

  if (!trimmed) {
    return {
      valid: false,
      error: 'Paste a JWT token (header.payload.signature) to decode.',
      parts: emptyParts,
      headerJson: '',
      payloadJson: '',
      algorithm: '—',
      status: 'invalid',
      statusDetail: 'Empty token',
      claims: [],
    };
  }

  const segments = trimmed.split('.');
  if (segments.length !== 3) {
    return {
      valid: false,
      error: `Expected 3 dot-separated segments, found ${segments.length}.`,
      parts: {
        headerRaw: segments[0] ?? '',
        payloadRaw: segments[1] ?? '',
        signatureRaw: segments[2] ?? '',
      },
      headerJson: '',
      payloadJson: '',
      algorithm: '—',
      status: 'invalid',
      statusDetail: 'Malformed structure',
      claims: [],
    };
  }

  const [headerRaw, payloadRaw, signatureRaw] = segments;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;

  try {
    header = decodeBase64UrlJson(headerRaw);
  } catch (err) {
    return {
      valid: false,
      error: `Invalid JWT header: ${err instanceof Error ? err.message : 'decode error'}`,
      parts: { headerRaw, payloadRaw, signatureRaw },
      headerJson: '',
      payloadJson: '',
      algorithm: '—',
      status: 'invalid',
      statusDetail: 'Header decode failed',
      claims: [],
    };
  }

  try {
    payload = decodeBase64UrlJson(payloadRaw);
  } catch (err) {
    return {
      valid: false,
      error: `Invalid JWT payload: ${err instanceof Error ? err.message : 'decode error'}`,
      parts: { headerRaw, payloadRaw, signatureRaw },
      header,
      headerJson: JSON.stringify(header, null, 2),
      payloadJson: '',
      algorithm: typeof header.alg === 'string' ? header.alg : '—',
      status: 'invalid',
      statusDetail: 'Payload decode failed',
      claims: [],
    };
  }

  const algorithm = typeof header.alg === 'string' ? header.alg : 'none';
  const claims: JwtClaimInfo[] = [];

  const standardLabels: Record<string, string> = {
    iss: 'Issuer',
    sub: 'Subject',
    aud: 'Audience',
    jti: 'JWT ID',
    iat: 'Issued At',
    nbf: 'Not Before',
    exp: 'Expires At',
  };

  for (const key of ['iss', 'sub', 'aud', 'jti', 'iat', 'nbf', 'exp']) {
    if (key in payload) {
      const val = payload[key];
      let formattedDate: string | undefined;
      if ((key === 'iat' || key === 'nbf' || key === 'exp') && typeof val === 'number') {
        formattedDate = new Date(val * 1000).toISOString();
      }
      claims.push({
        key,
        label: standardLabels[key],
        value: typeof val === 'string' ? val : JSON.stringify(val),
        formattedDate,
      });
    }
  }

  let status: JwtDecodeResult['status'] = 'no-exp';
  let statusDetail = 'No exp claim present';

  const nbf = typeof payload.nbf === 'number' ? payload.nbf : undefined;
  const exp = typeof payload.exp === 'number' ? payload.exp : undefined;

  if (nbf !== undefined && nowSeconds < nbf) {
    status = 'not-yet-valid';
    statusDetail = `Not valid until (${formatRelativeSeconds(nbf - nowSeconds)})`;
  } else if (exp !== undefined) {
    if (nowSeconds >= exp) {
      status = 'expired';
      statusDetail = `Expired ${formatRelativeSeconds(exp - nowSeconds)}`;
    } else {
      status = 'valid-time';
      statusDetail = `Active · expires ${formatRelativeSeconds(exp - nowSeconds)}`;
    }
  }

  return {
    valid: true,
    parts: { headerRaw, payloadRaw, signatureRaw },
    header,
    payload,
    headerJson: JSON.stringify(header, null, 2),
    payloadJson: JSON.stringify(payload, null, 2),
    algorithm,
    status,
    statusDetail,
    claims,
  };
}

const HMAC_ALG_MAP: Record<string, 'SHA-256' | 'SHA-384' | 'SHA-512'> = {
  HS256: 'SHA-256',
  HS384: 'SHA-384',
  HS512: 'SHA-512',
};

export async function verifyJwtHmac(
  rawToken: string,
  secret: string
): Promise<{ supported: boolean; valid: boolean; reason: string }> {
  const decoded = decodeJwt(rawToken);
  if (!decoded.valid) {
    return { supported: false, valid: false, reason: 'Token syntax is invalid.' };
  }

  const hashName = HMAC_ALG_MAP[decoded.algorithm];
  if (!hashName) {
    return {
      supported: false,
      valid: false,
      reason: `Local HMAC verification supports HS256/HS384/HS512 (token uses ${decoded.algorithm}).`,
    };
  }

  if (!secret) {
    return { supported: true, valid: false, reason: 'Enter an HMAC secret to verify.' };
  }

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: hashName },
      false,
      ['verify']
    );
    const signingInput = encoder.encode(
      `${decoded.parts.headerRaw}.${decoded.parts.payloadRaw}`
    );
    const sigBytes = base64UrlToUint8Array(decoded.parts.signatureRaw);
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);
    const ok = await crypto.subtle.verify('HMAC', key, sigCopy, signingInput);
    return {
      supported: true,
      valid: ok,
      reason: ok ? `Valid ${decoded.algorithm} signature.` : `Invalid ${decoded.algorithm} signature.`,
    };
  } catch (err) {
    return {
      supported: true,
      valid: false,
      reason: err instanceof Error ? err.message : 'Verification failed.',
    };
  }
}
