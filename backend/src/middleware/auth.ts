import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { repo } from '../repo.js';

declare global {
  namespace Express {
    interface Request { user?: any | null; }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) { req.user = null; return next(); }
  const token = auth.slice('Bearer '.length);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    req.user = repo.users.find(u => u.id === payload.sub) || null;
  } catch { req.user = null; }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    if (!roles.length) return next();

    // Support both legacy single role and new roles[]
    const userRoles: string[] = Array.isArray(req.user.roles)
      ? req.user.roles
      : (req.user.role ? [req.user.role] : []);

    if (!roles.some(r => userRoles.includes(r))) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}