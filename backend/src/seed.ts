import { generate } from './dataGen.js';

export function seed(): void {
  generate({ seed: 'demo-2025-08-3' });
  // Or deterministic daily:
  // const dateSeed = new Date().toISOString().slice(0,10);
  // generate({ seed: `day-${dateSeed}` });
}
