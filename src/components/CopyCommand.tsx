import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyCommandProps {
  command: string;
  label?: string;
}

export const CopyCommand: React.FC<CopyCommandProps> = ({ command, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  };

  return (
    <div className="group flex items-center justify-between gap-3 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 dark:border-[#24272C] dark:bg-[#101214]">
      <div className="min-w-0 flex-1">
        {label && (
          <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#6B7280]">
            {label}
          </div>
        )}
        <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-[#111827] dark:text-[#E5E7EB]">
          {command}
        </code>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        title="Copy command"
        aria-label={`Copy command: ${command}`}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E8ECF0] bg-white text-[#8C95A6] transition-colors hover:border-[#2AC984]/50 hover:text-[#2AC984] dark:border-[#282B30] dark:bg-[#181A1D] dark:text-[#7C8492]"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
};
