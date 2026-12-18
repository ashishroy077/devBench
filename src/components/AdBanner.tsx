import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSENSE_CLIENT_ID, ADSENSE_FOOTER_SLOT_ID } from '../config/adsense';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export const AdBanner: React.FC = () => {
  const location = useLocation();
  const pushedRouteRef = useRef<string | null>(null);

  useEffect(() => {
    if (!ADSENSE_FOOTER_SLOT_ID) return;
    if (pushedRouteRef.current === location.pathname) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRouteRef.current = location.pathname;
    } catch {
      // AdSense script may be blocked by user extensions; fail silently
    }
  }, [location.pathname]);

  if (!ADSENSE_FOOTER_SLOT_ID) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-4 sm:px-6">
      <div className="rounded-xl border border-[#E8ECF0] bg-white px-4 py-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none">
        <div className="mb-1 flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-[#9CA3AF] dark:text-[#555C68]">
          <span>Sponsored</span>
        </div>
        <div className="min-h-[90px] max-h-[100px] w-full overflow-hidden">
          <ins
            key={location.pathname}
            className="adsbygoogle block w-full"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={ADSENSE_FOOTER_SLOT_ID}
            data-ad-format="horizontal"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </div>
  );
};
