// src/pages/Requests.jsx
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Paper, Stack, Typography, Button, Grid, Skeleton, Alert } from '@mui/material';
import api from '@/utils/api.js';
import MatchesTable from '@/components/MatchesTable.jsx';
import EmptyState from '@/components/state/EmptyState';
import { selectSim } from '@/store/simSlice'; // ensure simSlice is created & registered

function normalizeError(err) {
  const timeout = err?.code === 'ECONNABORTED';
  const status  = err?.response?.status;
  const h       = err?.response?.headers || {};
  const retryAfter = h['retry-after'] ? parseInt(h['retry-after'], 10) : undefined;

  if (timeout) return { code: 'TIMEOUT', message: 'Request timed out', retryAfter };
  if (status) {
    const msg = err?.response?.data?.error || err.message || `HTTP ${status}`;
    return { code: status, message: msg, retryAfter };
  }
  return { code: 'NETWORK', message: 'Cannot reach server. Is the backend running?' };
}

function buildSimQS(sim) {
  const p = new URLSearchParams();
  if (sim?.delayMs)   p.set('delay', String(sim.delayMs));
  if (sim?.failCode)  p.set('fail', String(sim.failCode));
  if (sim?.empty)     p.set('empty', '1');
  if (sim?.rateAfter) p.set('rate', String(sim.rateAfter));
  if (sim?.flaky)     p.set('flaky', String(sim.flaky));
  if (sim?.timeout)   p.set('timeout', '1');
  const s = p.toString();
  return s ? `?${s}` : '';
}

export default function Requests(){
  const sim = useSelector(selectSim); // {delayMs, failCode, empty, rateAfter, flaky, timeout, offline}

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reqError, setReqError] = useState(null);

  const [selected, setSelected] = useState(null);

  const [matches, setMatches] = useState([]);
  const [mLoading, setMLoading] = useState(false);
  const [mError, setMError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const [hasFilters] = useState(false);

  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);
  useEffect(() => {
    const on = () => setIsOffline(false);
    const off = () => setIsOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  // Load requests
  useEffect(() => {
    (async () => {
      try {
        if (sim?.offline) {
          setLoading(false);
          setReqError({ code: 'NETWORK', message: 'Simulated offline' });
          return;
        }
        setLoading(true);
        setReqError(null);
        const qs = buildSimQS(sim);
        const { data } = await api.get(`/requests${qs}`);
        const list = Array.isArray(data) ? data : (data || []);
        setItems(list);
        if (list.length && !selected) setSelected(list[0].id);
      } catch (err) {
        setReqError(normalizeError(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline]); // re-fetch when sim knobs change

  const reloadRequests = async () => {
    try {
      if (sim?.offline) {
        setReqError({ code: 'NETWORK', message: 'Simulated offline' });
        return;
      }
      setLoading(true);
      setReqError(null);
      const qs = buildSimQS(sim);
      const { data } = await api.get(`/requests${qs}`);
      setItems(Array.isArray(data) ? data : (data || []));
    } catch (err) {
      setReqError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  };

  // Run match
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
      const { data } = await api.post(`/requests/${reqId}/match${qs}`); // POST
      const list = Array.isArray(data) ? data : data?.matches;
      setMatches(list || []);
      setLastFetchedAt(Date.now());
    } catch (err) {
      setMatches([]); // remove this line if you prefer to keep last good results
      setMError(normalizeError(err));
    } finally {
      setMLoading(false);
    }
  };

  // simple staleness badge if you decide to show it later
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
          <Paper sx={{ p:2 }}>
            {loading ? (
              <Skeleton variant="rectangular" height={220} />
            ) : reqError ? (
              <Stack gap={2} sx={{ py: 1 }}>
                <Alert severity="error">{reqError.message}</Alert>
                <Button variant="outlined" onClick={reloadRequests}>Retry</Button>
              </Stack>
            ) : items.length === 0 ? (
              <EmptyState
                title="No requests yet"
                subtitle="Create a new request to start matching."
                actionLabel="Refresh"
                onAction={reloadRequests}
              />
            ) : (
              <Stack gap={2}>
                {items.map(r => (
                  <Stack
                    key={r.id}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{
                      p: 1,
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: r.id === selected ? 'primary.main' : 'divider',
                    }}
                  >
                    <Stack>
                      <Typography fontWeight={700}>
                        {r.kind.toUpperCase()} • {r.blood_type || r.organ_type}
                      </Typography>
                      <Typography variant="caption">Urgency: {r.urgency}</Typography>
                    </Stack>
                    <Button
                      size="small"
                      variant="contained"
                      type="button"
                      onClick={(e) => { e.preventDefault(); onMatch(r.id); }}
                    >
                      Match
                    </Button>
                  </Stack>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <MatchesTable
            items={matches}
            loading={mLoading}
            error={mError}
            onRetry={() => selected && onMatch(selected)}
            hasActiveFilters={false}
            // optional extras your table may ignore safely:
            selectedId={selected}
            lastFetchedAt={lastFetchedAt}
            isStale={!!isStale}
            isOffline={isOffline || sim?.offline}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}
