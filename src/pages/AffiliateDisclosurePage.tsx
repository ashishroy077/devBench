import React from 'react';
import { Link } from 'react-router-dom';
import { Handshake } from 'lucide-react';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const AffiliateDisclosurePage: React.FC = () => {
  useDocumentMeta({
    title: 'Affiliate Disclosure | DevBench',
    description: 'How DevBench handles affiliate links, disclosures, and editorial independence.',
    canonicalPath: '/affiliate-disclosure',
  });

  return (
    <article className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2AC984]/10 px-2.5 py-1 text-[11px] font-semibold text-[#10844D] dark:text-[#2AC984]">
          <Handshake className="h-3.5 w-3.5" />
          <span>Disclosure</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Affiliate disclosure
        </h1>
        <p className="text-xs text-[#8C95A6] dark:text-[#7C8492]">
          Last updated: {SITE.lastPolicyUpdate}
        </p>
      </header>

      <section className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 space-y-4 text-xs leading-relaxed text-[#4B5563] dark:border-[#22252A] dark:bg-[#151719] dark:text-[#9CA3AF]">
        <p>
          Some links on DevBench are affiliate links. If you buy through one, we may earn a commission at no extra cost to you.
        </p>
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Our rules</h2>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>We only link to tools and services actually tested or used on the page.</li>
            <li>
              A commission never decides a verdict. If the free built-in tool wins our test, the page says so, affiliate link or not.
            </li>
            <li>
              Affiliate links are marked in the page code with{' '}
              <code className="font-mono">rel=&quot;sponsored nofollow&quot;</code>.
            </li>
          </ul>
        </div>
        <p>
          Advertising on this site is served through Google AdSense; see our{' '}
          <Link to="/privacy" className="text-[#25B979] hover:underline dark:text-[#2AC984]">
            privacy policy
          </Link>{' '}
          for how ad cookies work.
        </p>
      </section>
    </article>
  );
};
