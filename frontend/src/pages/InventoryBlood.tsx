import { useMemo, useState } from 'react';
import { Paper, Stack, Typography, Table, TableHead, TableRow, TableCell, TableBody,
  Chip, FormControl, InputLabel, Select, MenuItem, Button, Box,
  Alert, LinearProgress, TableSortLabel } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { selectSim } from '@/store/simSlice';
import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';

import TableSkeleton from '@/components/state/TableSkeleton';
import EmptyState from '@/components/state/EmptyState';
import ErrorState from '@/components/state/ErrorState';
import { useAppSelector } from '@/store/hooks';

type BloodUnitRow = {
  id: string;
  blood_type: string;
  collected_at: string;
  expires_at: string;
  status: 'available' | 'reserved' | 'used' | string;
  fridge_id?: string;
};

type FridgeRow = { id: string; name?: string };

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+'] as const;
const STATUSES = ['available','reserved','used'] as const;
const THRESHOLD: Record<string, number> = { 'O-':3,'O+':4,'A-':3,'A+':4,'B-':2,'B+':3,'AB-':2,'AB+':2 };

function daysLeft(expiresAt: string) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.floor(ms / 86400000);
}

function statusChip(s?: string) {
  if (s === 'available') return <Chip label="available" size="small" color="success" variant="outlined" />;
  if (s === 'reserved')  return <Chip label="reserved" color="warning" size="small" />;
  if (s === 'used')      return <Chip label="used" size="small" />;
  return <Chip label={s || '—'} size="small" />;
}

export default function InventoryBlood() {
  const navigate = useNavigate();
  const sim = useAppSelector(selectSim);
  const isOffline = useOnlineStatus();

  const simDeps = [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline];

  // filters
  const [bloodType, setBloodType] = useState<string>('');
  const [status, setStatus] = useState<string>('available'); // default to available
  const [fridge, setFridge] = useState<string>(''); // fridge_id

  // build API path with server-side filters
  const unitsQS = (() => {
    const p = new URLSearchParams();
    if (status) p.set('status', status);
    if (bloodType) p.set('blood_type', bloodType);
    const s = p.toString();
    return s ? `?${s}` : '';
  })();

  // fetch lists via shared hook
  const { items: blood,  loading: buLoading, error: buError, reload: reloadUnits } =
    useApiList<BloodUnitRow>(`/blood-units${unitsQS}`, [status, bloodType, ...simDeps], { sim });

  const { items: fridges, loading: fLoading,  error: fError,  reload: reloadFridges } =
    useApiList<FridgeRow>('/fridges', simDeps, { sim });

  const loading = buLoading || fLoading;
  const error = buError || fError;

  const reloadAll = () => { void reloadUnits(); void reloadFridges(); };

  // fridge lookup
  const fridgeMap = useMemo<Record<string, string>>(()=> {
    const m: Record<string, string> = {};
    for (const f of fridges) m[f.id] = f.name || f.id;
    return m;
  }, [fridges]);

  // client-side fridge filter
  const filtered = useMemo(()=> blood.filter(u => !fridge || u.fridge_id === fridge), [blood, fridge]);

  // summary by type (based on filtered list)
  const byType = useMemo(()=> {
    const map: Record<string, number> = {};
    for (const u of filtered){ map[u.blood_type] = (map[u.blood_type]||0)+1; }
    return map;
  }, [filtered]);

  // sorting
  type SortKey = 'id' | 'blood_type' | 'collected_at' | 'expires_at' | 'status' | 'fridge';
  const [orderBy, setOrderBy] = useState<SortKey>('expires_at'); // default soonest expiry first
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const handleSort = (key: SortKey) => {
    if (orderBy === key) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setOrderBy(key); setOrder('asc'); }
  };

  const getVal = (u: BloodUnitRow, key: SortKey): string | number => {
    switch (key) {
      case 'id':           return u?.id || '';
      case 'blood_type':   return u?.blood_type || '';
      case 'collected_at': return u?.collected_at ? new Date(u.collected_at).getTime() : 0;
      case 'expires_at':   return u?.expires_at ? new Date(u.expires_at).getTime() : 0;
      case 'status':       return (u?.status || '').toLowerCase();
      case 'fridge':       return fridgeMap[u?.fridge_id || ''] || u?.fridge_id || '';
      default:             return '';
    }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(filtered) ? [...filtered] : [];
    rows.sort((a,b)=>{
      const av = getVal(a, orderBy) as any;
      const bv = getVal(b, orderBy) as any;
      if (av < bv) return order === 'asc' ? -1 : 1;
      if (av > bv) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [filtered, orderBy, order, fridgeMap]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Inventory — Blood</Typography>

      {loading && <LinearProgress sx={{ height: 3, borderRadius: 1 }} />}

      {(isOffline || sim?.offline) && (
        <Alert severity="warning">You’re offline{sim?.offline ? ' (simulated)' : ''}. Showing cached data if available.</Alert>
      )}

      {error && (
        <Alert severity="error" action={<Button color="inherit" size="small" onClick={reloadAll}>Retry</Button>}>
          {error.message || 'Failed to load inventory data.'}
        </Alert>
      )}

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
        {loading ? (
          <TableSkeleton rows={BLOOD_TYPES.length} cols={3} />
        ) : (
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
        )}
      </Paper>

      {/* All Units */}
      <Paper sx={{ p:2 }}>
        <Typography variant="subtitle1" sx={{ mb:1 }}>All Units ({sorted.length})</Typography>

        {loading && <TableSkeleton rows={8} cols={8} />}

        {!loading && !error && sorted.length === 0 && (
          <EmptyState
            title="No units match your filters"
            subtitle="Try clearing filters or changing status."
            actionLabel="Clear filters"
            onAction={()=>{ setBloodType(''); setStatus(''); setFridge(''); }}
          />
        )}

        {!loading && !error && sorted.length > 0 && (
          <Table size="small">
            <TableHead>
              <TableRow>
                {([
                  ['id','ID'], ['blood_type','Type'], ['collected_at','Collected'],
                  ['expires_at','Expires'], ['expiry','Expiry Status'], ['status','Status'],
                  ['fridge','Fridge'], ['go','Go']
                ] as const).map(([key,label]) => (
                  <TableCell key={key}
                    sortDirection={['expiry','go'].includes(key) ? false : (orderBy === key ? order : false)}
                  >
                    {['expiry','go'].includes(key) ? (
                      label
                    ) : (
                      <TableSortLabel
                        active={orderBy === key}
                        direction={orderBy === key ? order : 'asc'}
                        onClick={() => handleSort(key as SortKey)}
                      >
                        {label}
                      </TableSortLabel>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {sorted.map(u => {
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
                    <TableCell><Chip label={fridgeMap[u.fridge_id || ''] || u.fridge_id || 'N/A'} size="small" /></TableCell>
                    <TableCell><Button size="small" onClick={()=>navigate('/fridges')}>Fridges</Button></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
