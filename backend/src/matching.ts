import type { Donor, Request, RequestBlood, RequestOrgan, MatchBlood, MatchOrgan } from './types.js';

const compatibleMap: Record<string, string[]> = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-']
};

export function isCompatible(unitType: string, recipientType: string): boolean {
  return !!compatibleMap[recipientType]?.includes(unitType);
}

export function scoreBloodMatch(request: RequestBlood, donor: Donor): number {
  if (donor.blood_type === request.blood_type) return 100 - request.urgency * 5;
  if (isCompatible(donor.blood_type, request.blood_type)) return 70 - request.urgency * 5;
  return -1;
}

export function rankDonorsForRequest(request: RequestBlood, donors: Donor[]): MatchBlood[] {
  return donors
    .map(d => ({ donor: d, score: scoreBloodMatch(request, d) }))
    .filter(x => x.score >= 0)
    .sort((a, b) => b.score - a.score);
}

// --- Organ matching (basic) ---
export function scoreOrganMatch(request: RequestOrgan, organ: MatchOrgan['organ']): number {
  if (organ.type !== request.organ_type) return -1;
  let s = 0;
  if (request.recipient_blood_type) {
    s += isCompatible(organ.donor_blood_type, request.recipient_blood_type) ? 50 : -100;
  }
  s += (request.urgency || 0) * 5;
  const hoursLeft = (new Date(organ.viable_until).getTime() - Date.now()) / 36e5;
  s += Math.max(0, Math.min(30, Math.floor(hoursLeft)));
  return s;
}

export function rankOrgansForRequest(request: RequestOrgan, organs: MatchOrgan['organ'][]): MatchOrgan[] {
  return organs
    .filter(o => o.status === 'available')
    .map(o => ({ organ: o, score: scoreOrganMatch(request, o) }))
    .filter(x => x.score >= 0)
    .sort((a, b) => b.score - a.score);
}

// type guard helpers
export function isBloodRequest(r: Request): r is RequestBlood { return r.kind === 'blood'; }
export function isOrganRequest(r: Request): r is RequestOrgan { return r.kind === 'organ'; }
