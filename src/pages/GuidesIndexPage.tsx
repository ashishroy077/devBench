import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { GUIDES } from '../data/guides';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { NewsletterCard } from '../components/NewsletterCard';

export const GuidesIndexPage: React.FC = () => {
  useDocumentMeta({
    title: 'Developer Guides & CLI Cheat-Sheets | DevBench',
    description: 'Task-first how-tos and copy-paste CLI cheat-sheets for modern terminal workflows.',
    canonicalPath: '/guides',
  });

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Guides &amp; Cheat-Sheets</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Task-first developer guides
        </h1>
        <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Concise install guides, migration checklists, and copy-paste cheat-sheets built to pair with our tool comparisons.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            to={`/guides/${guide.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                  {guide.category}
                </span>
                <span className="font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                  {guide.readingTime}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                {guide.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                {guide.summary}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0F2F5] dark:border-[#22252A] text-xs font-semibold text-[#25B979] dark:text-[#2AC984]">
              <span>Read guide</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <NewsletterCard compact />
    </div>
  );
};
