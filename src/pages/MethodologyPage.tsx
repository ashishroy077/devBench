import React from 'react';
import { Link } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const MethodologyPage: React.FC = () => {
  useDocumentMeta({
    title: 'How We Test — Benchmark Methodology | DevBench',
    description:
      'Every comparison on DevBench follows the same 6 rules: real runs, median not best, verified identical results, no invented numbers, independent verdicts, and freshness.',
    canonicalPath: '/methodology',
  });

  return (
    <article className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Gauge className="h-3.5 w-3.5" />
          <span>Methodology</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          How we test
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Every comparison on DevBench follows the same rules, so you can judge the numbers yourself.
        </p>
      </header>

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 space-y-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
        <h2 className="text-base font-bold text-[#111827] dark:text-white">The rules</h2>
        <ol className="list-decimal pl-4 space-y-3">
          <li>
            <strong className="text-[#111827] dark:text-white">Real runs, real files.</strong>{' '}
            Benchmarks run on a stated machine, against a stated corpus (file count, size, shape), with tool versions and the test date printed on the page.
          </li>
          <li>
            <strong className="text-[#111827] dark:text-white">Median, not best.</strong>{' '}
            We run each command multiple times and report the median. First runs (cold cache) are not cherry-picked or hidden.
          </li>
          <li>
            <strong className="text-[#111827] dark:text-white">Same results, verified.</strong>{' '}
            Both tools must return identical result counts before timings are compared. A faster wrong answer is not faster.
          </li>
          <li>
            <strong className="text-[#111827] dark:text-white">No invented numbers.</strong>{' '}
            If a tool isn&apos;t installed in our test environment yet, the page says &ldquo;not benchmarked&rdquo; and argues from defaults and workflow instead. We would rather publish an honest gap than a made-up millisecond.
          </li>
          <li>
            <strong className="text-[#111827] dark:text-white">Verdicts follow the test, not the sponsor.</strong>{' '}
            Affiliate links never decide a verdict (see our{' '}
            <Link to="/affiliate-disclosure" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
              affiliate disclosure
            </Link>
            ). If the boring built-in tool wins our test, the page says so — see{' '}
            <Link to="/compare/ripgrep-vs-grep" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
              ripgrep vs grep
            </Link>
            .
          </li>
          <li>
            <strong className="text-[#111827] dark:text-white">Freshness.</strong>{' '}
            Pages carry a &ldquo;Last tested&rdquo; date and versions. Major releases trigger a re-run.
          </li>
        </ol>

        <div className="pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] space-y-1.5">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Reproduce it</h2>
          <p>
            Each benchmark page lists the exact commands. Run them on your own repo — your tree shape decides the winner, and we say that on the page too.
          </p>
        </div>
      </section>
    </article>
  );
};
