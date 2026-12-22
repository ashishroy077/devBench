import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Terminal, Wrench } from 'lucide-react';
import { getGuideBySlug } from '../data/guides';
import { getComparisonBySlug } from '../data/comparisons';
import { TOOLS } from '../data/tools';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { CopyCommand } from '../components/CopyCommand';
import { NewsletterCard } from '../components/NewsletterCard';
import { NotFoundPage } from './NotFoundPage';

export const GuideDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = slug ? getGuideBySlug(slug) : undefined;

  const jsonLd = useMemo(() => {
    if (!guide) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.metaDescription,
        author: { '@type': 'Person', name: SITE.authorName },
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/guides/${guide.slug}`,
      },
    ];
  }, [guide]);

  useDocumentMeta({
    title: guide ? guide.seoTitle : 'Guide Not Found | DevBench',
    description: guide ? guide.metaDescription : 'Guide page not found.',
    canonicalPath: guide ? `/guides/${guide.slug}` : undefined,
    jsonLd,
  });

  if (!guide) {
    return <NotFoundPage />;
  }

  const relatedComparisons = guide.relatedComparisons
    .map((s) => getComparisonBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const relatedTool = guide.relatedToolPath
    ? TOOLS.find((t) => t.path === guide.relatedToolPath)
    : undefined;

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <article className="mx-auto w-full max-w-[960px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All guides
        </Link>
        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          Updated {guide.lastUpdated} · {guide.readingTime}
        </span>
      </div>

      <header className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
          {guide.category}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          {guide.title}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {guide.summary}
        </p>
      </header>

      <section className={cardSurface}>
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-[#111827] dark:text-white">
          <Terminal className="h-4 w-4 text-[#2AC984]" />
          <span>Install</span>
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {guide.installCommands.map((cmd) => (
            <CopyCommand key={cmd.command} label={`${cmd.platform} · ${cmd.label}`} command={cmd.command} />
          ))}
        </div>
      </section>

      {guide.sampleFile && (
        <section className={cardSurface}>
          <h2 className="mb-2 text-base font-bold text-[#111827] dark:text-white">
            Sample file (<code className="font-mono text-sm">{guide.sampleFile.filename}</code>)
          </h2>
          <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-4 font-mono text-xs leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
            <code>{guide.sampleFile.content}</code>
          </pre>
        </section>
      )}

      {guide.sections.map((section) => (
        <section key={section.heading} className={cardSurface}>
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">{section.heading}</h2>
          <p className="mt-1 mb-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">{section.summary}</p>
          <div className="space-y-3">
            {section.examples.map((ex) => (
              <div key={ex.command} className="space-y-1.5">
                <CopyCommand label={ex.label} command={ex.command} />
                {ex.output && (
                  <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA]/60 px-3 py-2 font-mono text-[11px] leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#0E1011] dark:text-[#9CA3AF]">
                    <code>{ex.output}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      {guide.faqs && guide.faqs.length > 0 && (
        <section className={cardSurface}>
          <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">FAQ</h2>
          <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
            {guide.faqs.map((faq) => (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0 space-y-1">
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
      )}

      {guide.sources && guide.sources.length > 0 && (
        <section className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">Sources</h2>
          <ol className="space-y-1.5 list-decimal pl-4 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            {guide.sources.map((src) => (
              <li key={src.url}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#25B979] hover:underline dark:text-[#2AC984] break-all"
                >
                  {src.label}
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}

      {guide.methodNote && (
        <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
          {guide.methodNote}
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={cardSurface}>
          <h2 className="mb-3 text-sm font-bold text-[#111827] dark:text-white">
            Related comparisons
          </h2>
          <div className="space-y-2">
            {relatedComparisons.map((rel) => (
              <Link
                key={rel.slug}
                to={`/compare/${rel.slug}`}
                className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
              >
                <span>{rel.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>

        {relatedTool && (
          <div className={cardSurface}>
            <h2 className="mb-3 text-sm font-bold text-[#111827] dark:text-white">
              Try it in your browser
            </h2>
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

      <NewsletterCard compact />
    </article>
  );
};
