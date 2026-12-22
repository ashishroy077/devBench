import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Newspaper } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { pageNumbers, paginate } from '../utils/pagination';

const LANES = ['All', 'Explainers', 'Hands-on news'] as const;
type Lane = (typeof LANES)[number];
const PAGE_SIZE = 10;

const laneFromParam = (value: string | null): Lane =>
  LANES.includes(value as Lane) ? (value as Lane) : 'All';

export const ArticlesIndexPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const lane = laneFromParam(searchParams.get('lane'));
  const requestedPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  useDocumentMeta({
    title: 'Articles — Evergreen Explainers & Hands-On Tech News | DevBench',
    description:
      'Year-2038-type explainers and latest tech news with a hands-on angle: every article runs a real demo with verbatim commands and output. No rewritten press releases.',
    canonicalPath: '/articles',
  });
  const filtered = ARTICLES.filter((a) => lane === 'All' || a.lane === lane);
  const { items: shown, page, pageCount, total, start, end } = paginate(filtered, requestedPage, PAGE_SIZE);

  const updateParams = (nextLane: Lane, nextPage: number) => {
    const params = new URLSearchParams();
    if (nextLane !== 'All') params.set('lane', nextLane);
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };
  const selectLane = (nextLane: Lane) => updateParams(nextLane, 1);
  const goToPage = (nextPage: number) => {
    updateParams(lane, nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const laneCount = (l: Lane) => (l === 'All' ? ARTICLES.length : ARTICLES.filter((a) => a.lane === l).length);

  const pageButtonClass = (active: boolean) =>
    `min-w-9 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
      active
        ? 'bg-emerald-gradient text-white'
        : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]'
    }`;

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
        <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Filter articles by lane">
          {LANES.map((l) => (
            <button
              key={l}
              onClick={() => selectLane(l)}
              aria-pressed={lane === l}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                lane === l
                  ? 'bg-emerald-gradient text-white'
                  : 'border border-[#E8ECF0] bg-white text-[#4B5563] hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]'
              }`}
            >
              {l} <span className="opacity-70">({laneCount(l)})</span>
            </button>
          ))}
        </div>
      </header>

      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]" aria-live="polite">
        {total === 0 ? 'No articles' : `Showing ${start}–${end} of ${total} articles`}
        {pageCount > 1 ? ` · Page ${page} of ${pageCount}` : ''}
      </p>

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

      {pageCount > 1 && (
        <nav className="flex flex-wrap items-center justify-center gap-2 pt-2" aria-label="Articles pages">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className={`${pageButtonClass(false)} inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:opacity-40`}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          {pageNumbers(page, pageCount).map((n, i) =>
            n === '…' ? (
              <span key={`ellipsis-${i}`} className="px-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={n}
                onClick={() => goToPage(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'page' : undefined}
                className={pageButtonClass(n === page)}
              >
                {n}
              </button>
            )
          )}
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= pageCount}
            aria-label="Next page"
            className={`${pageButtonClass(false)} inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:opacity-40`}
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};
