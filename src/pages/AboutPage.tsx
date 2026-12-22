import React from 'react';
import { Link } from 'react-router-dom';
import { Info, ShieldAlert } from 'lucide-react';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const AboutPage: React.FC = () => {
  useDocumentMeta({
    title: 'About DevBench — Independent Developer Tools Publication',
    description: SITE.disambiguation,
    canonicalPath: '/about',
  });

  return (
    <article className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Info className="h-3.5 w-3.5" />
          <span>About</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          About {SITE.name}
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          DevBench is a hands-on publication about developer tools. We install the tools, run them on real files, time them, and explain — in about 60 seconds — which one you should actually use and why.
        </p>
      </header>

      <section className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/[0.08] p-4 sm:p-5 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
          <ShieldAlert className="h-4 w-4" />
          <span>Disambiguation</span>
        </div>
        <p className="text-xs leading-relaxed text-[#78350F] dark:text-[#FDE68A]">
          {SITE.disambiguation}
        </p>
      </section>

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 space-y-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
        <p>
          No listicles copied from other listicles. When we publish a number, we ran the command. When we haven&apos;t benchmarked something yet, the page says so.
        </p>

        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Who runs it</h2>
          <p>
            <a
              href={SITE.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              {SITE.authorName}
            </a>{' '}
            (<a
              href={SITE.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              ashishroy.cv
            </a>
            ), a developer who got tired of &ldquo;10x faster&rdquo; claims with no test behind them.
          </p>
        </div>

        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">What we cover</h2>
          <p>
            Command-line tools, package managers, editors, and AI coding tools as products a developer installs — price, speed, workflow. We do not publish LLM benchmark leaderboards.
          </p>
        </div>

        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Corrections</h2>
          <p>
            Spot an error or a stale version? Email{' '}
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="font-mono text-[#25B979] hover:underline dark:text-[#2AC984]"
            >
              {SITE.contactEmail}
            </a>{' '}
            and we&apos;ll fix it and note the change on the page.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2 border-t border-[#F0F2F5] dark:border-[#22252A] font-semibold">
          <Link to="/compare" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
            Comparisons →
          </Link>
          <Link to="/methodology" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
            How we test →
          </Link>
          <Link to="/tools" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
            Free client-side tools →
          </Link>
          <Link to="/contact" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
            Contact →
          </Link>
        </div>
      </section>
    </article>
  );
};
