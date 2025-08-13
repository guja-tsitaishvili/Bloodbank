// normalize axios-style errors into a consistent shape
export function normalizeError(err) {
  const timeout = err?.code === 'ECONNABORTED';
  const status  = err?.response?.status;
  const h       = err?.response?.headers || {};
  const retryAfter = h['retry-after'] ? parseInt(h['retry-after'], 10) : undefined;

  if (timeout) return { code: 'TIMEOUT', message: 'Request timed out', retryAfter };
  if (status) {
    const msg = err?.response?.data?.error || err.message || `HTTP ${status}`;
    return { code: status, message: msg, retryAfter };
  }
  return { code: 'NETWORK', message: 'Cannot reach server. Is the backend running?' };
}