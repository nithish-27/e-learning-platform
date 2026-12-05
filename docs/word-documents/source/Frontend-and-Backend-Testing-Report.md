---
title: Frontend and Backend Testing Report
document_type: Test Report
description: |
  Reports the automated and manual testing of the web app and the server: cases, results, coverage and gaps.
  
  It is written for reviewers who need to judge how well the application has been tested.
product_service: E-Learning Platform
version: 1.0
date: 5 December 2026
company: E-Learning Platform
confidentiality: E-Learning Platform project documentation
---


# Summary

All frontend and backend tests in the latest recorded runs passed. No pull request has yet had a fully passing run on the continuous integration server, and several areas remain untested (see Testing gaps).

| Suite | Tests | Passed | Failed | Skipped |
|---|---|---|---|---|
| Frontend | 137 | 137 | 0 | 0 |
| Backend | 241 | 241 | 0 | 0 |

| Suite | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| Frontend | 92.57% | 87.87% | 93.40% | 93.61% |
| Backend | 95.49% | 88.65% | 99.12% | 96.51% |

The figures come from the committed report generated on 4 December 2026. That run was made before the folders were moved, so the old report files name the paths apps/web and apps/api.

## Later runs on 5 December 2026

| Check | Result | Notes |
|---|---|---|
| Frontend tests | 137 of 137 passed | Windows, Node 24 |
| Backend tests | 241 of 241 passed | Windows, Node 24 |
| Lint, format check, production build | Pass | Windows, Node 24 |
| Docker image smoke check | Pass | Health and pages answered; protected route refused |
| Coverage | Not measured again | Coverage figures above are from 4 December |

## Test layers

![Test layers, from smallest to widest scope](diagrams/layers.png)

# Suites and tools

| Suite | What it covers | Tools |
|---|---|---|
| Frontend | Pages and components: rendering, forms, sign-in flows, role guards, management screens, test taking, results, loading, empty and error states | Vitest, jsdom, Testing Library, user-event, MSW |
| Backend | Routes in process, services, models, database rules, password hashing, tokens, scoring, error mapping | Vitest, supertest, MongoDB |
| API over HTTP | Every endpoint against a running server; reported in the API Testing Report | Vitest, fetch |
| End-to-end | Administrator and student journeys in a browser | Playwright |

# Results by module

## Frontend modules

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

## Backend modules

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

# Coverage gaps

These files had less than 80 percent line coverage in the 4 December run.

## Frontend files

| File | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| src/app/errors/RouteErrorBoundary.jsx | 0.00% | 100.00% | 0.00% | 0.00% |
| src/components/CourseThumbnail.jsx | 66.66% | 100.00% | 50.00% | 66.66% |
| src/features/courses/useCourseActions.js | 70.37% | 66.66% | 81.81% | 73.91% |
| src/features/tests/admin/pages/TestEdit.jsx | 68.42% | 66.66% | 50.00% | 76.47% |
| src/features/courses/pages/CourseEdit.jsx | 76.00% | 81.81% | 75.00% | 78.26% |

## Backend files

| File | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| src/db/models.js | 0.00% | 0.00% | 0.00% | 0.00% |
| src/db/seed.js | 25.00% | 12.50% | 100.00% | 25.00% |

# Testing gaps

| Gap | Current state |
|---|---|
| End-to-end journeys | 3 passed at delivery module 8. Not run again since. |
| Plan case TC-PLT-06 (query plans) | Passed on 5 December 2026, after indexes were added for the admin lists and dashboard. |
| Manual browser checks | Done during delivery modules. Not repeated after later changes. |
| Continuous integration | No pull request has passed fully. Pull requests 1, 2 and 4 failed at the dependency audit, pull request 3 at the tests. Pull request 5 was not checked for this report. |
| Intermittent frontend test | A course status test sometimes timed out. The fix is in pull request 4, not yet merged. 50 repeats of the test and 20 full frontend runs passed with it. |
| Combined report command on Windows | Could not start the workspace suites on the checked machine. |
| Dependency audit | Two findings are open: cross-spawn (critical) and minimatch (low). |
| Performance, load, screen reader and production checks | No results recorded. |

# Planned test cases

The table records the 73 planned cases. At delivery module 8, on 4 December 2026, 72 passed. TC-PLT-06 passed on 5 December 2026. The automated suites have grown since then. Evidence names use paths inside the application folders.

"Auto" cases are covered by the files named. "Manual" cases were run in headless Chromium against the running app; the module named in the evidence has the details in progress-report.md.

