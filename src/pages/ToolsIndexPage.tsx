import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, Wrench } from 'lucide-react';
import { CATEGORY_LABELS, TOOLS } from '../data/tools';
import type { ToolCategory } from '../types/tools';
import { ToolIcon } from '../components/ToolIcon';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ToolsIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');

  useDocumentMeta({
    title: 'Free Online Developer Tools (100% Client-Side) | DevBench',
    description:
      'Browser-local developer utilities: JSON/YAML/SQL formatters, diff checkers, regex tester, JWT decoder, Base64/URL codec, cron explainer, color converter, subnet and chmod calculators, and more.',
    canonicalPath: '/tools',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter(
      (t) =>
        (category === 'all' || t.category === category) &&
        (!q ||
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.toLowerCase().includes(q)))
    );
  }, [query, category]);

  const categories = useMemo(
    () =>
      (Object.keys(CATEGORY_LABELS) as ToolCategory[])
        .map((cat) => ({ cat, count: TOOLS.filter((t) => t.category === cat).length }))
        .filter((c) => c.count > 0),
    []
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
            <Wrench className="h-3.5 w-3.5" />
            <span>Free Online Tools · Phase 2 Live Early</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
            Browser-local dev utilities
          </h1>
          <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
            Every tool runs 100% client-side in your browser — zero payloads ever leave your machine.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C95A6]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools..."
            aria-label="Filter developer tools"
            className="w-full rounded-lg border border-[#E8ECF0] bg-white py-2 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
          />
        </div>
      </header>

      <div className="inline-flex items-center gap-2 rounded-lg border border-[#2AC984]/25 bg-[#2AC984]/[0.06] px-3 py-2 text-xs text-[#065F46] dark:text-[#6EE7B7]">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>Privacy guarantee: formatting, diffs, JWT decoding, and regex evaluation execute locally in Web Workers.</span>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tools by category">
        <button
          type="button"
          onClick={() => setCategory('all')}
          aria-pressed={category === 'all'}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
            category === 'all'
              ? 'bg-emerald-gradient text-white shadow-emerald-glow'
              : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:text-[#111827] dark:border-[#282B30] dark:bg-[#151719] dark:text-[#9CA3AF] dark:hover:text-white'
          }`}
        >
          All ({TOOLS.length})
        </button>
        {categories.map(({ cat, count }) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            aria-pressed={category === cat}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              category === cat
                ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:text-[#111827] dark:border-[#282B30] dark:bg-[#151719] dark:text-[#9CA3AF] dark:hover:text-white'
            }`}
          >
            {CATEGORY_LABELS[cat]} ({count})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tool) => (
          <Link
            key={tool.id}
            to={tool.path}
            className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#2AC984] dark:bg-[#1C1E22]">
                  <ToolIcon id={tool.id} className="h-4 w-4" />
                </div>
                <span className="text-[10.5px] font-medium text-[#8C95A6] dark:text-[#6B7280]">
                  {CATEGORY_LABELS[tool.category]}
                </span>
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                  {tool.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {tool.description}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
              <span>Open tool</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          No tools match — try a different search or category.
        </p>
      )}
    </div>
  );
};
