import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Copy, Trophy } from 'lucide-react';
import { COMPARISONS } from '../data/comparisons';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface VerifiedRow {
  id: string;
  slug: string;
  comparisonTitle: string;
  category: string;
  task: string;
  toolA: string;
  toolAMs: string;
  toolB: string;
  toolBMs: string;
  fastestMs: number;
  winner: string;
  machine: string;
  lastTested: string;
}

function parseMs(val: string): number | null {
  const m = val.match(/([\d.]+)\s*ms/i);
  return m ? Number(m[1]) : null;
}

export const LeaderboardPage: React.FC = () => {
  const [category, setCategory] = useState('All');
  const [copiedLink, setCopiedLink] = useState(false);

  useDocumentMeta({
    title: 'CLI Speed Benchmark Leaderboard (December 2026) | DevBench',
    description:
      'Real-machine CLI speed leaderboard updated monthly. Verified median timings only — no invented numbers, full machine specs, versions, and reproducible commands linked.',
    canonicalPath: '/leaderboard',
  });

  const verifiedRows = useMemo<VerifiedRow[]>(() => {
    const rows: VerifiedRow[] = [];
    for (const c of COMPARISONS) {
      if (c.benchmarkStatus !== 'verified') continue;
      for (const b of c.benchmarks) {
        const aVal = parseMs(b.toolATime);
        const bVal = parseMs(b.toolBTime);
        if (aVal === null || bVal === null) continue;
        const winner = aVal < bVal ? c.toolA : bVal < aVal ? c.toolB : 'Tie';
        rows.push({
          id: `${c.slug}-${b.task}`,
          slug: c.slug,
          comparisonTitle: `${c.toolA} vs ${c.toolB}`,
          category: c.category,
          task: b.task,
          toolA: c.toolA,
          toolAMs: b.toolATime,
          toolB: c.toolB,
          toolBMs: b.toolBTime,
          fastestMs: Math.min(aVal, bVal),
          winner,
          machine: c.machineSpec,
          lastTested: c.lastTested,
        });
      }
    }
    return rows.sort((x, y) => x.fastestMs - y.fastestMs);
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(verifiedRows.map((r) => r.category)))],
    [verifiedRows]
  );

  const filtered = useMemo(
    () => (category === 'All' ? verifiedRows : verifiedRows.filter((r) => r.category === category)),
    [category, verifiedRows]
  );

  const queuedComparisons = useMemo(
    () => COMPARISONS.filter((c) => c.benchmarkStatus !== 'verified'),
    []
  );

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText('https://devbench.cv/leaderboard');
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1500);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
            <Trophy className="h-3.5 w-3.5" />
            <span>Updated Monthly · December 2026</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
            CLI speed benchmark leaderboard
          </h1>
          <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
            Only verified real-machine medians appear in the table below. Every row links to its full methodology and reproducible command.
          </p>
        </div>

        <button
          type="button"
          onClick={copyShareUrl}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#E8ECF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5 text-[#2AC984]" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedLink ? 'Link copied' : 'Share leaderboard'}
        </button>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:text-[#111827] dark:border-[#24272C] dark:bg-[#151719] dark:text-[#9CA3AF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Verified Table */}
      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8ECF0] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#24272C] dark:text-[#9CA3AF]">
                <th className="py-2.5 pr-4 font-semibold">Matchup &amp; Task</th>
                <th className="py-2.5 px-3 font-semibold">Tool A</th>
                <th className="py-2.5 px-3 font-semibold">Tool B</th>
                <th className="py-2.5 px-3 font-semibold">Winner (raw)</th>
                <th className="py-2.5 pl-3 font-semibold">Tested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 pr-4">
                    <Link
                      to={`/compare/${row.slug}`}
                      className="font-bold text-[#111827] hover:text-[#25B979] dark:text-white dark:hover:text-[#2AC984]"
                    >
                      {row.comparisonTitle}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">{row.task}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-[#8C95A6]">{row.machine}</div>
                  </td>
                  <td className="py-3 px-3 font-mono whitespace-nowrap">
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">{row.toolA}</div>
                    <div className="font-semibold text-[#111827] dark:text-white">{row.toolAMs}</div>
                  </td>
                  <td className="py-3 px-3 font-mono whitespace-nowrap">
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">{row.toolB}</div>
                    <div className="font-semibold text-[#111827] dark:text-white">{row.toolBMs}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex rounded-full bg-[#2AC984]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
                      {row.winner}
                    </span>
                  </td>
                  <td className="py-3 pl-3 font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] whitespace-nowrap">
                    {row.lastTested}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Queued for next monthly run */}
      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 dark:border-[#22252A] dark:bg-[#151719] space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-white">
          <Clock className="h-4 w-4 text-[#3B82F6]" />
          <span>Queued for next benchmark run ({queuedComparisons.length})</span>
        </div>
        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          These comparisons already have live editorial guides, but are excluded from the speed table until timed directly on a recorded test host.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {queuedComparisons.map((c) => (
            <Link
              key={c.slug}
              to={`/compare/${c.slug}`}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="truncate">{c.toolA} vs {c.toolB}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
