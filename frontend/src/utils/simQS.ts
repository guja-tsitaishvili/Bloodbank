import type { SimFlags } from '@/types/domain';

/**
 * Builds the exact query string your backend expects:
 * delay, fail, empty=1, rate, flaky, timeout=1
 */
export function buildSimQS(sim?: SimFlags): string {
  const p = new URLSearchParams();
  if (sim?.delayMs)   p.set('delay', String(sim.delayMs));
  if (sim?.failCode)  p.set('fail', String(sim.failCode));
  if (sim?.empty)     p.set('empty', '1');
  if (sim?.rateAfter) p.set('rate', String(sim.rateAfter));
  if (sim?.flaky)     p.set('flaky', String(sim.flaky));
  if (sim?.timeout)   p.set('timeout', '1');

  const s = p.toString();
  return s ? `?${s}` : '';
}
