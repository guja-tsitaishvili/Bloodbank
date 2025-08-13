// src/pages/Login.jsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from '@mui/material';
import { loginAsRole, selectAuth } from '@/features/auth/authSlice';
import { ROLES } from '@/utils/roles';

export default function Login() {
  const [role, setRole] = useState(ROLES.USER);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useSelector(selectAuth);

  const onLogin = () => {
    dispatch(loginAsRole(role)); // demo login; swap with real API when ready
    const to = loc.state?.from?.pathname || '/dashboard';
    nav(to, { replace: true });
  };

  if (user) nav('/dashboard', { replace: true });

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 360 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Sign in (Demo)</Typography>
          <Stack gap={2}>
            <FormControl fullWidth>
              <InputLabel id="role-label">Role</InputLabel>
              <Select labelId="role-label" label="Role" value={role} onChange={e => setRole(e.target.value)}>
                <MenuItem value={ROLES.ADMIN}>Admin</MenuItem>
                <MenuItem value={ROLES.DOCTOR}>Doctor</MenuItem>
                <MenuItem value={ROLES.USER}>User</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" onClick={onLogin}>Continue</Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
