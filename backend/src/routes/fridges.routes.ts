import { Router } from 'express';
import { repo } from '../repo.js';
import { fridgeUtilization, fridgeMonthlyEnergy, fridgeLatestStatus } from '../services/fridges.js';
import { requireRole } from '../middleware/auth.js'; // JS file ok (tsconfig allowJs)

const r = Router();

// List fridges with computed utilization & cost
r.get('/', (_req, res) => {
  res.json(fridgeUtilization());
});

// Create a new fridge
r.post('/', requireRole('admin'), (req, res) => {
  const f = { id: `F-${Date.now()}`, ...req.body };
  repo.fridges.push(f);
  res.status(201).json(f);
});

// Update fridge
r.patch('/:id', requireRole('admin'), (req, res) => {
  const f = repo.fridges.find(x => x.id === req.params.id);
  if (!f) return res.status(404).json({ error: 'Not found' });
  Object.assign(f, req.body);
  res.json(f);
});

// Reading list
r.get('/:id/readings', requireRole('nurse','admin'), (req, res) => {
  const items = repo.fridge_readings
    .filter(x => x.fridge_id === req.params.id)
    .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
  res.json(items);
});

// Create reading
r.post('/:id/readings', (req, res) => {
  const f = repo.fridges.find(x => x.id === req.params.id);
  if (!f) return res.status(404).json({ error: 'Fridge not found' });
  const row = { id: `R-${Date.now()}`, fridge_id: f.id, ...req.body };
  repo.fridge_readings.push(row);
  res.status(201).json(row);
});

// monthly energy
r.get('/:id/energy', (req, res) => {
  const y = Number(req.query.year);
  const m = Number(req.query.month);
  if (!y || !m) return res.status(400).json({ error: 'year & month required' });
  const kwh = fridgeMonthlyEnergy(req.params.id, y, m);
  res.json({ fridge_id: req.params.id, year: y, month: m, energy_kwh: kwh });
});

// latest status
r.get('/:id/status', (req, res) => {
  const last = fridgeLatestStatus(req.params.id);
  res.json(last || {});
});

export default r;
