/**
 * SCENARIO: Soak Test
 * Sustained load for extended period — detects memory leaks, slow degradation.
 * NOTE: Change duration to '2h' or '8h' for real soak testing.
 *
 * Usage:
 *   k6 run --env ENV=staging scenarios/soak.js
 */

import { THRESHOLDS } from '../helpers/env.js';
import { generateSummary } from '../helpers/summary.helper.js';
import loginDefault   from '../tests/login.test.js';
import postsDefault   from '../tests/posts.test.js';
import searchDefault  from '../tests/search.test.js';

export const options = {
  scenarios: {
    soak: {
      executor: 'constant-vus',
      vus:      20,           // steady load — not too high, not too low
      duration: '5m',         // change to '30m' or '2h' for real soak
    },
  },
  thresholds: {
    ...THRESHOLDS,
    // Critical: these must NOT degrade over time
    // If p95 is fine at 5min but bad at 30min — you have a memory leak
    http_req_duration: ['p(95)<2000'],
    http_req_failed:   ['rate<0.01'],
  },
};

export function handleSummary(data) {
  return generateSummary(data, 'reports/soak-report.html');
}

// Distribute load across all test types
export default function () {
  const roll = __VU % 3;
  if (roll === 0) loginDefault();
  else if (roll === 1) postsDefault();
  else searchDefault();
}
