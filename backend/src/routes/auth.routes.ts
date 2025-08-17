import { Router } from 'express';
import { z } from 'zod';
import { register, login, verifyEmailToken, resendVerification, RegisterSchema, LoginSchema } from '../services/auth.js';

const r = Router();

r.post('/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.issues });
  try {
    const out = await register(parsed.data);
    res.status(201).json(out);
  } catch (e: any) {
    const code = e?.code === 409 ? 409 : 500;
    res.status(code).json({ error: e?.message || 'Server error' });
  }
});

r.get('/verify', async (req, res) => {
  const token = String(req.query.token || '');
  try {
    const out = await verifyEmailToken(token);
    res.json(out);
  } catch (e: any) {
    res.status(400).json({ error: e?.message || 'Invalid or expired token' });
  }
});

r.post('/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload', details: parsed.error.issues });
  try {
    const out = await login(parsed.data);
    res.json(out);
  } catch (e: any) {
    const msg = e?.message || 'Invalid credentials';
    const code = e?.code === 403 ? 403 : 401;
    res.status(code).json({ error: msg });
  }
});

r.post('/resend-verification', async (req, res) => {
  const email = z.string().email().safeParse(req.body?.email);
  if (!email.success) return res.status(400).json({ error: 'Invalid email' });
  try {
    const out = await resendVerification(email.data);
    res.json(out);
  } catch (e: any) {
    res.status(500).json({ error: e?.message || 'Server error' });
  }
});

export default r;
