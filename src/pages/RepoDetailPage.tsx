import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gauge,
  GitBranch,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { getRepoBySlug } from '../data/repos';
import { formatWeekDate, getRepoWeekStatus } from '../utils/weeklyRotation';
import { getComparisonBySlug } from '../data/comparisons';
import { getGuideBySlug } from '../data/guides';
import { getErrorFixBySlug } from '../data/errors';
import { TOOLS } from '../data/tools';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { CopyCommand } from '../components/CopyCommand';
import { NewsletterCard } from '../components/NewsletterCard';
import { NotFoundPage } from './NotFoundPage';

export const RepoDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getRepoBySlug(slug) : undefined;

  const jsonLd = useMemo(() => {
    if (!entry) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: entry.h1,
        description: entry.metaDescription,
        datePublished: entry.datePublished,
        dateModified: entry.dateUpdated,
        author: { '@type': 'Person', name: SITE.authorName },
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/repos/${entry.slug}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: entry.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ];
  }, [entry]);

  useDocumentMeta({
    title: entry ? entry.seoTitle : 'Repo Not Found | DevBench',
    description: entry ? entry.metaDescription : 'GitHub repo explainer not found.',
    canonicalPath: entry ? `/repos/${entry.slug}` : undefined,
    jsonLd,
  });

  if (!entry) {
    return <NotFoundPage />;
  }

  const weekStatus = getRepoWeekStatus(entry.slug);

  const relatedRepos = entry.relatedRepos
    .map((s) => getRepoBySlug(s))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const relatedComparisons = entry.relatedCompare
    .map((s) => getComparisonBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const relatedGuides = entry.relatedGuides
    .map((s) => getGuideBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const relatedErrors = entry.relatedErrors
    .map((s) => getErrorFixBySlug(s))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));
  const relatedTools = entry.relatedTools
    .map((path) => TOOLS.find((t) => t.path === path))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <article className="mx-auto w-full max-w-[960px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/repos"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All repo explainers
        </Link>
        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          Checked {entry.lastChecked}
          {entry.versionTested ? ` · ${entry.versionTested}` : ''}
        </span>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
            {entry.repo}
          </span>
          {entry.verified === 'live' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2AC984]/12 px-2 py-0.5 text-[10px] font-semibold text-[#0F7648] dark:text-[#6EE7B7]">
              <CheckCircle2 className="h-3 w-3" />
              Verified live{entry.osTested ? ` (${entry.osTested})` : ''}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F5F8] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563] dark:bg-[#1E2024] dark:text-[#9CA3AF]">
              <Clock className="h-3 w-3" />
              Docs-based — not run on our test host
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          {entry.h1}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {entry.oneLiner}
        </p>
        {weekStatus?.isCurrent && (
          <div className="rounded-xl border border-[#2AC984]/35 bg-[#2AC984]/8 p-4 dark:bg-[#2AC984]/10 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0F7648] dark:text-[#6EE7B7]">
                Repo of the Week · Week of {formatWeekDate(weekStatus.weekOf)}
              </span>
              <Link
                to="/repos/repo-of-the-week"
                className="text-[11px] font-semibold text-[#0F7648] hover:underline dark:text-[#6EE7B7]"
              >
                Past picks →
              </Link>
            </div>
            <p className="text-xs leading-relaxed text-[#111827] dark:text-[#E5E7EB]">
              <strong>Why this week:</strong> {weekStatus.whyThisWeek}
            </p>
          </div>
        )}
        {weekStatus && !weekStatus.isCurrent && (
          <p className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
            Repo of the Week, week of {formatWeekDate(weekStatus.weekOf)} —{' '}
            <Link
              to="/repos/repo-of-the-week"
              className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              see all past picks
            </Link>
            .
          </p>
        )}
      </header>

      {/* Verdict box */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#2AC984]/30 bg-[#2AC984]/8 p-4 dark:bg-[#2AC984]/10">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F7648] dark:text-[#6EE7B7]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Use it if…</span>
          </div>
          <p className="text-xs leading-relaxed text-[#111827] dark:text-[#E5E7EB]">
            {entry.verdict.useIf}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 dark:border-[#24272C] dark:bg-[#101214]">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]">
            <XCircle className="h-4 w-4" />
            <span>Skip it if…</span>
          </div>
          <p className="text-xs leading-relaxed text-[#111827] dark:text-[#E5E7EB]">
            {entry.verdict.skipIf}
          </p>
        </div>
      </section>

      {/* Repo facts strip */}
      <section className={cardSurface}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              Owner
            </div>
            <div className="mt-0.5 font-mono font-medium text-[#111827] dark:text-white">
              {entry.owner}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              GitHub stars
            </div>
            <div className="mt-0.5 font-mono font-medium text-[#111827] dark:text-white">
              ★ {entry.stars.toLocaleString('en-US')}
              <span className="block text-[10px] font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                as of {entry.starsChecked}
              </span>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              Language
            </div>
            <div className="mt-0.5 font-medium text-[#111827] dark:text-white">
              {entry.language}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              License
            </div>
            <div className="mt-0.5 font-medium text-[#111827] dark:text-white">
              {entry.license}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              Last checked
            </div>
            <div className="mt-0.5 font-mono font-medium text-[#111827] dark:text-white">
              {entry.lastChecked}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F2F5] pt-3 dark:border-[#22252A]">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <a
              href={entry.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              GitHub repo
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={entry.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              Official docs
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <span className="text-[10.5px] text-[#6B7280] dark:text-[#9CA3AF]">
            Independent explainer — not affiliated with or endorsed by {entry.owner}.
          </span>
        </div>
      </section>

      {/* Plain English */}
      <section className={cardSurface}>
        <h2 className="mb-2 text-lg font-bold text-[#111827] dark:text-white">
          In plain English
        </h2>
        <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
          {entry.plainEnglish}
        </p>
      </section>

      {/* Who it's for / not for */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
            Who it&apos;s for
          </h2>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
            {entry.whoFor.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
            Who it&apos;s not for
          </h2>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
            {entry.whoNotFor.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C95A6]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Benefits */}
      <section className={cardSurface}>
        <h2 className="mb-3 text-lg font-bold text-[#111827] dark:text-white">
          Why people keep it installed
        </h2>
        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-[#4B5563] dark:text-[#D1D5DB] list-disc pl-5">
          {entry.benefits.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </section>

      {/* Setup in 5 steps */}
      <section className={cardSurface}>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#111827] dark:text-white">
          <Terminal className="h-4 w-4 text-[#2AC984]" />
          <span>Setup in 5 steps</span>
        </h2>
        <ol className="space-y-3">
          {entry.setupSteps.map((step, idx) => (
            <li key={step.title} className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-white">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2AC984]/15 font-mono text-[10.5px] font-bold text-[#10844D] dark:text-[#2AC984]">
                  {idx + 1}
                </span>
                <span>{step.title}</span>
              </div>
              <CopyCommand command={step.command} />
              {step.note && (
                <p className="pl-7 text-[11px] leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                  {step.note}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Worked example */}
      <section className={cardSurface}>
        <h2 className="mb-2 text-lg font-bold text-[#111827] dark:text-white">
          Worked example
        </h2>
        <p className="mb-3 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          {entry.workedExample.label}
        </p>
        <div className="space-y-2.5">
          {entry.workedExample.input && (
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                Input
              </div>
              <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-3 font-mono text-xs leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
                <code>{entry.workedExample.input}</code>
              </pre>
            </div>
          )}
          <CopyCommand label="Command" command={entry.workedExample.command} />
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              Output / note
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA]/60 px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#0E1011] dark:text-[#9CA3AF]">
              <code>{entry.workedExample.output}</code>
            </pre>
          </div>
          <p className="rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
            {entry.workedExample.disclosure}
          </p>
        </div>
      </section>

      {/* Limits & gotchas */}
      <section className={cardSurface}>
        <h2 className="mb-3 text-lg font-bold text-[#111827] dark:text-white">
          Limits and gotchas
        </h2>
        <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-[#4B5563] dark:text-[#D1D5DB] list-disc pl-5">
          {entry.limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </section>

      {/* Alternatives */}
      <section className={cardSurface}>
        <h2 className="mb-3 text-lg font-bold text-[#111827] dark:text-white">
          Alternatives
        </h2>
        <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
          {entry.alternatives.map((alt) => (
            <div
              key={alt.name}
              className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  {alt.name}
                </div>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                  {alt.whenItWins}
                </p>
              </div>
              {alt.compareSlug && (
                <Link
                  to={`/compare/${alt.compareSlug}`}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  Compare
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className={cardSurface}>
        <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">FAQ</h2>
        <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
          {entry.faqs.map((faq) => (
            <div key={faq.question} className="space-y-1 py-3 first:pt-0 last:pb-0">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                {faq.question}
              </h3>
              <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Keep exploring */}
      <section className={cardSurface}>
        <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
          Keep exploring
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {relatedRepos.map((rel) => (
            <Link
              key={`repo-${rel.slug}`}
              to={`/repos/${rel.slug}`}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <GitBranch className="h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span className="truncate">{rel.name} explainer</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
          {relatedComparisons.map((rel) => (
            <Link
              key={`cmp-${rel.slug}`}
              to={`/compare/${rel.slug}`}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Gauge className="h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span className="truncate">{rel.title}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
          {relatedGuides.map((rel) => (
            <Link
              key={`guide-${rel.slug}`}
              to={`/guides/${rel.slug}`}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span className="truncate">{rel.title}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
          {relatedTools.map((tool) => (
            <Link
              key={`tool-${tool.path}`}
              to={tool.path}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Wrench className="h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span className="truncate">{tool.title}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
          {relatedErrors.map((err) => (
            <Link
              key={`err-${err.slug}`}
              to={`/errors/${err.slug}`}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#2AC984]" />
                <span className="truncate">{err.title}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Sources & corrections */}
      <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
        <strong>Sources &amp; corrections:</strong> Repo details follow the official repository and
        documentation linked above (last checked {entry.lastChecked}). DevBench is not affiliated
        with {entry.owner}. Spot an outdated flag, license change, or install command?{' '}
        <Link to="/contact" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">
          Send a correction
        </Link>
        .
      </section>

      <NewsletterCard
        compact
        badge="Repo Explainers"
        heading="One useful repo, when there's one worth your time."
        subtitle="No hype roundups or star-chart spam — just practical explainers when a tool earns a real test."
      />
    </article>
  );
};
