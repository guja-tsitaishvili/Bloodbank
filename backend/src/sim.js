// Add ?delay=1200&fail=500&empty=1&rate=10&flaky=0.3&timeout=1 to any endpoint
export async function sim(req, res, next) {
  const q = req.query;

  // delay in ms
  if (q.delay) {
    await new Promise(r => setTimeout(r, parseInt(q.delay, 10)));
  }

  // random flakiness: e.g., flaky=0.3 -> 30% 503s
  if (q.flaky && Math.random() < parseFloat(q.flaky)) {
    return res.status(503).json({ error: "Simulated flakiness (503)" });
  }

  // 429 rate limit with Retry-After
  if (q.rate) {
    res.set('Retry-After', String(parseInt(q.rate, 10)));
    return res.status(429).json({ error: "Too Many Requests (simulated 429)" });
  }

  // explicit failure code
  if (q.fail) {
    const code = parseInt(q.fail, 10);
    return res.status(code).json({ error: `Simulated ${code} error` });
  }

  // hard timeout: never respond (client-side axios timeout should kick in)
  if (q.timeout) {
    return; // do not call next()
  }

  next();
}
