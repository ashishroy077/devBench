export type QrType = 'url' | 'text' | 'wifi' | 'vcard' | 'email' | 'sms' | 'phone';
export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';
export type QrSize = 256 | 512 | 1024;
export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export interface QrPayloadInput {
  type: QrType;
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: WifiEncryption;
  wifiHidden: boolean;
  vcardName: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardOrg: string;
  vcardWebsite: string;
  emailAddress: string;
  emailSubject: string;
  emailBody: string;
  smsPhone: string;
  smsMessage: string;
  phoneNumber: string;
}

/**
 * Escapes special characters per the WiFi QR code specification: \, ;, ,, :, "
 */
export function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function escapeVcardField(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildQrPayload(input: QrPayloadInput): string {
  switch (input.type) {
    case 'url':
      return input.url.trim();
    case 'text':
      return input.text;
    case 'wifi': {
      const ssid = input.wifiSsid.trim();
      if (!ssid) return '';
      const enc = input.wifiEncryption;
      const parts = [`T:${enc}`, `S:${escapeWifiField(ssid)}`];
      if (enc !== 'nopass' && input.wifiPassword) {
        parts.push(`P:${escapeWifiField(input.wifiPassword)}`);
      }
      if (input.wifiHidden) {
        parts.push('H:true');
      }
      return `WIFI:${parts.join(';')};;`;
    }
    case 'vcard': {
      const name = input.vcardName.trim();
      const phone = input.vcardPhone.trim();
      const email = input.vcardEmail.trim();
      const org = input.vcardOrg.trim();
      const website = input.vcardWebsite.trim();
      if (!name && !phone && !email && !org && !website) return '';
      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      if (name) {
        const nameParts = name.split(/\s+/);
        const first = nameParts[0] || '';
        const last = nameParts.slice(1).join(' ');
        lines.push(`N:${escapeVcardField(last)};${escapeVcardField(first)};;;`);
        lines.push(`FN:${escapeVcardField(name)}`);
      }
      if (org) lines.push(`ORG:${escapeVcardField(org)}`);
      if (phone) lines.push(`TEL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (website) lines.push(`URL:${website}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'email': {
      const addr = input.emailAddress.trim();
      if (!addr) return '';
      const params = new URLSearchParams();
      if (input.emailSubject.trim()) params.set('subject', input.emailSubject.trim());
      if (input.emailBody.trim()) params.set('body', input.emailBody.trim());
      const query = params.toString();
      return query ? `mailto:${addr}?${query}` : `mailto:${addr}`;
    }
    case 'sms': {
      const phone = input.smsPhone.trim();
      if (!phone) return '';
      return input.smsMessage ? `SMSTO:${phone}:${input.smsMessage}` : `SMSTO:${phone}`;
    }
    case 'phone': {
      const num = input.phoneNumber.trim();
      return num ? `tel:${num}` : '';
    }
  }
}

/**
 * Approximate maximum UTF-8 byte capacity for QR Code Version 40 by error correction level.
 */
export const QR_MAX_BYTES: Record<QrErrorCorrection, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14';

export interface BarcodeValidation {
  valid: boolean;
  empty?: boolean;
  value: string;
  checkDigit?: string;
  error?: string;
  hint?: string;
}

/**
 * GS1 Mod-10 check digit for EAN-13 (12 digits), UPC-A (11 digits), or ITF-14 (13 digits).
 */
export function computeGs1CheckDigit(digits: string): string {
  let sum = 0;
  // Walk right-to-left: rightmost payload digit gets weight 3, alternating 3, 1, 3, 1...
  for (let i = 0; i < digits.length; i += 1) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return String((10 - (sum % 10)) % 10);
}

export function computeEan13CheckDigit(digits12: string): string {
  return computeGs1CheckDigit(digits12);
}

export function computeUpcACheckDigit(digits11: string): string {
  return computeGs1CheckDigit(digits11);
}

export function validateBarcodeInput(format: BarcodeFormat, raw: string): BarcodeValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, empty: true, value: '' };
  }

  switch (format) {
    case 'CODE128': {
      // Printable ASCII (32..126)
      if (!/^[\x20-\x7E]+$/.test(trimmed)) {
        return {
          valid: false,
          value: '',
          error: 'Code 128 supports standard printable ASCII characters only.',
        };
      }
      return { valid: true, value: trimmed };
    }

    case 'EAN13': {
      if (!/^\d+$/.test(trimmed)) {
        return { valid: false, value: '', error: 'EAN-13 accepts digits (0–9) only.' };
      }
      if (trimmed.length === 12) {
        const check = computeEan13CheckDigit(trimmed);
        return {
          valid: true,
          value: `${trimmed}${check}`,
          checkDigit: check,
          hint: `Check digit calculated: ${check} → ${trimmed}${check}`,
        };
      }
      if (trimmed.length === 13) {
        const base = trimmed.slice(0, 12);
        const given = trimmed[12];
        const expected = computeEan13CheckDigit(base);
        if (given !== expected) {
          return {
            valid: false,
            value: '',
            checkDigit: expected,
            error: `Invalid EAN-13 check digit: got ${given}, expected ${expected} (${base}${expected}).`,
          };
        }
        return {
          valid: true,
          value: trimmed,
          checkDigit: expected,
          hint: `Check digit verified: ${expected}`,
        };
      }
      return {
        valid: false,
        value: '',
        error: 'EAN-13 needs exactly 12 digits (check digit auto-calculated) or 13 digits with a valid check digit.',
      };
    }

    case 'UPC': {
      if (!/^\d+$/.test(trimmed)) {
        return { valid: false, value: '', error: 'UPC-A accepts digits (0–9) only.' };
      }
      if (trimmed.length === 11) {
        const check = computeUpcACheckDigit(trimmed);
        return {
          valid: true,
          value: `${trimmed}${check}`,
          checkDigit: check,
          hint: `Check digit calculated: ${check} → ${trimmed}${check}`,
        };
      }
      if (trimmed.length === 12) {
        const base = trimmed.slice(0, 11);
        const given = trimmed[11];
        const expected = computeUpcACheckDigit(base);
        if (given !== expected) {
          return {
            valid: false,
            value: '',
            checkDigit: expected,
            error: `Invalid UPC-A check digit: got ${given}, expected ${expected} (${base}${expected}).`,
          };
        }
        return {
          valid: true,
          value: trimmed,
          checkDigit: expected,
          hint: `Check digit verified: ${expected}`,
        };
      }
      return {
        valid: false,
        value: '',
        error: 'UPC-A needs exactly 11 digits (check digit auto-calculated) or 12 digits with a valid check digit.',
      };
    }

    case 'CODE39': {
      const upper = trimmed.toUpperCase();
      if (!/^[0-9A-Z\-. $/+%]+$/.test(upper)) {
        return {
          valid: false,
          value: '',
          error: 'Code 39 allows 0–9, A–Z, space, and - . $ / + % only.',
        };
      }
      return {
        valid: true,
        value: upper,
        hint: trimmed !== upper ? `Normalized to uppercase: ${upper}` : undefined,
      };
    }

    case 'ITF14': {
      if (!/^\d+$/.test(trimmed)) {
        return { valid: false, value: '', error: 'ITF-14 accepts digits (0–9) only.' };
      }
      if (trimmed.length === 13) {
        const check = computeGs1CheckDigit(trimmed);
        return {
          valid: true,
          value: `${trimmed}${check}`,
          checkDigit: check,
          hint: `Check digit calculated: ${check} → ${trimmed}${check}`,
        };
      }
      if (trimmed.length === 14) {
        const base = trimmed.slice(0, 13);
        const given = trimmed[13];
        const expected = computeGs1CheckDigit(base);
        if (given !== expected) {
          return {
            valid: false,
            value: '',
            checkDigit: expected,
            error: `Invalid ITF-14 check digit: got ${given}, expected ${expected} (${base}${expected}).`,
          };
        }
        return {
          valid: true,
          value: trimmed,
          checkDigit: expected,
          hint: `Check digit verified: ${expected}`,
        };
      }
      return {
        valid: false,
        value: '',
        error: 'ITF-14 needs exactly 13 digits (check digit auto-calculated) or 14 digits with a valid check digit.',
      };
    }
  }
}
