// routes/rebal.routes.ts  (NEW)
import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import * as rebal from '../services/rebal.js';

const r = Router();

// who can use control room? start with admin (can add 'dispatcher' later)
r.use(requireRole('admin'));

r.get('/plan', (req, res) => {
  const site = typeof req.query.site === 'string' ? req.query.site : undefined;
  res.json(rebal.plan(site));
});

r.get('/active', (req, res) => {
  const site = typeof req.query.site === 'string' ? req.query.site : undefined;
  res.json(rebal.active(site));
});

r.get('/sites', (_req, res) => {
  // convenience pass-through of sites as part of control room
  res.json(rebal.plan().sites);
});

r.post('/reserve', (req, res) => {
  try {
    const out = rebal.reserveUnits({
      sourceSiteId: String(req.body.sourceSiteId),
      targetSiteId: String(req.body.targetSiteId),
      unitIds: Array.isArray(req.body.unitIds) ? req.body.unitIds.map(String) : [],
      holdMinutes: typeof req.body.holdMinutes === 'number' ? req.body.holdMinutes : undefined,
      clientToken: req.body.clientToken ? String(req.body.clientToken) : undefined,
    });
    res.status(201).json(out);
  } catch (err: any) {
    const status = err?.status || 400;
    res.status(status).json({ error: err?.message || 'Reservation failed' });
  }
});

r.post('/cancel-reservation', (req, res) => {
  try {
    const out = rebal.cancelReservation(String(req.body.reservationId));
    res.json(out);
  } catch (err: any) {
    const status = err?.status || 400;
    res.status(status).json({ error: err?.message || 'Cancel failed' });
  }
});

export default r;
