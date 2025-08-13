import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBloodUnits } from '@/features/inventory/inventorySlice.js';
import { fetchFridges } from '@/features/fridges/fridgesSlice.js';
import {
  Paper, Stack, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  Chip, FormControl, InputLabel, Select, MenuItem, Button, Box
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+'];
const STATUSES = ['available','reserved','used'];

const THRESHOLD = { 'O-':3,'O+':4,'A-':3,'A+':4,'B-':2,'B+':3,'AB-':2,'AB+':2 };

function daysLeft(expiresAt) {
  const ms = new Date(expiresAt) - Date.now();
  return Math.floor(ms / 86400000); // 24*60*60*1000
}

function statusChip(s) {
  if (s === 'available') return <Chip label="available" size="small" />;
  if (s === 'reserved')  return <Chip label="reserved" color="warning" size="small" />;
  if (s === 'used')      return <Chip label="used" color="default" size="small" />;
  return <Chip label={s} size="small" />;
}

export default function InventoryBlood(){
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { blood } = useSelector(s=>s.inventory);
  const fridges = useSelector(s=>s.fridges.items);

  // filters
  const [bloodType, setBloodType] = useState('');
  const [status, setStatus] = useState('available'); // default to available
  const [fridge, setFridge] = useState(''); // fridge_id

  // load data
  useEffect(()=>{ dispatch(fetchFridges()); }, [dispatch]);
  useEffect(()=>{
    const q = {};
    if (status) q.status = status;
    if (bloodType) q.blood_type = bloodType;
    dispatch(fetchBloodUnits(q));
  }, [dispatch, status, bloodType]);

  // fridge lookup
  const fridgeMap = useMemo(()=> {
    const m = {};
    for (const f of fridges) m[f.id] = f.name || f.id;
    return m;
  }, [fridges]);

  // client-side fridge filter
  const filtered = useMemo(()=>{
    return blood.filter(u => !fridge || u.fridge_id === fridge);
  }, [blood, fridge]);

  // summary by type (based on filtered list)
  const byType = useMemo(()=>{
    const map = {};
    for (const u of filtered){ map[u.blood_type] = (map[u.blood_type]||0)+1; }
    return map;
  }, [filtered]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Inventory — Blood</Typography>

      {/* Filters */}
      <Paper sx={{ p:2 }}>
        <Stack direction={{ xs:'column', sm:'row' }} gap={2}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Blood Type</InputLabel>
            <Select value={bloodType} label="Blood Type" onChange={(e)=>setBloodType(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {BLOOD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Status</InputLabel>
            <Select value={status} label="Status" onChange={(e)=>setStatus(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Fridge</InputLabel>
            <Select value={fridge} label="Fridge" onChange={(e)=>setFridge(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {fridges.map(f => <MenuItem key={f.id} value={f.id}>{f.name || f.id}</MenuItem>)}
            </Select>
          </FormControl>

          <Box sx={{ flex: 1 }} />
          <Button variant="outlined" onClick={()=>{ setBloodType(''); setStatus('available'); setFridge(''); }}>
            Reset
          </Button>
        </Stack>
      </Paper>

      {/* Summary by Type with Low/OK */}
      <Paper sx={{ p:2 }}>
        <Typography variant="subtitle1" sx={{ mb:1 }}>Summary by Blood Type</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Blood Type</TableCell>
              <TableCell align="right">Count</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {BLOOD_TYPES.map(type => {
              const count = byType[type] || 0;
              const low = count < (THRESHOLD[type] || 0);
              return (
                <TableRow key={type}>
                  <TableCell>{type}</TableCell>
                  <TableCell align="right">{count}</TableCell>
                  <TableCell>
                    {low ? <Chip label="Low" color="warning" size="small" /> : <Chip label="OK" size="small" />}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      {/* All Units */}
      <Paper sx={{ p:2 }}>
        <Typography variant="subtitle1" sx={{ mb:1 }}>All Units ({filtered.length})</Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Collected</TableCell>
              <TableCell>Expires</TableCell>
              <TableCell>Expiry Status</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Fridge</TableCell>
              <TableCell>Go</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map(u => {
              const dleft = daysLeft(u.expires_at);
              const expiryChip =
                dleft < 0 ? <Chip label="Expired" color="error" size="small" /> :
                dleft <= 7 ? <Chip label={`${dleft}d left`} color="warning" size="small" /> :
                             <Chip label={`${dleft}d left`} size="small" />;

              return (
                <TableRow key={u.id}>
                  <TableCell>{u.id.slice(-6)}</TableCell>
                  <TableCell>{u.blood_type}</TableCell>
                  <TableCell>{new Date(u.collected_at).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(u.expires_at).toLocaleDateString()}</TableCell>
                  <TableCell>{expiryChip}</TableCell>
                  <TableCell>{statusChip(u.status)}</TableCell>
                  <TableCell>
                    <Chip label={fridgeMap[u.fridge_id] || u.fridge_id || 'N/A'} size="small" />
                  </TableCell>
                  <TableCell>
                    <Button size="small" onClick={()=>navigate('/fridges')}>Fridges</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
