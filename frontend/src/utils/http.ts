import type { ApiError } from '@/types/domain';
import type { AxiosError } from 'axios';

/** Normalize axios-style errors into a consistent shape. */
export function normalizeError(err: unknown): ApiError {
  const aerr = err as AxiosError<any>;
  const timeout = (aerr as any)?.code === 'ECONNABORTED';
  const status  = aerr?.response?.status;

  const headers = (aerr?.response?.headers ?? {}) as Record<string, string | number | undefined>;
  const ra = headers['retry-after'];
  const retryAfterSec =
    typeof ra === 'string' ? parseInt(ra, 10) :
    typeof ra === 'number' ? ra : undefined;
  const retryAfterMs =
    typeof retryAfterSec === 'number' && !Number.isNaN(retryAfterSec)
      ? retryAfterSec * 1000
      : undefined;

  if (timeout) {
    return { message: 'Request timed out', code: 'TIMEOUT', retryAfterMs };
  }

  if (status) {
    const msg = aerr?.response?.data?.error || aerr.message || `HTTP ${status}`;
    return { message: msg, status, code: String(status), retryAfterMs };
  }

  return {
    message: 'Cannot reach server. Is the backend running?',
    code: 'NETWORK',
  };
}
