// services/rebal.ts  (NEW)
import { repo } from '../repo.js';
import type { Donor, Reservation } from '../types.js';
import { defaultThresholds } from './inventory.js';

const NOW = () => new Date();
const iso = (d: Date) => d.toISOString();

function addMinutes(d: Date, mins: number) {
  return new Date(d.getTime() + mins * 60 * 1000);
}

function pruneExpiredReservations() {
  const now = NOW();
  for (const r of repo.reservations) {
    if (r.state !== 'active') continue;
    if (new Date(r.expires_at) <= now) {
      // release units
      for (const id of r.unit_ids) {
        const u = repo.bloodUnits.find(b => b.id === id);
        if (u && u.status === 'reserved' && u.reservation_id === r.id) {
          u.status = 'available';
          u.reservation_id = undefined;
          u.version = (u.version ?? 0) + 1;
        }
      }
      r.state = 'expired';
      r.version++;
    }
  }
}

export function plan(siteId?: string) {
  pruneExpiredReservations();

  // counts per site per blood type (available only)
  const counts: Record<string, Record<Donor['blood_type'], number>> = {};
  for (const s of repo.sites) {
    counts[s.id] = { 'O-':0,'O+':0,'A-':0,'A+':0,'B-':0,'B+':0,'AB-':0,'AB+':0 };
  }
  for (const u of repo.bloodUnits) {
    if (u.status !== 'available') continue;
    if (!u.site_id) continue;
    counts[u.site_id][u.blood_type] = (counts[u.site_id][u.blood_type] || 0) + 1;
  }

  // deficits/surpluses vs thresholds
  const deficits: Record<string, { blood_type: Donor['blood_type']; deficit: number }[]> = {};
  const surpluses: Record<string, { blood_type: Donor['blood_type']; surplus: number }[]> = {};

  for (const s of repo.sites) {
    const c = counts[s.id];
    deficits[s.id] = [];
    surpluses[s.id] = [];
    for (const [bt, min] of Object.entries(defaultThresholds) as [Donor['blood_type'], number][]) {
      const have = c[bt] || 0;
      if (have < min) deficits[s.id].push({ blood_type: bt, deficit: min - have });
      if (have > min) surpluses[s.id].push({ blood_type: bt, surplus: have - min });
    }
  }

  const filtered = siteId ? { [siteId]: { deficits: deficits[siteId], surpluses: surpluses[siteId] } } : undefined;

  return {
    sites: repo.sites,
    counts,
    deficits,
    surpluses,
    ...(filtered ? { site: filtered } : {}),
    generated_at: iso(NOW()),
  };
}

export function active(siteId?: string) {
  pruneExpiredReservations();
  const list = repo.reservations.filter(r => r.state === 'active' && (!siteId || r.source_site_id === siteId || r.target_site_id === siteId));
  return list;
}

export function reserveUnits(input: {
  sourceSiteId: string;
  targetSiteId: string;
  unitIds: string[];
  holdMinutes?: number;
  clientToken?: string;
}): Reservation {
  pruneExpiredReservations();

  const hold = input.holdMinutes ?? 5;
  const now = NOW();

  if (!input.unitIds?.length) {
  throw Object.assign(new Error('At least one unit is required'), { status: 400 });
    }


  // validate units
  const units = input.unitIds.map(id => {
    const u = repo.bloodUnits.find(x => x.id === id);
    if (!u) throw Object.assign(new Error(`Unit ${id} not found`), { status: 404 });
    if (u.status !== 'available') throw Object.assign(new Error(`Unit ${id} not available`), { status: 409 });
    if (u.site_id !== input.sourceSiteId) throw Object.assign(new Error(`Unit ${id} not at source site`), { status: 409 });
    return u;
  });

  // create reservation
  const r: Reservation = {
    id: `R-${Date.now()}`,
    source_site_id: input.sourceSiteId,
    target_site_id: input.targetSiteId,
    unit_ids: [...input.unitIds],
    created_at: iso(now),
    expires_at: iso(addMinutes(now, hold)),
    state: 'active',
    version: 0,
    client_token: input.clientToken,
  };
  repo.reservations.push(r);

  // soft lock units
  for (const u of units) {
    u.status = 'reserved';
    u.reservation_id = r.id;
    u.version = (u.version ?? 0) + 1;
  }

  return r;
}

export function cancelReservation(reservationId: string) {
  pruneExpiredReservations();
  const r = repo.reservations.find(x => x.id === reservationId);
  if (!r) throw Object.assign(new Error('Reservation not found'), { status: 404 });

  if (r.state !== 'active') return r;

  for (const id of r.unit_ids) {
    const u = repo.bloodUnits.find(b => b.id === id);
    if (u && u.status === 'reserved' && u.reservation_id === r.id) {
      u.status = 'available';
      u.reservation_id = undefined;
      u.version = (u.version ?? 0) + 1;
    }
  }
  r.state = 'cancelled';
  r.version++;
  return r;
}
