import React from 'react';
import { AlertCircle, Crosshair } from 'lucide-react';
import type { SyntaxErrorInfo } from '../types/tools';

interface SyntaxErrorBannerProps {
  label?: string;
  error: SyntaxErrorInfo;
  onJumpToError?: (line: number, column: number) => void;
}

export const SyntaxErrorBanner: React.FC<SyntaxErrorBannerProps> = ({
  label,
  error,
  onJumpToError,
}) => {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
        <div className="min-w-0 truncate">
          <span className="font-semibold">{label ? `${label}: ` : ''}</span>
          <span className="font-mono text-[11.5px]">{error.message}</span>
        </div>
      </div>
      {onJumpToError && (
        <button
          type="button"
          onClick={() => onJumpToError(error.line, error.column)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#DC3545] hover:bg-[#EF4444]/25 dark:text-[#FECACA] transition-colors"
        >
          <Crosshair className="h-3 w-3" />
          L{error.line}:C{error.column}
        </button>
      )}
    </div>
  );
};
