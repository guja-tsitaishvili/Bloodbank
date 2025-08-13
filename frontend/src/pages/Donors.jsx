import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDonors } from '../features/donors/donorsSlice.js';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';

export default function Donors(){
  const dispatch = useDispatch();
  const { items } = useSelector(s=>s.donors);
  useEffect(()=>{ dispatch(fetchDonors()); }, [dispatch]);
  return (
    <Paper sx={{ p:2 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Blood Type</TableCell>
            <TableCell>City</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map(d=> (
            <TableRow key={d.id}>
              <TableCell>{d.name}</TableCell>
              <TableCell>{d.blood_type}</TableCell>
              <TableCell>{d.location?.city}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}