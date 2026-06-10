/**
 * SCENARIO: Spike Test
 * Sudden massive traffic increase — simulates flash sale / viral moment.
 *
 * Usage:
 *   k6 run --env ENV=staging scenarios/spike.js
 */

import { THRESHOLDS } from '../helpers/env.js';
import { generateSummary } from '../helpers/summary.helper.js';
import searchDefault  from '../tests/search.test.js';

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 5   }, // normal baseline
        { duration: '10s', target: 5   }, // hold baseline
        { duration: '5s',  target: 100 }, // sudden spike
        { duration: '20s', target: 100 }, // hold spike
        { duration: '5s',  target: 5   }, // drop back
        { duration: '10s', target: 5   }, // hold normal
        { duration: '5s',  target: 0   }, // ramp down
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    ...THRESHOLDS,
    http_req_failed: ['rate<0.10'], // allow up to 10% errors during spike
  },
};


export function handleSummary(data) {
  return generateSummary(data, 'reports/spike-report.html');
}

export default function () {
  searchDefault();
}
