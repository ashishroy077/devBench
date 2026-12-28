import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Copy, Trophy } from 'lucide-react';
import { COMPARISONS } from '../data/comparisons';
import { HOST_BENCHMARK_META, LEADERBOARD_RUNS } from '../data/leaderboard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const LeaderboardPage: React.FC = () => {
  const [category, setCategory] = useState('All');
  const [copiedLink, setCopiedLink] = useState(false);

  useDocumentMeta({
    title: 'CLI Speed Benchmark Leaderboard (December 2026) | DevBench',
    description:
      'Real-machine CLI speed leaderboard (12 verified task pairs, refreshed weekly, last updated 28 December 2026). Warm-cache medians with machine specs, versions, and honest caveats.',
    canonicalPath: '/leaderboard',
  });

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(LEADERBOARD_RUNS.map((r) => r.category)))],
    []
  );

  const filtered = useMemo(
    () =>
      category === 'All'
        ? LEADERBOARD_RUNS
        : LEADERBOARD_RUNS.filter((r) => r.category === category),
    [category]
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
            <span>Refreshed Weekly · Last updated {HOST_BENCHMARK_META.date}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
            CLI speed benchmark leaderboard
          </h1>
          <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
            One representative row per unique task-pair (no duplicate multi-task expansion). Full task breakdowns live on each comparison page.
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

      {/* Methodology Summary */}
      <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
        <strong className="text-[#111827] dark:text-white">Primary host:</strong>{' '}
        {HOST_BENCHMARK_META.machine} · {HOST_BENCHMARK_META.method}
        <br />
        <strong className="text-[#111827] dark:text-white">Corpus:</strong>{' '}
        {HOST_BENCHMARK_META.corpus}{' '}
        <Link to="/methodology" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
          Methodology →
        </Link>
      </section>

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
      <section className="min-w-0 rounded-xl border border-[#E8ECF0] bg-white p-3 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-4">
        <p className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] sm:hidden" aria-hidden="true">
          Swipe sideways to see winner + tested date →
        </p>
        <div className="relative -mx-3 px-3 sm:mx-0 sm:px-0">
          <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]" role="region" aria-label="Benchmark results table, scrollable sideways" tabIndex={0}>
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8ECF0] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#24272C] dark:text-[#9CA3AF]">
                <th className="sticky left-0 z-10 bg-white py-2.5 pr-4 font-semibold dark:bg-[#151719]">Task</th>
                <th className="py-2.5 px-3 font-semibold">Tool A (median)</th>
                <th className="py-2.5 px-3 font-semibold">Tool B (median)</th>
                <th className="py-2.5 px-3 font-semibold">Winner</th>
                <th className="py-2.5 pl-3 font-semibold">Tested</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td className="sticky left-0 z-10 max-w-[190px] bg-white py-3 pr-4 dark:bg-[#151719] sm:max-w-none">
                    {row.slug ? (
                      <Link
                        to={`/compare/${row.slug}`}
                        className="font-bold text-[#111827] hover:text-[#25B979] dark:text-white dark:hover:text-[#2AC984]"
                      >
                        {row.task}
                      </Link>
                    ) : (
                      <span className="font-bold text-[#111827] dark:text-white">{row.task}</span>
                    )}
                    <div className="mt-0.5 font-mono text-[10px] text-[#8C95A6]">{row.machine}</div>
                    {row.cmd && (
                      <code className="mt-1 block max-w-[170px] overflow-x-auto whitespace-nowrap rounded bg-[#F7F8FA] px-1.5 py-0.5 font-mono text-[10px] text-[#4B5563] dark:bg-[#101214] dark:text-[#9CA3AF] sm:max-w-md">
                        {row.cmd}
                      </code>
                    )}
                    {row.note && (
                      <div className="mt-0.5 text-[10.5px] text-[#6B7280] dark:text-[#9CA3AF]">
                        {row.note}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono whitespace-nowrap">
                    <div className="text-[10.5px] text-[#6B7280] dark:text-[#9CA3AF]">{row.toolA}</div>
                    <div className="font-semibold text-[#111827] dark:text-white">{row.toolAMs}</div>
                  </td>
                  <td className="py-3 px-3 font-mono whitespace-nowrap">
                    <div className="text-[10.5px] text-[#6B7280] dark:text-[#9CA3AF]">{row.toolB}</div>
                    <div className="font-semibold text-[#111827] dark:text-white">{row.toolBMs}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        row.winner === 'Tie'
                          ? 'bg-[#6B7280]/10 text-[#4B5563] dark:text-[#D1D5DB]'
                          : 'bg-[#2AC984]/10 text-[#10844D] dark:text-[#2AC984]'
                      }`}
                    >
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
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent dark:from-[#151719] sm:hidden" aria-hidden="true" />
        </div>

        <ul className="border-t border-[#F0F2F5] pt-3 space-y-1 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#22252A] dark:text-[#9CA3AF]">
          <li>
            <strong>* zstd vs gzip:</strong> <code className="font-mono">big.txt</code> is highly repetitive; compression ratios from this corpus are not representative — timing only.
          </li>
          <li>
            <strong>tar vs zip:</strong> the tar row is uncompressed while zip compresses — labelled clearly as not like-for-like.
          </li>
          <li>
            <strong>curl vs wget:</strong> localhost HTTP measures client overhead, not network throughput.
          </li>
        </ul>
      </section>

      {/* Not benchmarked on this host */}
      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 dark:border-[#22252A] dark:bg-[#151719] space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-white">
            <Clock className="h-4 w-4 text-[#3B82F6]" />
            <span>Not benchmarked on this host (no numbers invented)</span>
          </div>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Not installed on the 4-vCPU Linux host:{' '}
            <span className="font-mono">{HOST_BENCHMARK_META.notInstalled.join(', ')}</span>.
          </p>
        </div>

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
