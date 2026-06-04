import http from 'k6/http';
import { BASE_URL } from './env.js';

// ─────────────────────────────────────────────────────────────────────────────
// NOTE: JSONPlaceholder has no real auth endpoint.
// This helper simulates what a real auth flow looks like.
// Replace BASE_URL + '/auth/login' with your actual login endpoint.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Login and return a token.
 * In a real system this would POST to /auth/login and return JWT.
 * Here we simulate it — returns a fake token for demo purposes.
 */
export function getToken(email, password) {
  // ── Real implementation (uncomment when using a real API) ──────────────────
  // const res = http.post(
  //   `${BASE_URL}/auth/login`,
  //   JSON.stringify({ email, password }),
  //   { headers: { 'Content-Type': 'application/json' } }
  // );
  // if (res.status !== 200) {
  //   console.error(`Login failed for ${email}: ${res.status} ${res.body}`);
  //   return null;
  // }
  // return JSON.parse(res.body).token;

  // ── Simulated token for JSONPlaceholder demo ───────────────────────────────
  return `fake-jwt-token-for-${email}`;
}

/**
 * Pick a user from the shared array based on VU number.
 * Each VU gets a different user — avoids all VUs using the same credentials.
 */
export function pickUser(users) {
  return users[__VU % users.length];
}