| ID | Scenario | Priority | Result | Evidence |
|---|---|---|---|---|
| TC-PLT-01 | Submit invalid form; API returns an error | P0 (Manual) | Pass | Browser: empty forms show field errors; a failing list shows Retry and recovers (module 7) |
| TC-PLT-02 | Every page at 360 px | P0 (Manual) | Pass | Browser sweep of all 22 routes at 360, 768 and 1280 px: no overflow, no page errors (module 7) |
| TC-PLT-03 | { "$ne": null } as email; unknown field; bad ID | P0 (Auto) | Pass | test/app.test.js, test/security.test.js (operator objects, unknown fields, bad ids → 400) |
| TC-PLT-04 | Forced server error; malformed JSON | P0 (Auto) | Pass | test/app.test.js (generic 500 without detail; broken JSON → 400 INVALID_JSON) |
| TC-PLT-05 | Start without JWT_ACCESS_SECRET; scan git history | P0 (Auto + manual) | Pass | test/app.test.js (startup refuses a missing or short secret, names only); git history scan: placeholders only, .env never tracked (module 7) |
| TC-PLT-06 | Run db:indexes; explain() list queries | P1 (Manual) | Pass | Run 5 December 2026 on generated data after adding indexes. No list or count query reads a whole collection without an index. Details are in test-report.md |
| TC-PLT-07 | Oversized body; <script> in a title | P0 (Auto + manual) | Pass | test/app.test.js, test/courses.test.js (413, script text stored as text); browser: <script> title and <img onerror> description shown literally, no dialog (module 8) |
| TC-AUTH-01 | Register a valid student | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-02 | Same email in different letter case | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-03 | Password of 7, 8, 128, 129; send role: admin | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-04 | Correct login | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-05 | Wrong password; unknown email | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-06 | Exceed the login limit | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-07 | Refresh; reuse old token; wrong Origin | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-08 | Logout then refresh | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-09 | Inspect stored user and responses | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-10 | Run the seed twice | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-11 | No, expired, tampered token | P0 (Auto) | Pass | test/auth.test.js |
| TC-AUTH-12 | Student calls admin API; admin calls student API | P0 (Auto) | Pass | test/auth.test.js, test/security.test.js (role matrix) |
| TC-AUTH-13 | Student opens admin URL; visitor opens dashboard | P0 (Manual) | Pass | Browser: student on /admin sees the 403 page; visitor goes to login and returns after logging in (module 7) |
| TC-AUTH-14 | Access token expires during use | P0 (Manual) | Pass | Browser with ACCESS_TOKEN_TTL=15s: one 401, one refresh, one retry, page loads (module 7) |
| TC-AUTH-15 | Refresh fails | P0 (Manual) | Pass | Browser after revoking the session: one 401, one refused refresh, login page with "Your session ended", no loop (module 7) |
| TC-CRS-01 | Create course | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-02 | Title of 2, 3, 120, 121; bad status | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-03 | Upload and replace image | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-04 | Text renamed .jpg; SVG; over 2 MB | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-05 | List with 0, 1 and more than one page | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-06 | Edit; edit unknown ID | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-07 | Disable, then browse and enroll as student | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-CRS-08 | Delete; delete again | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-09 | Student calls create, update, delete | P0 (Auto) | Pass | test/courses.test.js |
| TC-CRS-10 | Student list with and without students; student calls it | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-01 | Catalogue with enabled, disabled, deleted | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-02 | Detail of enabled; disabled and not enrolled | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-03 | Enroll | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-04 | Enroll twice, also in parallel | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-05 | Enroll in disabled course; admin enrolls | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-06 | Two students list courses | P0 (Auto) | Pass | test/enrollments.test.js |
| TC-STU-07 | 0 tests; 1 of 2 done; all done | P0 (Auto) | Pass | test/dashboard.test.js, src/modules/dashboard/progress.test.js |
| TC-STU-08 | Deactivate an unattempted test | P0 (Auto) | Pass | test/dashboard.test.js |
| TC-STU-09 | New and active student dashboard | P0 (Auto) | Pass | test/dashboard.test.js |
| TC-TST-01 | Create; create for deleted course | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-02 | List, edit, delete | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-03 | Save 1 and 100 long questions; 101 | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-04 | 1, 2, 6, 7 options | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-05 | Zero or two correct options | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-06 | Duration 0, 1, 300, 301, 1.5 | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-07 | Activate a complete and an empty test | P0 (Auto) | Pass | test/tests.test.js |
| TC-TST-08 | Edit questions or duration after an attempt | P0 (Auto) | Pass | test/tests.test.js, test/attempts.test.js |
| TC-ATT-01 | Enrolled and not enrolled students | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-02 | Start; start again | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-03 | Not enrolled; inactive test; disabled course | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-04 | Inspect all student responses before submit | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-05 | Submit full and partial answers | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-06 | Submit twice and in parallel; start afterwards | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-07 | Foreign option; repeated question | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-08 | Submit another student's attempt | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-09 | All right, all wrong, none; send score | P0 (Auto) | Pass | test/attempts.test.js, src/modules/attempts/scoring.test.js |
| TC-ATT-10 | Read another student's result | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-11 | Delete test, open history | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-12 | Submit at deadline +29 s and +31 s | P0 (Auto) | Pass | test/attempts.test.js, src/modules/attempts/scoring.test.js (deadline boundaries) |
| TC-ATT-13 | Change selection; try to leave | P0 (Manual) | Pass | Browser: changing a selection keeps the latest; Back shows "Leave the test?" (module 5) |
| TC-ATT-14 | Countdown reaches zero | P0 (Manual) | Pass | Browser: a 1-minute test submitted itself at zero with exactly one submit request (module 5) |
| TC-ATT-15 | Start, then deactivate or delete the test, or disable or delete the course; list and resume. Try a new start as another student | P0 (Auto) | Pass | test/attempts.test.js |
| TC-ATT-16 | Test summary before start, in progress, finished; not enrolled | P0 (Auto) | Pass | test/attempts.test.js |
| TC-DASH-01 | Empty and seeded database | P0 (Auto) | Pass | test/dashboard.test.js |
| TC-DASH-02 | Delete a test; add attempts | P0 (Auto) | Pass | test/dashboard.test.js |
| TC-DASH-03 | Seven enrollments and submissions | P0 (Auto) | Pass | test/dashboard.test.js |
| TC-DASH-04 | Student calls stats | P0 (Auto) | Pass | test/dashboard.test.js, test/security.test.js |
| TC-DASH-05 | Loading, error, small screen | P0 (Manual) | Pass | Browser: delayed failing stats request shows skeletons, then error with Retry that recovers; 360 px layout checked (module 6) |
| TC-INT-01 | Admin creates course and test; student registers, enrolls, submits; admin sees it | P0 (Manual) | Pass | Browser on a clean database (module 7) and e2e/journeys.spec.js (3 of 3 passed, module 8) |
| TC-INT-02 | Disable a course during use | P0 (Auto) | Pass | test/integration.test.js |
| TC-INT-03 | Delete a course with history | P0 (Auto) | Pass | test/integration.test.js |

# Defects found during testing

