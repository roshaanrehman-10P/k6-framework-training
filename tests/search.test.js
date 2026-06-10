/**
 * TEST: Search & Filter (Scenario — filtered queries)
 * Simulates users searching posts by userId, filtering comments
 * Maps to: Load test on read-heavy filtered endpoints
 */

import { sleep }      from 'k6';
import { THRESHOLDS } from '../helpers/env.js';
import { get }        from '../helpers/http.helper.js';
import { checkGet }   from '../helpers/checks.helper.js';
import { generateSummary } from '../helpers/summary.helper.js';

export const options = {
  thresholds: {
    ...THRESHOLDS,
    'http_req_duration{endpoint:posts-by-user}':    ['p(95)<2000'],
    'http_req_duration{endpoint:comments-by-post}': ['p(95)<2000'],
    'http_req_duration{endpoint:user-todos}':       ['p(95)<1500'],
  },
};

export function handleSummary(data) {
  return generateSummary(data, 'reports/search-report.html');
}

export default function () {

  // Search posts by a random user
  const userId    = Math.floor(Math.random() * 10) + 1;
  const postsRes  = get(`/posts?userId=${userId}`, null, { endpoint: 'posts-by-user' });
  checkGet(postsRes, {
    'posts filtered by user': (r) => {
      const posts = JSON.parse(r.body);
      return posts.every(p => p.userId === userId);
    },
  });
  sleep(0.5);

  // Get comments for a random post
  const postId      = Math.floor(Math.random() * 100) + 1;
  const commentsRes = get(`/posts/${postId}/comments`, null, { endpoint: 'comments-by-post' });
  checkGet(commentsRes, {
    'comments have email': (r) => {
      const comments = JSON.parse(r.body);
      return comments.length > 0 && comments[0].email !== undefined;
    },
  });
  sleep(0.5);

  // Get todos for a user
  const todosRes = get(`/users/${userId}/todos`, null, { endpoint: 'user-todos' });
  checkGet(todosRes, {
    'todos not empty':      (r) => JSON.parse(r.body).length > 0,
    'todos have completed': (r) => JSON.parse(r.body)[0].completed !== undefined,
  });

  sleep(1);
}
