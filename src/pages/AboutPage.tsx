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

        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Why this site exists</h2>
          <p>Developer-tool advice online is mostly recycled: listicles copied from listicles, launch posts repeating the vendor's own speed claim, and comparison tables whose numbers nobody can reproduce. DevBench exists to do the slower thing. When we say one search tool beat another, we installed both, pointed them at the same tree, checked they returned the same matches, and timed repeated runs. When we publish a command in a cheat-sheet, we ran it and pasted the real output. When we have not tested something yet, the page says "not benchmarked" instead of borrowing a number from a README. That honesty is the product; the verdicts are just where it becomes useful.</p>
          <p>The site has four parts that support each other. Comparisons answer "which one should I install?" with measured timings and the exact commands to reproduce them. Cheat-sheets answer "what was that flag again?" with copy-paste examples verified live. Repo explainers translate popular GitHub projects into plain English: what it does, who should skip it, and the five setup steps that actually work. Articles explain the underlying mechanics — why a bash pipeline can hide a failure, why a JSON id changes value in JavaScript — each with a demo we ran, not a diagram we copied. The free browser tools exist because the same developer who reads a jq cheat-sheet also needs to format JSON without uploading a production payload to a stranger's server.</p>
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">How tools are tested here</h2>
          <p>Every benchmark states the machine, the corpus (file count, size and shape), the tool versions and the date. Commands run multiple times and we report the median, not the best run, because a single cold-cache outlier in either direction misleads. Both tools must return identical result counts before their timings are compared — a faster wrong answer is not faster. Verdicts follow the test even when the boring built-in tool wins, and affiliate links never decide an outcome; our disclosure page explains how links are marked. Pages carry a last-tested date, and major releases trigger a re-run rather than a quiet date change. The full rules are on the methodology page, written so you can hold us to them.</p>
          <p>The browser utilities follow the same principle in a different form: everything runs locally in your tab, in Web Workers where the work is heavy, with no upload, no account and no API key. Share links compress state into the URL fragment, which browsers never send to a server. For sensitive tools such as unlocking a PDF you own, the file and password stay on your machine, and the page states its limits plainly instead of promising magic.</p>
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">What we do not do</h2>
          <p>We do not publish LLM benchmark leaderboards, rewrite vendor press releases as news, invent timings, or rank tools we have not installed. We do not sell placements in comparisons, and a sponsored repo pick is labelled as sponsored. If a claim on this site cannot be traced to a command we ran or a source we link, treat it as a bug and tell us — corrections get fixed on the page with a note, not silently swapped.</p>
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
