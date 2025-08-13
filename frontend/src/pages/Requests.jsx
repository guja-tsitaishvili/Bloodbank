import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Paper, Stack, Typography, Grid, Alert } from '@mui/material';

import api from '@/utils/api';
import MatchesTable from '@/components/MatchesTable';
import RequestList from '@/components/RequestList';

import { selectSim } from '@/store/simSlice';
import { buildSimQS } from '@/utils/simQS';
import { normalizeError } from '@/utils/http';

import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';

export default function Requests(){
  const sim = useSelector(selectSim);
  const isOffline = useOnlineStatus();

  // left list
  const [selected, setSelected] = useState(null);
  const { items: requests, loading: rLoading, error: rError, reload: reloadRequests } =
    useApiList('/requests',
      [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline],
      { sim, selectFirstCb: (first) => setSelected(prev => prev ?? first.id) }
    );

  // right table
  const [matches, setMatches] = useState([]);
  const [mLoading, setMLoading] = useState(false);
  const [mError, setMError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const onMatch = async (reqId) => {
    setSelected(reqId);
    setMLoading(true);
    setMError(null);
    try {
      if (sim?.offline) {
        setMError({ code: 'NETWORK', message: 'Simulated offline' });
        return;
      }
      const qs = buildSimQS(sim);
      const { data } = await api.post(`/requests/${reqId}/match${qs}`);
      const list = Array.isArray(data) ? data : data?.matches;
      setMatches(list || []);
      setLastFetchedAt(Date.now());
    } catch (err) {
      setMatches([]); // keep or remove depending on preference
      setMError(normalizeError(err));
    } finally {
      setMLoading(false);
    }
  };

  const isStale = useMemo(() => lastFetchedAt && (Date.now() - lastFetchedAt > 180000), [lastFetchedAt]);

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
            isStale={!!isStale}
            isOffline={isOffline || sim?.offline}
            onReloadRequests={reloadRequests}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}
