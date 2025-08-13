// src/components/Nav.jsx
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import RoleGuard from '@/components/RoleGuard.jsx';
import { PERMS, ROLES } from '@/utils/roles';
import { useSelector, useDispatch } from 'react-redux';
import { logout, selectAuth } from '@/features/auth/authSlice';

export default function Nav(){
  const loc = useLocation();
  const dispatch = useDispatch();
  const { user, roles } = useSelector(selectAuth);
  const Btn = ({to, children}) => (
    <Button component={Link} to={to} color={loc.pathname===to? 'secondary':'inherit'}>{children}</Button>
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

            <Typography variant="body2" sx={{ mx: 2, opacity: 0.8 }}>
              {user.name} ({roles.join(', ')})
            </Typography>
            <Button onClick={()=>dispatch(logout())} color="inherit">Logout</Button>
          </>
        ) : (
          <Btn to="/login">Login</Btn>
        )}
      </Toolbar>
    </AppBar>
  );
}
