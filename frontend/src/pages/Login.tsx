import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button, Card, CardContent, FormControl, InputLabel, MenuItem, Select,
  Stack, Typography, Tabs, Tab, TextField, Alert
} from '@mui/material';
import { loginAsRole, selectAuth } from '@/features/auth/authSlice';
import { ROLES } from '@/utils/roles';
import { loginUser, resendVerification } from '@/features/auth/authSlice';
import type { AppDispatch } from '@/store/store';

function validateEmail(value: string) {
  if (!value) return 'Email is required';
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return ok ? '' : 'Please enter a valid email address';
}

export default function Login() {
  const [tab, setTab] = useState<'demo'|'email'>('email');
  const [role, setRole] = useState(ROLES.USER);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useSelector(selectAuth);

  const onLoginDemo = () => {
    dispatch(loginAsRole(role));
    const to = (loc.state as any)?.from?.pathname || '/dashboard';
    nav(to, { replace: true });
  };

  const onLoginEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setInfo(null);
    const fe: { email?: string; password?: string } = {};
    const eMsg = validateEmail(email);
    if (eMsg) fe.email = eMsg;
    if (!password) fe.password = 'Password is required';
    setFieldErr(fe);
    if (Object.keys(fe).length) return;

    setSubmitting(true);
    try {
      await dispatch(loginUser({ email: email.trim().toLowerCase(), password })).unwrap();
      const to = (loc.state as any)?.from?.pathname || '/dashboard';
      nav(to, { replace: true });
    } catch (ex: any) {
      const status = ex?.response?.status || ex?.code;
      const msg  = ex?.response?.data?.error || ex?.message || 'Login failed';
      setErr(msg);
      if (status === 401) {
        // invalid credentials → mark both
        setFieldErr({ email: '', password: 'Invalid email or password' });
      }
      if (status === 403 || String(msg).toLowerCase().includes('not verified')) {
        setInfo('Your email is not verified. Check your inbox or click "Resend verification".');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    setInfo(null); setErr(null);
    const eMsg = validateEmail(email);
    if (eMsg) { setFieldErr({ email: eMsg }); return; }
    try {
      await dispatch(resendVerification(email.trim().toLowerCase())).unwrap();
      setInfo('Verification email sent (check inbox/spam).');
    } catch (ex: any) {
      setErr(ex?.message || 'Could not resend verification');
    }
  };

  if (user) nav('/dashboard', { replace: true });

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 420 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Sign in</Typography>
          <Tabs value={tab} onChange={(_,v)=>setTab(v)} sx={{ mb: 2 }}>
            <Tab label="Email" value="email" />
            <Tab label="Demo"  value="demo" />
          </Tabs>

          {tab === 'email' && (
            <form onSubmit={onLoginEmail} noValidate>
              <Stack gap={2}>
                {err && <Alert severity="error">{err}</Alert>}
                {info && <Alert severity="info" action={<Button onClick={onResend}>Resend verification</Button>}>{info}</Alert>}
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
                  helperText={fieldErr.password}
                  required
                />
                <Stack direction="row" gap={1}>
                  <Button variant="contained" type="submit" disabled={submitting}>
                    {submitting ? 'Signing in…' : 'Continue'}
                  </Button>
                  <Button variant="text" onClick={()=>nav('/register')}>Create account</Button>
                </Stack>
              </Stack>
            </form>
          )}

          {tab === 'demo' && (
            <Stack gap={2}>
              <FormControl fullWidth>
                <InputLabel id="role-label">Role</InputLabel>
                <Select labelId="role-label" label="Role" value={role} onChange={e => setRole(e.target.value)}>
                  <MenuItem value={ROLES.ADMIN}>Admin</MenuItem>
                  <MenuItem value={ROLES.DOCTOR}>Doctor</MenuItem>
                  <MenuItem value={ROLES.USER}>User</MenuItem>
                </Select>
              </FormControl>
              <Button variant="contained" onClick={onLoginDemo}>Continue</Button>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
