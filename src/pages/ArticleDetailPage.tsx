import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Newspaper, XCircle } from 'lucide-react';
import { getArticleBySlug } from '../data/articles';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { NotFoundPage } from './NotFoundPage';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const entry = slug ? getArticleBySlug(slug) : undefined;

  const jsonLd = useMemo(() => {
    if (!entry) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: entry.title,
        description: entry.metaDescription,
        datePublished: entry.datePublished,
        dateModified: entry.dateUpdated,
        author: { '@type': 'Person', name: SITE.authorName },
        publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/articles/${entry.slug}`,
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
    title: entry ? entry.seoTitle : 'Article Not Found | DevBench',
    description: entry ? entry.metaDescription : 'Article not found.',
    canonicalPath: entry ? `/articles/${entry.slug}` : undefined,
    jsonLd,
  });

  if (!entry) return <NotFoundPage />;

  const card =
    'rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none';

  return (
    <article className="mx-auto w-full max-w-[920px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/articles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All articles
        </Link>
        <span className="inline-flex items-center gap-1 rounded bg-[#2AC984]/10 px-2 py-0.5 font-mono text-[11px] text-[#10844D] dark:text-[#2AC984]">
          <Newspaper className="h-3 w-3" />
          {entry.lane} · {entry.datePublished} · {entry.readingTime}
        </span>
      </div>

      <header className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          {entry.title}
        </h1>
        <p className="rounded-xl border-l-4 border-[#2AC984] bg-[#2AC984]/5 p-4 text-sm leading-relaxed text-[#111827] dark:text-[#E5E7EB]">
          {entry.verdict}
        </p>
        <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">{entry.summary}</p>
        <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">{entry.methodNote}</p>
      </header>

      {entry.sections.map((s) => (
        <section key={s.heading} className={`${card} space-y-3`}>
          <h2 className="text-lg font-bold text-[#111827] dark:text-white">{s.heading}</h2>
          {s.paragraphs.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              {p}
            </p>
          ))}
          {s.command && (
            <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-3 font-mono text-[11px] leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
              <code>{s.command}</code>
            </pre>
          )}
          {s.output && (
            <pre className="overflow-x-auto rounded-lg bg-[#101214] p-3 font-mono text-[11px] leading-relaxed text-[#2AC984]">
              <code>{s.output}</code>
            </pre>
          )}
        </section>
      ))}

      <section className={`${card} grid gap-5 sm:grid-cols-2`}>
        <div className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-[#2AC984]" /> Who should care
          </h2>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
            {entry.care.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-white">
            <XCircle className="h-4 w-4 text-[#F59E0B]" /> Who can skip
          </h2>
          <ul className="space-y-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
            {entry.skip.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${card} space-y-3`}>
        <h2 className="text-lg font-bold text-[#111827] dark:text-white">FAQ</h2>
        {entry.faqs.map((f) => (
          <div key={f.question} className="space-y-1">
            <h3 className="text-sm font-semibold text-[#111827] dark:text-white">{f.question}</h3>
            <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">{f.answer}</p>
          </div>
        ))}
      </section>

      <section className={`${card} space-y-3`}>
        <h2 className="text-sm font-bold text-[#111827] dark:text-white">Related on DevBench</h2>
        <div className="flex flex-wrap gap-2">
          {entry.related.map((r) => (
            <Link
              key={r.path}
              to={r.path}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
            >
              {r.label}
              <ArrowRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
        <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
          Sources:{' '}
          {entry.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ' · '}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#25B979]">
                {s.label}
              </a>
            </span>
          ))}
          {' '}· Checked {entry.dateUpdated}
        </p>
      </section>
    </article>
  );
};
