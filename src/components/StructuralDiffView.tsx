import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import {
  formatValuePreview,
  type DiffKind,
  type StructuralDiffNode,
  type StructuralDiffSummary,
} from '../utils/structuralDiff';

interface StructuralDiffViewProps {
  nodes: StructuralDiffNode[];
  summary: StructuralDiffSummary;
  pathLabel?: string;
}

const KIND_STYLES: Record<
  DiffKind,
  { badge: string; row: string; symbol: string; label: string }
> = {
  added: {
    badge: 'text-[#138850] bg-[#2AC984]/15 border-[#2AC984]/30 dark:text-[#47DE97]',
    row: 'bg-[#2AC984]/[0.04] hover:bg-[#2AC984]/[0.08]',
    symbol: '+',
    label: 'add',
  },
  removed: {
    badge: 'text-[#DC3545] bg-[#EF4444]/15 border-[#EF4444]/30 dark:text-[#F87171]',
    row: 'bg-[#EF4444]/[0.04] hover:bg-[#EF4444]/[0.08]',
    symbol: '-',
    label: 'del',
  },
  modified: {
    badge: 'text-[#D97706] bg-[#F7931A]/15 border-[#F7931A]/30 dark:text-[#FBBF24]',
    row: 'bg-[#F7931A]/[0.04] hover:bg-[#F7931A]/[0.08]',
    symbol: '~',
    label: 'mod',
  },
  reordered: {
    badge: 'text-[#2F76E8] bg-[#4A6CF7]/15 border-[#4A6CF7]/30 dark:text-[#60A5FA]',
    row: 'bg-[#4A6CF7]/[0.04] hover:bg-[#4A6CF7]/[0.08]',
    symbol: '⇅',
    label: 'ord',
  },
  unchanged: {
    badge: 'text-[#8C95A6] bg-[#F7F8FA] border-[#E8ECF0] dark:text-[#7C8492] dark:bg-[#1C1E22] dark:border-[#282B30]',
    row: 'hover:bg-[#F7F8FA] dark:hover:bg-[#1C1E22]',
    symbol: '=',
    label: 'eq',
  },
};

export const StructuralDiffView: React.FC<StructuralDiffViewProps> = ({
  nodes,
  summary,
  pathLabel = 'JSONPath',
}) => {
  const [onlyDiffs, setOnlyDiffs] = useState(true);
  const [filterText, setFilterText] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const visibleNodes = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return nodes.filter((n) => {
      if (onlyDiffs && n.kind === 'unchanged') return false;
      if (query && !n.path.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [nodes, onlyDiffs, filterText]);

  const handleCopyPath = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopiedPath(path);
      window.setTimeout(() => setCopiedPath(null), 1500);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDF0F4] px-4 py-2.5 dark:border-[#22252A]">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
          <span className="text-[#138850] dark:text-[#2AC984] font-semibold">+{summary.added} added</span>
          <span className="text-[#DC3545] dark:text-[#F87171] font-semibold">-{summary.removed} removed</span>
          <span className="text-[#D97706] dark:text-[#FBBF24] font-semibold">~{summary.modified} modified</span>
          {summary.reordered > 0 && (
            <span className="text-[#2F76E8] dark:text-[#60A5FA]">
              ⇅{summary.reordered} reordered
            </span>
          )}
          <span className="text-[#8C95A6] dark:text-[#7C8492]">={summary.unchanged} same</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#8C95A6]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={`Filter ${pathLabel}...`}
              className="h-7 rounded-lg bg-[#F7F8FA] pl-7 pr-2.5 text-[11px] text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
            />
          </div>

          <label className="inline-flex items-center gap-1.5 text-[11px] text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyDiffs}
              onChange={(e) => setOnlyDiffs(e.target.checked)}
              className="rounded border-[#E8ECF0] accent-[#2AC984]"
            />
            Only differences
          </label>
        </div>
      </div>

      {visibleNodes.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs font-mono text-[#8C95A6]">
          {summary.totalDifferences === 0
            ? 'Documents are structurally identical.'
            : 'No nodes match the current filter.'}
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[460px]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#F7F8FA] text-[10px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:bg-[#1C1E22] dark:text-[#7C8492] border-b border-[#EDF0F4] dark:border-[#22252A]">
              <tr>
                <th className="px-3.5 py-2 w-20">Diff</th>
                <th className="px-3.5 py-2">{pathLabel}</th>
                <th className="px-3.5 py-2">Left</th>
                <th className="px-3.5 py-2">Right</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0F4] dark:divide-[#202328] font-mono text-[11.5px]">
              {visibleNodes.map((node, idx) => {
                const style = KIND_STYLES[node.kind];
                return (
                  <tr key={`${node.path}-${node.kind}-${idx}`} className={style.row}>
                    <td className="px-3.5 py-2 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase ${style.badge}`}
                      >
                        <span>{style.symbol}</span>
                        <span>{style.label}</span>
                      </span>
                    </td>
                    <td className="px-3.5 py-2 max-w-[300px]">
                      <button
                        type="button"
                        onClick={() => handleCopyPath(node.path)}
                        title="Click to copy path"
                        className="group inline-flex items-center gap-1.5 text-left text-[#2F76E8] hover:underline dark:text-[#4B89F5] break-all"
                      >
                        <span>{node.path}</span>
                        {copiedPath === node.path ? (
                          <Check className="h-3 w-3 shrink-0 text-[#2AC984]" />
                        ) : (
                          <Copy className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-70 transition-opacity" />
                        )}
                      </button>
                    </td>
                    <td className="px-3.5 py-2 text-[#4B5563] dark:text-[#9CA3AF] break-all max-w-[260px]">
                      {node.kind === 'added' ? (
                        <span className="text-[#8C95A6]">—</span>
                      ) : (
                        formatValuePreview(node.leftValue)
                      )}
                    </td>
                    <td className="px-3.5 py-2 text-[#4B5563] dark:text-[#9CA3AF] break-all max-w-[260px]">
                      {node.kind === 'removed' ? (
                        <span className="text-[#8C95A6]">—</span>
                      ) : (
                        formatValuePreview(node.rightValue)
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