| Found in | Defect | Fix |
|---|---|---|
| Module 3 browser check | Toasts covered the sticky save bar | Notifications moved to the top centre |
| Module 7 | Result review at 360 px squeezed option text to one letter per line | Marks wrap below the text on narrow rows |
| Module 7 | A rate-limited session restore said "Could not reach the server" | Shows "Too many requests. Wait a moment, then retry." |
| Module 8 | The Inter font drew -> in an option as an arrow, changing what the answer says | Contextual alternates turned off for body text and inputs |

# Automated test cases

Every frontend and backend case of the 4 December run, grouped by module.

## Frontend: app/app

| ID | Test case | Result |
|---|---|---|
| WEB-001 | rules: honours only return paths inside the own area | Passed |
| WEB-002 | rules: counts down against server time and stops at zero | Passed |
| WEB-003 | rules: asks for a course and for exactly one correct option | Passed |
| WEB-004 | workflows: explains a rate-limited session restore instead of blaming the network | Passed |
| WEB-005 | workflows: sends a visitor to login, returns them, and forbids the other role | Passed |
| WEB-006 | workflows: lets a student take a test and see the result | Passed |
| WEB-007 | workflows: validates the course form and creates a course for an admin | Passed |

## Frontend: components/components

| ID | Test case | Result |
|---|---|---|
| WEB-008 | StatusBadge: labels not_started as "Not started" | Passed |
| WEB-009 | StatusBadge: labels in_progress as "In progress" | Passed |
| WEB-010 | StatusBadge: labels submitted as "Submitted" | Passed |
| WEB-011 | StatusBadge: labels expired as "Expired" | Passed |
| WEB-012 | StatusBadge: labels unavailable as "Unavailable" | Passed |
| WEB-013 | ProgressBar: shows completed of total with an accessible bar | Passed |
| WEB-014 | ProgressBar: says there are no tests when the total is zero | Passed |
| WEB-015 | StateBoundary: shows a loading status | Passed |
| WEB-016 | StateBoundary: shows not found for 404 | Passed |
| WEB-017 | StateBoundary: shows the error with a working Retry | Passed |
| WEB-018 | StateBoundary: shows the empty message and action | Passed |
| WEB-019 | StateBoundary: renders its children on success | Passed |
| WEB-020 | Pager: is hidden for a single page | Passed |
| WEB-021 | Pager: changes page | Passed |
| WEB-022 | Pager: offers page 1 when the page is past the end | Passed |
| WEB-023 | ReviewOption: marks a wrong choice and the correct one in text, not only colour | Passed |
| WEB-024 | ReviewOption: combines both marks when the choice was right | Passed |
| WEB-025 | countdown: computes seconds left from the server deadline and clock offset | Passed |
| WEB-026 | countdown: renders the clock and announces thresholds | Passed |

## Frontend: lib/apiClient

| ID | Test case | Result |
|---|---|---|
| WEB-027 | apiFetch: throws the error envelope as ApiError | Passed |
| WEB-028 | apiFetch: returns data and meta, skipping empty query values | Passed |
| WEB-029 | apiFetch refresh on 401: refreshes once and retries with the new token | Passed |
| WEB-030 | apiFetch refresh on 401: ends the session when the refresh is refused | Passed |
| WEB-031 | apiFetch refresh on 401: keeps the session when the refresh fails on the network | Passed |
| WEB-032 | apiFetch refresh on 401: never refreshes for a failed login | Passed |
| WEB-033 | apiFetch refresh on 401: treats a non-JSON answer as an error | Passed |

## Frontend: lib/errors

| ID | Test case | Result |
|---|---|---|
| WEB-034 | errorMessage: explains network failures | Passed |
| WEB-035 | errorMessage: hides server error details | Passed |
| WEB-036 | errorMessage: shows client error messages as sent | Passed |
| WEB-037 | applyFormError: puts each detail under its field and returns the summary | Passed |
| WEB-038 | applyFormError: returns the general message when there are no details | Passed |
| WEB-039 | fieldErrors: returns nothing for valid values | Passed |
| WEB-040 | fieldErrors: keys the first message by dotted path | Passed |

## Frontend: lib/format

| ID | Test case | Result |
|---|---|---|
| WEB-041 | format: formats the clock with and without hours | Passed |
| WEB-042 | format: rounds percentages and treats zero questions as 0% | Passed |
| WEB-043 | format: pluralises | Passed |
| WEB-044 | format: returns an empty string for missing dates | Passed |

## Frontend: auth

| ID | Test case | Result |
|---|---|---|
| WEB-045 | login: renders the form with a link to registration | Passed |
| WEB-046 | login: shows field errors for an empty form without calling the API | Passed |
| WEB-047 | login: rejects wrong credentials with one generic message and clears the password | Passed |
| WEB-048 | login: sends a student to the student dashboard | Passed |
| WEB-049 | login: sends an admin to the admin dashboard | Passed |
| WEB-050 | login: explains a server failure in a banner | Passed |
| WEB-051 | registration: validates name, email and password length | Passed |
| WEB-052 | registration: creates an account and sends the user to login with the email filled in | Passed |
| WEB-053 | registration: puts a duplicate email error under the email field | Passed |
| WEB-054 | session and protected routes: restores a session from the refresh cookie | Passed |
| WEB-055 | session and protected routes: sends a visitor from a protected page to login and back after logging in | Passed |
| WEB-056 | session and protected routes: redirects a logged-in user away from login | Passed |
| WEB-057 | session and protected routes: shows the 403 page when a student opens an admin page | Passed |
| WEB-058 | session and protected routes: shows the 403 page when an admin opens a student page | Passed |
| WEB-059 | session and protected routes: shows the not-found page for an unknown path | Passed |
| WEB-060 | session and protected routes: sends / to the dashboard of the role | Passed |
| WEB-061 | session and protected routes: logs out and returns to login | Passed |
| WEB-062 | session and protected routes: offers Retry when the server cannot be reached during restore | Passed |

## Frontend: courses

