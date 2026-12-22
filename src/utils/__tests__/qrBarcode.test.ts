import { describe, expect, it } from 'vitest';
import {
  buildQrPayload,
  computeEan13CheckDigit,
  computeUpcACheckDigit,
  escapeWifiField,
  getContrastRatio,
  validateBarcodeInput,
  type QrPayloadInput,
} from '../qrBarcodeUtils';

const baseQr: QrPayloadInput = {
  type: 'url',
  url: 'https://devbench.cv',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  vcardName: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardOrg: '',
  vcardWebsite: '',
  emailAddress: '',
  emailSubject: '',
  emailBody: '',
  smsPhone: '',
  smsMessage: '',
  phoneNumber: '',
};

describe('qrBarcodeUtils', () => {
  it('escapes special characters per WiFi QR spec', () => {
    expect(escapeWifiField('a;b:c,d"e\\f')).toBe('a\\;b\\:c\\,d\\"e\\\\f');
    const payload = buildQrPayload({
      ...baseQr,
      type: 'wifi',
      wifiSsid: 'Home;WiFi',
      wifiPassword: 'pass:word,1',
      wifiEncryption: 'WPA',
      wifiHidden: true,
    });
    expect(payload).toBe('WIFI:T:WPA;S:Home\\;WiFi;P:pass\\:word\\,1;H:true;;');
  });

  it('builds open WiFi payload without password field', () => {
    const payload = buildQrPayload({
      ...baseQr,
      type: 'wifi',
      wifiSsid: 'Guest',
      wifiPassword: 'ignored',
      wifiEncryption: 'nopass',
      wifiHidden: false,
    });
    expect(payload).toBe('WIFI:T:nopass;S:Guest;;');
  });

  it('builds vCard 3.0 payload', () => {
    const payload = buildQrPayload({
      ...baseQr,
      type: 'vcard',
      vcardName: 'Ada Lovelace',
      vcardOrg: 'Analytical Engine',
      vcardPhone: '+15550100',
      vcardEmail: 'ada@example.com',
      vcardWebsite: 'https://example.com',
    });
    expect(payload).toContain('BEGIN:VCARD');
    expect(payload).toContain('VERSION:3.0');
    expect(payload).toContain('N:Lovelace;Ada;;;');
    expect(payload).toContain('FN:Ada Lovelace');
    expect(payload).toContain('END:VCARD');
  });

  it('builds mailto payload with optional subject and body', () => {
    const payload = buildQrPayload({
      ...baseQr,
      type: 'email',
      emailAddress: 'contact@devbench.cv',
      emailSubject: 'Hello',
      emailBody: 'Quick note',
    });
    expect(payload).toBe('mailto:contact@devbench.cv?subject=Hello&body=Quick+note');
  });

  it('computes contrast ratio accurately', () => {
    expect(getContrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(getContrastRatio('#777777', '#888888')!).toBeLessThan(2);
  });

  it('validates EAN-13 check digits and reports mismatches', () => {
    expect(computeEan13CheckDigit('590123412345')).toBe('7');
    expect(validateBarcodeInput('EAN13', '590123412345')).toMatchObject({
      valid: true,
      value: '5901234123457',
      checkDigit: '7',
    });
    expect(validateBarcodeInput('EAN13', '5901234123457')).toMatchObject({
      valid: true,
      value: '5901234123457',
    });
    const bad = validateBarcodeInput('EAN13', '5901234123459');
    expect(bad.valid).toBe(false);
    expect(bad.error).toContain('expected 7');
  });

  it('validates UPC-A check digits and reports mismatches', () => {
    expect(computeUpcACheckDigit('03600029145')).toBe('2');
    expect(validateBarcodeInput('UPC', '03600029145')).toMatchObject({
      valid: true,
      value: '036000291452',
      checkDigit: '2',
    });
    expect(validateBarcodeInput('UPC', '036000291459').valid).toBe(false);
  });

  it('validates Code 128, Code 39, ITF-14, and empty inputs', () => {
    expect(validateBarcodeInput('CODE128', '').empty).toBe(true);
    expect(validateBarcodeInput('CODE128', 'DEVBENCH-2026').valid).toBe(true);
    expect(validateBarcodeInput('CODE128', 'emoji 😀').valid).toBe(false);
    expect(validateBarcodeInput('CODE39', 'item-42')).toMatchObject({
      valid: true,
      value: 'ITEM-42',
    });
    expect(validateBarcodeInput('ITF14', '1001234567890').valid).toBe(true);
  });
});
