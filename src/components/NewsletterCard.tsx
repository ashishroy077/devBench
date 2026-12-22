import React, { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { SITE } from '../data/site';

interface NewsletterCardProps {
  compact?: boolean;
  badge?: string;
  heading?: string;
  subtitle?: string;
}

export const NewsletterCard: React.FC<NewsletterCardProps> = ({
  compact = false,
  badge = 'Weekly Benchmark Digest',
  heading = 'One tool benchmark a week',
  subtitle = SITE.newsletterCadence,
}) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    // Honest client-side preview state until newsletter provider (Buttondown/Beehiiv/Substack) is connected.
    setSubmitted(true);
  };

  return (
    <section
      className={`rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
            <Mail className="h-3.5 w-3.5" />
            <span>{badge}</span>
          </div>
          <h2 className={`${compact ? 'text-sm' : 'text-base'} font-bold text-[#111827] dark:text-white`}>
            {heading}
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            {subtitle}
          </p>
        </div>

        {submitted ? (
          <div className="flex items-start gap-2 rounded-lg border border-[#2AC984]/30 bg-[#2AC984]/10 px-3.5 py-2.5 text-xs text-[#065F46] dark:text-[#6EE7B7] max-w-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Preview mode:</strong> provider integration (Buttondown / Beehiiv) isn&apos;t live on this branch yet. No email was sent.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex w-full sm:w-auto flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-label="Email address for weekly benchmark digest"
              className="w-full sm:w-60 rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-3 py-2 text-xs text-[#111827] placeholder:text-[#8C95A6] focus:border-[#2AC984] focus:outline-none dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-gradient px-4 py-2 text-xs font-semibold text-white shadow-emerald-glow transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              Join Free
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
