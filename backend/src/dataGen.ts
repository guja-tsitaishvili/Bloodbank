// dataGen.ts  (replace file with this updated version)
import { repo } from './repo.js';
import { nanoid } from 'nanoid';
import seedrandom from 'seedrandom';
import type { Donor, Fridge, Site } from './types.js';

const now = () => new Date();
const addDays  = (d: Date, n: number) => new Date(d.getTime() + n * 24 * 60 * 60 * 1000);
const addHours = (d: Date, n: number) => new Date(d.getTime() + n * 60 * 60 * 1000);

const TBILISI = { city: 'Tbilisi', lat: 41.7151, lng: 44.8271 };
const KUTAISI = { city: 'Kutaisi',  lat: 42.2679, lng: 42.6946 };
const BATUMI  = { city: 'Batumi',   lat: 41.6168, lng: 41.6367 };
const CITIES = [TBILISI, KUTAISI, BATUMI] as const;

const SITES: Site[] = [
  { id: 'S-TBS', name: 'Tbilisi General', city: 'Tbilisi' },
  { id: 'S-KUT', name: 'Kutaisi Central', city: 'Kutaisi' },
  { id: 'S-BAT', name: 'Batumi Regional', city: 'Batumi' },
];

export function generate(opts: { seed?: string; counts?: { fridges: number; donors: number } } = {}): void {
  const { seed = 'demo-1', counts = { fridges: 3, donors: 8 } } = opts;
  const rng = seedrandom(seed);
  const R = (min = 0, max = 1) => min + (max - min) * rng();
  const Ri = (min: number, max: number) => Math.floor(R(min, max + 1));
  const Rp = (p: number) => R() < p;
  const pick = <T,>(arr: readonly T[]) => arr[Ri(0, arr.length - 1)];

  // reset
  repo.donors = [];
  repo.requests = [];
  repo.organs = [];
  repo.bloodUnits = [];
  repo.fridges = [];
  repo.fridge_readings = [];
  repo.users = [];
  repo.sites = [];
  repo.reservations = [];

  // ---------- SITES ----------
  repo.sites = [...SITES];

  // ---------- FRIDGES ----------
  for (let i = 1; i <= counts.fridges; i++) {
    const site = repo.sites[(i - 1) % repo.sites.length];
    const f: Fridge = {
      id: `F-${i}`,
      name: `Fridge-${i}`,
      capacity_units: [10, 15, 20][Ri(0, 2)],
      energy_kwh_per_day: +(1.8 + R(0, 1.2)).toFixed(2),
      electricity_price_per_kwh: 0.12,
      temperature_c: +(3 + R(0, 3)).toFixed(1),
      temp_min_c: 2.0,
      temp_max_c: 6.0,
      last_maintained_at: addDays(now(), -Ri(0, 30)).toISOString(),
      site_id: site.id, // NEW
    };
    repo.fridges.push(f);
  }

  // Last 10 days of readings
  for (const f of repo.fridges) {
    for (let d = 10; d >= 1; d--) {
      const ts = addDays(now(), -d);
      repo.fridge_readings.push({
        id: nanoid(),
        fridge_id: f.id,
        ts: ts.toISOString(),
        temperature_c: f.temperature_c + (R(-0.3, 0.3)),
        door_open: Rp(0.2),
        energy_kwh: +(f.energy_kwh_per_day! * (0.9 + R(0, 0.2))).toFixed(2)
      });
    }
  }

  // ---------- DONORS ----------
  const NAMES = ['Ana','Gio','Beka','Lika','Nino','Davit','Saba','Mariam','Levan','Tako'] as const;
  const BT_POS: Donor['blood_type'][] = ['A+','B+','O+','AB+'];
  for (let i = 0; i < counts.donors; i++) {
    repo.donors.push({
      id: nanoid(),
      name: `${pick(NAMES)} ${String.fromCharCode(65 + Ri(0, 25))}`,
      blood_type: pick(BT_POS),
      location: Rp(0.85) ? pick(CITIES) : null
    });
  }

  // ---------- REQUESTS ----------
  repo.requests = [
    { id: nanoid(), kind: 'blood', blood_type: 'A+', urgency: Ri(1, 3) },
    { id: nanoid(), kind: 'blood', blood_type: 'AB-', urgency: Ri(1, 3) },
    { id: nanoid(), kind: 'organ', organ_type: 'kidney',   recipient_blood_type: 'A+',  urgency: Ri(1, 3) },
    { id: nanoid(), kind: 'organ', organ_type: 'heart',    recipient_blood_type: 'AB-', urgency: 3 },
    { id: nanoid(), kind: 'organ', organ_type: 'pancreas', recipient_blood_type: 'O+',  urgency: 1 }
  ];

  // ---------- BLOOD UNITS ----------
  const targetCounts: Record<Donor['blood_type'], number> = { 'O-':0, 'O+':Ri(8,15), 'A-':0, 'A+':Ri(6,10), 'B-':1, 'B+':4, 'AB-':0, 'AB+':3 };
  let idx = 0;
  for (const t of Object.keys(targetCounts) as (keyof typeof targetCounts)[]) {
    for (let k = 0; k < targetCounts[t]; k++) {
      const collected = addDays(now(), -Ri(0, 4));
      const expiresSoon = Rp(0.3);
      const expiresAt = expiresSoon ? addHours(now(), 12 + Ri(0, 36)) : addDays(collected, 35);
      const fridge = repo.fridges[idx % repo.fridges.length];
      repo.bloodUnits.push({
        id: nanoid(),
        blood_type: t,
        collected_at: collected.toISOString(),
        expires_at: new Date(expiresAt).toISOString(),
        status: 'available',
        storage_location: fridge.name,
        fridge_id: fridge.id,
        site_id: fridge.site_id, // NEW
        version: 0,              // NEW
      });
      idx++;
    }
  }

  // ---------- ORGANS ----------
  const d0 = repo.donors[0], d1 = repo.donors[1], d2 = repo.donors[2] || d1;
  repo.organs = [
    { id: nanoid(), type:'kidney', donor_id:d0.id, donor_blood_type:'A+',
      location: KUTAISI, retrieved_at: addHours(now(), -12).toISOString(),
      viable_until: addHours(now(), 36).toISOString(), status:'available' },
    { id: nanoid(), type:'kidney', donor_id:(repo.donors[3]||d1).id, donor_blood_type:'O+',
      location: TBILISI, retrieved_at: addHours(now(), -3).toISOString(),
      viable_until: addHours(now(), 42).toISOString(), status:'available' },
    { id: nanoid(), type:'heart', donor_id:d1.id, donor_blood_type:'AB+',
      location: TBILISI, retrieved_at: addHours(now(), -60).toISOString(),
      viable_until: addHours(now(), -6).toISOString(), status:'expired' },
    { id: nanoid(), type:'heart', donor_id:d2.id, donor_blood_type:'B+',
      location: BATUMI, retrieved_at: addHours(now(), -10).toISOString(),
      viable_until: addHours(now(), 20).toISOString(), status:'unavailable' },
    { id: nanoid(), type:'lung', donor_id:d0.id, donor_blood_type:'A+',
      location: null, retrieved_at: addHours(now(), -5).toISOString(),
      viable_until: addHours(now(), 10).toISOString(), status:'available' }
  ];

  // ---------- USERS ----------
  repo.users = [
    { id: 'U-1', name: 'Admin A', email: 'admin@demo.local', roles: ['admin'], verified: true, password_hash: '', created_at: now().toISOString() },
    { id: 'U-2', name: 'Nurse N', email: 'nurse@demo.local', roles: ['nurse'], verified: true, password_hash: '', created_at: now().toISOString() },
    { id: 'U-3', name: 'Doctor D', email: 'doctor@demo.local', roles: ['doctor'], verified: true, password_hash: '', created_at: now().toISOString() },
    { id: 'U-4', name: 'Receptionist R', email: 'reception@demo.local', roles: ['receptionist'], verified: true, password_hash: '', created_at: now().toISOString() },
    { id: 'U-5', name: 'Patient P', email: 'patient@demo.local', roles: ['patient'], verified: false, password_hash: '', created_at: now().toISOString() },
  ];

  console.log('[gen]',
    'sites:', repo.sites.length,
    'donors:', repo.donors.length,
    'requests:', repo.requests.length,
    'bloodUnits:', repo.bloodUnits.length,
    'organs:', repo.organs.length,
    'fridges:', repo.fridges.length
  );
}
