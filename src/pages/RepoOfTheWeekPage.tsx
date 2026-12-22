import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, GitBranch } from 'lucide-react';
import { getRepoBySlug } from '../data/repos';
import { SITE } from '../data/site';
import {
  WEEKLY_ROTATION,
  formatWeekDate,
  getHonestyLabel,
  getSortedArchive,
} from '../utils/weeklyRotation';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { NewsletterCard } from '../components/NewsletterCard';

export const RepoOfTheWeekPage: React.FC = () => {
  const archive = useMemo(() => getSortedArchive(WEEKLY_ROTATION), []);

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Repo of the Week Archive | DevBench',
        description:
          'Every DevBench Repo of the Week pick, newest first — plain-English explainers for practical developer tools.',
        url: `${SITE.url}/repos/repo-of-the-week`,
        itemListElement: archive.map((entry, idx) => {
          const repo = getRepoBySlug(entry.slug);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            name: repo ? `${repo.name} (Week of ${formatWeekDate(entry.weekOf)})` : entry.slug,
            url: `${SITE.url}/repos/${entry.slug}`,
          };
        }),
      },
    ],
    [archive]
  );

  useDocumentMeta({
    title: 'Repo of the Week Archive — Weekly GitHub Picks | DevBench',
    description:
      'Every DevBench Repo of the Week pick, newest first: why each repo mattered that week, what it replaces, and a link to its plain-English explainer.',
    canonicalPath: '/repos/repo-of-the-week',
    jsonLd,
  });

  return (
    <div className="mx-auto w-full max-w-[960px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/repos"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All repo explainers
        </Link>
        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          {archive.length} {archive.length === 1 ? 'week' : 'weeks'} published
        </span>
      </div>

      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Calendar className="h-3.5 w-3.5" />
          <span>Repo of the Week</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          Repo of the Week archive
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#4B5563] dark:text-[#9CA3AF]">
          One installable developer repo every week, explained in plain English — no trending
          mirror, no paid placement without a label, and no thin dated pages.
        </p>
      </header>

      <section className="space-y-4">
        {archive.length === 0 ? (
          <div className="rounded-xl border border-[#E8ECF0] bg-white p-8 text-center text-xs text-[#6B7280] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
            No weekly picks published yet. Browse all{' '}
            <Link to="/repos" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">
              repo explainers
            </Link>
            .
          </div>
        ) : (
          archive.map((entry, idx) => {
            const weekNumber = archive.length - idx;
            const repo = getRepoBySlug(entry.slug);
            return (
              <article
                key={`${entry.slug}-${entry.weekOf}`}
                className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-emerald-gradient px-2 py-0.5 font-mono text-[10.5px] font-bold text-white">
                      Week {weekNumber}
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                      Week of {formatWeekDate(entry.weekOf)}
                    </span>
                    {entry.sponsored && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        {entry.sponsored}
                      </span>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      entry.honesty === 'live'
                        ? 'bg-[#2AC984]/12 text-[#0F7648] dark:text-[#6EE7B7]'
                        : 'bg-[#F3F5F8] text-[#4B5563] dark:bg-[#1E2024] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {entry.honesty === 'live' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {getHonestyLabel(entry.honesty)}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-[#111827] dark:text-white">
                    <Link
                      to={`/repos/${entry.slug}`}
                      className="inline-flex items-center gap-2 hover:text-[#25B979] dark:hover:text-[#2AC984]"
                    >
                      <GitBranch className="h-4 w-4 text-[#2AC984]" />
                      <span>{repo ? repo.name : entry.slug}</span>
                    </Link>
                    {repo && (
                      <span className="ml-2 font-mono text-xs font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                        {repo.repo}
                      </span>
                    )}
                  </h2>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
                    {entry.whyThisWeek}
                  </p>
                </div>

                {entry.correctionNote && (
                  <p className="rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-300">
                    <strong>Correction:</strong> {entry.correctionNote}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F2F5] pt-3 dark:border-[#22252A]">
                  <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    {entry.category} · {entry.licence} · replaces {entry.replaces}{repo ? ` · ★ ${repo.stars.toLocaleString('en-US')} (${repo.starsChecked})` : ''}
                  </span>
                  <Link
                    to={`/repos/${entry.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                  >
                    Read the plain-English guide
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })
        )}
      </section>

      <NewsletterCard
        compact
        badge="Repo of the Week"
        heading="One repo, explained plainly, every week"
        subtitle="New pick every Monday morning — setup in 5 steps, honest limits, and zero spam."
      />
    </div>
  );
};
