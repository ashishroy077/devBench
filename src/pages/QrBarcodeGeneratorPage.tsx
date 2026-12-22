import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  QrCode,
  ScanBarcode,
  ShieldCheck,
} from 'lucide-react';
import {
  QR_MAX_BYTES,
  buildQrPayload,
  getContrastRatio,
  validateBarcodeInput,
  type BarcodeFormat,
  type QrErrorCorrection,
  type QrSize,
  type QrType,
  type WifiEncryption,
} from '../utils/qrBarcodeUtils';

type GeneratorTab = 'qr' | 'barcode';

const QR_TYPE_OPTIONS: { id: QrType; label: string }[] = [
  { id: 'url', label: 'URL' },
  { id: 'text', label: 'Text' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'vcard', label: 'vCard' },
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'phone', label: 'Phone' },
];

const BARCODE_FORMATS: { id: BarcodeFormat; label: string; placeholder: string; hint: string }[] = [
  { id: 'CODE128', label: 'Code 128', placeholder: 'DEVBENCH-2026', hint: 'Any printable ASCII text' },
  { id: 'EAN13', label: 'EAN-13', placeholder: '590123412345', hint: '12 digits (check digit auto-added) or 13' },
  { id: 'UPC', label: 'UPC-A', placeholder: '03600029145', hint: '11 digits (check digit auto-added) or 12' },
  { id: 'CODE39', label: 'Code 39', placeholder: 'ITEM-42', hint: '0–9, A–Z, space, - . $ / + %' },
  { id: 'ITF14', label: 'ITF-14', placeholder: '1001234567890', hint: '13 digits (check digit auto-added) or 14' },
];

const inputClass =
  'w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white';
