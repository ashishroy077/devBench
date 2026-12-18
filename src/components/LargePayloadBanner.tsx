import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { formatBytes, LARGE_PAYLOAD_THRESHOLD_BYTES } from '../utils/fileHelpers';

interface LargePayloadBannerProps {
  bytes: number;
}

export const LargePayloadBanner: React.FC<LargePayloadBannerProps> = ({ bytes }) => {
  if (bytes < LARGE_PAYLOAD_THRESHOLD_BYTES) return null;

  return (
    <div className="flex items-center gap-2 rounded-xl border border-[#F7931A]/30 bg-[#F7931A]/10 px-4 py-2 text-xs text-[#B45309] dark:text-[#FCD34D]">
      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F7931A]" />
      <span>
        Large input ({formatBytes(bytes)}). Processing runs inside a background Web Worker.
      </span>
    </div>
  );
};
