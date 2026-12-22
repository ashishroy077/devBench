import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { COMPARISONS } from '../data/comparisons';
import { TOOLS } from '../data/tools';
import { GUIDES } from '../data/guides';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const NotFoundPage: React.FC = () => {
  const [query, setQuery] = useState('');

  useDocumentMeta({
    title: '404 — Page Not Found | DevBench',
    description: 'Search DevBench comparisons, guides, and free developer tools.',
  });

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const compMatches = COMPARISONS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)
    ).map((c) => ({ label: c.title, kind: 'Comparison', to: `/compare/${c.slug}` }));
    const toolMatches = TOOLS.filter(
      (t) => t.title.toLowerCase().includes(q) || t.keywords.some((k) => k.includes(q))
    ).map((t) => ({ label: t.title, kind: 'Tool', to: t.path }));
    const guideMatches = GUIDES.filter(
      (g) => g.title.toLowerCase().includes(q) || g.summary.toLowerCase().includes(q)
    ).map((g) => ({ label: g.title, kind: 'Guide', to: `/guides/${g.slug}` }));
    return [...compMatches, ...toolMatches, ...guideMatches].slice(0, 8);
  }, [query]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="font-mono text-5xl font-bold text-[#2AC984]">404</div>
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold text-[#111827] dark:text-white">Page not found</h1>
        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Try searching comparisons, guides, or browser-local dev tools below.
        </p>
      </div>

      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C95A6]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ripgrep, uv, json, regex..."
          aria-label="Search site"
          className="w-full rounded-xl border border-[#E8ECF0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
        />
      </div>

      {results.length > 0 && (
        <div className="w-full divide-y divide-[#F0F2F5] rounded-xl border border-[#E8ECF0] bg-white text-left dark:divide-[#22252A] dark:border-[#24272C] dark:bg-[#151719]">
          {results.map((r) => (
            <Link
              key={r.to}
              to={r.to}
              className="flex items-center justify-between px-4 py-2.5 text-xs hover:text-[#25B979] dark:hover:text-[#2AC984]"
            >
              <div>
                <span className="font-semibold text-[#111827] dark:text-white">{r.label}</span>
                <span className="ml-2 font-mono text-[10px] text-[#8C95A6]">{r.kind}</span>
              </div>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2 text-xs font-semibold">
        <Link to="/" className="rounded-lg bg-emerald-gradient px-4 py-2 text-white">
          Home
        </Link>
        <Link
          to="/compare"
          className="rounded-lg border border-[#E8ECF0] bg-white px-4 py-2 text-[#111827] dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
        >
          Comparisons
        </Link>
        <Link
          to="/tools"
          className="rounded-lg border border-[#E8ECF0] bg-white px-4 py-2 text-[#111827] dark:border-[#24272C] dark:bg-[#151719] dark:text-white"
        >
          Free Tools
        </Link>
      </div>
    </div>
  );
};
