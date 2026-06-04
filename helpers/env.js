import dev     from '../config/dev.json'     assert { type: 'json' };
import staging from '../config/staging.json' assert { type: 'json' };

const configs = { dev, staging, prod };

// Read ENV variable passed via --env ENV=staging
// Fallback to dev if not provided
const env = __ENV.ENV || 'dev';

if (!configs[env]) {
  throw new Error(`Unknown environment: "${env}". Valid values: dev, staging, prod`);
}

export const CONFIG = configs[env];
export const BASE_URL = CONFIG.baseUrl;
export const THRESHOLDS = CONFIG.thresholds;

export default CONFIG;
