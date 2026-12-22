import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { NewsletterCard } from '../components/NewsletterCard';
import { COMPARISONS } from '../data/comparisons';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const NewsletterPage: React.FC = () => {
  useDocumentMeta({
    title: 'Newsletter — One Tool Benchmark a Week | DevBench',
    description: SITE.newsletterCadence,
    canonicalPath: '/newsletter',
  });

  const upcoming = COMPARISONS.slice(0, 5);

  return (
    <div className="mx-auto w-full max-w-[900px] space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Mail className="h-3.5 w-3.5" />
          <span>Newsletter</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          One tool benchmark a week
        </h1>
        <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Every issue pairs one head-to-head developer tool comparison with real timing commands, copy-paste install steps, and the matching {SITE.channelName} video.
        </p>
      </header>

      <NewsletterCard />

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 dark:border-[#22252A] dark:bg-[#151719] space-y-4">
        <h2 className="text-base font-bold text-[#111827] dark:text-white">
          Issue queue (Launch batch)
        </h2>
        <div className="divide-y divide-[#F0F2F5] dark:divide-[#22252A]">
          {upcoming.map((item, idx) => (
            <Link
              key={item.slug}
              to={`/compare/${item.slug}`}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 text-xs hover:text-[#25B979] dark:hover:text-[#2AC984]"
            >
              <div className="min-w-0">
                <span className="mr-2 font-mono text-[#8C95A6]">#{String(idx + 1).padStart(2, '0')}</span>
                <span className="font-semibold text-[#111827] dark:text-white">{item.title}</span>
                <span className="ml-2 text-[#6B7280] dark:text-[#9CA3AF]">— {item.category}</span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8C95A6]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
