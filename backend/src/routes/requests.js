import { Router } from 'express';
import { repo } from '../repo.js';
import { rankDonorsForRequest, rankOrgansForRequest } from '../matching.js';
import { sim } from '../sim.js';

const r = Router();

r.get('/', sim, (_req, res) => {
  // ?empty=1 -> simulate empty list
  if (_req.query.empty) return res.json([]);
  res.json(repo.requests);
});

r.post('/:id/match', sim, (req,res) => {
  const request = repo.requests.find(x => x.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });

  let matches = [];
  if (request.kind === 'organ') {
    matches = rankOrgansForRequest(request, repo.organs).slice(0, 10);
  } else {
    matches = rankDonorsForRequest(request, repo.donors).slice(0, 10);
  }

  // ?empty=1 -> force empty matches
  if (req.query.empty) return res.json({ matches: [] });
  res.json({ matches });
});

export default r;
