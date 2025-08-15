// File: src/utils/http.ts
export type NormalizedError = {
  code: 'TIMEOUT' | 'NETWORK' | number;
  message: string;
  retryAfter?: number;
};

// normalize axios-style errors into a consistent shape
export function normalizeError(err: unknown): NormalizedError {
  const e = err as any; // Why: support plain errors and Axios errors without importing axios types.
  const timeout = e?.code === 'ECONNABORTED';
  const status: number | undefined = e?.response?.status;
  const h: Record<string, string | undefined> = e?.response?.headers || {};
  const ra = h['retry-after'];
  const retryAfter = ra ? parseInt(String(ra), 10) : undefined;

  if (timeout) return { code: 'TIMEOUT', message: 'Request timed out', retryAfter };
  if (status) {
    const msg: string = e?.response?.data?.error || e?.message || `HTTP ${status}`;
    return { code: status, message: msg, retryAfter };
  }
  return { code: 'NETWORK', message: 'Cannot reach server. Is the backend running?' };
}