import type { Request, Response, NextFunction } from 'express';

// Add ?delay=1200&fail=500&empty=1&rate=10&flaky=0.3&timeout=1 to any endpoint
export async function sim(req: Request, res: Response, next: NextFunction): Promise<void> {
  const q = req.query as Record<string, string | undefined>;

  if (q.delay) {
    await new Promise(r => setTimeout(r, parseInt(q.delay!, 10)));
  }

  if (q.flaky && Math.random() < parseFloat(q.flaky)) {
    res.status(503).json({ error: 'Simulated flakiness (503)' });
    return;
  }

  if (q.rate) {
    res.set('Retry-After', String(parseInt(q.rate, 10)));
    res.status(429).json({ error: 'Too Many Requests (simulated 429)' });
    return;
  }

  if (q.fail) {
    const code = parseInt(q.fail, 10);
    res.status(code).json({ error: `Simulated ${code} error` });
    return;
  }

  if (q.timeout) {
    return; // never responds; client timeout should kick in
  }

  next();
}
