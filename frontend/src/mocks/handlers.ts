// src/mocks/handlers.ts
import { http, HttpResponse, delay } from 'msw';

// In-memory demo DB (resets on refresh)
const db = {
  users: [{ id: 'U-1', name: 'Demo User', email: 'demo@gmail.com', roles: ['user'], verified: true }],
  donors: [
    { id: 'D-1', name: 'Ana K', blood_type: 'A+', location: { city: 'Tbilisi', lat: 41.7, lng: 44.8 } },
    { id: 'D-2', name: 'Gio P', blood_type: 'O+', location: null },
  ],
  bloodUnits: [
    { id: 'BU-1', blood_type: 'A+', collected_at: new Date().toISOString(),
      expires_at: new Date(Date.now()+35*864e5).toISOString(), status: 'available', fridge_id: 'F-1' },
  ],
  organs: [
    { id: 'O-1', type: 'kidney', donor_id: 'D-1', donor_blood_type: 'A+',
      location: { city: 'Kutaisi', lat: 42.27, lng: 42.69 },
      retrieved_at: new Date(Date.now()-12*36e5).toISOString(),
      viable_until: new Date(Date.now()+36*36e5).toISOString(), status: 'available' },
  ],
  fridges: [
    { id: 'F-1', name: 'Fridge-1', capacity_units: 20, temperature_c: 3.2, temp_min_c: 2, temp_max_c: 6,
      last_maintained_at: new Date().toISOString(), energy_kwh_per_day: 2.1, electricity_price_per_kwh: 0.12 },
  ],
};

export const handlers = [
  // --- Auth ---
  http.post('http://localhost:3001/api/auth/register', async ({ request }) => {
    const body = await request.json() as { name: string; email: string; password: string; roles?: string[] };
    const email = body.email.toLowerCase();
    if (!/@(gmail|yahoo|outlook|hotmail)\.com$/i.test(email)) {
      return HttpResponse.json({ error: 'Email domain must be gmail/yahoo/outlook/hotmail' }, { status: 400 });
    }
    if (db.users.some(u => u.email.toLowerCase() === email)) {
      return HttpResponse.json({ error: 'Email already registered' }, { status: 409 });
    }
    db.users.push({ id: `U-${Date.now()}`, name: body.name, email, roles: body.roles ?? ['user'], verified: false });
    await delay(400);
    return HttpResponse.json({ ok: true, user: { name: body.name, email, roles: body.roles ?? ['user'], verified: false } }, { status: 201 });
  }),

  http.post('http://localhost:3001/api/auth/login', async ({ request }) => {
    const body = await request.json() as { email: string; password: string };
    const user = db.users.find(u => u.email.toLowerCase() === body.email.toLowerCase());
    if (!user) return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    if (!user.verified) return HttpResponse.json({ error: 'Email not verified' }, { status: 403 });
    // Return a fake token and public user
    return HttpResponse.json({ token: 'mock.jwt.token', user: { id: user.id, name: user.name, email: user.email, roles: user.roles, verified: true } });
  }),

  http.post('http://localhost:3001/api/auth/resend-verification', async () => {
    return HttpResponse.json({ ok: true }); // always OK (don’t leak existence)
  }),

  http.get('http://localhost:3001/api/auth/verify', async () => {
    // Mark first unverified user as verified for demo
    const u = db.users.find(u => !u.verified);
    if (u) u.verified = true;
    return HttpResponse.json({ ok: true });
  }),

  // --- Data lists ---
  http.get('http://localhost:3001/api/donors', () => HttpResponse.json(db.donors)),
  http.get('http://localhost:3001/api/blood-units', () => HttpResponse.json(db.bloodUnits)),
  http.get('http://localhost:3001/api/organs', () => HttpResponse.json(db.organs)),
  http.get('http://localhost:3001/api/fridges', () => {
    // compute a couple of derived fields like your real API would
    const out = db.fridges.map(f => {
      const used = db.bloodUnits.filter(u => u.fridge_id === f.id && u.status === 'available').length;
      const utilization = f.capacity_units ? Math.min(1, used / f.capacity_units) : 0;
      const daily_cost = (f.energy_kwh_per_day ?? 0) * (f.electricity_price_per_kwh ?? 0);
      const monthly_cost = daily_cost * 30;
      const temp_ok = f.temperature_c >= f.temp_min_c && f.temperature_c <= f.temp_max_c;
      return { ...f, used, utilization, daily_cost, monthly_cost, temp_ok };
    });
    return HttpResponse.json(out);
  }),

  // --- Matching demo ---
  http.post('http://localhost:3001/api/requests/:id/match', async () => {
    // Return a plausible empty or 1–2 matches
    return HttpResponse.json({ matches: [{ donor: db.donors[0], score: 88 }] });
  }),
];
