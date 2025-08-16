import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button, Card, CardContent, FormControl, InputLabel, MenuItem,
  Select, Stack, Typography
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { loginAsRole, selectAuth } from '@/features/auth/authSlice';
import { ROLES } from '@/utils/roles';
import type { Role } from '@/types/domain';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function Login() {
  const [role, setRole] = useState<Role>(ROLES.USER as Role);
  const dispatch = useAppDispatch();
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useAppSelector(selectAuth);

  const onLogin = () => {
    dispatch(loginAsRole(role)); // demo login; swap with real API when ready
    const to = (loc.state as any)?.from?.pathname || '/dashboard';
    nav(to, { replace: true });
  };

  if (user) nav('/dashboard', { replace: true });

  const onChange = (e: SelectChangeEvent<string>) => setRole(e.target.value as Role);

  return (
    <Stack alignItems="center" mt={6}>
      <Card sx={{ minWidth: 360 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Sign in (Demo)</Typography>
          <Stack gap={2}>
            <FormControl fullWidth>
              <InputLabel id="role-label">Role</InputLabel>
              <Select labelId="role-label" label="Role" value={role} onChange={onChange}>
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
