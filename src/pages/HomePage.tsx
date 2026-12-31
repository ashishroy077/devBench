import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Gauge,
  Newspaper,
  GitBranch,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { COMPARISONS } from '../data/comparisons';
import { ARTICLES } from '../data/articles';
import { TOOLS } from '../data/tools';
import { SITE } from '../data/site';
import {
  getActiveFeaturedCheatSheet,
  getActiveRepoOfTheWeek,
  getHonestyLabel,
} from '../utils/weeklyRotation';
import { ToolIcon } from '../components/ToolIcon';
import { NewsletterCard } from '../components/NewsletterCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const HomePage: React.FC = () => {
  useDocumentMeta({
    title: 'DevBench — Hands-On Developer Tool Benchmarks & Free Client-Side Tools',
    description: SITE.tagline,
    canonicalPath: '/',
  });

  const featuredComparisons = COMPARISONS.filter((c) => c.featured).slice(0, 3);
  const featuredTools = TOOLS.slice(0, 6);
  const repoOfWeek = getActiveRepoOfTheWeek();
  const featuredSheet = getActiveFeaturedCheatSheet();

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-10 p-4 sm:p-6">
      {/* Hero */}
      <section className="rounded-2xl border border-[#E8ECF0] bg-white p-6 sm:p-10 shadow-[0_2px_16px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#2AC984]/10 px-3 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
            <Terminal className="h-3.5 w-3.5" />
            <span>{SITE.shortTagline}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111827] dark:text-white leading-[1.12]">
            Hands-on benchmarks for tools you actually install.
          </h1>

          <p className="text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
            {SITE.tagline} Plus fast, 100% browser-local developer utilities that never upload your payloads.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/compare"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-emerald-glow transition-opacity hover:opacity-95"
            >
              Browse Comparisons
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8ECF0] bg-[#F7F8FA] px-5 py-2.5 text-sm font-semibold text-[#111827] transition-colors hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
            >
              <Wrench className="h-4 w-4 text-[#2AC984]" />
              Open Free Tools
            </Link>
          </div>
        </div>
      </section>

      {/* Free Online Tools (Existing Workbench) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>100% Client-Side</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
              Free online dev tools
            </h2>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984] shrink-0"
          >
            All {TOOLS.length} tools
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="group flex items-start gap-3.5 rounded-xl border border-[#E8ECF0] bg-white p-4 transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F7F8FA] text-[#2AC984] dark:bg-[#1C1E22]">
                <ToolIcon id={tool.id} className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                  {tool.shortTitle}
                </h3>
                <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF] line-clamp-2">
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rotating Weekly Showcase: Featured Cheat-Sheet + Repo of the Week */}
      {(featuredSheet || repoOfWeek) && (
        <section
          aria-label="Weekly picks"
          className={`grid grid-cols-1 gap-4 ${
            featuredSheet && repoOfWeek ? 'lg:grid-cols-2' : ''
          }`}
        >
          {featuredSheet && (
            <div className="flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{featuredSheet.eyebrow}</span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-white">
                    <Link
                      to={`/guides/${featuredSheet.sheet.slug}`}
                      className="hover:text-[#25B979] dark:hover:text-[#2AC984]"
                    >
                      {featuredSheet.guide.title}
                    </Link>
                  </h2>
                  <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                    {featuredSheet.sheet.teaser}
                  </p>
                </div>

                <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-3 font-mono text-[11px] leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
                  <code>{featuredSheet.sheet.sampleCommands.join('\n')}</code>
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F2F5] pt-3 dark:border-[#22252A]">
                <Link
                  to={`/guides/${featuredSheet.sheet.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3.5 py-2 text-xs font-semibold text-[#111827] hover:border-[#2AC984]/50 dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
                >
                  Open the cheat-sheet
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/guides"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  All cheat-sheets
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {repoOfWeek && (
            <div className="flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{repoOfWeek.eyebrow}</span>
                  </div>
                  {repoOfWeek.pick.sponsored && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      {repoOfWeek.pick.sponsored}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-white">
                    <Link
                      to={`/repos/${repoOfWeek.pick.slug}`}
                      className="inline-flex items-center gap-2 hover:text-[#25B979] dark:hover:text-[#2AC984]"
                    >
                      <GitBranch className="h-4 w-4 text-[#2AC984] shrink-0" />
                      <span>{repoOfWeek.repo.name}</span>
                    </Link>
                  </h2>
                  <p className="text-sm font-medium text-[#111827] dark:text-[#E5E7EB]">
                    {repoOfWeek.pick.hook}
                  </p>
                  <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                    {repoOfWeek.pick.whyThisWeek}
                  </p>
                </div>

                <div className="rounded-lg bg-[#F7F8FA] px-3 py-2 font-mono text-[10.5px] text-[#4B5563] dark:bg-[#101214] dark:text-[#9CA3AF]">
                  {repoOfWeek.pick.category} · {repoOfWeek.pick.licence} · replaces{' '}
                  {repoOfWeek.pick.replaces} · ★ {repoOfWeek.repo.stars.toLocaleString('en-US')} ({repoOfWeek.repo.starsChecked}) · {getHonestyLabel(repoOfWeek.pick.honesty)}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F2F5] pt-3 dark:border-[#22252A]">
                <Link
                  to={`/repos/${repoOfWeek.pick.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-emerald-glow transition-opacity hover:opacity-95"
                >
                  Read the plain-English guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/repos/repo-of-the-week"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
                >
                  Past picks
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Featured Comparisons (1 row: 2 on md, 3 on lg) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
              <Gauge className="h-3.5 w-3.5" />
              <span>Head-to-Head</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
              Featured comparisons
            </h2>
          </div>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984] shrink-0"
          >
            All {COMPARISONS.length} comparisons
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredComparisons.map((item, idx) => (
            <Link
              key={item.slug}
              to={`/compare/${item.slug}`}
              className={`group flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none ${
                idx === 2 ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                    {item.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono ${
                      item.benchmarkStatus === 'verified'
                        ? 'text-[#10844D] dark:text-[#2AC984]'
                        : item.benchmarkStatus === 'editorial'
                        ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                        : 'text-[#6B7280] dark:text-[#9CA3AF]'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {item.benchmarkStatus === 'verified'
                      ? item.lastTested
                      : item.benchmarkStatus === 'editorial'
                      ? 'Guide live · No timings'
                      : 'Draft'}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.verdict.oneLiner}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
                <span>Read verdict &amp; commands</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Articles */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
              <Newspaper className="h-3.5 w-3.5" />
              <span>Explainers &amp; Hands-On News</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-white">
              Latest articles
            </h2>
          </div>
          <Link
            to="/articles"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984] shrink-0"
          >
            All articles
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.slice(0, 3).map((a) => (
            <Link
              key={a.slug}
              to={`/articles/${a.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">{a.lane}</span>
                  <span className="font-mono text-[#6B7280] dark:text-[#9CA3AF]">{a.datePublished}</span>
                </div>
                <h3 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">{a.title}</h3>
                <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] line-clamp-3">{a.verdict}</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
                <span>Read article</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial: how DevBench works */}
      <section className="rounded-2xl border border-[#E8ECF0] bg-white p-6 sm:p-8 dark:border-[#22252A] dark:bg-[#151719] space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-white">How DevBench tests — and why you can check</h2>
        <div className="grid gap-4 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] md:grid-cols-3">
          <p><strong className="text-[#111827] dark:text-white">Real runs, median timings.</strong> Comparisons install both tools, run them on a stated corpus on a stated machine, verify identical result counts, and report the median of repeated runs — never the single best run and never a vendor claim. If a tool was not benchmarked, the page says so and argues from workflow instead of inventing milliseconds.</p>
          <p><strong className="text-[#111827] dark:text-white">Commands you can reproduce.</strong> Cheat-sheets, error fixes and articles show the exact command and the verbatim output from a live session, with versions named. Paste them into your own terminal: your tree shape decides the winner, and our pages say which shape was tested so you can judge whether the result transfers.</p>
          <p><strong className="text-[#111827] dark:text-white">Tools that never see your data.</strong> Every utility here — JSON and YAML formatters, diff checkers, JWT decoder, PDF tools — runs entirely in your browser tab. Payloads are not uploaded, accounts are not required, and share links keep state in the URL fragment that browsers never send to a server.</p>
        </div>
        <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">Start with a <Link to="/compare" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">head-to-head comparison</Link> if you are choosing a tool, a <Link to="/guides" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">cheat-sheet</Link> if you need the flag you keep forgetting, an <Link to="/errors" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">error fix</Link> if your day just stopped, or read <Link to="/methodology" className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]">how we test</Link> and hold us to it. Corrections are welcome and get noted on the page.</p>
      </section>

      {/* Newsletter Signup */}
      <NewsletterCard />

    </div>
  );
};
