import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Wrench } from 'lucide-react';
import { getErrorFixBySlug } from '../data/errors';
import { getComparisonBySlug } from '../data/comparisons';
import { getGuideBySlug } from '../data/guides';
import { TOOLS } from '../data/tools';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { CopyCommand } from '../components/CopyCommand';
import { NotFoundPage } from './NotFoundPage';

export const ErrorDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getErrorFixBySlug(slug) : undefined;

  const jsonLd = useMemo(() => {
    if (!entry) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: entry.title,
        description: entry.metaDescription,
        author: { '@type': 'Person', name: SITE.authorName },
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/errors/${entry.slug}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: entry.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ];
  }, [entry]);

  useDocumentMeta({
    title: entry ? entry.seoTitle : 'Error Guide Not Found | DevBench',
    description: entry ? entry.metaDescription : 'Error guide not found.',
    canonicalPath: entry ? `/errors/${entry.slug}` : undefined,
    jsonLd,
  });

  if (!entry) {
    return <NotFoundPage />;
  }

  const relatedComparisons = entry.relatedComparisons
    .map((s) => getComparisonBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const relatedGuides = entry.relatedGuides
    .map((s) => getGuideBySlug(s))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const relatedTool = entry.relatedToolPath
    ? TOOLS.find((t) => t.path === entry.relatedToolPath)
    : undefined;

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <article className="mx-auto w-full max-w-[920px] space-y-6 p-4 sm:p-6">
      <Link
        to="/errors"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All error fixes
      </Link>

      <header className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
          {entry.category}
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          {entry.title}
        </h1>
      </header>

      {/* Quick Fix Box */}
      <section className="rounded-xl border border-[#2AC984]/35 bg-[#2AC984]/[0.06] p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10844D] dark:text-[#2AC984]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Quick Fix</span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-[#111827] dark:text-white">
          {entry.quickFix}
        </p>
        <CopyCommand label="First command to run" command={entry.quickCommand} />
      </section>

      <section className={cardSurface}>
        <h2 className="mb-2 text-base font-bold text-[#111827] dark:text-white">Why it happens</h2>
        <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {entry.whyItHappens}
        </p>
      </section>

      <section className={`${cardSurface} space-y-5`}>
        <h2 className="text-lg font-bold text-[#111827] dark:text-white">Step-by-step fixes</h2>
        {entry.fixes.map((fix) => (
          <div key={fix.heading} className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">{fix.heading}</h3>
              <span className="rounded bg-[#F7F8FA] px-2 py-0.5 font-mono text-[10px] text-[#6B7280] dark:bg-[#1C1E22] dark:text-[#9CA3AF]">
                {fix.platform}
              </span>
            </div>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{fix.explanation}</p>
            <CopyCommand command={fix.command} />
          </div>
        ))}
      </section>

      <section className={cardSurface}>
        <h2 className="mb-2 text-base font-bold text-[#111827] dark:text-white">Verify &amp; prevent</h2>
        <div className="space-y-3">
          <CopyCommand label="Verify the fix" command={entry.verifyCommand} />
          <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
            {entry.prevention}
          </p>
        </div>
      </section>

      <section className={cardSurface}>
        <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">FAQ</h2>
        <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
          {entry.faqs.map((faq) => (
            <div key={faq.question} className="py-3 first:pt-0 last:pb-0 space-y-1">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-white">{faq.question}</h3>
              <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={cardSurface}>
          <h2 className="mb-3 text-sm font-bold text-[#111827] dark:text-white">Related guides &amp; comparisons</h2>
          <div className="space-y-2">
            {relatedGuides.map((g) => (
              <Link
                key={g.slug}
                to={`/guides/${g.slug}`}
                className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-[#2AC984]" />
                  {g.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ))}
            {relatedComparisons.map((c) => (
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
        </div>

        {relatedTool && (
          <div className={cardSurface}>
            <h2 className="mb-3 text-sm font-bold text-[#111827] dark:text-white">Related free tool</h2>
            <Link
              to={relatedTool.path}
              className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-3 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
            >
              <span className="inline-flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#2AC984]" />
                {relatedTool.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>
    </article>
  );
};
