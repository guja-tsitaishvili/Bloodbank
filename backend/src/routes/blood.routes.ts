import { Router } from 'express';
import { repo } from '../repo.js';

const r = Router();

r.get('/', (req, res) => {
  const { status, blood_type } = req.query as { status?: string; blood_type?: string };
  let items = repo.bloodUnits;
  if (status) items = items.filter(u => u.status === status);
  if (blood_type) items = items.filter(u => u.blood_type === blood_type);
  res.json(items);
});

r.post('/', (req, res) => {
  const unit = { id: Date.now().toString(), status: 'available', ...req.body };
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
