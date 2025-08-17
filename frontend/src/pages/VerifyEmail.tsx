import { useEffect, useState } from 'react';
import { Alert, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthAPI } from '@/utils/api';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [status, setStatus] = useState<'idle'|'ok'|'error'>('idle');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const token = params.get('token') || '';
    (async () => {
      try {
        const { data } = await AuthAPI.verify(token);
        setStatus('ok'); setMessage(data?.message || 'Email verified. You can log in now.');
      } catch (e: any) {
        setStatus('error'); setMessage(e?.response?.data?.error || e.message || 'Invalid or expired token');
      }
    })();
  }, [params]);

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 420 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Email Verification</Typography>
          {status === 'idle' && <Typography>Verifying…</Typography>}
          {status === 'ok' && <Alert severity="success" sx={{ mb:2 }}>{message}</Alert>}
          {status === 'error' && <Alert severity="error" sx={{ mb:2 }}>{message}</Alert>}
          <Button variant="contained" onClick={()=>nav('/login')}>Go to Login</Button>
        </CardContent>
      </Card>
    </Stack>
  );
}
