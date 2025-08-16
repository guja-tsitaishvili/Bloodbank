import { Router } from 'express';
import { repo } from '../repo.js';
import { rankDonorsForRequest, rankOrgansForRequest, isBloodRequest, isOrganRequest } from '../matching.js';
import { sim } from '../sim.js';

const r = Router();

r.get('/', sim, (req, res) => {
  if (req.query.empty) return res.json([]);
  res.json(repo.requests);
});

r.post('/:id/match', sim, (req, res) => {
  const request = repo.requests.find(x => x.id === req.params.id);
  if (!request) return res.status(404).json({ error: 'Not found' });

  let matches: any[] = [];
  if (isOrganRequest(request)) {
    matches = rankOrgansForRequest(request, repo.organs).slice(0, 10);
  } else if (isBloodRequest(request)) {
    matches = rankDonorsForRequest(request, repo.donors).slice(0, 10);
  }

  if (req.query.empty) return res.json({ matches: [] });
  res.json({ matches });
});

export default r;
