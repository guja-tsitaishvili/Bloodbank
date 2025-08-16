import { useMemo, useState } from 'react';
import {
  Paper, Table, TableHead, TableRow, TableCell, TableBody, Stack, Typography,
  Alert, LinearProgress, TableSortLabel, Chip
} from '@mui/material';

import { selectSim } from '@/store/simSlice';
import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';

import TableSkeleton from '@/components/state/TableSkeleton';
import EmptyState from '@/components/state/EmptyState';
import ErrorState from '@/components/state/ErrorState';
import { useAppSelector } from '@/store/hooks';

type OrganRow = {
  id: string;
  type?: string;
  donor_blood_type?: string;
  location?: { city?: string };
  retrieved_at?: string;
  viable_until?: string;
  status?: string;
};

export default function InventoryOrgans() {
  const sim = useAppSelector(selectSim);
  const isOffline = useOnlineStatus();

  const simDeps = [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline];

  // server filter: available only
  const path = '/organs?status=available';
  const { items: organs, loading, error, reload } = useApiList<OrganRow>(path, simDeps, { sim });

  // sorting
  type SortKey = 'id' | 'type' | 'donor_blood' | 'city' | 'retrieved_at' | 'viable_until' | 'status';
  const [orderBy, setOrderBy] = useState<SortKey>('viable_until'); // default: soonest-first
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const handleSort = (key: SortKey) => {
    if (orderBy === key) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setOrderBy(key); setOrder('asc'); }
  };

  const getVal = (o: OrganRow, key: SortKey): string | number => {
    switch (key) {
      case 'id':           return o?.id || '';
      case 'type':         return (o?.type || '').toLowerCase();
      case 'donor_blood':  return (o?.donor_blood_type || '');
      case 'city':         return (o?.location?.city || '').toLowerCase();
      case 'retrieved_at': return o?.retrieved_at ? new Date(o.retrieved_at).getTime() : 0;
      case 'viable_until': return o?.viable_until ? new Date(o.viable_until).getTime() : 0;
      case 'status':       return (o?.status || '').toLowerCase();
      default: return '';
    }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(organs) ? [...organs] : [];
    rows.sort((a,b)=>{
      const av = getVal(a, orderBy) as any;
      const bv = getVal(b, orderBy) as any;
      if (av < bv) return order === 'asc' ? -1 : 1;
      if (av > bv) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [organs, orderBy, order]);

  const formatDT = (iso?: string) => iso ? new Date(iso).toLocaleString() : '—';
  const statusChip = (s?: string) => {
    const v = (s||'').toLowerCase();
    const color: 'success' | 'warning' | 'error' | 'default' =
      ['ready','available','ok','compatible'].includes(v) ? 'success' :
      ['pending','review','matching'].includes(v) ? 'warning' :
      ['expired','rejected','unavailable'].includes(v) ? 'error' : 'default';
    return <Chip label={s || '—'} color={color} size="small" />;
  };

  return (
    <Stack gap={2}>
      <Typography variant="h6">Available Organs</Typography>

      {loading && <LinearProgress sx={{ height: 3, borderRadius: 1 }} />}

      {(isOffline || sim?.offline) && (
        <Alert severity="warning">You’re offline{sim?.offline ? ' (simulated)' : ''}. Showing cached data if available.</Alert>
      )}

      <Paper sx={{ p:2 }}>
        {loading && <TableSkeleton rows={6} cols={7} />}

        {!loading && error && (
          <ErrorState message={error.message || 'Failed to load organs.'} onRetry={reload} />
        )}

        {!loading && !error && (!sorted || sorted.length === 0) && (
          <EmptyState title="No organs available" subtitle="Try refreshing or adjust your simulation settings." actionLabel="Refresh" onAction={reload} />
        )}

        {!loading && !error && sorted && sorted.length > 0 && (
          <Table size="small">
            <TableHead>
              <TableRow>
                {([
                  ['id','ID'], ['type','Type'], ['donor_blood','Donor Blood'],
                  ['city','Location'], ['retrieved_at','Retrieved'], ['viable_until','Viable Until'], ['status','Status']
                ] as const).map(([key,label]) => (
                  <TableCell key={key} sortDirection={orderBy === key ? order : false}>
                    <TableSortLabel
                      active={orderBy === key}
                      direction={orderBy === key ? order : 'asc'}
                      onClick={() => handleSort(key)}
                    >
                      {label}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map(o => (
                <TableRow key={o.id}>
                  <TableCell>{o.id?.slice?.(-6) || '—'}</TableCell>
                  <TableCell>{o.type || '—'}</TableCell>
                  <TableCell>{o.donor_blood_type || '—'}</TableCell>
                  <TableCell>{o.location?.city || '—'}</TableCell>
                  <TableCell>{formatDT(o.retrieved_at)}</TableCell>
                  <TableCell>{formatDT(o.viable_until)}</TableCell>
                  <TableCell>{statusChip(o.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
