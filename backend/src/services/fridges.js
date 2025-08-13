import { repo } from '../repo.js';

export function fridgeLoadMap(){
  const loads = Object.fromEntries(repo.fridges.map(f => [f.id, 0]));
  for (const u of repo.bloodUnits){
    if (u.status === 'available' && u.fridge_id && loads[u.fridge_id] !== undefined){
      loads[u.fridge_id] += 1;
    }
  }
  return loads;
}

export function fridgeUtilization(){
  const loads = fridgeLoadMap();
  return repo.fridges.map(f => {
    const used = loads[f.id] || 0;
    const capacity = f.capacity_units || 0;
    const utilization = capacity ? Math.min(1, used / capacity) : 0;
    const daily_cost = (f.energy_kwh_per_day || 0) * (f.electricity_price_per_kwh || 0);
    const monthly_cost = daily_cost * 30;
    const temp_ok = f.temperature_c >= f.temp_min_c && f.temperature_c <= f.temp_max_c;
    return { ...f, used, utilization, daily_cost, monthly_cost, temp_ok };
  });
}

export function fridgeMonthlyEnergy(fridgeId, year, month) {
  // month: 1-12
  const start = new Date(Date.UTC(year, month-1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  let total = 0;
  for (const r of repo.fridge_readings) {
    if (r.fridge_id !== fridgeId) continue;
    const t = new Date(r.ts);
    if (t >= start && t < end) total += (r.energy_kwh || 0);
  }
  return total;
}

export function fridgeLatestStatus(fridgeId) {
  const rows = repo.fridge_readings
    .filter(r => r.fridge_id === fridgeId)
    .sort((a,b)=> new Date(b.ts)-new Date(a.ts));
  return rows[0] || null;
}