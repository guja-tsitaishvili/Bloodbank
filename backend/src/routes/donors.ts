import { Router } from 'express';
import { repo } from '../repo.js';

const r = Router();

r.get('/', (_req, res) => {
  res.json(repo.donors);
});

r.post('/', (req, res) => {
  const donor = { id: Date.now().toString(), ...req.body };
  repo.donors.push(donor);
  res.status(201).json(donor);
});

export default r;
