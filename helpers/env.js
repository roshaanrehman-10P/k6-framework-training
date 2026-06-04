// ─────────────────────────────────────────────────────────────────────────────
// env.js — Environment configuration loader
// K6's open() resolves paths relative to the ENTRY SCRIPT (scenarios/*.js),
// not relative to this helper file. So we define configs inline here instead.
// ─────────────────────────────────────────────────────────────────────────────

const configs = {
  dev: {
    baseUrl: 'https://jsonplaceholder.typicode.com',
    thresholds: {
      http_req_duration: ['p(95)<2000'],
      http_req_failed:   ['rate<0.05'],
      checks:            ['rate>0.95'],
    },
  },
  staging: {
    baseUrl: 'https://jsonplaceholder.typicode.com',
    thresholds: {
      http_req_duration: ['p(95)<1000'],
      http_req_failed:   ['rate<0.01'],
      checks:            ['rate>0.99'],
    },
  },
  prod: {
    baseUrl: 'https://jsonplaceholder.typicode.com',
    thresholds: {
      http_req_duration: ['p(95)<500'],
      http_req_failed:   ['rate<0.001'],
      checks:            ['rate>0.999'],
    },
  },
};

// Read ENV variable passed via --env ENV=staging, default to dev
const env = __ENV.ENV || 'dev';

if (!configs[env]) {
  throw new Error('Unknown environment: "' + env + '". Valid values: dev, staging, prod');
}

export const CONFIG     = configs[env];
export const BASE_URL   = CONFIG.baseUrl;
export const THRESHOLDS = CONFIG.thresholds;

export default CONFIG;