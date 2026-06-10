/**
 * TEST: Browse, Create & Update Posts (Scenarios 02 + 03)
 * Covers GET /posts, POST /posts, PUT /posts/:id
 * Maps to: Load test for reads, Stress test for writes
 */

import { SharedArray } from 'k6/data';
import { sleep }       from 'k6';
import { THRESHOLDS }  from '../helpers/env.js';
import { get, post, put, del } from '../helpers/http.helper.js';
import { checkGet, checkPost, checkPut, checkDelete } from '../helpers/checks.helper.js';
import { generateSummary } from '../helpers/summary.helper.js';

// Load payloads once, shared across all VUs
const payloads = new SharedArray('payloads', function () {
  return JSON.parse(open('../data/payloads.json'));
});

export const options = {
  thresholds: {
    ...THRESHOLDS,
    // Per-operation thresholds using tags
    'http_req_duration{endpoint:list-posts}':   ['p(95)<2000'],
    'http_req_duration{endpoint:get-post}':     ['p(95)<1500'],
    'http_req_duration{endpoint:create-post}':  ['p(95)<3000'],
    'http_req_duration{endpoint:update-post}':  ['p(95)<3000'],
    'http_req_duration{endpoint:delete-post}':  ['p(95)<2000'],
  },
};

export function handleSummary(data) {
  return generateSummary(data, 'reports/posts-report.html');
}

export default function () {

  // ── Browse: GET all posts ──────────────────────────────────────────────────
  const listRes = get('/posts', null, { endpoint: 'list-posts' });
  checkGet(listRes, {
    'list has 100 posts': (r) => JSON.parse(r.body).length === 100,
  });
  sleep(0.3);

  // ── Browse: GET single post ────────────────────────────────────────────────
  const postId  = Math.floor(Math.random() * 100) + 1;
  const getRes  = get(`/posts/${postId}`, null, { endpoint: 'get-post' });
  checkGet(getRes, {
    'post has correct id': (r) => JSON.parse(r.body).id === postId,
    'post has title':      (r) => JSON.parse(r.body).title.length > 0,
  });
  sleep(0.3);

  // ── Create: POST new post ──────────────────────────────────────────────────
  const payload   = payloads[__VU % payloads.length];
  const createRes = post('/posts', payload, null, { endpoint: 'create-post' });
  checkPost(createRes, {
    'created post has title': (r) => JSON.parse(r.body).title === payload.title,
  });
  sleep(0.3);

  // ── Update: PUT existing post ──────────────────────────────────────────────
  const updateRes = put('/posts/1', {
    id:     1,
    title:  'Updated by K6 Framework',
    body:   'This was updated during a load test',
    userId: 1,
  }, null, { endpoint: 'update-post' });
  checkPut(updateRes, {
    'title was updated': (r) => JSON.parse(r.body).title === 'Updated by K6 Framework',
  });
  sleep(0.3);

  // ── Delete: DELETE a post ──────────────────────────────────────────────────
  const deleteRes = del('/posts/1', null, { endpoint: 'delete-post' });
  checkDelete(deleteRes);
  sleep(1);
}
