import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const LANES = ['All', 'Explainers', 'Hands-on news'] as const;

export const ArticlesIndexPage: React.FC = () => {
  const [lane, setLane] = useState<(typeof LANES)[number]>('All');
  useDocumentMeta({
    title: 'Articles — Evergreen Explainers & Hands-On Tech News | DevBench',
    description:
      'Year-2038-type explainers and latest tech news with a hands-on angle: every article runs a real demo with verbatim commands and output. No rewritten press releases.',
    canonicalPath: '/articles',
  });
  const shown = ARTICLES.filter((a) => lane === 'All' || a.lane === lane);

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Newspaper className="h-3.5 w-3.5" />
          <span>Articles</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Explainers &amp; hands-on tech news
        </h1>
        <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Evergreen explainers (the Year 2038 kind) and latest tech news only when we can test it.
          Every article runs a real demo — verbatim commands, verbatim output, honest limits.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {LANES.map((l) => (
            <button
              key={l}
              onClick={() => setLane(l)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                lane === l
                  ? 'bg-emerald-gradient text-white'
                  : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {shown.map((a) => (
          <Link
            key={a.slug}
            to={`/articles/${a.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                  {a.lane}
                </span>
                <span className="font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                  {a.datePublished} · {a.readingTime}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                {a.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">{a.verdict}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#F0F2F5] pt-3 text-xs font-semibold text-[#25B979] dark:border-[#22252A] dark:text-[#2AC984]">
              <span>Read article</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
        {shown.length === 0 && (
          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
            Nothing in this lane yet — news articles only publish after a hands-on test.
          </p>
        )}
      </div>
    </div>
  );
};