| ID | Test case | Result |
|---|---|---|
| WEB-063 | course list: lists courses with status, enrolled count and actions | Passed |
| WEB-064 | course list: shows skeletons while loading | Passed |
| WEB-065 | course list: shows the empty state with a create action | Passed |
| WEB-066 | course list: shows an error with Retry when loading fails | Passed |
| WEB-067 | course list: enables a disabled course without confirmation | Passed |
| WEB-068 | course list: asks before disabling, and keeps the course when cancelled | Passed |
| WEB-069 | course list: disables after confirmation | Passed |
| WEB-070 | course list: deletes a course after confirmation | Passed |
| WEB-071 | course form: validates title and description before sending | Passed |
| WEB-072 | course form: creates a disabled course by default and opens it | Passed |
| WEB-073 | course form: shows server field errors under the field | Passed |
| WEB-074 | course form: keeps Save disabled until something changes, then saves an edit | Passed |
| WEB-075 | course form: opens the edit form with the latest status after a change in the list | Passed |
| WEB-076 | course detail: shows the description and the enrolled students | Passed |
| WEB-077 | course detail: shows the empty roster message | Passed |
| WEB-078 | course detail: shows not-found for an unknown course | Passed |
| WEB-079 | course detail: returns to the list after deleting from the detail page | Passed |
| WEB-080 | thumbnail, paging and unsaved changes: rejects an image of the wrong type before uploading | Passed |
| WEB-081 | thumbnail, paging and unsaved changes: rejects an image larger than 2 MB | Passed |
| WEB-082 | thumbnail, paging and unsaved changes: uploads a chosen image with the save and shows a preview | Passed |
| WEB-083 | thumbnail, paging and unsaved changes: keeps the course saved when only the image upload fails | Passed |
| WEB-084 | thumbnail, paging and unsaved changes: asks before leaving a form with unsaved changes | Passed |
| WEB-085 | thumbnail, paging and unsaved changes: pages through the list with the page number in the URL | Passed |

## Frontend: student

| ID | Test case | Result |
|---|---|---|
| WEB-086 | catalogue: lists enabled courses only, marking the enrolled one | Passed |
| WEB-087 | catalogue: shows the empty state | Passed |
| WEB-088 | catalogue: shows a network error with Retry, and Retry recovers | Passed |
| WEB-089 | course detail and enrollment: shows progress and a link to tests for an enrolled course | Passed |
| WEB-090 | course detail and enrollment: enrolls in a course and then shows the enrolled state | Passed |
| WEB-091 | course detail and enrollment: refreshes to the enrolled state when the server says already enrolled | Passed |
| WEB-092 | course detail and enrollment: explains when the course disappeared before enrolling | Passed |
| WEB-093 | course detail and enrollment: hides a disabled course from a student who is not enrolled | Passed |
| WEB-094 | my courses: lists enrolled courses with progress | Passed |
| WEB-095 | my courses: marks a course that became unavailable | Passed |
| WEB-096 | my courses: shows the empty state with a link to the catalogue | Passed |
| WEB-097 | student dashboard: shows counts, progress and latest results | Passed |
| WEB-098 | student dashboard: greets a new student with the empty state | Passed |
| WEB-099 | student dashboard: shows an error when the dashboard fails | Passed |

## Frontend: tests/admin

| ID | Test case | Result |
|---|---|---|
| WEB-100 | test list: lists tests with course, question count, duration and status | Passed |
| WEB-101 | test list: filters by course | Passed |
| WEB-102 | test list: shows the empty state | Passed |
| WEB-103 | test list: shows an error with Retry when the list fails | Passed |
| WEB-104 | test list: deactivates after confirmation | Passed |
| WEB-105 | test list: deletes after confirmation | Passed |
| WEB-106 | test list: reports a test that another admin already deleted | Passed |
| WEB-107 | create test: validates course, title and duration | Passed |
| WEB-108 | create test: creates a test and opens its question builder | Passed |
| WEB-109 | create test: asks for a course first when none exist | Passed |
| WEB-110 | edit test: saves a new title | Passed |
| WEB-111 | edit test: locks the duration once students have started | Passed |
| WEB-112 | edit test: cannot activate a test without questions | Passed |
| WEB-113 | edit test: shows not found for an unknown test | Passed |
| WEB-114 | question builder: requires text, option text and exactly one correct option | Passed |
| WEB-115 | question builder: saves questions, then activates the test | Passed |
| WEB-116 | question builder: removes and reorders questions | Passed |
| WEB-117 | question builder: is read-only when students have started the test | Passed |
| WEB-118 | question builder: shows the server error when saving fails | Passed |
| WEB-119 | admin dashboard: shows totals and recent activity | Passed |
| WEB-120 | admin dashboard: shows an error when statistics fail | Passed |

## Frontend: tests/student

| ID | Test case | Result |
|---|---|---|
| WEB-121 | available tests: lists open tests to start and finished tests to review | Passed |
| WEB-122 | available tests: shows the empty state | Passed |
| WEB-123 | available tests: does not start the test when the dialog is cancelled | Passed |
| WEB-124 | taking a test: shows the timer and questions without revealing correct answers | Passed |
| WEB-125 | taking a test: scores a fully correct submission on the server | Passed |
| WEB-126 | taking a test: warns about unanswered questions and scores them as wrong | Passed |
| WEB-127 | taking a test: keeps the answers and offers Retry when the server fails | Passed |
| WEB-128 | taking a test: shows the expired result when time ran out on the server | Passed |
| WEB-129 | taking a test: does not start the timer when the attempt URL is opened directly | Passed |
| WEB-130 | taking a test: blocks a second attempt of a finished test | Passed |
| WEB-131 | taking a test: shows not found for an inactive test | Passed |
| WEB-132 | taking a test: asks to enroll before taking a test of another course | Passed |
| WEB-133 | results and history: shows the score with the student and correct answers | Passed |
| WEB-134 | results and history: shows not found for a result that does not exist | Passed |
| WEB-135 | results and history: lists finished attempts in history | Passed |
| WEB-136 | results and history: shows the empty history | Passed |
| WEB-137 | results and history: shows an error when history fails | Passed |

