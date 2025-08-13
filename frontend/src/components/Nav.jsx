import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';

export default function Nav(){
  const loc = useLocation();
  const Btn = ({to, children}) => (
    <Button component={Link} to={to} color={loc.pathname===to? 'secondary':'inherit'}>{children}</Button>
  );
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>Blood & Organ</Typography>
        <Btn to="/dashboard">Dashboard</Btn>
        <Btn to="/donors">Donors</Btn>
        <Btn to="/requests">Requests</Btn>
        <Btn to="/inventory/blood">Blood</Btn>
        <Btn to="/inventory/organs">Organs</Btn>
        <Btn to="/fridges">Fridges</Btn>
      </Toolbar>
    </AppBar>
  );
}