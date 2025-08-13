import { useEffect, useState } from 'react';

export default function useRetryAfter(error) {
  const [retryLeft, setRetryLeft] = useState(null);

  useEffect(() => {
    if (error?.code === 429 && Number.isFinite(error.retryAfter)) {
      setRetryLeft(error.retryAfter);
    } else {
      setRetryLeft(null);
    }
  }, [error]);

  useEffect(() => {
    if (retryLeft == null) return;
    const t = setInterval(() => setRetryLeft(x => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [retryLeft]);

  return retryLeft;
}
