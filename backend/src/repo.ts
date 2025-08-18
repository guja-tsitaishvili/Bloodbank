// repo.ts
import type { RepoStore } from './types.js';

export const repo: RepoStore = {
  donors: [],
  requests: [],
  bloodUnits: [],
  organs: [],
  notifications: [],
  fridges: [],
  fridge_readings: [],
  fridge_maintenance: [],
  users: [],
  verification_tokens: [],

  // NEW
  sites: [],
  reservations: [],
};
//instead of using mongoose or MySQL , or other things 