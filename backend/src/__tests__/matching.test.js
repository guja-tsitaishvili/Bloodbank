import { isCompatible, scoreBloodMatch, rankDonorsForRequest } from '../matching.js';

test('AB+ receives from anyone', ()=>{
  expect(isCompatible('O-', 'AB+')).toBe(true);
  expect(isCompatible('A+', 'AB+')).toBe(true);
});

test('Exact match scores higher than compatible', ()=>{
  const req = { blood_type: 'A+', urgency: 1 };
  const donors = [
    { blood_type: 'A+' },
    { blood_type: 'O-' }
  ];
  const ranked = rankDonorsForRequest(req, donors);
  expect(ranked[0].donor.blood_type).toBe('A+');
  expect(scoreBloodMatch(req, donors[0])).toBeGreaterThan(scoreBloodMatch(req, donors[1]));
});