import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { repo } from '../repo.js';

const r = Router();

// Enable ONLY in non-production
const DEV_ENABLED = process.env.NODE_ENV !== 'production';

r.get('/login-token', (req, res) => {
  if (!DEV_ENABLED) return res.status(403).json({ error: 'Dev login disabled in production' });

  const userId = (req.query.user as string) || 'U-1'; // default to seeded admin
  const user = repo.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: `User ${userId} not found` });

  const secret = process.env.JWT_SECRET || 'dev-secret';
  const token = jwt.sign({ sub: user.id }, secret);

  res.json({
    token,
    user: { id: user.id, name: user.name, roles: user.roles }
  });
});

export default r;
