// src/pages/Dashboard.jsx
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  Grid, Card, CardContent, Typography, Paper, Stack,
  Skeleton, Alert, Button, LinearProgress
} from '@mui/material';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

import { selectSim } from '@/store/simSlice';
import useApiList from '@/hooks/useApiList';
import useOnlineStatus from '@/hooks/useOnlineStatus';

function StatCard({ label, value, loading }) {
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

export default function Dashboard() {
  const sim = useSelector(selectSim);
  const isOffline = useOnlineStatus();

  // Re-fetch when any sim knob changes (same pattern as Requests page)
  const simDeps = [
    sim?.delayMs, sim?.failCode, sim?.empty, sim?.rateAfter, sim?.flaky, sim?.timeout, sim?.offline,
  ];

  // Fetch 4 lists via the shared hook
  const { items: donors,     loading: dLoading,  error: dError,  reload: reloadDonors }   =
    useApiList('/donors',      simDeps, { sim });

  const { items: bloodUnits, loading: buLoading, error: buError, reload: reloadUnits }    =
    useApiList('/blood-units', simDeps, { sim });

  const { items: requests,   loading: rLoading,  error: rError,  reload: reloadRequests } =
    useApiList('/requests',    simDeps, { sim });

  const { items: fridges,    loading: fLoading,  error: fError,  reload: reloadFridges }  =
    useApiList('/fridges',     simDeps, { sim });

  const loading = dLoading || buLoading || rLoading || fLoading;
  const error   = dError   || buError   || rError   || fError;

  const reloadAll = () => {
    reloadDonors(); reloadUnits(); reloadRequests(); reloadFridges();
  };

  // KPIs
  const totalDonors = donors.length;

  const totalAvailableUnits = useMemo(
    () => bloodUnits.filter(u => u.status === 'available').length,
    [bloodUnits]
  );

  const expiring7d = useMemo(() => {
    const now = new Date();
    const in7 = new Date(now.getTime() + 7*24*60*60*1000);
    return bloodUnits.filter(u => {
      const exp = new Date(u.expires_at);
      return u.status === 'available' && exp <= in7;
    }).length;
  }, [bloodUnits]);

  const fridgesOutOfRange = useMemo(
    () => fridges.filter(f => !f.temp_ok).length,
    [fridges]
  );

  // Chart data: available units by blood type
  const chartData = useMemo(() => {
    const counts = {};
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
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ height: 260, color: 'text.secondary' }}
          >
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
