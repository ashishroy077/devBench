import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25B979] hover:underline dark:text-[#2AC984]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Workbench
      </Link>

      <article className="rounded-xl border border-[#E8ECF0] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-gradient text-white shadow-emerald-glow">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#111827] dark:text-white">
              Privacy Policy &amp; Architecture
            </h1>
            <p className="text-xs text-[#8C95A6] dark:text-[#7C8492]">
              devBench · 100% Client-Side Processing
            </p>
          </div>
        </div>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            1. Tool Payloads Stay in Your Browser
          </h2>
          <p>
            Every formatter, validator, structural diff, and regular expression evaluation runs
            entirely client-side inside your browser using JavaScript and isolated Web Workers.
            devBench does not operate a backend server and never transmits, logs, or stores the
            JSON, YAML, text, or regex patterns you enter.
          </p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            2. Local Preferences &amp; Shareable URLs
          </h2>
          <p>
            UI preferences (theme, editor font size, tab width, and sidebar state) are saved solely
            in your browser&apos;s <code className="font-mono">localStorage</code>. When you click
            <strong> Share</strong>, tool state is compressed locally with <code className="font-mono">lz-string</code> into
            the URL hash fragment (<code className="font-mono">#/...</code>), which is never sent to a server.
          </p>
        </section>

        <section className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            3. Advertising (Google AdSense)
          </h2>
          <p>
            devBench uses Google AdSense (<code className="font-mono">ca-pub-6854053246764410</code>) to
            keep hosting free. Google and its partners may use cookies or web beacons to serve and
            measure ads based on prior visits to this or other websites. AdSense scripts do not
            inspect or collect the inputs you paste into devBench tools. You can manage personalized
            ad settings at{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#2F76E8] hover:underline dark:text-[#4B89F5]"
            >
              adssettings.google.com
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
};
