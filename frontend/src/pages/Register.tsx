import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button, Card, CardContent, Stack, TextField, Typography, Alert, MenuItem } from '@mui/material';
import { registerUser } from '@/features/auth/authSlice';
import type { AppDispatch } from '@/store/store';
import { ROLES } from '@/utils/roles';
import { useNavigate } from 'react-router-dom';

type FieldErrors = Partial<Record<'name'|'email'|'password'|'confirm', string>>;

const ALLOWED_EMAIL_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com']);

function validateEmail(value: string) {
  if (!value) return 'Email is required';
  // Basic email check
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (!ok) return 'Please enter a valid email address';
  // Domain whitelist (mirror backend)
  const domain = value.split('@')[1]?.toLowerCase();
  if (!domain || !ALLOWED_EMAIL_DOMAINS.has(domain)) {
    return `Email domain must be one of: ${Array.from(ALLOWED_EMAIL_DOMAINS).join(', ')}`;
  }
  return '';
}

function passwordIssues(pw: string): string[] {
  const issues: string[] = [];
  if (pw.length < 8) issues.push('At least 8 characters');
  if (!/[A-Z]/.test(pw)) issues.push('At least one uppercase letter');
  if (!/[a-z]/.test(pw)) issues.push('At least one lowercase letter');
  if (!/\d/.test(pw)) issues.push('At least one number');
  if (!/[^A-Za-z0-9]/.test(pw)) issues.push('At least one symbol');
  return issues;
}

export default function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const nav = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(ROLES.USER);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [fieldErr, setFieldErr] = useState<FieldErrors>({});
  const [formErr, setFormErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pwIssues = useMemo(() => passwordIssues(password), [password]);

  const validateAll = () => {
    const fe: FieldErrors = {};
    if (!name || name.trim().length < 2) fe.name = 'Name should be at least 2 characters';
    const e = validateEmail(email);
    if (e) fe.email = e;
    if (pwIssues.length) fe.password = pwIssues.join(' · ');
    if (confirm !== password) fe.confirm = 'Passwords do not match';
    setFieldErr(fe);
    return Object.keys(fe).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await dispatch(registerUser({ name: name.trim(), email: email.trim().toLowerCase(), password, role })).unwrap();
      setDone(true);
    } catch (ex: any) {
      // Map server errors:
      // 409: email already in use
      const status = ex?.response?.status;
      const msg = ex?.response?.data?.error || ex?.message || 'Registration failed';
      const details = ex?.response?.data?.details as Array<{ path?: (string|number)[]; message?: string }> | undefined;

      if (status === 409) {
        setFieldErr(prev => ({ ...prev, email: 'This email is already in use' }));
      } else if (status === 400 && Array.isArray(details)) {
        // Zod issues → field errors
        const fe: FieldErrors = {};
        for (const d of details) {
          const key = String(d?.path?.[0] ?? '');
          if (key === 'email') fe.email = d.message || 'Invalid email';
          if (key === 'password') fe.password = d.message || 'Invalid password';
          if (key === 'name') fe.name = d.message || 'Invalid name';
          if (key === 'roles' || key === 'role') {
            // Show as form-level issue to avoid adding another field
            fe.name = fe.name || '';
          }
        }
        setFieldErr(prev => ({ ...prev, ...fe }));
        setFormErr(msg);
      } else {
        setFormErr(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 420 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Create account</Typography>

          {done ? (
            <Alert severity="success" sx={{ mb: 2 }}>
              Registration successful. Please check your email to verify your account.
            </Alert>
          ) : (
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Enter your info. We’ll email a verification link.
            </Typography>
          )}

          {formErr && <Alert severity="error" sx={{ mb: 2 }}>{formErr}</Alert>}

          {!done && (
            <form onSubmit={onSubmit} noValidate>
              <Stack gap={2}>
                <TextField
                  label="Name"
                  value={name}
                  onChange={e=>setName(e.target.value)}
                  error={!!fieldErr.name}
                  helperText={fieldErr.name}
                  required
                />
                <TextField
                  label="Email"
                  type="email"
                  value={email}
                  onChange={e=>setEmail(e.target.value)}
                  error={!!fieldErr.email}
                  helperText={fieldErr.email}
                  required
                />
                <TextField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={e=>setPassword(e.target.value)}
                  error={!!fieldErr.password}
                  helperText={fieldErr.password || 'At least 8 chars, include upper/lower/number/symbol'}
                  required
                />
                <TextField
                  label="Confirm Password"
                  type="password"
                  value={confirm}
                  onChange={e=>setConfirm(e.target.value)}
                  error={!!fieldErr.confirm}
                  helperText={fieldErr.confirm}
                  required
                />
                <TextField select label="Role" value={role} onChange={e=>setRole(e.target.value)} >
                  <MenuItem value={ROLES.USER}>User</MenuItem>
                  <MenuItem value={ROLES.DOCTOR}>Doctor</MenuItem>
                  <MenuItem value={ROLES.ADMIN}>Admin</MenuItem>
                </TextField>
                <Button variant="contained" type="submit" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Register'}
                </Button>
                <Button variant="text" onClick={()=>nav('/login')}>Already have an account? Sign in</Button>
              </Stack>
            </form>
          )}

          {done && (
            <Stack direction="row" gap={1} mt={2}>
              <Button variant="contained" onClick={()=>nav('/login')}>Go to Login</Button>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
