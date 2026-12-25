import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TOOL_SEO_GUIDES } from '../data/toolContent';
import { CATEGORY_LABELS, TOOLS } from '../data/tools';
import { ToolIcon } from './ToolIcon';
import { SITE } from '../data/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { ToolId } from '../types/tools';

interface ToolSeoContentProps {
  toolId: Exclude<ToolId, 'home'>;
  embedded?: boolean;
}

export const ToolSeoContent: React.FC<ToolSeoContentProps> = ({ toolId, embedded = false }) => {
  const guide = TOOL_SEO_GUIDES[toolId];

  const jsonLd = useMemo(() => {
    if (!guide || embedded) return undefined;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: guide.seoTitle.replace(/\s*\|\s*DevBench$/, ''),
        url: `${SITE.url}${guide.canonicalPath}`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
    ];
  }, [guide, embedded]);

  useDocumentMeta({
    title: guide && !embedded ? guide.seoTitle : document.title,
    description: guide && !embedded ? guide.metaDescription : '',
    canonicalPath: guide && !embedded ? guide.canonicalPath : undefined,
    jsonLd,
  });

  if (!guide || embedded) return null;

  const current = TOOLS.find((t) => t.id === toolId);
  const linkedPaths = new Set(guide.relatedLinks.map((l) => l.to));
  const relatedTools = current
    ? [
        ...TOOLS.filter((t) => t.category === current.category && t.id !== toolId),
        ...TOOLS.filter((t) => t.category !== current.category && t.id !== toolId),
      ]
        .filter((t) => !linkedPaths.has(t.path))
        .slice(0, 4)
    : [];

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pb-6 sm:px-6">
      <div className="rounded-xl border border-[#E8ECF0] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">What it does</h2>
            <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              {guide.what}
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">How to use it</h2>
            <ol className="list-decimal pl-4 space-y-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              {guide.howToUse.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-[#F0F2F5] pt-5 dark:border-[#22252A]">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">
              Example: {guide.example.label}
            </h2>
            <pre className="overflow-x-auto rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] p-3 font-mono text-[11px] leading-relaxed text-[#111827] dark:border-[#24272C] dark:bg-[#101214] dark:text-[#E5E7EB]">
              <code>{`${guide.example.input}\n→\n${guide.example.output}`}</code>
            </pre>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">Limitations &amp; privacy</h2>
            <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
              {guide.limitations.map((lim) => (
                <li key={lim}>{lim}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#F0F2F5] pt-5 dark:border-[#22252A] space-y-3">
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">FAQ</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {guide.faqs.map((faq) => (
              <div key={faq.question} className="space-y-1">
                <h3 className="text-xs font-semibold text-[#111827] dark:text-white">
                  {faq.question}
                </h3>
                <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {relatedTools.length > 0 && (
          <div className="border-t border-[#F0F2F5] pt-4 dark:border-[#22252A] space-y-2.5">
            <h2 className="text-sm font-bold text-[#111827] dark:text-white">Related tools</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {relatedTools.map((t) => (
                <Link
                  key={t.id}
                  to={t.path}
                  className="group flex items-start gap-2.5 rounded-lg bg-[#F7F8FA] px-3 py-2.5 hover:border-[#2AC984]/50 dark:bg-[#1C1E22]"
                >
                  <span className="mt-0.5 text-[#2AC984]">
                    <ToolIcon id={t.id} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#111827] group-hover:text-[#25B979] dark:text-white dark:group-hover:text-[#2AC984]">
                      {t.title}
                    </span>
                    <span className="block text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {CATEGORY_LABELS[t.category]} · runs locally
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {guide.relatedLinks.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-[#F0F2F5] pt-4 dark:border-[#22252A]">
            {guide.relatedLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#111827] hover:text-[#25B979] dark:bg-[#1C1E22] dark:text-white dark:hover:text-[#2AC984]"
              >
                {lnk.label}
                <ArrowRight className="h-3 w-3" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
