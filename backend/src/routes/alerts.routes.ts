import { Router } from 'express';
import { lowInventory } from '../services/inventory.js';
import { sendTemplate } from '../email/mailer.js';

const r = Router();

// POST /api/alerts/inventory-low
r.post('/inventory-low', async (_req, res) => {
  const lows = lowInventory();
  const recipients = (process.env.ALERT_RECIPIENTS || 'ops@bloodbank.local')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  for (const l of lows) {
    await sendTemplate(recipients, 'low_inventory', l);
  }
  res.json({ lows, notified: recipients });
});

// POST /api/alerts/request-urgent/:id
r.post('/request-urgent/:id', async (req, res) => {
  const { id } = req.params;
  const recipients = (process.env.ALERT_RECIPIENTS || 'ops@bloodbank.local')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  await sendTemplate(recipients, 'urgent_request', { request_id: id });
  res.json({ ok: true });
});

export default r;
