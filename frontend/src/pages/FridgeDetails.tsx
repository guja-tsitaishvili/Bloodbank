import { useEffect, useMemo, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
  Paper, Stack, Typography, Chip, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Alert, Skeleton
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { FridgeAPI } from '@/utils/api';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area
} from 'recharts';

type Reading = {
  ts: string;
  temperature_c?: number;
  energy_kwh?: number;
  door_open?: boolean;
};
type EnergyMonth = { energy_kwh: number };
type FridgeStatus = { temperature_c?: number };

export default function FridgeDetails() {
  const { id } = useParams<{ id: string }>();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [energyMonth, setEnergyMonth] = useState<EnergyMonth | null>(null);
  const [fridgeStatus, setFridgeStatus] = useState<FridgeStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  // add-reading dialog state
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState<string>('');
  const [kwh, setKwh] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (!id) return;
    try {
      setLoading(true); setErr(null);
      const now = new Date();
      const [r1, r2, r3] = await Promise.all([
        FridgeAPI.readings<Reading[]>(id),
        FridgeAPI.energy<EnergyMonth>(id, now.getUTCFullYear(), now.getUTCMonth() + 1),
        FridgeAPI.status<FridgeStatus>(id)
      ]);
      setReadings(r1.data || []);
      setEnergyMonth(r2.data || null);
      setFridgeStatus(r3.data || null);
    } catch (e: any) {
      setErr(e?.response?.data?.error || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [id]);

  // last 10 days energy (group readings by day)
  const energyByDay = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of readings) {
      const day = new Date(r.ts).toISOString().slice(0, 10);
      m[day] = (m[day] || 0) + (r.energy_kwh || 0);
    }
    const all = Object.entries(m).map(([date, kwh]) => ({ date, kwh }));
    all.sort((a, b) => a.date.localeCompare(b.date));
    return all.slice(-10);
  }, [readings]);

  // sparkline data for temperature (sorted, last 30 points)
  const tempSeries = useMemo(() => {
    const arr = readings
      .map(r => ({ ts: new Date(r.ts).toLocaleString(), t: r.temperature_c }))
      .sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime())
      .slice(-30);
    return arr;
  }, [readings]);

  // quick status chips
  const doorOpenRatio = useMemo(() => {
    if (!readings.length) return 0;
    const opens = readings.filter(r => r.door_open).length;
    return +(opens / readings.length).toFixed(2);
  }, [readings]);

  const lastMaint = useMemo(() => {
    const last = readings.at(-1);
    return last ? new Date(last.ts).toLocaleString() : '—';
  }, [readings]);

  // submit new reading
  const onAddReading = async () => {
    if (!id) return;
    setSubmitting(true);
    try {
      await FridgeAPI.addReading(id, {
        ts: new Date().toISOString(),
        temperature_c: Number(temp),
        door_open: false,
        energy_kwh: Number(kwh)
      });
      setOpen(false);
      setTemp('');
      setKwh('');
      await load();
    } catch (e: any) {
      alert(e?.response?.data?.error || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack gap={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Fridge {id}</Typography>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" component={RouterLink} to="/fridges">Back</Button>
          <Button variant="contained" onClick={() => setOpen(true)}>Add Reading</Button>
        </Stack>
      </Stack>

      {err && <Alert severity="error">{err}</Alert>}

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper>
            <Typography variant="subtitle1" gutterBottom>Status</Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={120} />
            ) : (
              <Stack gap={1} sx={{ p: 2 }}>
                <Stack direction="row" gap={1} alignItems="center">
                  <Typography>Temperature:</Typography>
                  <Chip
                    label={fridgeStatus?.temperature_c !== undefined
                      ? `${fridgeStatus.temperature_c.toFixed(1)} °C`
                      : '—'}
                    color={
                      fridgeStatus?.temperature_c !== undefined &&
                      fridgeStatus.temperature_c >= 2 && fridgeStatus.temperature_c <= 6
                        ? 'success' : 'warning'
                    }
                    size="small"
                  />
                </Stack>
                <Stack direction="row" gap={1} alignItems="center">
                  <Typography>Door open ratio:</Typography>
                  <Chip label={`${(doorOpenRatio * 100).toFixed(0)}%`} size="small" />
                </Stack>
                <Stack direction="row" gap={1} alignItems="center">
                  <Typography>Last activity:</Typography>
                  <Chip label={lastMaint} size="small" />
                </Stack>
                {energyMonth && (
                  <Stack direction="row" gap={1} alignItems="center">
                    <Typography>This month energy:</Typography>
                    <Chip label={`${energyMonth.energy_kwh.toFixed(2)} kWh`} size="small" />
                  </Stack>
                )}
              </Stack>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ height: 320, p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>Energy (kWh) — last 10 days</Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={260} />
            ) : (
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={energyByDay}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="kwh" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ height: 220, p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>Temperature Sparkline (recent)</Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={160} />
            ) : (
              <ResponsiveContainer width="100%" height="75%">
                <AreaChart data={tempSeries}>
                  <XAxis dataKey="ts" hide />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip />
                  <Area type="monotone" dataKey="t" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Add Reading Dialog */}
      <Dialog open={open} onClose={() => !submitting && setOpen(false)}>
        <DialogTitle>Add Reading</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Stack gap={2} sx={{ mt: 1 }}>
            <TextField
              label="Temperature (°C)"
              type="number"
              value={temp}
              onChange={e => setTemp(e.target.value)}
              inputProps={{ step: '0.1' }}
              required
            />
            <TextField
              label="Energy (kWh)"
              type="number"
              value={kwh}
              onChange={e => setKwh(e.target.value)}
              inputProps={{ step: '0.01' }}
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={submitting} onClick={() => setOpen(false)}>Cancel</Button>
          <LoadingButton loading={submitting} variant="contained" onClick={onAddReading}>
            Save
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
