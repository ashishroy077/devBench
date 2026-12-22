import React from 'react';
import { FileText } from 'lucide-react';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const TermsPage: React.FC = () => {
  useDocumentMeta({
    title: 'Terms of Use | DevBench',
    description: `Terms of use for ${SITE.domain}.`,
    canonicalPath: '/terms',
  });

  return (
    <article className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <FileText className="h-3.5 w-3.5" />
          <span>Legal</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Terms of Use
        </h1>
        <p className="text-xs text-[#8C95A6] dark:text-[#7C8492]">
          Last updated: {SITE.lastPolicyUpdate}
        </p>
      </header>

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 space-y-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">1. Informational use &amp; &ldquo;as is&rdquo;</h2>
          <p>
            All comparisons, guides, commands, and browser utilities on {SITE.domain} are provided &ldquo;as is&rdquo; without warranty of any kind. Always verify shell commands before executing them on production systems.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">2. Benchmark variability</h2>
          <p>
            Performance depends on your hardware, operating system, filesystem, tool versions, and workload. Results published on {SITE.domain} reflect the exact environment noted on each page.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">3. Trademarks &amp; affiliation</h2>
          <p>
            Product names and logos mentioned in comparisons belong to their respective owners. {SITE.disambiguation}
          </p>
        </div>
      </section>
    </article>
  );
};
