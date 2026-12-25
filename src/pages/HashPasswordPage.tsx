import React, { useEffect, useMemo, useState } from 'react';
import { Download, KeyRound, RefreshCw, ShieldAlert } from 'lucide-react';
import {
  HASH_ALGORITHMS,
  entropyBits,
  generateApiKey,
  generatePassphrase,
  generatePassword,
  hashAllAlgorithms,
  hmacSha256,
  passphraseEntropyBits,
  passwordCharsetSize,
  strengthLabel,
  type HashAlgorithm,
  type PasswordOptions,
} from '../utils/hashUtils';
import { downloadTextFile } from '../utils/fileHelpers';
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
  primaryBtn,
} from '../components/toolUi';

export const HashPasswordPage: React.FC = () => {
  useDocumentMeta({
    title: 'Hash Generator & Password Generator (SHA-256, HMAC, Local) | DevBench',
    description:
      'Generate SHA-1/256/384/512 hashes, HMAC-SHA-256 signatures, strong passwords, passphrases and API keys entirely in your browser with WebCrypto. Nothing is uploaded.',
    canonicalPath: '/tools/hash-password-generator',
  });

  const [text, setText] = useState('The quick brown fox jumps over the lazy dog');
  const [hmacKey, setHmacKey] = useState('');
  const [hashes, setHashes] = useState<Partial<Record<HashAlgorithm, string>>>({});
  const [hmac, setHmac] = useState('');
  const [hashError, setHashError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await hashAllAlgorithms(text);
        const sig = hmacKey ? await hmacSha256(text, hmacKey) : '';
        if (!cancelled) {
          setHashes(all);
          setHmac(sig);
          setHashError('');
        }
      } catch {
        if (!cancelled) setHashError('WebCrypto is unavailable here — hashing needs a secure context (https or localhost).');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text, hmacKey]);

  const [pwOpts, setPwOpts] = useState<PasswordOptions>({
    length: 20, lowercase: true, uppercase: true, digits: true, symbols: true, excludeAmbiguous: false,
  });
  const [seed, setSeed] = useState(0);
  const password = useMemo(() => {
    void seed;
    try {
      return generatePassword(pwOpts);
    } catch {
      return '';
    }
  }, [pwOpts, seed]);
  const pwBits = entropyBits(pwOpts.length, passwordCharsetSize(pwOpts));

  const [phraseWords, setPhraseWords] = useState(5);
  const [phraseSep, setPhraseSep] = useState('-');
  const [phraseDigit, setPhraseDigit] = useState(true);
  const passphrase = useMemo(() => {
    void seed;
    return generatePassphrase({
      words: phraseWords, separator: phraseSep, capitalize: true, includeDigit: phraseDigit,
    });
  }, [phraseWords, phraseSep, phraseDigit, seed]);
  const phraseBits = passphraseEntropyBits({
    words: phraseWords, separator: phraseSep, capitalize: true, includeDigit: phraseDigit,
  });

  const [keyBytes, setKeyBytes] = useState(32);
  const [keyFormat, setKeyFormat] = useState<'hex' | 'base64url'>('hex');
  const apiKey = useMemo(() => {
    void seed;
    return generateApiKey(keyBytes, keyFormat);
  }, [keyBytes, keyFormat, seed]);

  const toggle = (key: keyof PasswordOptions) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPwOpts((o) => ({ ...o, [key]: e.target.checked }));

  const secretRow = (label: string, value: string, bits: number) => (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={labelClass}>{label}</span>
        <span className={hintClass}>
          ~{bits} bits entropy · {strengthLabel(bits)}
        </span>
      </div>
      <div className="flex gap-2">
        <input readOnly value={value} aria-label={label}
          className={`${monoInputClass} break-all`} onFocus={(e) => e.target.select()} />
        <CopyButton text={value} />
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Hash Generator & Password Generator">
        SHA-1/256/384/512, HMAC-SHA-256, passwords, passphrases and API keys — all computed
        locally with WebCrypto (<code className="font-mono">crypto.subtle</code> +{' '}
        <code className="font-mono">crypto.getRandomValues</code>). Your text and secrets never
        leave this tab.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-4`}>
        <h2 className="text-sm font-bold text-[#111827] dark:text-white">Hash any text</h2>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
          aria-label="Text to hash" placeholder="Type or paste text to hash…"
          className={monoInputClass} />
        <div className="space-y-1.5">
          <label htmlFor="hmac-key" className={labelClass}>HMAC key (optional)</label>
          <input id="hmac-key" value={hmacKey} onChange={(e) => setHmacKey(e.target.value)}
            placeholder="Add a key to also compute HMAC-SHA-256"
            className={monoInputClass} autoComplete="off" />
        </div>
        {hashError && <ErrorBanner message={hashError} />}
        <div className="space-y-2">
          {HASH_ALGORITHMS.map((algo) => (
            <div key={algo} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span className="w-20 shrink-0 font-mono text-xs font-semibold text-[#111827] dark:text-white">
                {algo}
              </span>
              <code className="min-w-0 flex-1 break-all rounded-lg bg-[#F7F8FA] px-3 py-2 font-mono text-[11px] text-[#111827] dark:bg-[#101214] dark:text-[#E5E7EB]">
                {hashes[algo] ?? '…'}
              </code>
              <CopyButton text={hashes[algo] ?? ''} />
            </div>
          ))}
          {hmac && (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span className="w-20 shrink-0 font-mono text-xs font-semibold text-[#111827] dark:text-white">
                HMAC-256
              </span>
              <code className="min-w-0 flex-1 break-all rounded-lg bg-[#F7F8FA] px-3 py-2 font-mono text-[11px] text-[#111827] dark:bg-[#101214] dark:text-[#E5E7EB]">
                {hmac}
              </code>
              <CopyButton text={hmac} />
            </div>
          )}
        </div>
        <p className={`flex items-start gap-1.5 ${hintClass}`}>
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            SHA-1 is shown for checksums and legacy systems only — it is collision-broken and,
            like every fast hash here, must <strong>never</strong> be used to store passwords.
            Use bcrypt, scrypt or Argon2id for that. MD5 is omitted for the same reason.
          </span>
        </p>
      </section>

      <section className={`${cardSurface} space-y-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-white">
            <KeyRound className="h-4 w-4 text-[#2AC984]" /> Generate secrets
          </h2>
          <div className="flex gap-2">
            <button type="button" className={primaryBtn} onClick={() => setSeed((s) => s + 1)}>
              <RefreshCw className="h-3.5 w-3.5" /> Regenerate all
            </button>
            <button type="button" className={ghostBtn}
              onClick={() => downloadTextFile(
                `password: ${password}\npassphrase: ${passphrase}\napi-key: ${apiKey}\n`,
                'devbench-secrets.txt'
              )}>
              <Download className="h-3.5 w-3.5" /> Download
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className={labelClass}>Password length: {pwOpts.length}</span>
            <input type="range" min={8} max={64} value={pwOpts.length}
              onChange={(e) => setPwOpts((o) => ({ ...o, length: Number(e.target.value) }))}
              className="w-full accent-[#2AC984]" />
          </label>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2 pb-1">
            {([
              ['lowercase', 'a–z'], ['uppercase', 'A–Z'], ['digits', '0–9'],
              ['symbols', 'Symbols'], ['excludeAmbiguous', 'Exclude ambiguous (Il1O0)'],
            ] as [keyof PasswordOptions, string][]).map(([key, label]) => (
              <label key={key} className="flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                <input type="checkbox" checked={Boolean(pwOpts[key])} onChange={toggle(key)}
                  className="accent-[#2AC984]" />
                {label}
              </label>
            ))}
          </div>
        </div>
        {password
          ? secretRow('Password', password, pwBits)
          : <ErrorBanner message="Select at least one character class." />}

        <div className="grid gap-4 border-t border-[#F0F2F5] pt-4 dark:border-[#22252A] sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className={labelClass}>Passphrase words: {phraseWords}</span>
            <input type="range" min={3} max={10} value={phraseWords}
              onChange={(e) => setPhraseWords(Number(e.target.value))}
              className="w-full accent-[#2AC984]" />
          </label>
          <label className="space-y-1.5">
            <span className={labelClass}>Separator</span>
            <select value={phraseSep} onChange={(e) => setPhraseSep(e.target.value)} className={inputClass}>
              <option value="-">Hyphen (-)</option>
              <option value="_">Underscore (_)</option>
              <option value=".">Dot (.)</option>
              <option value=" ">Space</option>
            </select>
          </label>
          <label className="flex items-end gap-1.5 pb-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <input type="checkbox" checked={phraseDigit}
              onChange={(e) => setPhraseDigit(e.target.checked)} className="accent-[#2AC984]" />
            Add a digit
          </label>
        </div>
        {secretRow('Passphrase', passphrase, phraseBits)}

        <div className="grid gap-4 border-t border-[#F0F2F5] pt-4 dark:border-[#22252A] sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className={labelClass}>API key size (bytes)</span>
            <select value={keyBytes} onChange={(e) => setKeyBytes(Number(e.target.value))} className={inputClass}>
              {[16, 24, 32, 48, 64].map((n) => (
                <option key={n} value={n}>{n} bytes ({n * 8} bits)</option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className={labelClass}>Encoding</span>
            <select value={keyFormat}
              onChange={(e) => setKeyFormat(e.target.value as 'hex' | 'base64url')} className={inputClass}>
              <option value="hex">Hex</option>
              <option value="base64url">Base64url</option>
            </select>
          </label>
        </div>
        {secretRow('API key', apiKey, keyBytes * 8)}
        <p className={hintClass}>
          Entropy assumes uniform random selection from the full character set / word list — true
          here, since every character is drawn with rejection sampling from{' '}
          <code className="font-mono">crypto.getRandomValues</code>. Store generated secrets in a
          password manager, not in a downloaded text file.
        </p>
      </section>
    </div>
  );
};
