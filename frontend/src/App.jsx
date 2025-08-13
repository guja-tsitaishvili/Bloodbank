// frontend/src/App.jsx
import { CssBaseline, Container } from '@mui/material';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Donors from './pages/Donors.jsx';
import Requests from './pages/Requests.jsx';
import InventoryBlood from './pages/InventoryBlood.jsx';
import InventoryOrgans from './pages/InventoryOrgans.jsx';
import Nav from './components/Nav.jsx';
import Fridges from './pages/Fridges.jsx';
import FridgeDetails from './pages/FridgeDetails.jsx';

export default function App(){
  return (
    <>
      <CssBaseline />
      <Nav />
      <Container sx={{ py: 3 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/donors" element={<Donors />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/inventory/blood" element={<InventoryBlood />} />
          <Route path="/inventory/organs" element={<InventoryOrgans />} />
          <Route path="/fridges" element={<Fridges />} />
          <Route path="/fridges/:id" element={<FridgeDetails />} />
        </Routes>
      </Container>
    </>
  );
}
