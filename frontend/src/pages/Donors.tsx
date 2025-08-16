import { useMemo, useState } from 'react';
import {
  Paper, Table, TableHead, TableRow, TableCell, TableBody,
  TableSortLabel, Stack, Typography, Alert, LinearProgress
} from '@mui/material';

import { selectSim } from '@/store/simSlice';
import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';

import TableSkeleton from '@/components/state/TableSkeleton';
import EmptyState from '@/components/state/EmptyState';
import ErrorState from '@/components/state/ErrorState';
import { useAppSelector } from '@/store/hooks';

type DonorRow = {
  id: string;
  name?: string;
  blood_type?: string;
  location?: { city?: string };
};

export default function Donors() {
  const sim = useAppSelector(selectSim);
  const isOffline = useOnlineStatus();

  const simDeps = [
    sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline,
  ];

  const { items, loading, error, reload } = useApiList<DonorRow>('/donors', simDeps, { sim });

  type SortKey = 'name' | 'blood_type' | 'city';
  const [orderBy, setOrderBy] = useState<SortKey>('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (orderBy === key) setOrder(order === 'asc' ? 'desc' : 'asc');
    else { setOrderBy(key); setOrder('asc'); }
  };

  const getVal = (d: DonorRow, key: SortKey): string => {
    switch (key) {
      case 'name':       return (d?.name || '').toLowerCase();
      case 'blood_type': return (d?.blood_type || '');
      case 'city':       return (d?.location?.city || '').toLowerCase();
      default:           return '';
    }
  };

  const sorted = useMemo(() => {
    const rows = Array.isArray(items) ? [...items] : [];
    rows.sort((a, b) => {
      const av = getVal(a, orderBy) as any;
      const bv = getVal(b, orderBy) as any;
      if (av < bv) return order === 'asc' ? -1 : 1;
      if (av > bv) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return rows;
  }, [items, orderBy, order]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Donors</Typography>

      {loading && <LinearProgress sx={{ height: 3, borderRadius: 1 }} />}

      {(isOffline || sim?.offline) && (
        <Alert severity="warning">
          You’re offline{sim?.offline ? ' (simulated)' : ''}. Showing cached data if available.
        </Alert>
      )}

      <Paper sx={{ p: 2 }}>
        {loading && <TableSkeleton rows={6} cols={3} />}

        {!loading && error && (
          <ErrorState message={error.message || 'Failed to load donors.'} onRetry={reload} />
        )}

        {!loading && !error && (!items || items.length === 0) && (
          <EmptyState
            title="No donors found"
            subtitle="Try refreshing. If you’re simulating empty data, disable it in the sim panel."
            actionLabel="Refresh"
            onAction={reload}
          />
        )}

        {!loading && !error && items && items.length > 0 && (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sortDirection={orderBy === 'name' ? order : false}>
                  <TableSortLabel
                    active={orderBy === 'name'}
                    direction={orderBy === 'name' ? order : 'asc'}
                    onClick={() => handleSort('name')}
                  >
                    Name
                  </TableSortLabel>
                </TableCell>

                <TableCell sortDirection={orderBy === 'blood_type' ? order : false}>
                  <TableSortLabel
                    active={orderBy === 'blood_type'}
                    direction={orderBy === 'blood_type' ? order : 'asc'}
                    onClick={() => handleSort('blood_type')}
                  >
                    Blood Type
                  </TableSortLabel>
                </TableCell>

                <TableCell sortDirection={orderBy === 'city' ? order : false}>
                  <TableSortLabel
                    active={orderBy === 'city'}
                    direction={orderBy === 'city' ? order : 'asc'}
                    onClick={() => handleSort('city')}
                  >
                    City
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {sorted.map(d => (
                <TableRow key={d.id}>
                  <TableCell>{d.name || '—'}</TableCell>
                  <TableCell>{d.blood_type || '—'}</TableCell>
                  <TableCell>{d.location?.city || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
}
