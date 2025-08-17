import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { repo } from '../repo.js';
import { sendTemplate } from '../email/mailer.js';
import type { AuthUser, Role, VerificationToken, PublicUser } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const TOKEN_TTL_HOURS = Number(process.env.TOKEN_TTL_HOURS || '24');
const ALLOWED_EMAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com']);

const PasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/\d/, 'Password must include a number')
  .regex(/[^A-Za-z0-9]/, 'Password must include a symbol');

const EmailSchema = z
  .string()
  .email()
  .refine((email) => {
    const domain = email.split('@')[1]?.toLowerCase();
    return domain && ALLOWED_EMAIL_DOMAINS.has(domain);
  }, { message: `Email domain must be one of: ${Array.from(ALLOWED_EMAIL_DOMAINS).join(', ')}` });

export const RegisterSchema = z.object({
  name: z.string().min(2).max(80),
  email: EmailSchema,
  password: PasswordSchema,
  role: z.string().optional(),
  roles: z.array(z.enum(['admin','doctor','nurse','receptionist','patient','user'])).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function toPublicUser(u: AuthUser): PublicUser {
  const { password_hash, ...rest } = u;
  return rest;
}

export function hashPasswordSync(pw: string) {
  return bcrypt.hashSync(pw, 10);
}

export function verifyPasswordSync(pw: string, hash?: string): boolean {
  if (!hash) return false;
  return bcrypt.compareSync(pw, hash);
}

export function issueJwt(user: AuthUser) {
  return jwt.sign(
    { sub: user.id, email: user.email, roles: user.roles, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function findUserByEmail(email: string) {
  const e = email.trim().toLowerCase();
  return repo.users.find(u => u.email?.toLowerCase() === e) || null;
}

export function createUser(input: z.infer<typeof RegisterSchema>): AuthUser {
  const id = `U-${nanoid(10)}`;
  let roles: Role[] = ['user'];
  if (input.roles?.length) roles = input.roles as Role[];
  else if (input.role) roles = [input.role as Role];

  const user: AuthUser = {
    id,
    name: input.name,
    email: input.email.trim().toLowerCase(),
    roles,
    verified: false,
    password_hash: hashPasswordSync(input.password),
    created_at: new Date().toISOString(),
  };
  repo.users.push(user);
  return user;
}

export function createVerificationToken(userId: string): VerificationToken {
  const token = nanoid(48);
  const now = new Date();
  const expires = new Date(now.getTime() + TOKEN_TTL_HOURS * 3600 * 1000);
  const row: VerificationToken = {
    token,
    user_id: userId,
    sent_at: now.toISOString(),
    expires_at: expires.toISOString(),
    used: false,
  };
  repo.verification_tokens.push(row);
  return row;
}

export function findValidToken(token: string) {
  const row = repo.verification_tokens.find(t => t.token === token);
  if (!row) return null;
  if (row.used) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return row;
}

export function markTokenUsed(token: string) {
  const row = repo.verification_tokens.find(t => t.token === token);
  if (row) row.used = true;
}

export async function register(payload: unknown) {
  const data = RegisterSchema.parse(payload);

  if (findUserByEmail(data.email)) {
    const err = new Error('This email is already in use.');
    (err as any).code = 409;
    throw err;
  }

  const user = createUser(data);
  const vt = createVerificationToken(user.id);
  await sendTemplate(user.email, 'verify_email', { email: user.email, token: vt.token });

  return { ok: true, user: toPublicUser(user) };
}

export async function login(payload: unknown) {
  const data = LoginSchema.parse(payload);
  const user = findUserByEmail(data.email);
  const invalid = new Error('Invalid credentials');

  if (!user) throw invalid;
  if (!verifyPasswordSync(data.password, user.password_hash)) throw invalid;

  if (!user.verified) {
    const e = new Error('Email is not verified. Check your inbox or request a new verification email.');
    (e as any).code = 403;
    throw e;
  }

  const token = issueJwt(user);
  return { token, user: toPublicUser(user) };
}

export async function verifyEmailToken(token: string) {
  const row = findValidToken(token);
  if (!row) throw new Error('Invalid or expired verification token.');

  const user = repo.users.find(u => u.id === row.user_id);
  if (!user) throw new Error('User not found for this token.');

  user.verified = true;
  markTokenUsed(token);
  return { ok: true };
}

export async function resendVerification(email: string) {
  const user = findUserByEmail(email);
  if (!user) return { ok: true };
  const vt = createVerificationToken(user.id);
  await sendTemplate(user.email, 'verify_email', { email: user.email, token: vt.token });
  return { ok: true };
}
