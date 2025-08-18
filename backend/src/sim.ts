import type { Request, Response, NextFunction } from 'express';

// Add ?delay=1200&fail=500&empty=1&rate=10&flaky=0.3&timeout=1 to any endpoint
export async function sim(req: Request, res: Response, next: NextFunction): Promise<void> {
  const q = req.query as Record<string, string | undefined>;

  if (q.delay) {
    await new Promise(r => setTimeout(r, parseInt(q.delay!, 10)));
  } //thhis simulates delay , bad netwrok

  if (q.flaky && Math.random() < parseFloat(q.flaky)) {
    res.status(503).json({ error: 'Simulated flakiness (503)' });
    return; // this simulates unrelible API
  }

  if (q.rate) {
    res.set('Retry-After', String(parseInt(q.rate, 10)));
    res.status(429).json({ error: 'Too Many Requests (simulated 429)' });
    return;   //simulates rate limiting , throttling 
  }

  if (q.fail) {
    const code = parseInt(q.fail, 10);
    res.status(code).json({ error: `Simulated ${code} error` });
    return; //simulates how frontend handles specific errors
  }

  if (q.timeout) {
    return; // never responds; client timeout should kick in
  } // infinite loading , timeout handling

  next(); //If none of the above query params match, it just calls the next middleware/route.
}
// anu chemi sityvebit es aris req uestsa da responds shoris shua da drostan mushaobs
//anu aketebs delays, an ragac errorebs qmnis xelovnurad, requestis mixedvit, requestshi mititebuli romeli unda amushavdes
// tu arcerti agrdzelebs rac gasaketebelia anu gadaecema sxva api handlers romelic tavis res daabrunebs