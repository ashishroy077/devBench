import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const VISITOR_COUNTER_IMG =
  'https://hits.sh/devbench.cv.svg?style=flat-square&label=VISITORS&color=10844d&labelColor=16161a';
const VISITOR_COUNTER_URL = 'https://hits.sh/devbench.cv/';

export const Footer: React.FC = () => {
  const [counterVisible, setCounterVisible] = useState(true);

  return (
    <footer className="mt-auto shrink-0 border-t border-[#E8ECF0] bg-white px-4 py-3 text-xs text-[#8C95A6] sm:px-6 dark:border-[#22252A] dark:bg-[#151719] dark:text-[#7C8492]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="font-semibold text-[#111827] dark:text-white">© 2026 devBench</span>
          <span className="text-[#CBD5E1] dark:text-[#2D3138]">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2AC984]" />
            100% Client-Side
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <span>Created with</span>
          <Heart className="h-3.5 w-3.5 fill-[#EF4444] text-[#EF4444]" aria-label="love" />
          <span>in Hyderabad, India</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-end">
          <Link
            to="/privacy"
            className="hover:text-[#25B979] dark:hover:text-[#2AC984] transition-colors"
          >
            Privacy Policy
          </Link>
          {counterVisible && (
            <>
              <span className="text-[#CBD5E1] dark:text-[#2D3138]" aria-hidden="true">
                ·
              </span>
              <a
                href={VISITOR_COUNTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Live visitor counter"
                className="inline-flex items-center opacity-90 hover:opacity-100 transition-opacity"
              >
                <img
                  src={VISITOR_COUNTER_IMG}
                  alt="Visitor counter"
                  onError={() => setCounterVisible(false)}
                  className="h-5 rounded-sm"
                />
              </a>
            </>
          )}
        </div>
      </div>
    </footer>
  );
};
