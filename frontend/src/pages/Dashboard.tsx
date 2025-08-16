import { useMemo } from 'react';
import { Grid, Card, CardContent, Typography, Paper, Stack,
  Skeleton, Alert, Button, LinearProgress } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

import { selectSim } from '@/store/simSlice';
import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';
import { useAppSelector } from '@/store/hooks';

function StatCard({ label, value, loading }: { label: string; value: number; loading: boolean }) {
  return (
    <Card elevation={1}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>{label}</Typography>
        {loading ? (
          <Skeleton variant="text" height={40} />
        ) : (
          <Typography variant="h4">{value}</Typography>
        )}
      </CardContent>
    </Card>
  );
}

type DonorRow = { id: string; blood_type?: string };
type BloodUnitRow = { id: string; blood_type: string; status: string; expires_at: string };
type RequestRow = { id: string };
type FridgeRow = { id: string; temp_ok?: boolean };

export default function Dashboard() {
  const sim = useAppSelector(selectSim);
  const isOffline = useOnlineStatus();

  const simDeps = [sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline];

  const { items: donors,     loading: dLoading,  error: dError,  reload: reloadDonors }   =
    useApiList<DonorRow>('/donors',      simDeps, { sim });

  const { items: bloodUnits, loading: buLoading, error: buError, reload: reloadUnits }    =
    useApiList<BloodUnitRow>('/blood-units', simDeps, { sim });

  const { items: requests,   loading: rLoading,  error: rError,  reload: reloadRequests } =
    useApiList<RequestRow>('/requests',    simDeps, { sim });

  const { items: fridges,    loading: fLoading,  error: fError,  reload: reloadFridges }  =
    useApiList<FridgeRow>('/fridges',     simDeps, { sim });

  const loading = dLoading || buLoading || rLoading || fLoading;
  const error   = dError   || buError   || rError   || fError;

  const reloadAll = () => {
    void reloadDonors(); void reloadUnits(); void reloadRequests(); void reloadFridges();
  };

  // KPIs
  const totalDonors = donors.length;

  const totalAvailableUnits = useMemo(
    () => bloodUnits.filter(u => u.status === 'available').length,
    [bloodUnits]
  );

  const expiring7d = useMemo(() => {
    const now = Date.now();
    const in7 = now + 7 * 24 * 60 * 60 * 1000;
    return bloodUnits.filter(u => {
      const exp = new Date(u.expires_at).getTime();
      return u.status === 'available' && exp <= in7;
    }).length;
  }, [bloodUnits]);

  const fridgesOutOfRange = useMemo(
    () => fridges.filter(f => !f.temp_ok).length,
    [fridges]
  );

  // Chart data: available units by blood type
  const chartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const u of bloodUnits) {
      if (u.status !== 'available') continue;
      counts[u.blood_type] = (counts[u.blood_type] || 0) + 1;
    }
    const order = ['O-','O+','A-','A+','B-','B+','AB-','AB+'];
    return order.map(bt => ({ type: bt, count: counts[bt] || 0 }));
  }, [bloodUnits]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Dashboard</Typography>

      {loading && <LinearProgress sx={{ height: 3, borderRadius: 1 }} />}

      {(isOffline || sim?.offline) && (
        <Alert severity="warning">
          You’re offline{sim?.offline ? ' (simulated)' : ''}. Showing cached data if available.
        </Alert>
      )}

      {error && (
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={reloadAll}>Retry</Button>}
          sx={{ mb: 1 }}
        >
          {error.message || 'Failed to load dashboard data.'}
        </Alert>
      )}

      {/* KPI cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Total Donors" value={totalDonors} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Blood Units (available)" value={totalAvailableUnits} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Expiring ≤ 7 days" value={expiring7d} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Fridges Out-of-Range" value={fridgesOutOfRange} loading={loading} />
        </Grid>
      </Grid>

      {/* Snapshot chart */}
      <Paper sx={{ p: 2, height: 320 }}>
        <Typography variant="subtitle1" gutterBottom>
          Available Units by Blood Type
        </Typography>

        {loading ? (
          <Skeleton variant="rectangular" height={260} />
        ) : chartData.every(d => d.count === 0) ? (
          <Stack alignItems="center" justifyContent="center" sx={{ height: 260, color: 'text.secondary' }}>
            <Typography variant="body2">No available units to display.</Typography>
          </Stack>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Paper>
    </Stack>
  );
}
