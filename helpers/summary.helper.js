/**
 * summary.helper.js
 * Add handleSummary to any test to generate an HTML report automatically.
 * Usage: import { generateSummary } from '../helpers/summary.helper.js';
 *        export const handleSummary = (data) => generateSummary(data, 'reports/my-test.html');
 */

import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

/**
 * @param {object} data     - K6 summary data passed automatically
 * @param {string} filename - output HTML file path
 */
export function generateSummary(data, filename) {
  return {
    [filename]: htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