## Backend: app

| ID | Test case | Result |
|---|---|---|
| API-001 | app foundation: reports 503 while the database is not connected | Passed |
| API-002 | app foundation: answers unknown API routes with the error envelope | Passed |
| API-003 | app foundation: rejects broken JSON and oversized bodies | Passed |
| API-004 | app foundation: rate limits the API | Passed |
| API-005 | app foundation: serves the API description with every endpoint E01 to E31 | Passed |
| API-006 | app foundation: validates input and hides unexpected errors | Passed |
| API-007 | app foundation: names invalid variables without printing values | Passed |

## Backend: attempts

| ID | Test case | Result |
|---|---|---|
| API-008 | availability and access: lists active tests of enrolled courses only (TC-ATT-01) | Passed |
| API-009 | availability and access: starts once and resumes the same attempt (TC-ATT-02) | Passed |
| API-010 | availability and access: refuses the unenrolled, inactive tests and disabled courses (TC-ATT-03) | Passed |
| API-011 | availability and access: never sends correct answers before the attempt is finished (TC-ATT-04) | Passed |
| API-012 | submission and scoring: scores full and partial answers on the server (TC-ATT-05, 09) | Passed |
| API-013 | submission and scoring: scores all wrong and none as 0 and rejects a client score (TC-ATT-09) | Passed |
| API-014 | submission and scoring: accepts one submission, also in parallel, and no new start (TC-ATT-06) | Passed |
| API-015 | submission and scoring: rejects foreign options and repeated questions, keeping the attempt open (TC-ATT-07) | Passed |
| API-016 | submission and scoring: refuses another student's attempt and result (TC-ATT-08, 10) | Passed |
| API-017 | submission and scoring: keeps history after the test is deleted (TC-ATT-11) | Passed |
| API-018 | submission and scoring: accepts at deadline +29 s and expires at +31 s (TC-ATT-12) | Passed |
| API-019 | running attempts and summaries: lets a running attempt finish after the test or course goes away (TC-ATT-15) | Passed |
| API-020 | running attempts and summaries: summarises the test in each state without questions (TC-ATT-16) | Passed |
| API-021 | running attempts and summaries: locks question and duration edits after the first start (TC-TST-08) | Passed |
| API-022 | running attempts and summaries: lets many students start the same test at once | Passed |
| API-023 | running attempts and summaries: returns the same attempt to parallel starts of one student | Passed |

## Backend: auth

| ID | Test case | Result |
|---|---|---|
| API-024 | registration: creates a student and hides the hash (TC-AUTH-01, 09) | Passed |
| API-025 | registration: rejects the same email in another letter case (TC-AUTH-02) | Passed |
| API-026 | registration: enforces password length and rejects a role (TC-AUTH-03) | Passed |
| API-027 | login: returns a token and a secure refresh cookie (TC-AUTH-04) | Passed |
| API-028 | login: gives the same 401 for a wrong password and an unknown email (TC-AUTH-05) | Passed |
| API-029 | login: rate limits the 11th attempt (TC-AUTH-06) | Passed |
| API-030 | refresh and logout: rotates, revokes the family on reuse, and checks Origin (TC-AUTH-07) | Passed |
| API-031 | refresh and logout: ends the session on logout (TC-AUTH-08) | Passed |
| API-032 | seed: creates one admin however often it runs (TC-AUTH-10) | Passed |
| API-033 | access tokens and roles: rejects missing, expired and tampered tokens (TC-AUTH-11) | Passed |
| API-034 | access tokens and roles: keeps each role out of the other area (TC-AUTH-12) | Passed |

## Backend: courses

| ID | Test case | Result |
|---|---|---|
| API-035 | admin courses: creates a disabled course by default and lists it (TC-CRS-01) | Passed |
| API-036 | admin courses: enforces title length and status values (TC-CRS-02) | Passed |
| API-037 | admin courses: stores a WebP thumbnail and removes the old file on replace (TC-CRS-03) | Passed |
| API-038 | admin courses: rejects text, SVG, oversized and missing files (TC-CRS-04) | Passed |
| API-039 | admin courses: pages lists, newest first (TC-CRS-05) | Passed |
| API-040 | admin courses: edits and reports unknown ids (TC-CRS-06) | Passed |
| API-041 | admin courses: soft deletes once (TC-CRS-08) | Passed |
| API-042 | admin courses: refuses students (TC-CRS-09) | Passed |
| API-043 | admin courses: keeps script tags as plain text and caps the body size (TC-PLT-07) | Passed |

## Backend: dashboard

| ID | Test case | Result |
|---|---|---|
| API-044 | course progress: TC-STU-07: no tests, one of two done, all done | Passed |
| API-045 | course progress: TC-STU-08: deactivating an unattempted test removes it from the total | Passed |
| API-046 | course progress: expires an overdue attempt before counting it | Passed |
| API-047 | course progress: does not count another student’s attempts | Passed |
| API-048 | GET /me/dashboard: TC-STU-09: a new student gets an empty dashboard | Passed |
| API-049 | GET /me/dashboard: TC-STU-09: an active student gets correct numbers, own data only | Passed |
| API-050 | GET /me/dashboard: is for students only | Passed |
| API-051 | GET /admin/stats: TC-DASH-01: zeros on an empty database, exact counts when seeded | Passed |
| API-052 | GET /admin/stats: TC-DASH-02: deleted tests are excluded, attempts of every status counted | Passed |
| API-053 | GET /admin/stats: expires overdue attempts first | Passed |
| API-054 | GET /admin/stats: TC-DASH-03: latest five enrollments and submissions, newest first, names only | Passed |
| API-055 | GET /admin/stats: TC-DASH-04: a student gets 403, no token gets 401 | Passed |

## Backend: database

| ID | Test case | Result |
|---|---|---|
| API-056 | database: commits a transaction | Passed |
| API-057 | database: reports healthy when connected | Passed |

