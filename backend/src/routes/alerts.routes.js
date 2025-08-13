import { Router } from 'express';
import { lowInventory } from '../services/inventory.js';
import { sendEmail, sendSMS } from '../services/notify.js';

const r = Router();

// Preview or trigger low-inventory alerts
r.post('/inventory-low', async (req,res)=>{
  const lows = lowInventory();
  // Demo: broadcast to a fixed list
  const recipients = ['ops@bloodbank.local'];
  for (const l of lows){
    await sendEmail(recipients[0], 'low_inventory', l);
  }
  res.json({ lows, notified: recipients });
});

// Trigger urgent request alert
r.post('/request-urgent/:id', async (req,res)=>{
  const { id } = req.params;
  // Demo send
  await sendSMS('+995500000000', 'urgent_request', { request_id: id });
  res.json({ ok: true });
});

export default r;