const labelClass = 'block text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-1';

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function downloadBlob(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const QrBarcodeGeneratorPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<GeneratorTab>('qr');

  // QR state
  const [qrType, setQrType] = useState<QrType>('url');
  const [url, setUrl] = useState('https://devbench.cv');
  const [text, setText] = useState('');
  const [wifiSsid, setWifiSsid] = useState('HomeWiFi');
  const [wifiPassword, setWifiPassword] = useState('correct-horse-battery');
  const [wifiEncryption, setWifiEncryption] = useState<WifiEncryption>('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);
  const [vcardName, setVcardName] = useState('');
  const [vcardPhone, setVcardPhone] = useState('');
  const [vcardEmail, setVcardEmail] = useState('');
  const [vcardOrg, setVcardOrg] = useState('');
  const [vcardWebsite, setVcardWebsite] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [qrSize, setQrSize] = useState<QrSize>(512);
  const [qrEcc, setQrEcc] = useState<QrErrorCorrection>('M');
  const [qrFg, setQrFg] = useState('#111827');
  const [qrBg, setQrBg] = useState('#FFFFFF');
  const [qrMargin, setQrMargin] = useState(4);
  const [qrSvg, setQrSvg] = useState('');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<'none' | 'qr' | 'barcode'>('none');

  // Barcode state
  const [bcFormat, setBcFormat] = useState<BarcodeFormat>('CODE128');
  const [bcInput, setBcInput] = useState('DEVBENCH-2026');
  const [bcHeight, setBcHeight] = useState(80);
  const [bcWidth, setBcWidth] = useState(2);
  const [bcShowText, setBcShowText] = useState(true);
  const [bcFontSize, setBcFontSize] = useState(14);
  const [bcRenderError, setBcRenderError] = useState<string | null>(null);
  const barcodeSvgRef = useRef<SVGSVGElement | null>(null);

  const qrPayload = useMemo(
    () =>
      buildQrPayload({
        type: qrType,
        url,
        text,
        wifiSsid,
        wifiPassword,
        wifiEncryption,
        wifiHidden,
        vcardName,
        vcardPhone,
        vcardEmail,
        vcardOrg,
        vcardWebsite,
        emailAddress,
        emailSubject,
        emailBody,
        smsPhone,
        smsMessage,
        phoneNumber,
      }),
    [
      qrType,
      url,
      text,
      wifiSsid,
      wifiPassword,
      wifiEncryption,
      wifiHidden,
      vcardName,
      vcardPhone,
      vcardEmail,
      vcardOrg,
      vcardWebsite,
      emailAddress,
      emailSubject,
      emailBody,
      smsPhone,
      smsMessage,
      phoneNumber,
    ]
  );

  const qrByteLength = useMemo(
    () => new TextEncoder().encode(qrPayload).length,
    [qrPayload]
  );
  const qrTooLong = qrByteLength > QR_MAX_BYTES[qrEcc];

  const contrastRatio = useMemo(() => getContrastRatio(qrFg, qrBg), [qrFg, qrBg]);
  const lowContrast = contrastRatio !== null && contrastRatio < 3;

  // Render QR code (SVG + PNG Data URL) locally
  useEffect(() => {
    let cancelled = false;

    if (!qrPayload) {
      setQrSvg('');
      setQrPngUrl('');
      setQrError(null);
      return;
    }

    if (qrTooLong) {
      setQrSvg('');
      setQrPngUrl('');
      setQrError(
        `Content is ${qrByteLength} bytes, which exceeds the ~${QR_MAX_BYTES[qrEcc]}-byte limit for error correction ${qrEcc}. Shorten the content or lower error correction (e.g. L).`
      );
      return;
    }

    const opts = {
      errorCorrectionLevel: qrEcc,
      margin: qrMargin,
      width: qrSize,
      color: { dark: qrFg, light: qrBg },
    };

    Promise.all([
      QRCode.toString(qrPayload, { ...opts, type: 'svg' }),
      QRCode.toDataURL(qrPayload, opts),
    ])
      .then(([svg, dataUrl]) => {
        if (cancelled) return;
        setQrSvg(svg);
        setQrPngUrl(dataUrl);
        setQrError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setQrSvg('');
        setQrPngUrl('');
        const msg = err instanceof Error ? err.message : 'Unable to encode this input.';
        setQrError(
          `Could not generate QR code: ${msg} Try lowering the error correction level or shortening your input.`
        );
      });

    return () => {
      cancelled = true;
    };
  }, [qrPayload, qrSize, qrEcc, qrFg, qrBg, qrMargin, qrTooLong, qrByteLength]);

  // Barcode validation
  const bcValidation = useMemo(
    () => validateBarcodeInput(bcFormat, bcInput),
    [bcFormat, bcInput]
  );

  // Render barcode SVG locally
  useEffect(() => {
    if (activeTab !== 'barcode') return;
    const svg = barcodeSvgRef.current;
    if (!svg) return;

    if (!bcValidation.valid) {
      svg.innerHTML = '';
      setBcRenderError(null);
      return;
    }

    try {
      JsBarcode(svg, bcValidation.value, {
        format: bcFormat,
        width: bcWidth,
        height: bcHeight,
        displayValue: bcShowText,
        fontSize: bcFontSize,
        margin: 12,
        background: '#FFFFFF',
        lineColor: '#111827',
      });
      setBcRenderError(null);
    } catch (err: unknown) {
      svg.innerHTML = '';
      setBcRenderError(err instanceof Error ? err.message : 'Could not render barcode.');
    }
  }, [activeTab, bcFormat, bcValidation, bcHeight, bcWidth, bcShowText, bcFontSize]);

  const handleCopyQrImage = async () => {
    if (!qrPngUrl || !navigator.clipboard || typeof ClipboardItem === 'undefined') return;
    try {
      const res = await fetch(qrPngUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopiedState('qr');
      window.setTimeout(() => setCopiedState('none'), 1600);
    } catch {
      // Clipboard image write unsupported in some browsers
    }
  };

  const getBarcodeSvgMarkup = (): string => {
    const svg = barcodeSvgRef.current;
    if (!svg) return '';
    return new XMLSerializer().serializeToString(svg);
  };

  const renderBarcodePngBlob = async (): Promise<Blob | null> => {
    const markup = getBarcodeSvgMarkup();
    if (!markup) return null;
    return new Promise((resolve) => {
      const img = new Image();
      const svgBlob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(img.width, 300) * scale;
        canvas.height = Math.max(img.height, 120) * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => resolve(blob), 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  };

  const handleDownloadBarcodePng = async () => {
    const blob = await renderBarcodePngBlob();
    if (!blob) return;
    downloadBlob(blob, `barcode-${bcFormat.toLowerCase()}.png`, 'image/png');
  };

  const handleCopyBarcodeImage = async () => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return;
    const blob = await renderBarcodePngBlob();
    if (!blob) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopiedState('barcode');
      window.setTimeout(() => setCopiedState('none'), 1600);
    } catch {
      // Ignore unsupported clipboard image write
    }
  };

  const activeBcMeta = BARCODE_FORMATS.find((f) => f.id === bcFormat)!;
  const canCopyImage = typeof window !== 'undefined' && typeof ClipboardItem !== 'undefined';

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Client-Side · No Account · No Watermark · No Expiry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
            QR Code &amp; Barcode Generator
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF]">
            Generate QR codes and retail/logistics barcodes locally in your browser. Your data never leaves your device.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#E8ECF0] bg-white p-1 shadow-sm dark:border-[#22252A] dark:bg-[#151719] shrink-0"
          role="tablist"
          aria-label="Code generator mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'qr'}
            onClick={() => setActiveTab('qr')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'qr'
                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            QR Code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'barcode'}
            onClick={() => setActiveTab('barcode')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'barcode'
                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white'
            }`}
          >
            <ScanBarcode className="h-3.5 w-3.5" />
            Barcode
          </button>
        </div>
      </div>

      {/* Main Tool Workspace */}
      {activeTab === 'qr' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-4 rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                Content type
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QR_TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setQrType(opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      qrType === opt.id
                        ? 'bg-[#2AC984]/15 text-[#10844D] dark:text-[#2AC984] font-semibold'
                        : 'bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic inputs by QR type */}
            <div className="space-y-3 border-t border-[#F0F2F5] pt-4 dark:border-[#22252A]">
              {qrType === 'url' && (
                <div>
                  <label htmlFor="qr-url" className={labelClass}>
                    URL
                  </label>
                  <input
                    id="qr-url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>
              )}

              {qrType === 'text' && (
                <div>
                  <label htmlFor="qr-text" className={labelClass}>
                    Plain text
                  </label>
                  <textarea
                    id="qr-text"
                    rows={4}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter any text to encode..."
                    className={inputClass}
                  />
                </div>
              )}

              {qrType === 'wifi' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="wifi-ssid" className={labelClass}>
                      Network name (SSID)
                    </label>
                    <input
                      id="wifi-ssid"
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      placeholder="HomeWiFi"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="wifi-enc" className={labelClass}>
                      Encryption
                    </label>
                    <select
                      id="wifi-enc"
                      value={wifiEncryption}
                      onChange={(e) => setWifiEncryption(e.target.value as WifiEncryption)}
                      className={inputClass}
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None (open network)</option>
                    </select>
                  </div>
                  {wifiEncryption !== 'nopass' && (
                    <div className="sm:col-span-2">
                      <label htmlFor="wifi-pass" className={labelClass}>
                        Password (stays 100% local)
                      </label>
                      <input
                        id="wifi-pass"
                        type="text"
                        value={wifiPassword}
                        onChange={(e) => setWifiPassword(e.target.value)}
                        placeholder="Network password"
                        className={inputClass}
                      />
                    </div>
                  )}
                  <label className="inline-flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF] sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={wifiHidden}
                      onChange={(e) => setWifiHidden(e.target.checked)}
                      className="rounded accent-[#2AC984]"
                    />
                    Hidden network
                  </label>
                </div>
              )}

              {qrType === 'vcard' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="vc-name" className={labelClass}>
                      Full name
                    </label>
                    <input
                      id="vc-name"
                      type="text"
                      value={vcardName}
                      onChange={(e) => setVcardName(e.target.value)}
                      placeholder="Ada Lovelace"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="vc-org" className={labelClass}>
                      Organisation
                    </label>
                    <input
                      id="vc-org"
                      type="text"
                      value={vcardOrg}
                      onChange={(e) => setVcardOrg(e.target.value)}
                      placeholder="Acme Corp"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="vc-phone" className={labelClass}>
                      Phone
                    </label>
                    <input
                      id="vc-phone"
                      type="tel"
                      value={vcardPhone}
                      onChange={(e) => setVcardPhone(e.target.value)}
                      placeholder="+1 555 0100"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="vc-email" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="vc-email"
                      type="email"
                      value={vcardEmail}
                      onChange={(e) => setVcardEmail(e.target.value)}
                      placeholder="ada@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="vc-url" className={labelClass}>
                      Website
                    </label>
                    <input
                      id="vc-url"
                      type="url"
                      value={vcardWebsite}
                      onChange={(e) => setVcardWebsite(e.target.value)}
                      placeholder="https://example.com"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {qrType === 'email' && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="em-addr" className={labelClass}>
                      Email address
                    </label>
                    <input
                      id="em-addr"
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="hello@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="em-subj" className={labelClass}>
                      Subject (optional)
                    </label>
                    <input
                      id="em-subj"
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Quick question"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="em-body" className={labelClass}>
                      Body (optional)
                    </label>
                    <textarea
                      id="em-body"
                      rows={2}
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      placeholder="Hi..."
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {qrType === 'sms' && (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="sms-phone" className={labelClass}>
                      Phone number
                    </label>
                    <input
                      id="sms-phone"
                      type="tel"
                      value={smsPhone}
                      onChange={(e) => setSmsPhone(e.target.value)}
                      placeholder="+1 555 0100"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="sms-msg" className={labelClass}>
                      Message (optional)
                    </label>
                    <textarea
                      id="sms-msg"
                      rows={2}
                      value={smsMessage}
                      onChange={(e) => setSmsMessage(e.target.value)}
                      placeholder="Hey there"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {qrType === 'phone' && (
                <div>
                  <label htmlFor="tel-num" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="tel-num"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+1 555 0100"
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            {/* Payload preview & length */}
            {qrPayload && (
              <div className="rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 dark:border-[#24272C] dark:bg-[#101214]">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  <span>Encoded payload</span>
                  <span className={qrTooLong ? 'text-red-500' : 'font-mono'}>
                    {qrPayload.length} chars · {qrByteLength} / {QR_MAX_BYTES[qrEcc]} bytes
                  </span>
                </div>
                <code className="mt-1 block break-all font-mono text-[11px] text-[#111827] dark:text-[#E5E7EB]">
                  {qrPayload}
                </code>
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-2 gap-3 border-t border-[#F0F2F5] pt-4 sm:grid-cols-5 dark:border-[#22252A]">
              <div>
                <label htmlFor="qr-size" className={labelClass}>
                  PNG size
                </label>
                <select
                  id="qr-size"
                  value={qrSize}
                  onChange={(e) => setQrSize(Number(e.target.value) as QrSize)}
                  className={inputClass}
                >
                  <option value={256}>256 px</option>
                  <option value={512}>512 px</option>
                  <option value={1024}>1024 px</option>
                </select>
              </div>
              <div>
                <label htmlFor="qr-ecc" className={labelClass}>
                  Error corr.
                </label>
                <select
                  id="qr-ecc"
                  value={qrEcc}
                  onChange={(e) => setQrEcc(e.target.value as QrErrorCorrection)}
                  className={inputClass}
                >
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30%)</option>
                </select>
              </div>
              <div>
                <label htmlFor="qr-margin" className={labelClass}>
                  Margin ({qrMargin})
                </label>
                <input
                  id="qr-margin"
                  type="range"
                  min={0}
                  max={8}
                  value={qrMargin}
                  onChange={(e) => setQrMargin(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2AC984]"
                />
              </div>
              <div>
                <label htmlFor="qr-fg" className={labelClass}>
                  Foreground
                </label>
                <input
                  id="qr-fg"
                  type="color"
                  value={qrFg}
                  onChange={(e) => setQrFg(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-[#E8ECF0] bg-transparent p-0.5 dark:border-[#282B30]"
                />
              </div>
              <div>
                <label htmlFor="qr-bg" className={labelClass}>
                  Background
                </label>
                <input
                  id="qr-bg"
                  type="color"
                  value={qrBg}
                  onChange={(e) => setQrBg(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-[#E8ECF0] bg-transparent p-0.5 dark:border-[#282B30]"
                />
              </div>
            </div>

            {lowContrast && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Low contrast ({contrastRatio?.toFixed(1)}:1). Foreground and background colours may be too similar for phone cameras to scan reliably — dark on white works best.
                </span>
              </div>
            )}

            {qrError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-300/60 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{qrError}</span>
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#111827] dark:text-white">Live preview</span>
              <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                {qrSize}×{qrSize} px · ECC {qrEcc}
              </span>
            </div>

            <div className="flex flex-1 min-h-[260px] items-center justify-center rounded-xl border border-dashed border-[#D1D5DB] bg-[#F7F8FA] p-6 dark:border-[#2A2E35] dark:bg-[#101214]">
              {qrPngUrl ? (
                <img
                  src={qrPngUrl}
                  alt="Generated QR code preview"
                  className="max-h-[280px] w-auto rounded-lg shadow-sm"
                />
              ) : (
                <div className="text-center text-xs text-[#6B7280] dark:text-[#9CA3AF] space-y-1">
                  <QrCode className="mx-auto h-10 w-10 opacity-30" />
                  <p>{qrError ? 'Fix the input to render your QR code.' : 'Enter content to generate a QR code.'}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={!qrPngUrl}
                onClick={() => triggerDownload(qrPngUrl, `qrcode-${qrType}.png`)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-gradient px-3 py-2 text-xs font-semibold text-white shadow-emerald-glow transition-opacity hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" />
                PNG
              </button>
              <button
                type="button"
                disabled={!qrSvg}
                onClick={() => downloadBlob(qrSvg, `qrcode-${qrType}.svg`, 'image/svg+xml;charset=utf-8')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                SVG
              </button>
              <button
                type="button"
                disabled={!qrPngUrl || !canCopyImage}
                onClick={handleCopyQrImage}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              >
                {copiedState === 'qr' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2AC984]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Barcode Controls */}
          <div className="lg:col-span-6 space-y-4 rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                Barcode format
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BARCODE_FORMATS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => {
                      setBcFormat(fmt.id);
                      setBcInput(fmt.placeholder);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      bcFormat === fmt.id
                        ? 'bg-[#2AC984]/15 text-[#10844D] dark:text-[#2AC984] font-semibold'
                        : 'bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-white'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#F0F2F5] pt-4 dark:border-[#22252A]">
              <label htmlFor="bc-value" className={labelClass}>
                Value ({activeBcMeta.hint})
              </label>
              <input
                id="bc-value"
                type="text"
                value={bcInput}
                onChange={(e) => setBcInput(e.target.value)}
                placeholder={activeBcMeta.placeholder}
                className={`${inputClass} font-mono`}
              />
              {bcValidation.hint && bcValidation.valid && (
                <p className="text-[11px] font-medium text-[#10844D] dark:text-[#6EE7B7]">
                  {bcValidation.hint}
                </p>
              )}
              {(bcValidation.error || bcRenderError) && (
                <div className="flex items-start gap-2 rounded-lg border border-red-300/60 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/40 dark:bg-red-950/30 dark:text-red-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{bcValidation.error || bcRenderError}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#F0F2F5] pt-4 sm:grid-cols-4 dark:border-[#22252A]">
              <div>
                <label htmlFor="bc-height" className={labelClass}>
                  Height ({bcHeight})
                </label>
                <input
                  id="bc-height"
                  type="range"
                  min={40}
                  max={140}
                  value={bcHeight}
                  onChange={(e) => setBcHeight(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2AC984]"
                />
              </div>
              <div>
                <label htmlFor="bc-width" className={labelClass}>
                  Bar width ({bcWidth})
                </label>
                <input
                  id="bc-width"
                  type="range"
                  min={1}
                  max={4}
                  step={0.5}
                  value={bcWidth}
                  onChange={(e) => setBcWidth(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2AC984]"
                />
              </div>
              <div>
                <label htmlFor="bc-fontsize" className={labelClass}>
                  Font size ({bcFontSize})
                </label>
                <input
                  id="bc-fontsize"
                  type="range"
                  min={10}
                  max={24}
                  value={bcFontSize}
                  onChange={(e) => setBcFontSize(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2AC984]"
                />
              </div>
              <label className="flex items-center gap-2 pt-5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                <input
                  type="checkbox"
                  checked={bcShowText}
                  onChange={(e) => setBcShowText(e.target.checked)}
                  className="rounded accent-[#2AC984]"
                />
                Show text
              </label>
            </div>
          </div>

          {/* Barcode Preview */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4 rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#111827] dark:text-white">Live SVG preview</span>
              <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                {activeBcMeta.label}
                {bcValidation.valid ? ` · ${bcValidation.value}` : ''}
              </span>
            </div>

            <div className="flex flex-1 min-h-[220px] items-center justify-center overflow-x-auto rounded-xl border border-dashed border-[#D1D5DB] bg-white p-6 dark:border-[#2A2E35]">
              <svg
                ref={barcodeSvgRef}
                className={bcValidation.valid && !bcRenderError ? 'max-w-full h-auto' : 'hidden'}
                aria-label={`${activeBcMeta.label} barcode preview`}
              />
              {(!bcValidation.valid || bcRenderError) && (
                <div className="text-center text-xs text-[#6B7280] space-y-1">
                  <ScanBarcode className="mx-auto h-10 w-10 opacity-30" />
                  <p>
                    {bcValidation.empty
                      ? 'Enter a value to generate a barcode.'
                      : 'Fix the input above to render your barcode.'}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={!bcValidation.valid || Boolean(bcRenderError)}
                onClick={handleDownloadBarcodePng}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-gradient px-3 py-2 text-xs font-semibold text-white shadow-emerald-glow transition-opacity hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" />
                PNG
              </button>
              <button
                type="button"
                disabled={!bcValidation.valid || Boolean(bcRenderError)}
                onClick={() =>
                  downloadBlob(
                    getBarcodeSvgMarkup(),
                    `barcode-${bcFormat.toLowerCase()}.svg`,
                    'image/svg+xml;charset=utf-8'
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                SVG
              </button>
              <button
                type="button"
                disabled={!bcValidation.valid || Boolean(bcRenderError) || !canCopyImage}
                onClick={handleCopyBarcodeImage}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
              >
                {copiedState === 'barcode' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2AC984]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
