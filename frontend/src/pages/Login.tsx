// File: src/pages/Login.tsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  SelectChangeEvent,
} from '@mui/material';
import { loginAsRole, selectAuth } from '@/features/auth/authSlice';
import { ROLES, Role } from '@/utils/roles';
import type { AppDispatch } from '@/store/store';

export default function Login() {
  const [role, setRole] = useState<Role>(ROLES.USER);
  const dispatch = useDispatch<AppDispatch>();
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = (useSelector as any)(selectAuth) as { user: unknown };

  const onLogin = () => {
    dispatch(loginAsRole(role) as any); // Why: action typing depends on your authSlice; keeping flexible.
    const to = (loc.state as any)?.from?.pathname || '/dashboard';
    nav(to, { replace: true });
  };

  if (user) nav('/dashboard', { replace: true });

  const onChange = (e: SelectChangeEvent<string>) => setRole(e.target.value as Role);

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 360 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Sign in (Demo)
          </Typography>
          <Stack gap={2}>
            <FormControl fullWidth>
              <InputLabel id="role-label">Role</InputLabel>
              <Select
                labelId="role-label"
                label="Role"
                value={role}
                onChange={onChange}
              >
                <MenuItem value={ROLES.ADMIN}>Admin</MenuItem>
                <MenuItem value={ROLES.DOCTOR}>Doctor</MenuItem>
                <MenuItem value={ROLES.USER}>User</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" onClick={onLogin}>
              Continue
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
