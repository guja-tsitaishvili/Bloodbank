import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import RoleGuard from '@/components/RoleGuard';
import { PERMS } from '@/utils/roles';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout, selectAuth } from '@/features/auth/authSlice';


export default function Nav() {
  const loc = useLocation();
  const dispatch = useAppDispatch();
  const { user, roles } = useAppSelector(selectAuth);

  const Btn = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Button component={Link} to={to} color={loc.pathname === to ? 'secondary' : 'inherit'}>
      {children}
    </Button>
  );

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 1 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>Blood & Organ</Typography>
        {user ? (
          <>
            <Btn to="/dashboard">Dashboard</Btn>

            <RoleGuard anyOf={PERMS.VIEW_DONORS}><Btn to="/donors">Donors</Btn></RoleGuard>
            <RoleGuard anyOf={PERMS.VIEW_REQUESTS}><Btn to="/requests">Requests</Btn></RoleGuard>
            <RoleGuard anyOf={PERMS.VIEW_INVENTORY}><Btn to="/inventory/blood">Blood</Btn></RoleGuard>
            <RoleGuard anyOf={PERMS.VIEW_INVENTORY}><Btn to="/inventory/organs">Organs</Btn></RoleGuard>
            <RoleGuard anyOf={PERMS.VIEW_FRIDGES}><Btn to="/fridges">Fridges</Btn></RoleGuard>
<RoleGuard anyOf={['admin']}>  <Btn to="/control-room">Control Room</Btn> </RoleGuard>
            <Typography variant="body2" sx={{ mx: 2, opacity: 0.8 }}>
              {user.name} ({roles.join(', ')})
            </Typography>
            <Button onClick={() => dispatch(logout())} color="inherit">Logout</Button>
          </>
        ) : (
          <Btn to="/login">Login</Btn>
        )}
      </Toolbar>
    </AppBar>
  );
}
