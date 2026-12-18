import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  decodeStateFromEncoded,
  encodeStateToShareUrl,
  SHARE_PARAM_KEY,
  type ShareBuildResult,
} from '../utils/shareState';

export function useShareableState<T extends Record<string, unknown>>(
  routePath: string,
  onRestore: (state: T) => void
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const restoredRef = useRef(false);
  const [shareFeedback, setShareFeedback] = useState<{
    status: 'idle' | 'copied' | 'warning' | 'error';
    message?: string;
  }>({ status: 'idle' });

  useEffect(() => {
    if (restoredRef.current) return;
    const encoded = searchParams.get(SHARE_PARAM_KEY);
    if (encoded) {
      const decoded = decodeStateFromEncoded<T>(encoded);
      if (decoded) {
        onRestore(decoded);
      }
    }
    restoredRef.current = true;
  }, [searchParams, onRestore]);

  const copyShareLink = useCallback(
    async (state: T): Promise<ShareBuildResult> => {
      const result = encodeStateToShareUrl(routePath, state);
      if (result.isTooLarge) {
        setShareFeedback({
          status: 'error',
          message: `Payload too large for URL sharing (${result.length.toLocaleString()} chars, limit 32,000). Download as a file instead.`,
        });
        return result;
      }

      setSearchParams({ [SHARE_PARAM_KEY]: result.encoded }, { replace: true });

      try {
        await navigator.clipboard.writeText(result.url);
      } catch {
        // Clipboard may be unavailable in restricted contexts; URL hash is still updated
      }

      if (result.isWarning) {
        setShareFeedback({
          status: 'warning',
          message: `Link copied (${result.length.toLocaleString()} chars). Very long URLs may truncate in some browsers/chats.`,
        });
      } else {
        setShareFeedback({
          status: 'copied',
          message: 'Shareable permalink copied to clipboard!',
        });
      }

      window.setTimeout(() => {
        setShareFeedback({ status: 'idle' });
      }, 4000);

      return result;
    },
    [routePath, setSearchParams]
  );

  return { copyShareLink, shareFeedback };
}
