// routes/blood.routes.ts  (add site_id filter)
import { Router } from 'express';
import { repo } from '../repo.js';

const r = Router();

r.get('/', (req, res) => {
  const { status, blood_type, site_id } = req.query as { status?: string; blood_type?: string; site_id?: string };
  let items = repo.bloodUnits;
  if (status)    items = items.filter(u => u.status === status);
  if (blood_type) items = items.filter(u => u.blood_type === blood_type);
  if (site_id)   items = items.filter(u => u.site_id === site_id); // NEW
  res.json(items);
});

r.post('/', (req, res) => {
  const unit = { id: Date.now().toString(), status: 'available', version: 0, ...req.body };
  // derive site_id from fridge if missing
  if (!unit.site_id && unit.fridge_id) {
    const f = repo.fridges.find(x => x.id === unit.fridge_id);
    if (f?.site_id) unit.site_id = f.site_id;
  }
  repo.bloodUnits.push(unit);
  res.status(201).json(unit);
});

r.patch('/:id', (req, res) => {
  const unit = repo.bloodUnits.find(u => u.id === req.params.id);
  if (!unit) return res.status(404).json({ error: 'Not found' });
  Object.assign(unit, req.body);
  res.json(unit);
});

export default r;
