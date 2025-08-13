import { repo } from '../repo.js';

export const defaultThresholds = {
  'O-': 3, 'O+': 4,
  'A-': 3, 'A+': 4,
  'B-': 2, 'B+': 3,
  'AB-': 2, 'AB+': 2
};

export function countByBloodType(){
  const counts = {};
  for (const unit of repo.bloodUnits) {
    if (unit.status !== 'available') continue;
    counts[unit.blood_type] = (counts[unit.blood_type] || 0) + 1;
  }
  return counts;
}

export function lowInventory(thresholds = defaultThresholds){
  const counts = countByBloodType();
  return Object.entries(thresholds)
    .filter(([type, min]) => (counts[type] || 0) < min)
    .map(([type, min]) => ({ blood_type: type, count: counts[type] || 0, min }));
}