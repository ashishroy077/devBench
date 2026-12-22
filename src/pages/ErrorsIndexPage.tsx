import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { ERROR_FIXES } from '../data/errors';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const ErrorsIndexPage: React.FC = () => {
  useDocumentMeta({
    title: 'Common Developer Error Fixes (Linux, macOS, Windows & Git) | DevBench',
    description:
      'Fast, verified fixes for common terminal errors: command not found, permission denied, port already in use (EADDRINUSE), and Git merge conflicts.',
    canonicalPath: '/errors',
  });

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 p-4 sm:p-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/10 px-2.5 py-1 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Error Fixes</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
          Common developer error fixes
        </h1>
        <p className="max-w-2xl text-sm text-[#4B5563] dark:text-[#9CA3AF]">
          Answer-first diagnostics with copy-paste commands for Linux, macOS, Windows, and Git.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ERROR_FIXES.map((err) => (
          <Link
            key={err.slug}
            to={`/errors/${err.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[#E8ECF0] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all hover:border-[#2AC984]/50 dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10.5px]">
                <span className="font-semibold uppercase tracking-wider text-[#25B979] dark:text-[#2AC984]">
                  {err.category}
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono ${
                    err.status === 'verified'
                      ? 'bg-[#2AC984]/10 text-[#10844D] dark:text-[#2AC984]'
                      : err.status === 'partial'
                      ? 'bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#60A5FA]'
                      : 'bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FBBF24]'
                  }`}
                >
                  {err.status === 'verified'
                    ? 'Verified live'
                    : err.status === 'partial'
                    ? 'Partly verified'
                    : 'Docs-based'}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                {err.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                {err.quickFix}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#F0F2F5] pt-3 text-xs font-semibold text-[#25B979] dark:border-[#22252A] dark:text-[#2AC984]">
              <span>View fix steps</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
