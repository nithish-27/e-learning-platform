# Test summary

Generated 2026-12-04T18:53:24.715Z by `npm run test:report`. Every number below comes from that run.

| Suite | Total | Passed | Failed | Skipped | Duration | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Frontend | 137 | 137 | 0 | 0 | 16.64 s | 92.57% | 87.87% | 93.40% | 93.61% |
| Backend | 241 | 241 | 0 | 0 | 14.18 s | 95.49% | 88.65% | 99.12% | 96.51% |
| API (HTTP) | 206 | 206 | 0 | 0 | 14.44 s | n/a | n/a | n/a | n/a |
| **All** | **584** | **584** | **0** | **0** | **45.27 s** | | | | |

## Results by module

### Frontend

| Module | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| app/app | 7 | 7 | 0 | 0 |
| auth | 18 | 18 | 0 | 0 |
| components/components | 19 | 19 | 0 | 0 |
| courses | 23 | 23 | 0 | 0 |
| lib/apiClient | 7 | 7 | 0 | 0 |
| lib/errors | 7 | 7 | 0 | 0 |
| lib/format | 4 | 4 | 0 | 0 |
| student | 14 | 14 | 0 | 0 |
| tests/admin | 21 | 21 | 0 | 0 |
| tests/student | 17 | 17 | 0 | 0 |

### Backend

| Module | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| app | 7 | 7 | 0 | 0 |
| attempts | 16 | 16 | 0 | 0 |
| auth | 11 | 11 | 0 | 0 |
| courses | 9 | 9 | 0 | 0 |
| dashboard | 12 | 12 | 0 | 0 |
| database | 2 | 2 | 0 | 0 |
| enrollments | 6 | 6 | 0 | 0 |
| integration | 8 | 8 | 0 | 0 |
| lib | 16 | 16 | 0 | 0 |
| lib/password | 1 | 1 | 0 | 0 |
| models | 17 | 17 | 0 | 0 |
| openapi | 33 | 33 | 0 | 0 |
| progress | 6 | 6 | 0 | 0 |
| scoring | 6 | 6 | 0 | 0 |
| security | 82 | 82 | 0 | 0 |
| tests | 9 | 9 | 0 | 0 |

### API (HTTP)

| Module | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| access | 80 | 80 | 0 | 0 |
| attempts | 27 | 27 | 0 | 0 |
| auth | 20 | 20 | 0 | 0 |
| catalogue | 12 | 12 | 0 | 0 |
| courses.admin | 24 | 24 | 0 | 0 |
| dashboard | 5 | 5 | 0 | 0 |
| ratelimit | 4 | 4 | 0 | 0 |
| system | 9 | 9 | 0 | 0 |
| tests.admin | 25 | 25 | 0 | 0 |

## Failures

None.

## Coverage gaps

Files under 80% line coverage, lowest first.

### Frontend

| File | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| src/app/errors/RouteErrorBoundary.jsx | 0.00% | 100.00% | 0.00% | 0.00% |
| src/components/CourseThumbnail.jsx | 66.66% | 100.00% | 50.00% | 66.66% |
| src/features/courses/useCourseActions.js | 70.37% | 66.66% | 81.81% | 73.91% |
| src/features/tests/admin/pages/TestEdit.jsx | 68.42% | 66.66% | 50.00% | 76.47% |
| src/features/courses/pages/CourseEdit.jsx | 76.00% | 81.81% | 75.00% | 78.26% |

### Backend

| File | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| src/db/models.js | 0.00% | 0.00% | 0.00% | 0.00% |
| src/db/seed.js | 25.00% | 12.50% | 100.00% | 25.00% |

### API (HTTP)

Not measured: the server runs in a separate process. Backend coverage comes from the backend suite.

## Report files

| Report | Location |
|---|---|
| Frontend JUnit XML | `reports/web/junit.xml` |
| Frontend results JSON | `reports/web/results.json` |
| Frontend coverage HTML (not committed) | `reports/web/coverage/index.html` |
| Frontend coverage summary JSON | `reports/web/coverage-summary.json` |
| Frontend LCOV (not committed) | `reports/web/coverage/lcov.info` |
| Backend JUnit XML | `reports/api/junit.xml` |
| Backend results JSON | `reports/api/results.json` |
| Backend coverage HTML (not committed) | `reports/api/coverage/index.html` |
| Backend coverage summary JSON | `reports/api/coverage-summary.json` |
| Backend LCOV (not committed) | `reports/api/coverage/lcov.info` |
| API (HTTP) JUnit XML | `reports/api-testing/junit.xml` |
| API (HTTP) results JSON | `reports/api-testing/results.json` |
| API (HTTP) report (Markdown, HTML) and API reference | `reports/api-testing/api-test-report.md`, `.html`, `api-reference.md` |
| Test case sheet | `reports/test-cases.csv` |
| This summary | `reports/summary.md`, `reports/summary.html` |