## Backend: enrollments

| ID | Test case | Result |
|---|---|---|
| API-058 | catalogue and detail: lists only enabled, non-deleted courses with the enrolled flag (TC-STU-01) | Passed |
| API-059 | catalogue and detail: shows enabled details and hides disabled courses unless enrolled (TC-STU-02) | Passed |
| API-060 | enrollment: enrolls once (TC-STU-03, 04) | Passed |
| API-061 | enrollment: refuses disabled courses and admins (TC-STU-05, TC-CRS-07) | Passed |
| API-062 | enrollment: shows each student only their own courses (TC-STU-06) | Passed |
| API-063 | roster: lists enrolled students to admins only (TC-CRS-10) | Passed |

## Backend: integration

| ID | Test case | Result |
|---|---|---|
| API-064 | TC-INT-02: disable a course while a student uses it: leaves the catalogue and blocks new enrollments (A8) | Passed |
| API-065 | TC-INT-02: disable a course while a student uses it: stays visible to the enrolled student as unavailable, with progress | Passed |
| API-066 | TC-INT-02: disable a course while a student uses it: blocks new attempts but keeps the running one (A19) | Passed |
| API-067 | TC-INT-02: disable a course while a student uses it: shows the change on both dashboards | Passed |
| API-068 | TC-INT-02: disable a course while a student uses it: comes back when re-enabled | Passed |
| API-069 | TC-INT-03: delete a course with history: removes the course everywhere | Passed |
| API-070 | TC-INT-03: delete a course with history: keeps the history and the result | Passed |
| API-071 | TC-INT-03: delete a course with history: lets the running attempt finish (A19) | Passed |

## Backend: lib

| ID | Test case | Result |
|---|---|---|
| API-072 | access tokens: round-trips the user id and role | Passed |
| API-073 | access tokens: rejects another secret, issuer, audience or algorithm | Passed |
| API-074 | access tokens: rejects an expired token | Passed |
| API-075 | refresh tokens: are random, URL safe and stored only as a SHA-256 hash | Passed |
| API-076 | pagination: computes skip and limit | Passed |
| API-077 | pagination: builds the list envelope | Passed |
| API-078 | error handler: maps { type: 'entity.parse.failed' } to 400 INVALID_JSON | Passed |
| API-079 | error handler: maps { type: 'entity.too.large' } to 413 PAYLOAD_TOO_LARGE | Passed |
| API-080 | error handler: maps { name: 'MulterError', …(1) } to 413 PAYLOAD_TOO_LARGE | Passed |
| API-081 | error handler: maps { name: 'MulterError', …(1) } to 400 INVALID_FILE | Passed |
| API-082 | error handler: maps { name: 'CastError' } to 400 VALIDATION_ERROR | Passed |
| API-083 | error handler: maps { code: 11000 } to 409 CONFLICT | Passed |
| API-084 | error handler: maps { status: 405 } to 405 VALIDATION_ERROR | Passed |
| API-085 | error handler: maps [AppError: No.] to 403 FORBIDDEN | Passed |
| API-086 | error handler: hides unexpected errors and logs them | Passed |
| API-087 | error handler: hands over to Express when headers were already sent | Passed |

## Backend: models

| ID | Test case | Result |
|---|---|---|
| API-088 | User: normalises the email and defaults to student | Passed |
| API-089 | User: rejects a bad email, short name, unknown role and missing hash | Passed |
| API-090 | User: enforces a unique email in the database | Passed |
| API-091 | User: never selects the password hash unless asked | Passed |
| API-092 | User: keeps the role immutable | Passed |
| API-093 | Course: defaults to disabled, not deleted and without a thumbnail | Passed |
| API-094 | Course: enforces title and description lengths and the status values | Passed |
| API-095 | Enrollment: allows one enrollment per student and course | Passed |
| API-096 | Test: defaults to inactive with no attempts | Passed |
| API-097 | Test: rejects a duration of 0 | Passed |
| API-098 | Test: rejects a duration of 301 | Passed |
| API-099 | Test: rejects a duration of 1.5 | Passed |
| API-100 | Test: needs exactly one correct option per question | Passed |
| API-101 | Test: needs 2 to 6 options and at most 100 questions | Passed |
| API-102 | Test: keeps the course immutable | Passed |
| API-103 | Attempt: allows one attempt per student and test | Passed |
| API-104 | Attempt: rejects an unknown status, a negative score and a missing deadline | Passed |

## Backend: openapi

