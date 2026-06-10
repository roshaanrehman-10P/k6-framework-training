/**
 * SCENARIO: Load Test
 * Simulates normal expected traffic — ramp up, hold, ramp down.
 * Run against: all tests
 * Purpose: verify system handles expected concurrent users
 *
 * Usage:
 *   k6 run --env ENV=staging scenarios/load.js
 */

import { THRESHOLDS } from '../helpers/env.js';
import { generateSummary } from '../helpers/summary.helper.js';

// Import all test functions
import loginDefault   from '../tests/login.test.js';
import postsDefault   from '../tests/posts.test.js';
import searchDefault  from '../tests/search.test.js';

export const options = {
  scenarios: {
    login_load: {
      executor:          'ramping-vus',
      startVUs:          0,
      stages: [
        { duration: '30s', target: 10 }, // ramp up
        { duration: '1m',  target: 10 }, // hold
        { duration: '15s', target: 0  }, // ramp down
      ],
      gracefulRampDown: '10s',
      exec: 'loginScenario',
    },
    posts_load: {
      executor:          'ramping-vus',
      startVUs:          0,
      startTime:         '15s',           // starts after login warms up
      stages: [
        { duration: '30s', target: 15 },
        { duration: '1m',  target: 15 },
        { duration: '15s', target: 0  },
      ],
      gracefulRampDown: '10s',
      exec: 'postsScenario',
    },
    search_load: {
      executor:          'ramping-vus',
      startVUs:          0,
      startTime:         '30s',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m',  target: 10 },
        { duration: '15s', target: 0  },
      ],
      gracefulRampDown: '10s',
      exec: 'searchScenario',
    },
  },
  thresholds: THRESHOLDS,
};

export function handleSummary(data) {
  return generateSummary(data, 'reports/load-report.html');
}

export function loginScenario()  { loginDefault();  }
export function postsScenario()  { postsDefault();  }
export function searchScenario() { searchDefault(); }
