import React from 'react';
import { Mail } from 'lucide-react';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ContactPage: React.FC = () => {
  useDocumentMeta({
    title: 'Contact DevBench',
    description:
      'Questions, corrections, or a developer tool you want benchmarked on DevBench.',
    canonicalPath: '/contact',
  });

  return (
    <article className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Mail className="h-3.5 w-3.5" />
          <span>Contact</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Contact
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Questions, corrections, or a tool you want benchmarked?
        </p>
      </header>

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 space-y-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
        <p>
          <strong className="text-[#111827] dark:text-white">Email:</strong>{' '}
          <a
            href={`mailto:${SITE.contactEmail}`}
            className="font-mono text-[#25B979] hover:underline dark:text-[#2AC984]"
          >
            {SITE.contactEmail}
          </a>
        </p>
        <p>
          Corrections are especially welcome — if a version, price, or command on a page is stale,
          tell us and we&apos;ll re-test and update the page with a note.
        </p>
        <p><strong className="text-[#111827] dark:text-white">Corrections:</strong> the fastest way to get a page fixed is to name the page, the claim that is wrong, and what you observed — your tool version and operating system help us reproduce it. If a command fails for you, paste the exact error. We re-run the test, update the page, and note the change rather than editing history quietly.</p>
        <p><strong className="text-[#111827] dark:text-white">Benchmark requests:</strong> tell us the two tools, the task you actually run (searching a monorepo, installing dependencies, formatting a config), and roughly the size of your tree or file. Requests that name a real workload get tested first, because a benchmark without a workload is just a number looking for a headline.</p>
        <p><strong className="text-[#111827] dark:text-white">Tool ideas:</strong> our browser utilities must run entirely on your machine — no uploads, no accounts, no API keys for your data. If your idea fits that rule, describe the input, the output and the file sizes you deal with, and we will say honestly whether the browser can do it well.</p>
        <p><strong className="text-[#111827] dark:text-white">What we cannot help with:</strong> we do not recover passwords, unlock files you do not own, debug private codebases by email, or sell placements in comparisons. Sponsorship and affiliate questions are answered by the disclosure page; a commission never decides a verdict.</p>
        <p>We read everything; replies may take a few days.</p>
      </section>

      <p className="text-[11px] italic text-[#6B7280] dark:text-[#6B7280]">
        {SITE.disambiguation}
      </p>
    </article>
  );
};
