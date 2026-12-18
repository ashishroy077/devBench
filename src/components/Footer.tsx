import React from 'react';
import { Link } from 'react-router-dom';
import { TOOLS } from '../data/tools';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-[#E8ECF0] bg-white px-4 py-3 text-xs text-[#8C95A6] sm:px-6 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#7C8492]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-[#111827] dark:text-white">devBench</span>
          <span className="text-[#CBD5E1] dark:text-[#2D3138]">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2AC984]" />
            100% Client-Side · Zero Server Calls
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Footer navigation">
          {TOOLS.map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              {tool.shortTitle}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/privacy"
            className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors"
          >
            Privacy Policy
          </Link>
          <span className="text-[#CBD5E1] dark:text-[#2D3138]">·</span>
          <a
            href="https://github.com/ashishroy077/devBench"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};
