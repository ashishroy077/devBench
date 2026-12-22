import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../data/site';

const VISITOR_COUNTER_IMG =
  'https://hits.sh/devbench.cv.svg?style=flat-square&label=VISITORS&color=10844d&labelColor=16161a';
const VISITOR_COUNTER_URL = 'https://hits.sh/devbench.cv/';

export const Footer: React.FC = () => {
  const [counterVisible, setCounterVisible] = useState(true);

  return (
    <footer className="mt-auto shrink-0 border-t border-[#E8ECF0] bg-white px-4 py-4 text-xs text-[#8C95A6] sm:px-6 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#7C8492]">
      <div className="mx-auto max-w-[1440px] space-y-3">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="font-semibold text-[#111827] dark:text-white">
              © {SITE.year} {SITE.name}
            </span>
            <span className="text-[#CBD5E1] dark:text-[#2D3138]">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2AC984]" />
              Tools 100% Client-Side
            </span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:justify-end"
          >
            <Link to="/compare" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Compare
            </Link>
            <Link to="/leaderboard" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Leaderboard
            </Link>
            <Link to="/tools" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Tools
            </Link>
            <Link to="/guides" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Guides
            </Link>
            <Link to="/errors" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Errors
            </Link>
            <Link to="/newsletter" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Newsletter
            </Link>
            <Link to="/about" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Contact
            </Link>
            <Link to="/methodology" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Methodology
            </Link>
            <Link to="/affiliate-disclosure" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Disclosure
            </Link>
            <Link to="/privacy" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors">
              Terms
            </Link>
            {counterVisible && (
              <a
                href={VISITOR_COUNTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Live visitor counter"
                className="inline-flex items-center opacity-85 hover:opacity-100 transition-opacity"
              >
                <img
                  src={VISITOR_COUNTER_IMG}
                  alt="Visitor counter"
                  onError={() => setCounterVisible(false)}
                  className="h-4 rounded-sm"
                />
              </a>
            )}
          </nav>
        </div>

        <p className="border-t border-[#F0F2F5] pt-2.5 text-center text-[11px] leading-relaxed text-[#6B7280] sm:text-left dark:border-[#22252A] dark:text-[#6B7280]">
          {SITE.disambiguation}
        </p>
      </div>
    </footer>
  );
};
