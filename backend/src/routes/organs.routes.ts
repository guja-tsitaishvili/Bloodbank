import { Router } from 'express';
import { repo } from '../repo.js';

const r = Router();

r.get('/', (req, res) => {
  const { status, type } = req.query as { status?: string; type?: string };
  let items = repo.organs;
  if (status) items = items.filter(o => o.status === status);
  if (type) items = items.filter(o => o.type === type);
  res.json(items);
});

r.post('/', (req, res) => {
  const organ = { id: Date.now().toString(), status: 'available', ...req.body };
  repo.organs.push(organ);
  res.status(201).json(organ);
});

r.patch('/:id', (req, res) => {
  const organ = repo.organs.find(o => o.id === req.params.id);
  if (!organ) return res.status(404).json({ error: 'Not found' });
  Object.assign(organ, req.body);
  res.json(organ);
});

export default r;
