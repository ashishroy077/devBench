import React from 'react';
import type { InlineToken, TextDiffResult } from '../utils/diffUtils';

interface TextDiffViewProps {
  diff: TextDiffResult;
  mode: 'side-by-side' | 'unified';
  leftLabel?: string;
  rightLabel?: string;
}

function renderTokens(
  tokens: InlineToken[] | undefined,
  fallbackText: string | null,
  side: 'left' | 'right'
) {
  if (fallbackText === null) return null;
  if (!tokens) return <span>{fallbackText}</span>;

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok.changed) {
          return <span key={i}>{tok.text}</span>;
        }
        return (
          <mark
            key={i}
            className={
              side === 'left'
                ? 'rounded-sm bg-[#EF4444]/25 text-[#7F1D1D] dark:bg-[#EF4444]/35 dark:text-[#FECACA] px-0.5'
                : 'rounded-sm bg-[#2AC984]/25 text-[#064E3B] dark:bg-[#2AC984]/35 dark:text-[#D1FAE5] px-0.5'
            }
          >
            {tok.text}
          </mark>
        );
      })}
    </>
  );
}

export const TextDiffView: React.FC<TextDiffViewProps> = ({
  diff,
  mode,
  leftLabel = 'Left (Original)',
  rightLabel = 'Right (Modified)',
}) => {
  if (diff.granularity === 'word' || diff.granularity === 'char') {
    return (
      <div className="rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EDF0F4] px-4 py-2.5 text-[11px] dark:border-[#22252A]">
          <span className="font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
            Inline {diff.granularity} diff
          </span>
          <div className="flex items-center gap-3 font-mono font-semibold">
            <span className="text-[#2AC984]">+{diff.stats.additions}</span>
            <span className="text-[#EF4444]">-{diff.stats.deletions}</span>
          </div>
        </div>
        <div className="p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words max-h-[480px] overflow-auto">
          {diff.tokenChanges.map((part, idx) => {
            if (part.added) {
              return (
                <ins
                  key={idx}
                  className="no-underline rounded-sm bg-[#2AC984]/20 px-0.5 text-[#065F46] dark:text-[#A7F3D0] border-b border-[#2AC984]"
                >
                  {part.value}
                </ins>
              );
            }
            if (part.removed) {
              return (
                <del
                  key={idx}
                  className="rounded-sm bg-[#EF4444]/20 px-0.5 text-[#991B1B] dark:text-[#FCA5A5] line-through decoration-[#EF4444]"
                >
                  {part.value}
                </del>
              );
            }
            return <span key={idx}>{part.value}</span>;
          })}
        </div>
      </div>
    );
  }

  if (mode === 'unified') {
    return (
      <div className="rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EDF0F4] px-4 py-2.5 text-[11px] dark:border-[#22252A]">
          <span className="font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
            Unified Diff
          </span>
          <div className="flex items-center gap-3 font-mono font-semibold">
            <span className="text-[#2AC984]">+{diff.stats.additions}</span>
            <span className="text-[#EF4444]">-{diff.stats.deletions}</span>
            <span className="text-[#8C95A6]">={diff.stats.unchanged}</span>
          </div>
        </div>
        <div className="overflow-auto max-h-[500px] font-mono text-xs">
          <table className="w-full border-collapse">
            <tbody>
              {diff.unifiedLines.map((row, idx) => {
                const bg =
                  row.kind === 'added'
                    ? 'bg-[#2AC984]/10 text-[#065F46] dark:text-[#D1FAE5]'
                    : row.kind === 'removed'
                      ? 'bg-[#EF4444]/10 text-[#991B1B] dark:text-[#FEE2E2]'
                      : 'text-[#374151] dark:text-[#D1D5DB]';
                const marker = row.kind === 'added' ? '+' : row.kind === 'removed' ? '-' : ' ';
                const markerColor =
                  row.kind === 'added'
                    ? 'text-[#2AC984] font-bold'
                    : row.kind === 'removed'
                      ? 'text-[#EF4444] font-bold'
                      : 'text-[#8C95A6]';

                return (
                  <tr key={idx} className={bg}>
                    <td className="w-10 select-none border-r border-[#EDF0F4] px-2 py-0.5 text-right text-[11px] text-[#9CA3AF] dark:border-[#22252A]">
                      {row.leftLineNumber ?? ''}
                    </td>
                    <td className="w-10 select-none border-r border-[#EDF0F4] px-2 py-0.5 text-right text-[11px] text-[#9CA3AF] dark:border-[#22252A]">
                      {row.rightLineNumber ?? ''}
                    </td>
                    <td className={`w-6 select-none px-1.5 py-0.5 text-center ${markerColor}`}>
                      {marker}
                    </td>
                    <td className="px-2 py-0.5 whitespace-pre-wrap break-all">
                      {row.text === '' ? '\u00A0' : row.text}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#EDF0F4] px-4 py-2.5 text-[11px] dark:border-[#22252A]">
        <div className="grid grid-cols-2 gap-4 flex-1 font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
        <div className="flex items-center gap-3 font-mono font-semibold">
          <span className="text-[#2AC984]">+{diff.stats.additions}</span>
          <span className="text-[#EF4444]">-{diff.stats.deletions}</span>
        </div>
      </div>

      <div className="overflow-auto max-h-[500px] font-mono text-xs">
        <table className="w-full table-fixed border-collapse">
          <tbody>
            {diff.sideBySideRows.map((row, idx) => {
              const leftBg =
                row.leftKind === 'removed' || row.leftKind === 'modified'
                  ? 'bg-[#EF4444]/10 text-[#991B1B] dark:text-[#FEE2E2]'
                  : row.leftKind === 'empty'
                    ? 'bg-[#F7F8FA] dark:bg-[#1A1C20]'
                    : 'text-[#374151] dark:text-[#D1D5DB]';
              const rightBg =
                row.rightKind === 'added' || row.rightKind === 'modified'
                  ? 'bg-[#2AC984]/10 text-[#065F46] dark:text-[#D1FAE5]'
                  : row.rightKind === 'empty'
                    ? 'bg-[#F7F8FA] dark:bg-[#1A1C20]'
                    : 'text-[#374151] dark:text-[#D1D5DB]';

              return (
                <tr key={idx} className="border-b border-[#EDF0F4]/60 dark:border-[#202328]">
                  <td className={`w-10 select-none border-r border-[#EDF0F4] px-1.5 py-0.5 text-right text-[11px] text-[#9CA3AF] dark:border-[#22252A] ${leftBg}`}>
                    {row.leftLineNumber ?? ''}
                  </td>
                  <td className={`w-5 select-none px-1 py-0.5 text-center font-bold ${leftBg} ${row.leftKind === 'removed' || row.leftKind === 'modified' ? 'text-[#EF4444]' : 'text-transparent'}`}>
                    {row.leftKind === 'removed' ? '-' : row.leftKind === 'modified' ? '~' : ' '}
                  </td>
                  <td className={`w-[calc(50%-3.75rem)] border-r border-[#EDF0F4] px-2 py-0.5 whitespace-pre-wrap break-all dark:border-[#22252A] ${leftBg}`}>
                    {row.leftText === null
                      ? '\u00A0'
                      : row.leftText === ''
                        ? '\u00A0'
                        : renderTokens(row.leftTokens, row.leftText, 'left')}
                  </td>

                  <td className={`w-10 select-none border-r border-[#EDF0F4] px-1.5 py-0.5 text-right text-[11px] text-[#9CA3AF] dark:border-[#22252A] ${rightBg}`}>
                    {row.rightLineNumber ?? ''}
                  </td>
                  <td className={`w-5 select-none px-1 py-0.5 text-center font-bold ${rightBg} ${row.rightKind === 'added' || row.rightKind === 'modified' ? 'text-[#2AC984]' : 'text-transparent'}`}>
                    {row.rightKind === 'added' ? '+' : row.rightKind === 'modified' ? '~' : ' '}
                  </td>
                  <td className={`w-[calc(50%-3.75rem)] px-2 py-0.5 whitespace-pre-wrap break-all ${rightBg}`}>
                    {row.rightText === null
                      ? '\u00A0'
                      : row.rightText === ''
                        ? '\u00A0'
                        : renderTokens(row.rightTokens, row.rightText, 'right')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
