import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFridges } from '@/features/fridges/fridgesSlice.js';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody, LinearProgress, Chip, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
export default function Fridges(){
  const dispatch = useDispatch();
  const { items } = useSelector(s => s.fridges);

  useEffect(() => { dispatch(fetchFridges()); }, [dispatch]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Cold Storage — Fridges</Typography>
      <Paper sx={{ p:2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell align="right">Capacity</TableCell>
              <TableCell align="right">Used</TableCell>
              <TableCell>Utilization</TableCell>
              <TableCell align="right">Temp (°C)</TableCell>
              <TableCell align="right">Daily Cost</TableCell>
              <TableCell align="right">Monthly Cost</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map(f => (
              <TableRow key={f.id}>
                <TableCell><RouterLink to={`/fridges/${f.id}`}>{f.name}</RouterLink></TableCell>
                <TableCell>{f.name}</TableCell>
                <TableCell align="right">{f.capacity_units}</TableCell>
                <TableCell align="right">{f.used}</TableCell>
                <TableCell style={{ minWidth: 180 }}>
                  <LinearProgress variant="determinate" value={Math.round((f.utilization||0)*100)} />
                </TableCell>
                <TableCell align="right">
                  {f.temperature_c?.toFixed(1)} {f.temp_ok ? <Chip label="OK" size="small"/> : <Chip label="Out of range" color="warning" size="small"/>}
                </TableCell>
                <TableCell align="right">{f.daily_cost?.toFixed(2)}</TableCell>
                <TableCell align="right">{f.monthly_cost?.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}