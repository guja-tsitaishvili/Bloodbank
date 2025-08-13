import { useEffect, useState, useMemo } from 'react';
import { Grid, Card, CardContent, Typography, Paper, Stack, Skeleton, Alert } from '@mui/material';
import api from '@/utils/api.js';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

function StatCard({ label, value, loading }) {
  return (
    <Card elevation={1}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>{label}</Typography>
        {loading ? <Skeleton variant="text" height={40} /> : <Typography variant="h4">{value}</Typography>}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [donors, setDonors] = useState([]);
  const [bloodUnits, setBloodUnits] = useState([]);
  const [requests, setRequests] = useState([]);
  const [fridges, setFridges] = useState([]);

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true); setErr(null);
        const [d1, d2, d3, d4] = await Promise.all([
          api.get('/donors'),
          api.get('/blood-units'),
          api.get('/requests'),
          api.get('/fridges'),
        ]);
        setDonors(d1.data || []);
        setBloodUnits(d2.data || []);
        setRequests(d3.data || []);
        setFridges(d4.data || []);
      } catch (e) {
        setErr(e?.response?.data?.error || e.message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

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
    // Keep a consistent order
    const order = ['O-','O+','A-','A+','B-','B+','AB-','AB+'];
    return order.map(bt => ({ type: bt, count: counts[bt] || 0 }));
  }, [bloodUnits]);

  return (
    <Stack gap={2}>
      <Typography variant="h6">Dashboard</Typography>

      {err && <Alert severity="error">{err}</Alert>}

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
        <Typography variant="subtitle1" gutterBottom>Available Units by Blood Type</Typography>
        {loading ? (
          <Skeleton variant="rectangular" height={260} />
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
