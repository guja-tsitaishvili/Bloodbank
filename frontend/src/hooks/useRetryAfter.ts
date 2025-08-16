import { useEffect, useState } from 'react';
import type { ApiError } from '@/types/domain';

/**
 * For 429 errors, shows a countdown in seconds based on `retryAfterMs`.
 * Returns `number | null` (seconds left) and ticks every 1s.
 */
export default function useRetryAfter(error: ApiError | null | undefined): number | null {
  const [retryLeft, setRetryLeft] = useState<number | null>(null);

  useEffect(() => {
    const is429 =
      error?.status === 429 ||
      error?.code === '429' ||
      (typeof error?.code === 'number' && error.code === 429);

    if (is429 && typeof error?.retryAfterMs === 'number' && isFinite(error.retryAfterMs)) {
      const secs = Math.max(0, Math.ceil(error.retryAfterMs / 1000));
      setRetryLeft(secs);
    } else {
      setRetryLeft(null);
    }
  }, [error]);

  useEffect(() => {
    if (retryLeft == null) return;
    const t = setInterval(() => {
      setRetryLeft(x => (x && x > 0 ? x - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [retryLeft]);

  return retryLeft;
}
