import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Gauge, Search } from 'lucide-react';
import { COMPARISON_CATEGORIES, COMPARISONS } from '../data/comparisons';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { NewsletterCard } from '../components/NewsletterCard';

export const CompareIndexPage: React.FC = () => {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  useDocumentMeta({
    title: 'Developer Tool Comparisons & Benchmarks | DevBench',
    description:
      'Side-by-side comparisons of CLI and developer tools: ripgrep vs grep, uv vs pip, fzf vs Ctrl+R, zoxide vs cd, fd vs find, and more.',
    canonicalPath: '/compare',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPARISONS.filter((c) => {
      const catMatch = category === 'All' || c.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.toolA.toLowerCase().includes(q) ||
        c.toolB.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Gauge className="h-3.5 w-3.5" />
          <span>Head-to-Head Comparisons</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Developer tool comparisons
        </h1>
        <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Practical verdicts, verified install commands, migration steps, and reproducible benchmark commands for tools developers actually install.
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {COMPARISON_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                  : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:text-[#111827] dark:border-[#24272C] dark:bg-[#151719] dark:text-[#9CA3AF] dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C95A6]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter comparisons..."
            aria-label="Filter comparisons"
            className="w-full rounded-lg border border-[#E8ECF0] bg-white py-1.5 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E8ECF0] bg-white p-8 text-center text-sm text-[#8C95A6] dark:border-[#22252A] dark:bg-[#151719]">
          No comparisons match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.slug}
              to={`/compare/${item.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                    {item.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono ${
                      item.benchmarkStatus === 'verified'
                        ? 'bg-[#2AC984]/10 text-[#10844D] dark:text-[#2AC984]'
                        : item.benchmarkStatus === 'editorial'
                        ? 'bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#60A5FA]'
                        : 'bg-[#F7F8FA] text-[#6B7280] dark:bg-[#1C1E22] dark:text-[#9CA3AF]'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {item.benchmarkStatus === 'verified'
                      ? `Tested ${item.lastTested}`
                      : item.benchmarkStatus === 'editorial'
                      ? 'No timings · Untested host'
                      : `Batch ${item.batch} · Draft`}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984] transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.verdict.oneLiner}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
                <span>Read comparison</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}

      <NewsletterCard compact />
    </div>
  );
};
