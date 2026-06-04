import { check } from 'k6';

/**
 * Standard checks for any GET response.
 * Pass extra = {} to add test-specific checks on top.
 */
export function checkGet(res, extra = {}) {
  check(res, {
    'status is 200':      (r) => r.status === 200,
    'response not empty': (r) => r.body && r.body.length > 0,
    'response time OK':   (r) => r.timings.duration < 2000,
    ...extra,
  });
}

/**
 * Standard checks for a POST/create response.
 */
export function checkPost(res, extra = {}) {
  check(res, {
    'status is 201':    (r) => r.status === 201,
    'body has id':      (r) => JSON.parse(r.body).id !== undefined,
    'response time OK': (r) => r.timings.duration < 3000,
    ...extra,
  });
}

/**
 * Standard checks for a PUT/update response.
 */
export function checkPut(res, extra = {}) {
  check(res, {
    'status is 200':    (r) => r.status === 200,
    'response time OK': (r) => r.timings.duration < 3000,
    ...extra,
  });
}

/**
 * Standard checks for a DELETE response.
 */
export function checkDelete(res, extra = {}) {
  check(res, {
    'status is 200':    (r) => r.status === 200,
    'response time OK': (r) => r.timings.duration < 2000,
    ...extra,
  });
}
