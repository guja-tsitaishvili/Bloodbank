import { repo } from '../repo.js';
import type { BloodUnit, Donor } from '../types.js';

export const defaultThresholds: Record<Donor['blood_type'], number> = {
  'O-': 3, 'O+': 4,
  'A-': 3, 'A+': 4,
  'B-': 2, 'B+': 3,
  'AB-': 2, 'AB+': 2
};

export function countByBloodType(): Record<Donor['blood_type'], number> {
  const counts = {} as Record<Donor['blood_type'], number>;
  for (const unit of repo.bloodUnits) {
    if (unit.status !== 'available') continue;
    counts[unit.blood_type] = (counts[unit.blood_type] || 0) + 1;
  }
  return counts;
}

export function lowInventory(thresholds = defaultThresholds) {
  const counts = countByBloodType();
  return (Object.entries(thresholds) as [Donor['blood_type'], number][])
    .filter(([type, min]) => (counts[type] || 0) < min)
    .map(([type, min]) => ({ blood_type: type, count: counts[type] || 0, min }));
}
