import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchSites, fetchPlan, fetchActive,
  reserve, cancelRes, setPickingSite, toggleUnit, clearSelection
} from '@/features/rebal/rebalSlice';
import api from '@/utils/api';
import type { RootState } from '@/store/store';
import type { Site } from '@/features/rebal/rebalSlice';

import {
  Box, Grid, Paper, Typography, Divider, Stack, Alert, Button,
  FormControl, InputLabel, Select, MenuItem, Table, TableHead,
  TableRow, TableCell, TableBody, Checkbox, Chip, CircularProgress
} from '@mui/material';

export default function ControlRoom() {
  const d = useAppDispatch();

  // typed selectors
  const sites       = useAppSelector((s: RootState) => s.rebal.sites);
  const plan        = useAppSelector((s: RootState) => s.rebal.plan);
  const active      = useAppSelector((s: RootState) => s.rebal.active);
  const pickingSite = useAppSelector((s: RootState) => s.rebal.pickingSite);
  const selected    = useAppSelector((s: RootState) => s.rebal.selectedUnitIds);
  const status      = useAppSelector((s: RootState) => s.rebal.status);
  const error       = useAppSelector((s: RootState) => s.rebal.error);

  const [units, setUnits] = useState<any[]>([]);
  const [target, setTarget] = useState<string | undefined>();

  // boot
  useEffect(() => {
    d(fetchSites());
    d(fetchPlan(undefined));
    d(fetchActive(undefined));
  }, [d]);

  // choose sensible defaults when sites load
  useEffect(() => {
    if (sites.length) {
      if (!pickingSite) d(setPickingSite(sites[0].id));
      if (!target) {
        const other = sites.find(s => s.id !== (pickingSite ?? sites[0].id));
        setTarget(other?.id ?? sites[0].id);
      }
    }
  }, [sites, pickingSite, target, d]);

  // load available units for selected source
  useEffect(() => {
    if (!pickingSite) { setUnits([]); return; }
    api.get<any[]>('/blood-units', { params: { status: 'available', site_id: pickingSite } })
      .then(r => setUnits(r.data))
      .catch(e => { console.error('units load failed', e); setUnits([]); });
  }, [pickingSite]);

  const siteItems = useMemo(
    () => sites.map((s: Site) =>
      <MenuItem key={s.id} value={s.id}>{s.name}{s.city ? ` (${s.city})` : ''}</MenuItem>
    ),
    [sites]
  );

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
        Control Room
      </Typography>

      <Grid container spacing={2}>
        {/* PLAN SNAPSHOT */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="h6">Plan snapshot</Typography>
              {status === 'loading' && <CircularProgress size={20} />}
            </Stack>
            <Divider sx={{ mb: 2 }} />

            {error ? (
              <Alert severity="error" sx={{ mb: 2 }}
                action={
                  <Button color="inherit" size="small" onClick={() => { d(fetchSites()); d(fetchPlan(undefined)); }}>
                    Retry
                  </Button>
                }
              >
                {error}
              </Alert>
            ) : !plan || status === 'loading' ? (
              <Typography color="text.secondary">Loading…</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Site</TableCell>
                    <TableCell>Deficits</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sites.map((site: Site) => {
                    const rows = (plan.deficits[site.id] ?? []) as { blood_type: string; deficit: number }[];
                    return (
                      <TableRow key={site.id} hover>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {site.name}{site.city ? ` (${site.city})` : ''}
                        </TableCell>
                        <TableCell>
                          {rows.length ? (
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                              {rows.map((r) => (
                                <Chip key={`${site.id}-${r.blood_type}`}
                                  label={`${r.blood_type}: ${r.deficit}`}
                                  size="small" />
                              ))}
                            </Stack>
                          ) : '—'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </Paper>
        </Grid>

        {/* PICK & RESERVE */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Pick units to reserve</Typography>
            <Divider sx={{ mb: 2 }} />

            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="source-label">Source</InputLabel>
                <Select
                  labelId="source-label"
                  label="Source"
                  value={pickingSite || ''}
                  onChange={(e) => d(setPickingSite((e.target.value as string) || undefined))}
                >
                  <MenuItem value=""><em>Select site</em></MenuItem>
                  {siteItems}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="target-label">Target</InputLabel>
                <Select
                  labelId="target-label"
                  label="Target"
                  value={target || ''}
                  onChange={(e) => setTarget((e.target.value as string) || undefined)}
                >
                  <MenuItem value=""><em>Select site</em></MenuItem>
                  {siteItems}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                disabled={!pickingSite || !target || selected.length === 0}
                onClick={() => {
                  if (!pickingSite || !target || selected.length === 0) return;
                  d(reserve({ sourceSiteId: pickingSite, targetSiteId: target, unitIds: selected, holdMinutes: 5 }))
                    .unwrap()
                    .then(() => {
                      d(clearSelection());
                      d(fetchActive(undefined));
                      d(fetchPlan(undefined));
                      setUnits(u => u.filter(x => !selected.includes(x.id)));
                    })
                    .catch(e => { console.error('reserve failed', e); alert('Reserve failed'); });
                }}
              >
                Reserve {selected.length ? `(${selected.length})` : ''}
              </Button>
            </Stack>

            {!pickingSite ? (
              <Typography color="text.secondary">Choose a source site.</Typography>
            ) : units.length === 0 ? (
              <Typography color="text.secondary">No available units.</Typography>
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell width={48}></TableCell>
                    <TableCell>ID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Expires</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {units.map((u: any) => (
                    <TableRow key={u.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selected.includes(u.id)}
                          onChange={() => d(toggleUnit(u.id))}
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{u.id}</TableCell>
                      <TableCell>{u.blood_type}</TableCell>
                      <TableCell>{new Date(u.expires_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Paper>
        </Grid>

        {/* ACTIVE RESERVATIONS */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Active reservations</Typography>
            <Divider sx={{ mb: 2 }} />

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Source → Target</TableCell>
                  <TableCell align="right">Units</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell align="right"></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {active.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary">None</Typography>
                    </TableCell>
                  </TableRow>
                ) : active.map((r: any) => (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{r.id}</TableCell>
                    <TableCell>{r.source_site_id} → {r.target_site_id}</TableCell>
                    <TableCell align="right">{r.unit_ids.length}</TableCell>
                    <TableCell>{new Date(r.expires_at).toLocaleTimeString()}</TableCell>
                    <TableCell align="right">
                      {r.state === 'active' && (
                        <Button size="small" variant="outlined" color="warning"
                          onClick={() => {
                            d(cancelRes({ reservationId: r.id }))
                              .then(() => { d(fetchActive(undefined)); d(fetchPlan(undefined)); })
                              .catch(e => { console.error('cancel failed', e); alert('Cancel failed'); });
                          }}>
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
