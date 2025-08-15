export interface SimOptions {
  delayMs?: number;
  failCode?: number | null;
  empty?: boolean;
  rateAfter?: number | null;
  flaky?: number; // 0..1
  timeout?: boolean;
}

export function buildSimQS(sim?: SimOptions): string {
  const p = new URLSearchParams();
  if (sim?.delayMs) p.set('delay', String(sim.delayMs));
  if (sim?.failCode) p.set('fail', String(sim.failCode));
  if (sim?.empty) p.set('empty', '1');
  if (sim?.rateAfter) p.set('rate', String(sim.rateAfter));
  if (sim?.flaky) p.set('flaky', String(sim.flaky));
  if (sim?.timeout) p.set('timeout', '1');
  const s = p.toString();
  return s ? `?${s}` : '';
}