| ID | Test case | Result |
|---|---|---|
| API-105 | OpenAPI document: builds with every contract endpoint and a tag on each | Passed |
| API-106 | OpenAPI document: get /api/health: examples match their schemas | Passed |
| API-107 | OpenAPI document: post /api/v1/auth/register: examples match their schemas | Passed |
| API-108 | OpenAPI document: post /api/v1/auth/login: examples match their schemas | Passed |
| API-109 | OpenAPI document: post /api/v1/auth/refresh: examples match their schemas | Passed |
| API-110 | OpenAPI document: post /api/v1/auth/logout: examples match their schemas | Passed |
| API-111 | OpenAPI document: get /api/v1/auth/me: examples match their schemas | Passed |
| API-112 | OpenAPI document: get /api/v1/admin/courses: examples match their schemas | Passed |
| API-113 | OpenAPI document: post /api/v1/admin/courses: examples match their schemas | Passed |
| API-114 | OpenAPI document: get /api/v1/admin/courses/{id}: examples match their schemas | Passed |
| API-115 | OpenAPI document: patch /api/v1/admin/courses/{id}: examples match their schemas | Passed |
| API-116 | OpenAPI document: delete /api/v1/admin/courses/{id}: examples match their schemas | Passed |
| API-117 | OpenAPI document: put /api/v1/admin/courses/{id}/thumbnail: examples match their schemas | Passed |
| API-118 | OpenAPI document: get /api/v1/admin/courses/{id}/students: examples match their schemas | Passed |
| API-119 | OpenAPI document: get /api/v1/admin/tests: examples match their schemas | Passed |
| API-120 | OpenAPI document: post /api/v1/admin/tests: examples match their schemas | Passed |
| API-121 | OpenAPI document: get /api/v1/admin/tests/{id}: examples match their schemas | Passed |
| API-122 | OpenAPI document: patch /api/v1/admin/tests/{id}: examples match their schemas | Passed |
| API-123 | OpenAPI document: delete /api/v1/admin/tests/{id}: examples match their schemas | Passed |
| API-124 | OpenAPI document: put /api/v1/admin/tests/{id}/questions: examples match their schemas | Passed |
| API-125 | OpenAPI document: get /api/v1/admin/stats: examples match their schemas | Passed |
| API-126 | OpenAPI document: get /api/v1/courses: examples match their schemas | Passed |
| API-127 | OpenAPI document: get /api/v1/courses/{id}: examples match their schemas | Passed |
| API-128 | OpenAPI document: post /api/v1/courses/{id}/enrollments: examples match their schemas | Passed |
| API-129 | OpenAPI document: get /api/v1/me/courses: examples match their schemas | Passed |
| API-130 | OpenAPI document: get /api/v1/me/dashboard: examples match their schemas | Passed |
| API-131 | OpenAPI document: get /api/v1/me/tests: examples match their schemas | Passed |
| API-132 | OpenAPI document: get /api/v1/tests/{id}: examples match their schemas | Passed |
| API-133 | OpenAPI document: post /api/v1/tests/{id}/attempts: examples match their schemas | Passed |
| API-134 | OpenAPI document: post /api/v1/attempts/{id}/submit: examples match their schemas | Passed |
| API-135 | OpenAPI document: get /api/v1/me/attempts: examples match their schemas | Passed |
| API-136 | OpenAPI document: get /api/v1/me/attempts/{id}: examples match their schemas | Passed |
| API-137 | OpenAPI document: documents a success example for every operation | Passed |

## Backend: security

| ID | Test case | Result |
|---|---|---|
| API-138 | role matrix: get /admin/courses needs a token | Passed |
| API-139 | role matrix: post /admin/courses needs a token | Passed |
| API-140 | role matrix: get /admin/courses/6750a1000000000000000099 needs a token | Passed |
| API-141 | role matrix: patch /admin/courses/6750a1000000000000000099 needs a token | Passed |
| API-142 | role matrix: delete /admin/courses/6750a1000000000000000099 needs a token | Passed |
| API-143 | role matrix: put /admin/courses/6750a1000000000000000099/thumbnail needs a token | Passed |
| API-144 | role matrix: get /admin/courses/6750a1000000000000000099/students needs a token | Passed |
| API-145 | role matrix: get /admin/tests needs a token | Passed |
| API-146 | role matrix: post /admin/tests needs a token | Passed |
| API-147 | role matrix: get /admin/tests/6750a1000000000000000099 needs a token | Passed |
| API-148 | role matrix: patch /admin/tests/6750a1000000000000000099 needs a token | Passed |
| API-149 | role matrix: delete /admin/tests/6750a1000000000000000099 needs a token | Passed |
| API-150 | role matrix: put /admin/tests/6750a1000000000000000099/questions needs a token | Passed |
| API-151 | role matrix: get /admin/stats needs a token | Passed |
| API-152 | role matrix: get /courses needs a token | Passed |
| API-153 | role matrix: get /courses/6750a1000000000000000099 needs a token | Passed |
| API-154 | role matrix: post /courses/6750a1000000000000000099/enrollments needs a token | Passed |
| API-155 | role matrix: get /me/courses needs a token | Passed |
| API-156 | role matrix: get /me/dashboard needs a token | Passed |
| API-157 | role matrix: get /me/tests needs a token | Passed |
| API-158 | role matrix: get /tests/6750a1000000000000000099 needs a token | Passed |
| API-159 | role matrix: post /tests/6750a1000000000000000099/attempts needs a token | Passed |
| API-160 | role matrix: post /attempts/6750a1000000000000000099/submit needs a token | Passed |
| API-161 | role matrix: get /me/attempts needs a token | Passed |
| API-162 | role matrix: get /me/attempts/6750a1000000000000000099 needs a token | Passed |
| API-163 | role matrix: get /auth/me needs a token | Passed |
| API-164 | role matrix: get /admin/courses rejects a forged token | Passed |
| API-165 | role matrix: post /admin/courses rejects a forged token | Passed |
| API-166 | role matrix: get /admin/courses/6750a1000000000000000099 rejects a forged token | Passed |
| API-167 | role matrix: patch /admin/courses/6750a1000000000000000099 rejects a forged token | Passed |
| API-168 | role matrix: delete /admin/courses/6750a1000000000000000099 rejects a forged token | Passed |
| API-169 | role matrix: put /admin/courses/6750a1000000000000000099/thumbnail rejects a forged token | Passed |
| API-170 | role matrix: get /admin/courses/6750a1000000000000000099/students rejects a forged token | Passed |
| API-171 | role matrix: get /admin/tests rejects a forged token | Passed |
| API-172 | role matrix: post /admin/tests rejects a forged token | Passed |
| API-173 | role matrix: get /admin/tests/6750a1000000000000000099 rejects a forged token | Passed |
| API-174 | role matrix: patch /admin/tests/6750a1000000000000000099 rejects a forged token | Passed |
| API-175 | role matrix: delete /admin/tests/6750a1000000000000000099 rejects a forged token | Passed |
| API-176 | role matrix: put /admin/tests/6750a1000000000000000099/questions rejects a forged token | Passed |
| API-177 | role matrix: get /admin/stats rejects a forged token | Passed |
| API-178 | role matrix: get /courses rejects a forged token | Passed |
| API-179 | role matrix: get /courses/6750a1000000000000000099 rejects a forged token | Passed |
| API-180 | role matrix: post /courses/6750a1000000000000000099/enrollments rejects a forged token | Passed |
| API-181 | role matrix: get /me/courses rejects a forged token | Passed |
| API-182 | role matrix: get /me/dashboard rejects a forged token | Passed |
| API-183 | role matrix: get /me/tests rejects a forged token | Passed |
| API-184 | role matrix: get /tests/6750a1000000000000000099 rejects a forged token | Passed |
| API-185 | role matrix: post /tests/6750a1000000000000000099/attempts rejects a forged token | Passed |
| API-186 | role matrix: post /attempts/6750a1000000000000000099/submit rejects a forged token | Passed |
| API-187 | role matrix: get /me/attempts rejects a forged token | Passed |
| API-188 | role matrix: get /me/attempts/6750a1000000000000000099 rejects a forged token | Passed |
| API-189 | role matrix: get /admin/courses: student 403, admin allowed | Passed |
| API-190 | role matrix: post /admin/courses: student 403, admin allowed | Passed |
| API-191 | role matrix: get /admin/courses/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-192 | role matrix: patch /admin/courses/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-193 | role matrix: delete /admin/courses/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-194 | role matrix: put /admin/courses/6750a1000000000000000099/thumbnail: student 403, admin allowed | Passed |
| API-195 | role matrix: get /admin/courses/6750a1000000000000000099/students: student 403, admin allowed | Passed |
| API-196 | role matrix: get /admin/tests: student 403, admin allowed | Passed |
| API-197 | role matrix: post /admin/tests: student 403, admin allowed | Passed |
| API-198 | role matrix: get /admin/tests/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-199 | role matrix: patch /admin/tests/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-200 | role matrix: delete /admin/tests/6750a1000000000000000099: student 403, admin allowed | Passed |
| API-201 | role matrix: put /admin/tests/6750a1000000000000000099/questions: student 403, admin allowed | Passed |
| API-202 | role matrix: get /admin/stats: student 403, admin allowed | Passed |
| API-203 | role matrix: get /courses: admin 403, student allowed | Passed |
| API-204 | role matrix: get /courses/6750a1000000000000000099: admin 403, student allowed | Passed |
| API-205 | role matrix: post /courses/6750a1000000000000000099/enrollments: admin 403, student allowed | Passed |
| API-206 | role matrix: get /me/courses: admin 403, student allowed | Passed |
| API-207 | role matrix: get /me/dashboard: admin 403, student allowed | Passed |
| API-208 | role matrix: get /me/tests: admin 403, student allowed | Passed |
| API-209 | role matrix: get /tests/6750a1000000000000000099: admin 403, student allowed | Passed |
| API-210 | role matrix: post /tests/6750a1000000000000000099/attempts: admin 403, student allowed | Passed |
| API-211 | role matrix: post /attempts/6750a1000000000000000099/submit: admin 403, student allowed | Passed |
| API-212 | role matrix: get /me/attempts: admin 403, student allowed | Passed |
| API-213 | role matrix: get /me/attempts/6750a1000000000000000099: admin 403, student allowed | Passed |
| API-214 | role matrix: GET /auth/me serves both roles | Passed |
| API-215 | role matrix: public auth routes need no token | Passed |
| API-216 | security checks: sends security headers and hides the framework | Passed |
| API-217 | security checks: does not allow other origins | Passed |
| API-218 | security checks: rejects operator objects in login and filters (TC-PLT-03) | Passed |
| API-219 | security checks: never logs passwords, tokens or cookies | Passed |

