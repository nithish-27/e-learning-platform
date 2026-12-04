// All demo videos, in recording order: later videos rely on data created by earlier ones
// (the course and test from the administrator videos, the student from the student videos).
const ORDER = [
  '00-overview',
  'a1-admin-authentication',
  'a2-course-management',
  'a3-test-management',
  's1-student-authentication',
  's2-course-browsing-and-enrollment',
  's3-test-taking',
  's4-results-and-history',
  'e2e-end-to-end-workflow',
  'a4-admin-dashboard',
  't1-technical-demonstration',
];
const fs = require('node:fs');
const path = require('node:path');
const VIDEOS = ORDER.filter((id) => fs.existsSync(path.join(__dirname, `${id}.cjs`))).map((id) =>
  require(`./${id}.cjs`),
);
module.exports = { VIDEOS, ORDER };
