const compatibleMap = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-']
};

export function isCompatible(unitType, recipientType){
  return compatibleMap[recipientType]?.includes(unitType) || false;
}

export function scoreBloodMatch(request, donor){
  if (donor.blood_type === request.blood_type) return 100 - request.urgency*5;
  if (isCompatible(donor.blood_type, request.blood_type)) return 70 - request.urgency*5;
  return -1;
}

export function rankDonorsForRequest(request, donors){
  const scored = donors
    .map(d => ({ donor: d, score: scoreBloodMatch(request, d) }))
    .filter(x => x.score >= 0)
    .sort((a,b)=> b.score - a.score);
  return scored;
}

// --- Organ matching (basic) ---
export function scoreOrganMatch(request, organ){
  if (organ.type !== request.organ_type) return -1;
  // Prefer blood compatibility if recipient_blood_type provided
  let s = 0;
  if (request.recipient_blood_type){
    s += isCompatible(organ.donor_blood_type, request.recipient_blood_type) ? 50 : -100;
  }
  // Urgency bonus
  s += (request.urgency || 0) * 5;
  // Viability window: fresher organs get higher score
  const hoursLeft = (new Date(organ.viable_until) - Date.now())/36e5;
  s += Math.max(0, Math.min(30, Math.floor(hoursLeft)));
  return s;
}

export function rankOrgansForRequest(request, organs){
  return organs
    .filter(o => o.status === 'available')
    .map(o => ({ organ: o, score: scoreOrganMatch(request, o) }))
    .filter(x => x.score >= 0)
    .sort((a,b)=> b.score - a.score);
}