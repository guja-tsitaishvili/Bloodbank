import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrgans } from '@/features/inventory/inventorySlice.js';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody, Stack, Typography } from '@mui/material';

export default function InventoryOrgans(){
  const dispatch = useDispatch();
  const { organs } = useSelector(s=>s.inventory);

  useEffect(()=>{ dispatch(fetchOrgans({ status: 'available' })); }, [dispatch]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Available Organs</Typography>
      <Paper sx={{ p:2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Donor Blood</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Retrieved</TableCell>
              <TableCell>Viable Until</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {organs.map(o => (
              <TableRow key={o.id}>
                <TableCell>{o.id.slice(-6)}</TableCell>
                <TableCell>{o.type}</TableCell>
                <TableCell>{o.donor_blood_type}</TableCell>
                <TableCell>{o.location?.city}</TableCell>
                <TableCell>{new Date(o.retrieved_at).toLocaleString()}</TableCell>
                <TableCell>{new Date(o.viable_until).toLocaleString()}</TableCell>
                <TableCell>{o.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}