## Backend: tests

| ID | Test case | Result |
|---|---|---|
| API-220 | test authoring: creates inactive tests for live courses only (TC-TST-01) | Passed |
| API-221 | test authoring: lists without question text, filters, edits and deletes (TC-TST-02) | Passed |
| API-222 | test authoring: saves 1 and 100 long questions, refuses 101, keeps ids (TC-TST-03) | Passed |
| API-223 | test authoring: accepts 2 to 6 options (TC-TST-04) | Passed |
| API-224 | test authoring: needs exactly one correct option (TC-TST-05) | Passed |
| API-225 | test authoring: accepts durations from 1 to 300 whole minutes (TC-TST-06) | Passed |
| API-226 | test authoring: activates complete tests only (TC-TST-07) | Passed |
| API-227 | test authoring: locks questions and duration once attempts exist (TC-TST-08, flag set directly) | Passed |
| API-228 | test authoring: refuses students | Passed |

## Backend: lib/password

| ID | Test case | Result |
|---|---|---|
| API-229 | password hashing: verifies the right password only | Passed |

## Backend: scoring

| ID | Test case | Result |
|---|---|---|
| API-230 | scoreAnswers: scores all right, all wrong, partial and none | Passed |
| API-231 | scoreAnswers: rejects options of another question and unknown ids | Passed |
| API-232 | scoreAnswers: computes a rounded percentage | Passed |
| API-233 | deadline rules: adds the duration to the start | Passed |
| API-234 | deadline rules: accepts until 30 s after the deadline | Passed |
| API-235 | deadline rules: marks attempts overdue only after the grace period | Passed |

## Backend: progress

| ID | Test case | Result |
|---|---|---|
| API-236 | computeProgress: reports no tests as total 0 with a null percent | Passed |
| API-237 | computeProgress: counts submitted and expired attempts as completed | Passed |
| API-238 | computeProgress: leaves out inactive or deleted tests the student never attempted | Passed |
| API-239 | computeProgress: keeps attempted tests after they are deactivated or deleted | Passed |
| API-240 | computeProgress: counts only attempted tests in a disabled course | Passed |
| API-241 | computeProgress: rounds the percentage | Passed |


# Glossary

| Term | Meaning |
|---|---|
| Coverage | The share of the code that ran while the tests ran. |
| MSW | Mock Service Worker, a stand-in API used by the frontend tests. |
| P0 and P1 | Priority of planned work. P0 is required, P1 comes after it. |
| Endpoint | One method and path of the API. Numbered E01 to E31. |
