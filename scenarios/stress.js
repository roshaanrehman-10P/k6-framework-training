/**
 * SCENARIO: Stress Test
 * Ramps VUs aggressively to find the breaking point.
 * Thresholds are intentionally loose — the goal is NOT to pass but to observe failure.
 *
 * Usage:
 *   k6 run --env ENV=staging scenarios/stress.js
 */

import { THRESHOLDS } from '../helpers/env.js';
import { generateSummary } from '../helpers/summary.helper.js';
import postsDefault   from '../tests/posts.test.js';

export const options = {
  scenarios: {
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 20  }, // warm up
        { duration: '30s', target: 50  }, // moderate load
        { duration: '30s', target: 100 }, // high load
        { duration: '30s', target: 200 }, // very high — find the cliff
        { duration: '30s', target: 0   }, // ramp down
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    // Looser thresholds for stress — we want to observe, not just fail fast
    http_req_duration: ['p(95)<10000'], // 10s — just to catch total failures
    http_req_failed:   ['rate<0.50'],   // allow up to 50% errors before aborting
    checks:            ['rate>0.50'],
  },
};

export function handleSummary(data) {
  return generateSummary(data, 'reports/stress-report.html');
}

export default function () {
  postsDefault();
}
