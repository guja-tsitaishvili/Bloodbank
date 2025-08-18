import { CssBaseline, Container } from '@mui/material';
import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard from '@/pages/Dashboard';
import AppLayout from '@/components/layouts/AppLayout'; // still .jsx under the hood is fine
import Donors from '@/pages/Donors';
import Requests from '@/pages/Requests';
import InventoryBlood from '@/pages/InventoryBlood';
import InventoryOrgans from '@/pages/InventoryOrgans';
import Nav from '@/components/Nav';
import Fridges from '@/pages/Fridges';
import FridgeDetails from '@/pages/FridgeDetails';
// imports:
import DevLogin from '@/pages/DevLogin';
import ControlRoom from '@/pages/ControlRoom';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Login from '@/pages/Login';
import Unauthorized from '@/pages/Unauthorized';
import RequireAuth from '@/components/RequireAuth';
import { ROLES, PERMS } from '@/utils/roles';

export default function App() {
  return (
    <AppLayout>
      <CssBaseline />
      <Nav />
      <Container sx={{ py: 3 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dev-login" element={<DevLogin />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
<Route path="/register" element={<Register />} />
<Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth roles={[ROLES.ADMIN, ROLES.DOCTOR, ROLES.USER]}>
                <Dashboard />
              </RequireAuth>
            }
          />

          <Route
            path="/donors"
            element={
              <RequireAuth roles={PERMS.VIEW_DONORS}>
                <Donors />
              </RequireAuth>
            }
          />

          <Route
            path="/requests"
            element={
              <RequireAuth roles={PERMS.VIEW_REQUESTS}>
                <Requests />
              </RequireAuth>
            }
          />

          <Route
            path="/inventory/blood"
            element={
              <RequireAuth roles={PERMS.VIEW_INVENTORY}>
                <InventoryBlood />
              </RequireAuth>
            }
          />

          <Route
            path="/inventory/organs"
            element={
              <RequireAuth roles={PERMS.VIEW_INVENTORY}>
                <InventoryOrgans />
              </RequireAuth>
            }
          />

          <Route
            path="/fridges"
            element={
              <RequireAuth roles={PERMS.VIEW_FRIDGES}>
                <Fridges />
              </RequireAuth>
            }
          />

          <Route
            path="/fridges/:id"
            element={
              <RequireAuth roles={PERMS.VIEW_FRIDGES}>
                <FridgeDetails />
              </RequireAuth>
            }
          />

          <Route
  path="/control-room"
  element={
    <RequireAuth roles={[ROLES.ADMIN]}>
      <ControlRoom />
    </RequireAuth>
  }
/>
        </Routes>
      </Container>
    </AppLayout>
  );
}
