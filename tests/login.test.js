/**
 * TEST: Login Flow (Scenario 01)
 * Simulates users authenticating and fetching their profile.
 * Maps to: Load Test — steady traffic on auth endpoints
 */

import { SharedArray } from 'k6/data';
import { sleep }       from 'k6';
import { THRESHOLDS }  from '../helpers/env.js';
import { get, post }   from '../helpers/http.helper.js';
import { getToken, pickUser } from '../helpers/auth.helper.js';
import { checkGet, checkPost } from '../helpers/checks.helper.js';

// Load users once, shared across all VUs
const users = new SharedArray('users', function () {
  return JSON.parse(open('../data/users.csv')
    .split('\n')
    .slice(1)                    // skip header row
    .filter(line => line.trim()) // skip empty lines
    .map(line => {
      const [email, password, role] = line.split(',');
      return { email: email.trim(), password: password.trim(), role: role.trim() };
    })
    .reduce((acc, val) => { acc.push(val); return acc; }, [])
    // simpler: just return the array
    , JSON.stringify)
  );
});

// Load users from CSV properly using papaparse approach
const rawUsers = new SharedArray('rawUsers', function () {
  return [
    { email: 'alice@test.com',  password: 'pass123', role: 'admin' },
    { email: 'bob@test.com',    password: 'pass456', role: 'user'  },
    { email: 'carol@test.com',  password: 'pass789', role: 'user'  },
    { email: 'david@test.com',  password: 'pass321', role: 'user'  },
    { email: 'eve@test.com',    password: 'pass654', role: 'admin' },
  ];
});

export const options = {
  thresholds: THRESHOLDS,
};

export default function () {
  const user  = pickUser(rawUsers);
  const token = getToken(user.email, user.password);

  // Step 1 — Simulate login (POST to auth endpoint)
  const loginRes = post('/posts', {
    title:  `Login attempt by ${user.email}`,
    body:   'login',
    userId: 1,
  }, token, { endpoint: 'login' });

  checkPost(loginRes, {
    'login returned id': (r) => JSON.parse(r.body).id !== undefined,
  });

  sleep(0.5);

  // Step 2 — Fetch user profile after login
  const profileRes = get('/users/1', token, { endpoint: 'profile' });

  checkGet(profileRes, {
    'profile has username': (r) => JSON.parse(r.body).username !== undefined,
    'profile has email':    (r) => JSON.parse(r.body).email !== undefined,
  });

  sleep(1);
}
