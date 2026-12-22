import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const PrivacyPage: React.FC = () => {
  useDocumentMeta({
    title: 'Privacy Policy | DevBench',
    description:
      'DevBench privacy policy: data collected, 100% client-side tool execution, Google AdSense cookies, and your choices.',
    canonicalPath: '/privacy',
  });

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <article className="rounded-xl border border-[#E8ECF0] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-gradient text-white shadow-emerald-glow">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#111827] dark:text-white">
              Privacy policy
            </h1>
            <p className="text-xs text-[#8C95A6] dark:text-[#7C8492]">
              Last updated: {SITE.lastPolicyUpdate}
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          {SITE.disambiguation} This page explains what data the site collects and why.
        </p>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            What we collect
          </h2>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              <strong className="text-[#111827] dark:text-white">Analytics:</strong> aggregate, anonymised visit statistics (pages viewed, approximate region, browser type) to understand which comparisons are useful.
            </li>
            <li>
              <strong className="text-[#111827] dark:text-white">Email:</strong> if you subscribe to the newsletter or email us, we store your address only to reply or send the newsletter. We never sell it.
            </li>
            <li>
              <strong className="text-[#111827] dark:text-white">Tool payloads:</strong> every formatter, validator, diff, JWT decoder, and regex test under <code className="font-mono">/tools</code> runs 100% client-side in your browser using JavaScript and isolated Web Workers. Payloads are never sent to a server.
            </li>
            <li>
              <strong className="text-[#111827] dark:text-white">Local preferences &amp; share links:</strong> UI preferences live in <code className="font-mono">localStorage</code>, and Share URLs compress state locally into the URL hash fragment.
            </li>
          </ul>
          <p>We do not collect names, accounts, or payment details on this site.</p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            Cookies and advertising
          </h2>
          <p>
            This site displays advertising through Google AdSense (<code className="font-mono">ca-pub-6854053246764410</code>). Google and its partners may use cookies to serve ads based on your visits to this and other websites. You can opt out of personalised advertising in your{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#2F76E8] hover:underline dark:text-[#4B89F5]"
            >
              Google Ads Settings
            </a>
            , and learn how Google uses data at{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noreferrer"
              className="text-[#2F76E8] hover:underline dark:text-[#4B89F5]"
            >
              policies.google.com/technologies/partner-sites
            </a>
            .
          </p>
          <p>
            Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet. AdSense scripts do not inspect or collect the inputs you paste into DevBench tools.
          </p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            Your choices
          </h2>
          <ul className="list-disc pl-4 space-y-1">
            <li>Block or delete cookies in your browser settings at any time; the site works without them.</li>
            <li>Unsubscribe from the newsletter with one click in any email.</li>
            <li>
              Email{' '}
              <a
                href={`mailto:${SITE.contactEmail}`}
                className="font-mono text-[#25B979] hover:underline dark:text-[#2AC984]"
              >
                {SITE.contactEmail}
              </a>{' '}
              to ask what data we hold about you, or to have it deleted.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            Changes
          </h2>
          <p>
            If this policy changes, the updated version will be posted on this page with a new date.
          </p>
        </section>
      </article>
    </div>
  );
};
