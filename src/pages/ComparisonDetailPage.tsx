import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  PlayCircle,
  Terminal,
  Wrench,
} from 'lucide-react';
import { getComparisonBySlug } from '../data/comparisons';
import { getGuideBySlug } from '../data/guides';
import { TOOLS } from '../data/tools';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { CopyCommand } from '../components/CopyCommand';
import { NewsletterCard } from '../components/NewsletterCard';
import { NotFoundPage } from './NotFoundPage';

export const ComparisonDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const comparison = slug ? getComparisonBySlug(slug) : undefined;

  const jsonLd = useMemo(() => {
    if (!comparison) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: comparison.title,
        description: comparison.metaDescription,
        author: { '@type': 'Person', name: SITE.authorName },
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/compare/${comparison.slug}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: comparison.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ];
  }, [comparison]);

  useDocumentMeta({
    title: comparison ? comparison.seoTitle : 'Comparison Not Found | DevBench',
    description: comparison ? comparison.metaDescription : 'Comparison page not found.',
    canonicalPath: comparison ? `/compare/${comparison.slug}` : undefined,
    jsonLd,
  });

  if (!comparison) {
    return <NotFoundPage />;
  }

  const relatedComparisons = comparison.relatedComparisons
    .map((s) => getComparisonBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const relatedGuide = comparison.relatedGuideSlug
    ? getGuideBySlug(comparison.relatedGuideSlug)
    : undefined;
  const relatedTool = comparison.relatedToolPath
    ? TOOLS.find((t) => t.path === comparison.relatedToolPath)
    : undefined;

  const cardSurface =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <article className="mx-auto w-full max-w-[960px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/compare"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All comparisons
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
          <span className="rounded bg-[#F7F8FA] px-2 py-0.5 dark:bg-[#1C1E22]">
            {comparison.versionsTested.toolA} vs {comparison.versionsTested.toolB} · {comparison.machineSpec}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
              comparison.benchmarkStatus === 'verified'
                ? 'bg-[#2AC984]/10 text-[#10844D] dark:text-[#2AC984]'
                : comparison.benchmarkStatus === 'editorial'
                ? 'bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#60A5FA]'
                : 'bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FBBF24]'
            }`}
          >
            <Clock className="h-3 w-3" />
            {comparison.benchmarkStatus === 'verified'
              ? `Last tested ${comparison.lastTested}`
              : comparison.benchmarkStatus === 'editorial'
              ? `Checked ${comparison.lastTested} · Not benchmarked`
              : 'Draft · Benchmark pending'}
          </span>
        </div>
      </div>

      {/* Header */}
      <header className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
          {comparison.category}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          {comparison.title}
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {comparison.summary}
        </p>
      </header>

      {/* Verdict Box (Answer First) */}
      <section className="rounded-xl border border-[#2AC984]/35 bg-[#2AC984]/[0.06] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10844D] dark:text-[#2AC984]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Quick Verdict</span>
        </div>
        <p className="text-sm sm:text-base font-semibold text-[#111827] dark:text-white">
          {comparison.verdict.oneLiner}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs leading-relaxed">
          <div className="rounded-lg bg-white/80 p-3.5 border border-[#E8ECF0] dark:bg-[#151719]/90 dark:border-[#24272C]">
            <div className="mb-1 font-bold text-[#111827] dark:text-white">
              Use {comparison.toolA} if…
            </div>
            <p className="text-[#4B5563] dark:text-[#9CA3AF]">{comparison.verdict.useAIf}</p>
          </div>
          <div className="rounded-lg bg-white/80 p-3.5 border border-[#E8ECF0] dark:bg-[#151719]/90 dark:border-[#24272C]">
            <div className="mb-1 font-bold text-[#111827] dark:text-white">
              Use {comparison.toolB} if…
            </div>
            <p className="text-[#4B5563] dark:text-[#9CA3AF]">{comparison.verdict.useBIf}</p>
          </div>
        </div>
      </section>

      {/* Benchmark Table */}
      <section className={cardSurface}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#111827] dark:text-white">
              {comparison.benchmarkStatus === 'verified'
                ? 'The benchmark (real numbers, not marketing)'
                : 'Benchmarks'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              {comparison.benchmarkSummary ? (
                <>
                  {comparison.benchmarkSummary}{' '}
                  <Link to="/methodology" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
                    Methodology →
                  </Link>
                </>
              ) : (
                <>
                  No invented numbers: run the command below on your machine and record results in{' '}
                  <code className="font-mono">src/data/comparisons.ts</code>.{' '}
                  <Link to="/methodology" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
                    Methodology →
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8ECF0] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#24272C] dark:text-[#9CA3AF]">
                <th className="py-2.5 pr-4 font-semibold">Task</th>
                <th className="py-2.5 px-3 font-semibold">{comparison.toolA}</th>
                <th className="py-2.5 pl-3 font-semibold">{comparison.toolB}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
              {comparison.benchmarks.map((row) => (
                <tr key={row.task}>
                  <td className="py-3 pr-4 font-medium text-[#111827] dark:text-white">
                    <div>{row.task}</div>
                    <div className="mt-0.5 font-mono text-[11px] font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                      {row.command}
                    </div>
                    {row.notes && (
                      <div className="mt-0.5 text-[11px] font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                        {row.notes}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                    {row.toolATime}
                  </td>
                  <td className="py-3 pl-3 font-mono font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                    {row.toolBTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {comparison.benchmarkCommentary && (
          <p className="mt-4 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
            {comparison.benchmarkCommentary}
          </p>
        )}
        {comparison.benchmarkStatus === 'pending' && (
          <div className="mt-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
              Reproducible timing command
            </div>
            {comparison.benchmarks.map((row) => (
              <CopyCommand key={row.command} command={row.command} />
            ))}
          </div>
        )}
      </section>

      {/* Quick Commands (optional) */}
      {comparison.quickCommands && (
        <section className={cardSurface}>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#111827] dark:text-white">
            <Terminal className="h-4 w-4 text-[#2AC984]" />
            <span>The commands you&apos;ll actually use</span>
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white">
                {comparison.toolA}
              </h3>
              {comparison.quickCommands.toolA.map((item) => (
                <CopyCommand key={item.command} label={item.comment} command={item.command} />
              ))}
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white">
                {comparison.toolB}
              </h3>
              {comparison.quickCommands.toolB.map((item) => (
                <CopyCommand key={item.command} label={item.comment} command={item.command} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Install Commands */}
      <section className={cardSurface}>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#111827] dark:text-white">
          <Terminal className="h-4 w-4 text-[#2AC984]" />
          <span>Install commands</span>
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white">
              {comparison.toolA}
            </h3>
            {comparison.installCommands.toolA.map((cmd) => (
              <CopyCommand key={cmd.command} label={`${cmd.platform} · ${cmd.label}`} command={cmd.command} />
            ))}
          </div>
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#111827] dark:text-white">
              {comparison.toolB}
            </h3>
            {comparison.installCommands.toolB.map((cmd) => (
              <CopyCommand key={cmd.command} label={`${cmd.platform} · ${cmd.label}`} command={cmd.command} />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Table (optional) */}
      {comparison.pricing && (
        <section className={cardSurface}>
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">
            Pricing (checked {comparison.lastTested})
          </h2>
          <p className="mt-1 mb-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            {comparison.pricing.summary}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8ECF0] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#24272C] dark:text-[#9CA3AF]">
                  <th className="py-2.5 pr-4 font-semibold">Plan</th>
                  <th className="py-2.5 px-3 font-semibold">Price</th>
                  <th className="py-2.5 pl-3 font-semibold">Included usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
                {comparison.pricing.rows.map((row) => (
                  <tr key={row.plan}>
                    <td className="py-2.5 pr-4 font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                      {row.plan}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#111827] dark:text-white whitespace-nowrap">
                      {row.price}
                    </td>
                    <td className="py-2.5 pl-3 text-[#4B5563] dark:text-[#9CA3AF]">
                      {row.included}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {comparison.pricing.note && (
            <p className="mt-4 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-3.5 text-xs leading-relaxed text-[#4B5563] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
              {comparison.pricing.note}
            </p>
          )}
        </section>
      )}

      {/* Feature Comparison Table */}
      <section className={cardSurface}>
        <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">
          Key differences
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8ECF0] text-[11px] uppercase tracking-wider text-[#6B7280] dark:border-[#24272C] dark:text-[#9CA3AF]">
                <th className="py-2.5 pr-4 font-semibold">Feature</th>
                <th className="py-2.5 px-3 font-semibold">{comparison.toolA}</th>
                <th className="py-2.5 pl-3 font-semibold">{comparison.toolB}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
              {comparison.features.map((f) => (
                <tr key={f.feature}>
                  <td className="py-2.5 pr-4 font-medium text-[#111827] dark:text-white">{f.feature}</td>
                  <td className="py-2.5 px-3 text-[#4B5563] dark:text-[#9CA3AF]">{f.toolA}</td>
                  <td className="py-2.5 pl-3 text-[#4B5563] dark:text-[#9CA3AF]">{f.toolB}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* When each wins */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
            When {comparison.toolA} wins
          </h2>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] list-disc pl-4">
            {comparison.whenAWins.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>
        <div className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">
            When {comparison.toolB} wins
          </h2>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] list-disc pl-4">
            {comparison.whenBWins.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Migration Path */}
      {comparison.migrationPath.length > 0 && (
        <section className={cardSurface}>
          <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">
            Quick migration path
          </h2>
          <div className="space-y-3">
            {comparison.migrationPath.map((step, i) => (
              <div key={step.title} className="space-y-1">
                <div className="text-xs font-semibold text-[#111827] dark:text-white">
                  {i + 1}. {step.title}
                </div>
                <CopyCommand command={step.command} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Video Embed (only renders when a live youtubeId is present) */}
      {comparison.video?.youtubeId && (
        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#111827] dark:text-white">
              <PlayCircle className="h-4 w-4 text-[#EF4444]" />
              <span>{comparison.video.title}</span>
            </h2>
            <a
              href={`https://www.youtube.com/shorts/${comparison.video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[11px] text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              {SITE.channelName} · Watch on YouTube ↗
            </a>
          </div>
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${comparison.video.youtubeId}`}
              title={comparison.video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </section>
      )}

      {/* FAQ */}
      {comparison.faqs.length > 0 && (
        <section className={cardSurface}>
          <h2 className="mb-4 text-lg font-bold text-[#111827] dark:text-white">FAQ</h2>
          <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
            {comparison.faqs.map((faq) => (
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

      {/* Sources (optional) */}
      {comparison.sources && comparison.sources.length > 0 && (
        <section className={cardSurface}>
          <h2 className="mb-3 text-base font-bold text-[#111827] dark:text-white">Sources</h2>
          <ol className="space-y-1.5 list-decimal pl-4 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            {comparison.sources.map((src) => (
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

      {/* Method Note */}
      {comparison.methodNote && (
        <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-[11px] leading-relaxed text-[#6B7280] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#9CA3AF]">
          <strong className="text-[#111827] dark:text-white">Method:</strong> {comparison.methodNote}{' '}
          {SITE.disambiguation}
        </section>
      )}

      {/* Affiliate Disclosure Slot (only renders when affiliate data is attached) */}
      {comparison.affiliate && comparison.affiliate.url && (
        <section className="rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] p-4 text-xs dark:border-[#24272C] dark:bg-[#181A1D]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-semibold text-[#111827] dark:text-white">
                {comparison.affiliate.label}
              </div>
              <p className="text-[#6B7280] dark:text-[#9CA3AF]">
                {comparison.affiliate.description}
              </p>
            </div>
            <a
              href={comparison.affiliate.url}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3 py-1.5 font-semibold text-white whitespace-nowrap"
            >
              {comparison.affiliate.ctaLabel ?? 'Visit site'}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-2 text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
            Affiliate link disclosed — never affects our verdict.{' '}
            <Link to="/affiliate-disclosure" className="underline">
              Read disclosure
            </Link>
            .
          </p>
        </section>
      )}

      {/* Internal links */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {relatedComparisons.length > 0 && (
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
        )}

        <div className={cardSurface}>
          <h2 className="mb-3 text-sm font-bold text-[#111827] dark:text-white">
            Keep exploring
          </h2>
          <div className="space-y-2">
            {relatedGuide && (
              <Link
                to={`/guides/${relatedGuide.slug}`}
                className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-[#2AC984]" />
                  {relatedGuide.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {relatedTool && (
              <Link
                to={comparison.relatedToolPath!}
                className="flex items-center justify-between rounded-lg bg-[#F7F8FA] px-3 py-2 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
              >
                <span className="inline-flex items-center gap-2">
                  <Wrench className="h-3.5 w-3.5 text-[#2AC984]" />
                  Free tool: {relatedTool.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <NewsletterCard compact />
    </article>
  );
};
