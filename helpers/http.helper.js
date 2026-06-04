import http from 'k6/http';
import { BASE_URL } from './env.js';

// ─── Default headers ──────────────────────────────────────────────────────────
function buildHeaders(token = null, extra = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept':       'application/json',
    ...extra,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ─── GET ──────────────────────────────────────────────────────────────────────
export function get(endpoint, token = null, tags = {}) {
  return http.get(
    `${BASE_URL}${endpoint}`,
    {
      headers: buildHeaders(token),
      tags,
    }
  );
}

// ─── POST ─────────────────────────────────────────────────────────────────────
export function post(endpoint, body, token = null, tags = {}) {
  return http.post(
    `${BASE_URL}${endpoint}`,
    JSON.stringify(body),
    {
      headers: buildHeaders(token),
      tags,
    }
  );
}

// ─── PUT ──────────────────────────────────────────────────────────────────────
export function put(endpoint, body, token = null, tags = {}) {
  return http.put(
    `${BASE_URL}${endpoint}`,
    JSON.stringify(body),
    {
      headers: buildHeaders(token),
      tags,
    }
  );
}

// ─── DELETE ───────────────────────────────────────────────────────────────────
export function del(endpoint, token = null, tags = {}) {
  return http.del(
    `${BASE_URL}${endpoint}`,
    null,
    {
      headers: buildHeaders(token),
      tags,
    }
  );
}
