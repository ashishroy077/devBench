import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export const cardSurface =
  'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

export const inputClass =
  'w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white';

export const monoInputClass = `${inputClass} font-mono leading-relaxed`;

export const labelClass = 'text-xs font-semibold text-[#111827] dark:text-white';

export const hintClass = 'text-[11px] leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]';

export const primaryBtn =
  'inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3.5 py-1.5 text-xs font-semibold text-white shadow-emerald-glow hover:opacity-95 disabled:opacity-50';

export const ghostBtn =
  'inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 disabled:opacity-50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white';

export const ToolPageHeader: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <header className="space-y-1.5">
    <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white">{title}</h1>
    <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF]">{children}</p>
  </header>
);

export const CopyButton: React.FC<{ text: string; label?: string; disabled?: boolean }> = ({
  text,
  label = 'Copy',
  disabled,
}) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled || !text}
      className={ghostBtn}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        } catch {
          // Clipboard may be blocked; the text stays selectable.
        }
      }}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : label}
    </button>
  );
};

export const ErrorBanner: React.FC<{ message: string }> = ({ message }) => (
  <div
    role="alert"
    className="rounded-lg border border-red-300/60 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
  >
    {message}
  </div>
);
