import { useMemo, useState } from 'react';
import { Paper, Stack, Typography, Grid, Alert } from '@mui/material';

import api from '@/utils/api';
import MatchesTable from '@/components/MatchesTable';
import RequestList from '@/components/RequestList';

import { selectSim } from '@/store/simSlice';
import { buildSimQS } from '@/utils/simQS';
import { normalizeError } from '@/utils/http';

import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';
import { useAppSelector } from '@/store/hooks';
import type { ApiError } from '@/types/domain';

type ID = string | number;

type RequestRow = {
  id: ID;
  kind: string;                 // 'blood' | 'organ'
  blood_type?: string;
  organ_type?: string;
  urgency?: string | number;
};

type MatchRow = {
  id?: ID;
  score?: number;
  organ?: { type?: string; location?: { city?: string }; viable_until?: string; status?: string };
  donor?: { blood_type?: string; location?: { city?: string }; city?: string };
  location?: { city?: string };
  status?: string;
  blood_type?: string;
};

export default function Requests() {
  const sim = useAppSelector(selectSim);
  const isOffline = useOnlineStatus();

  // left list
  const [selected, setSelected] = useState<ID | null>(null);
  const { items: requests, loading: rLoading, error: rError, reload: reloadRequests } =
    useApiList<RequestRow>(
      '/requests',
      [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline],
      { sim, selectFirstCb: (first) => setSelected(prev => prev ?? first.id) }
    );

  // right table
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [mLoading, setMLoading] = useState(false);
  const [mError, setMError] = useState<ApiError | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);

  const onMatch = async (reqId: ID) => {
    setSelected(reqId);
    setMLoading(true);
    setMError(null);
    try {
      if (sim?.offline) {
        setMError({ message: 'Simulated offline', code: 'NETWORK' });
        return;
      }
      const qs = buildSimQS(sim);
      const { data } = await api.post<any>(`/requests/${reqId}/match${qs}`);
      const list: MatchRow[] = Array.isArray(data) ? data : (data?.matches ?? []);
      setMatches(list || []);
      setLastFetchedAt(Date.now());
    } catch (err) {
      setMatches([]); // optional: clear matches on error
      setMError(normalizeError(err));
    } finally {
      setMLoading(false);
    }
  };

  const isStale = useMemo(() => !!(lastFetchedAt && (Date.now() - lastFetchedAt > 180000)), [lastFetchedAt]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Requests</Typography>

      {(isOffline || sim?.offline) && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          You’re offline{sim?.offline ? ' (simulated)' : ''}. Showing cached data if available.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <RequestList
            items={requests}
            loading={rLoading}
            error={rError}
            selectedId={selected}
            onSelect={setSelected}
            onMatch={onMatch}
            onRetry={reloadRequests}
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <MatchesTable
            items={matches}
            loading={mLoading}
            error={mError}
            onRetry={() => selected && onMatch(selected)}
            hasActiveFilters={false}
            selectedId={selected}
            lastFetchedAt={lastFetchedAt}
            isStale={isStale}
            isOffline={isOffline || !!sim?.offline}
            onReloadRequests={reloadRequests}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}
