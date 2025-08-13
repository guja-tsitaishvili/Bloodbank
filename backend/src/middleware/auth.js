import { repo } from '../repo.js';

export function attachUser(req, _res, next){
  const userId = req.header('x-user-id'); // demo only
  req.user = repo.users.find(u => u.id === userId) || null;
  next();
}

export function requireRole(...roles){
  return (req,res,next)=>{
    if (!req.user) return res.status(401).json({error:'unauthenticated'});
    if (!roles.includes(req.user.role)) return res.status(403).json({error:'forbidden'});
    next();
  };
}