// seed.js
import { generate } from './dataGen.js';

// same signature as before if you like:
export function seed() {
  // same seed every boot:
  generate({ seed: 'demo-2025-08-3' });

  // OR regenerate daily (deterministic per date):
  // const dateSeed = new Date().toISOString().slice(0,10); // YYYY-MM-DD
  // generate({ seed: `day-${dateSeed}` });
}
