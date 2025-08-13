// src/App.jsx
import { CssBaseline, Container } from '@mui/material';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import AppLayout from './components/layouts/AppLayout';
import Donors from './pages/Donors.jsx';
import Requests from './pages/Requests.jsx';
import InventoryBlood from './pages/InventoryBlood.jsx';
import InventoryOrgans from './pages/InventoryOrgans.jsx';
import Nav from './components/Nav.jsx';
import Fridges from './pages/Fridges.jsx';
import FridgeDetails from './pages/FridgeDetails.jsx';

import Login from './pages/Login.jsx';
import Unauthorized from './pages/Unauthorized.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import { ROLES, PERMS } from './utils/roles.js';

export default function App(){
  return (
    <>
      <AppLayout>
        <CssBaseline />
        <Nav />
        <Container sx={{ py: 3 }}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route path="/dashboard" element={
              <RequireAuth roles={[ROLES.ADMIN, ROLES.DOCTOR, ROLES.USER]}>
                <Dashboard />
              </RequireAuth>
            } />

            <Route path="/donors" element={
              <RequireAuth roles={PERMS.VIEW_DONORS}>
                <Donors />
              </RequireAuth>
            } />

            <Route path="/requests" element={
              <RequireAuth roles={PERMS.VIEW_REQUESTS}>
                <Requests />
              </RequireAuth>
            } />

            <Route path="/inventory/blood" element={
              <RequireAuth roles={PERMS.VIEW_INVENTORY}>
                <InventoryBlood />
              </RequireAuth>
            } />

            <Route path="/inventory/organs" element={
              <RequireAuth roles={PERMS.VIEW_INVENTORY}>
                <InventoryOrgans />
              </RequireAuth>
            } />

            <Route path="/fridges" element={
              <RequireAuth roles={PERMS.VIEW_FRIDGES}>
                <Fridges />
              </RequireAuth>
            } />
            <Route path="/fridges/:id" element={
              <RequireAuth roles={PERMS.VIEW_FRIDGES}>
                <FridgeDetails />
              </RequireAuth>
            } />
          </Routes>
        </Container>
      </AppLayout>
    </>
  );
}
