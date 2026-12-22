import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, GitBranch, Search, Star } from 'lucide-react';
import { EDITOR_PICK_REPOS, REPOS, REPO_CATEGORIES } from '../data/repos';
import type { RepoCategory, RepoEntry } from '../types/content';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { NewsletterCard } from '../components/NewsletterCard';

function VerifiedBadge({ entry }: { entry: RepoEntry }) {
  if (entry.verified === 'live') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#2AC984]/12 px-2 py-0.5 text-[10px] font-semibold text-[#0F7648] dark:text-[#6EE7B7]">
        <CheckCircle2 className="h-3 w-3" />
        Verified live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F8] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563] dark:bg-[#1E2024] dark:text-[#9CA3AF]">
      <Clock className="h-3 w-3" />
      Docs-based
    </span>
  );
}

function RepoCard({ entry }: { entry: RepoEntry }) {
  return (
    <Link
      to={`/repos/${entry.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
            {entry.repo}
          </span>
          <VerifiedBadge entry={entry} />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
            {entry.name}
          </h3>
          <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
            {entry.oneLiner}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-1.5 rounded-lg bg-[#F7F8FA] p-2.5 text-[11px] dark:bg-[#101214]">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Replaces</dt>
            <dd className="font-mono font-medium text-[#111827] dark:text-[#E5E7EB]">
              {entry.replaces}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="shrink-0 text-[#6B7280] dark:text-[#9CA3AF]">Best for</dt>
            <dd className="text-right text-[#111827] dark:text-[#E5E7EB] truncate">
              {entry.bestFor}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-1.5">
          {entry.categories.map((cat) => (
            <span
              key={cat}
              className="rounded-md bg-[#2AC984]/10 px-2 py-0.5 text-[10px] font-medium text-[#10844D] dark:text-[#2AC984]"
            >
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-[#F0F2F5] pt-3 dark:border-[#22252A]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10.5px] text-[#6B7280] dark:text-[#9CA3AF]">
          <span>
            {entry.language} · {entry.license}
          </span>
          <span>Checked {entry.lastChecked}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
          <span>Read explainer</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

export const ReposIndexPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | RepoCategory>('All');

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'GitHub Repos Explained | DevBench',
        description:
          'Plain-English explainers for popular developer GitHub repositories: what each tool does, who should skip it, 5-step setup, and honest limits.',
        url: `${SITE.url}/repos`,
        itemListElement: REPOS.map((repo, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: repo.name,
          url: `${SITE.url}/repos/${repo.slug}`,
        })),
      },
    ],
    []
  );

  useDocumentMeta({
    title: 'GitHub Repos Explained in Plain English | DevBench',
    description:
      'A repo you keep seeing on GitHub, explained like a colleague would: what it does, whether you need it, 5-step setup, and where it stops helping.',
    canonicalPath: '/repos',
    jsonLd,
  });

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REPOS.filter((entry) => {
      const matchesCat =
        activeCategory === 'All' || entry.categories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        entry.name,
        entry.repo,
        entry.oneLiner,
        entry.replaces,
        entry.bestFor,
        entry.language,
        ...entry.categories,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, activeCategory]);

  const recentlyUpdated = useMemo(
    () =>
      [...REPOS]
        .sort((a, b) => b.lastChecked.localeCompare(a.lastChecked) || a.name.localeCompare(b.name))
        .slice(0, 6),
    []
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-8 p-4 sm:p-6">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <GitBranch className="h-3.5 w-3.5" />
          <span>Repo Explainers</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          GitHub repos, explained in plain English
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF]">
          A repo you keep seeing on GitHub, explained like a colleague would: what it is, whether
          you need it, how to install it, and where it stops helping.
        </p>
        <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          Independent explainers — not affiliated with or endorsed by any repository listed below.
          We publish no star counts, ratings, or fabricated speed multipliers.
        </p>
      </header>

      {/* Search & Category Filter */}
      <section className="space-y-3 rounded-xl border border-[#E8ECF0] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C95A6]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by repo, tool it replaces, language, or keyword..."
            aria-label="Filter GitHub repo explainers"
            className="w-full rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] py-2 pl-9 pr-3 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          {REPO_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-emerald-gradient text-white shadow-emerald-glow'
                    : 'bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Start here: Editor picks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#111827] dark:text-white">
              <Star className="h-4 w-4 text-[#2AC984]" />
              <span>Start here</span>
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Six repos that earn their spot on most developer machines within the first week.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
            {EDITOR_PICK_REPOS.length} picks
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {EDITOR_PICK_REPOS.map((entry) => (
            <RepoCard key={entry.slug} entry={entry} />
          ))}
        </div>
      </section>

      {/* All repos */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">All repos</h2>
          <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
            Showing {filteredRepos.length} of {REPOS.length}
          </span>
        </div>
        {filteredRepos.length === 0 ? (
          <div className="rounded-xl border border-[#E8ECF0] bg-white p-8 text-center text-xs text-[#6B7280] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
            No repos match “{query}” in {activeCategory}.{' '}
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepos.map((entry) => (
              <RepoCard key={entry.slug} entry={entry} />
            ))}
          </div>
        )}
      </section>

      {/* Recently added / re-checked */}
      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
          Recently added / re-checked
        </h2>
        <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
          {recentlyUpdated.map((entry) => (
            <Link
              key={entry.slug}
              to={`/repos/${entry.slug}`}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs hover:text-[#25B979] dark:hover:text-[#2AC984]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-[#111827] dark:text-white">{entry.name}</span>
                <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                  {entry.repo}
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <VerifiedBadge entry={entry} />
                <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  {entry.lastChecked}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <NewsletterCard
        compact
        badge="Repo Explainers"
        heading="One useful repo, when there's one worth your time."
        subtitle="No hype roundups or star-chart spam — just practical explainers when a tool earns a real test."
      />

      {/* How we pick repos */}
      <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-5 text-xs leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
        <h2 className="mb-1.5 text-sm font-bold text-[#111827] dark:text-white">
          How we pick repos
        </h2>
        <p>
          Every repo listed here solves a concrete day-to-day problem we actually hit in terminal,
          Git, or Python workflows. Where a tool was installed in our test environment, commands
          and outputs are marked <strong>Verified live</strong>; otherwise they are marked{' '}
          <strong>Docs-based</strong> with no invented timings or output. Read our{' '}
          <Link to="/methodology" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">
            methodology
          </Link>{' '}
          and{' '}
          <Link to="/about" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">
            about page
          </Link>{' '}
          for how DevBench tests and reviews tools.
        </p>
      </section>
    </div>
  );
};
