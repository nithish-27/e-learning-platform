---
title: API Testing Report
document_type: Test Report
description: |
  Reports testing of all 31 API endpoints against a running server: scenarios, requests, status codes, failures and security checks.
  
  It is written for developers and reviewers.
product_service: E-Learning Platform
version: 1.0
date: 5 December 2026
company: E-Learning Platform
confidentiality: E-Learning Platform project documentation
---


# Overview

The tests started the real server, sent requests over HTTP and recorded each response. All 206 cases passed in the recorded run of 4 December 2026. The same 206 cases passed again on 5 December 2026.

The detailed results come from the 4 December run. It was made before the folders were moved, so paths that begin with apps/api are now under application/server. On Windows, the command that regenerates this report currently fails while loading a module path; the tests themselves run.

```mermaid
flowchart LR
  T[Test files] -->|HTTP requests| S[Running API server]
  S -->|responses| T
  S --> D[(Test database)]
  T --> R[Recorded calls, results and report]
```
Caption: How the API tests run

# Executive summary


| Item | Detail |
|---|---|
| Project | E-Learning Platform API (apps/api) |
| Date | 2026-12-04T18:53:24.680Z |
| Environment | node apps/api/src/server.js, NODE_ENV=test, one process per test file on a free local port; MongoDB 8 replica set, database elearn_api_test (dropped and re-created per test file); Node v24.22.3; Linux 6.18.44-fc-v1252 |
| Test data | Admin seeded with the db:seed function; all other data created through the API; test-only credentials |
| Contract (source of truth) | docs/system-architecture.md, endpoints E01 to E31 |
| Endpoints documented | 31 |
| Endpoints implemented | 31 |
| Endpoints tested | 31 |
| Test cases | 206 |
| Passed | 206 |
| Failed | 0 |
| Skipped | 0 |
| Pass rate | 100.0% |
| HTTP requests made | 686 recorded (plus unrecorded bulk requests in the 300-request rate limit test) |
| Duration | 14.44 s |

Every number and example in this report comes from the run above: the tests started the real server, sent the requests over HTTP and recorded each response.

# Endpoint inventory by module


## About these tables


Every endpoint listed is implemented and had no failed test.

## Auth


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E01 | POST | /api/v1/auth/register | Public | 7 of 7 | duplicate, edge, security, success, validation |
| E02 | POST | /api/v1/auth/login | Public | 5 of 5 | auth, security, success, validation |
| E03 | POST | /api/v1/auth/refresh | Public | 4 of 4 | auth, security, success |
| E04 | POST | /api/v1/auth/logout | Public | 3 of 3 | edge, security, success |
| E05 | GET | /api/v1/auth/me | Any logged-in user | 7 of 7 | auth, role, security, success |

## Courses


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E06 | GET | /api/v1/admin/courses | Admin | 5 of 5 | auth, edge, role, success |
| E07 | POST | /api/v1/admin/courses | Admin | 8 of 8 | auth, edge, role, success, validation |
| E08 | GET | /api/v1/admin/courses/:id | Admin | 5 of 5 | auth, not-found, role, success |
| E09 | PATCH | /api/v1/admin/courses/:id | Admin | 6 of 6 | auth, not-found, role, success, validation |
| E10 | DELETE | /api/v1/admin/courses/:id | Admin | 5 of 5 | auth, not-found, role, success |
| E11 | PUT | /api/v1/admin/courses/:id/thumbnail | Admin | 9 of 9 | auth, edge, not-found, role, success, validation |
| E12 | GET | /api/v1/admin/courses/:id/students | Admin | 7 of 7 | auth, edge, not-found, role, success, validation |
| E20 | GET | /api/v1/courses | Student | 5 of 5 | auth, edge, role, success |
| E21 | GET | /api/v1/courses/:id | Student | 6 of 6 | auth, business, not-found, role, success |

## Tests


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E13 | GET | /api/v1/admin/tests | Admin | 6 of 6 | auth, role, success, validation |
| E14 | POST | /api/v1/admin/tests | Admin | 7 of 7 | auth, edge, not-found, role, success, validation |
| E15 | GET | /api/v1/admin/tests/:id | Admin | 5 of 5 | auth, not-found, role, success |
| E16 | PATCH | /api/v1/admin/tests/:id | Admin | 8 of 8 | auth, business, not-found, role, success, validation |
| E17 | DELETE | /api/v1/admin/tests/:id | Admin | 5 of 5 | auth, role, success, validation |
| E18 | PUT | /api/v1/admin/tests/:id/questions | Admin | 12 of 12 | auth, business, edge, not-found, role, success, validation |

## Dashboard


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E19 | GET | /api/v1/admin/stats | Admin | 5 of 5 | auth, edge, role, success |
| E24 | GET | /api/v1/me/dashboard | Student | 6 of 6 | auth, business, edge, role, success |

## Enrollments


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E22 | POST | /api/v1/courses/:id/enrollments | Student | 8 of 8 | auth, business, duplicate, role, success, validation |
| E23 | GET | /api/v1/me/courses | Student | 5 of 5 | auth, edge, role, success |

## Attempts


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E25 | GET | /api/v1/me/tests | Student | 5 of 5 | auth, edge, role, success |
| E26 | GET | /api/v1/tests/:id | Student | 6 of 6 | auth, business, not-found, role, success |
| E27 | POST | /api/v1/tests/:id/attempts | Student | 9 of 9 | auth, business, duplicate, role, success, validation |
| E28 | POST | /api/v1/attempts/:id/submit | Student | 12 of 12 | auth, business, duplicate, not-found, role, security, success, validation |
| E29 | GET | /api/v1/me/attempts | Student | 5 of 5 | auth, role, security, success |
| E30 | GET | /api/v1/me/attempts/:id | Student | 8 of 8 | auth, business, not-found, role, security, success |

## System


| ID | Method | Path | Access | Passed of tests | Scenario types |
|---|---|---|---|---|---|
| E31 | GET | /api/health | Public | 3 of 3 | auth, edge, success |

Implemented but not in the contract:

- GET /api/openapi.json (development only (not served in production))

# Results by endpoint and scenario


Each row is one test case. "Requests" lists every HTTP call it made: method, path, expected status (where the test asserts one in the call) and the status the server returned.

## E01 POST /api/v1/auth/register


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| creates a student and never returns the password or hash | success | POST /api/v1/auth/register 201 → 201 | PASS, 50 ms |
| refuses an email that exists in any letter case | duplicate | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/register – → 409 | PASS, 63 ms |
| reports every missing field | validation | POST /api/v1/auth/register – → 400 | PASS, 4 ms |
| rejects a short password, a bad email and a one-letter name | validation | POST /api/v1/auth/register – → 400 | PASS, 3 ms |
| cannot register as an admin: unknown fields such as role are rejected | security | POST /api/v1/auth/register – → 400 | PASS, 2 ms |
| accepts a password of exactly 8 and rejects 129 characters | edge | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/register – → 400 | PASS, 26 ms |
| E01 register allows 10 accounts, then answers 429 | security | POST /api/v1/auth/register 201 → 201 (10 times); POST /api/v1/auth/register – → 429 | PASS, 246 ms |

## E02 POST /api/v1/auth/login


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| returns an access token, the user and a locked-down refresh cookie | success | POST /api/v1/auth/login 200 → 200 | PASS, 66 ms |
| gives the same 401 for a wrong password and an unknown email | auth | POST /api/v1/auth/login – → 401 (2 times) | PASS, 52 ms |
| needs an email and a password | validation | POST /api/v1/auth/login – → 400 | PASS, 2 ms |
| rejects query operators instead of an email | security | POST /api/v1/auth/login – → 400 | PASS, 2 ms |
| E02 login allows 10 attempts, then answers 429 even with the right password | security | POST /api/v1/auth/login – → 401 (10 times); POST /api/v1/auth/login – → 429 | PASS, 307 ms |

## E03 POST /api/v1/auth/refresh


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| rotates the cookie and returns a new session; reusing the old one revokes the family | success | POST /api/v1/auth/login 200 → 200; POST /api/v1/auth/refresh 200 → 200; POST /api/v1/auth/refresh – → 401 (2 times) | PASS, 51 ms |
| answers 401 without a cookie and with an unknown one | auth | POST /api/v1/auth/refresh – → 401 (2 times) | PASS, 5 ms |
| refuses a missing or foreign Origin (CSRF guard) | security | POST /api/v1/auth/refresh – → 403 (2 times) | PASS, 3 ms |
| E03 refresh allows 60 requests, then answers 429 | security | POST /api/v1/auth/refresh – → 401 (60 times); POST /api/v1/auth/refresh – → 429 | PASS, 95 ms |

## E04 POST /api/v1/auth/logout


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| answers 204, clears the cookie and ends the refresh session | success | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/auth/logout 204 → 204; POST /api/v1/auth/refresh – → 401 | PASS, 62 ms |
| answers 204 when there is no session to end | edge | POST /api/v1/auth/logout 204 → 204 | PASS, 1 ms |
| refuses a foreign Origin | security | POST /api/v1/auth/logout – → 403 | PASS, 1 ms |

## E05 GET /api/v1/auth/me


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E05 answers 401 without a token | auth | GET /api/v1/auth/me – → 401 | PASS, 4 ms |
| E05 answers 401 for a token signed with another secret | auth | GET /api/v1/auth/me – → 401 | PASS, 6 ms |
| E05 serves both roles | role | GET /api/v1/auth/me 200 → 200 (2 times) | PASS, 9 ms |
| returns the logged-in user for both roles | success | POST /api/v1/auth/login 200 → 200; GET /api/v1/auth/me 200 → 200 | PASS, 34 ms |
| answers 401 without a token and with a malformed header | auth | GET /api/v1/auth/me – → 401 (3 times) | PASS, 4 ms |
| answers 401 for expired, wrongly signed and wrong-audience tokens | security | POST /api/v1/auth/login 200 → 200; GET /api/v1/auth/me – → 401 (4 times) | PASS, 37 ms |
| answers 401 for a valid token whose user no longer exists | auth | GET /api/v1/auth/me – → 401 | PASS, 3 ms |

## E06 GET /api/v1/admin/courses


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E06 answers 401 without a token | auth | GET /api/v1/admin/courses – → 401 | PASS, 3 ms |
| E06 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/courses – → 401 | PASS, 7 ms |
| E06 refuses a student with 403 | role | GET /api/v1/admin/courses – → 403 | PASS, 2 ms |
| lists courses, newest first, with enrolled counts and page meta | success | POST /api/v1/admin/courses 201 → 201 (2 times); POST /api/v1/courses/:id/enrollments 201 → 201; GET /api/v1/admin/courses?pageSize=2 200 → 200 | PASS, 25 ms |
| a page past the end is empty, not an error | edge | GET /api/v1/admin/courses?page=999 200 → 200 | PASS, 4 ms |

## E07 POST /api/v1/admin/courses


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E07 answers 401 without a token | auth | POST /api/v1/admin/courses – → 401 | PASS, 3 ms |
| E07 answers 401 for a token signed with another secret | auth | POST /api/v1/admin/courses – → 401 | PASS, 3 ms |
| E07 refuses a student with 403 | role | POST /api/v1/admin/courses – → 403 | PASS, 2 ms |
| creates a course, disabled by default, with trimmed text | success | POST /api/v1/admin/courses 201 → 201 | PASS, 4 ms |
| reports missing title and description | validation | POST /api/v1/admin/courses – → 400 | PASS, 3 ms |
| enforces lengths and the status values | validation | POST /api/v1/admin/courses – → 400 | PASS, 3 ms |
| accepts the boundary lengths 3 and 120 | edge | POST /api/v1/admin/courses 201 → 201 (2 times) | PASS, 7 ms |
| rejects unknown fields such as createdBy | validation | POST /api/v1/admin/courses – → 400 | PASS, 2 ms |

## E08 GET /api/v1/admin/courses/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E08 answers 401 without a token | auth | GET /api/v1/admin/courses/:id – → 401 | PASS, 2 ms |
| E08 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/courses/:id – → 401 | PASS, 2 ms |
| E08 refuses a student with 403 | role | GET /api/v1/admin/courses/:id – → 403 | PASS, 2 ms |
| returns one course, disabled ones included | success | POST /api/v1/admin/courses 201 → 201; GET /api/v1/admin/courses/:id 200 → 200 | PASS, 7 ms |
| answers 404 for an unknown id and 400 for a malformed one | not-found | GET /api/v1/admin/courses/:id – → 404; GET /api/v1/admin/courses/not-an-id – → 400 | PASS, 5 ms |

## E09 PATCH /api/v1/admin/courses/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E09 answers 401 without a token | auth | PATCH /api/v1/admin/courses/:id – → 401 | PASS, 3 ms |
| E09 answers 401 for a token signed with another secret | auth | PATCH /api/v1/admin/courses/:id – → 401 | PASS, 2 ms |
| E09 refuses a student with 403 | role | PATCH /api/v1/admin/courses/:id – → 403 | PASS, 2 ms |
| edits fields and enables or disables the course | success | POST /api/v1/admin/courses 201 → 201; PATCH /api/v1/admin/courses/:id 200 → 200 (2 times) | PASS, 15 ms |
| needs at least one field and valid values | validation | POST /api/v1/admin/courses 201 → 201; PATCH /api/v1/admin/courses/:id – → 400 (2 times) | PASS, 8 ms |
| answers 404 for an unknown or deleted course | not-found | PATCH /api/v1/admin/courses/:id – → 404; POST /api/v1/admin/courses 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; PATCH /api/v1/admin/courses/:id – → 404 | PASS, 13 ms |

## E10 DELETE /api/v1/admin/courses/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E10 answers 401 without a token | auth | DELETE /api/v1/admin/courses/:id – → 401 | PASS, 2 ms |
| E10 answers 401 for a token signed with another secret | auth | DELETE /api/v1/admin/courses/:id – → 401 | PASS, 2 ms |
| E10 refuses a student with 403 | role | DELETE /api/v1/admin/courses/:id – → 403 | PASS, 2 ms |
| soft deletes: the course leaves the admin list and the catalogue | success | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; GET /api/v1/admin/courses/:id – → 404; GET /api/v1/admin/courses?pageSize=100 200 → 200; GET /api/v1/courses/:id – → 404 | PASS, 21 ms |
| a second delete answers 404 | not-found | POST /api/v1/admin/courses 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; DELETE /api/v1/admin/courses/:id – → 404; DELETE /api/v1/admin/courses/bad-id – → 400 | PASS, 11 ms |

## E11 PUT /api/v1/admin/courses/:id/thumbnail


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E11 answers 401 without a token | auth | PUT /api/v1/admin/courses/:id/thumbnail – → 401 | PASS, 2 ms |
| E11 answers 401 for a token signed with another secret | auth | PUT /api/v1/admin/courses/:id/thumbnail – → 401 | PASS, 2 ms |
| E11 refuses a student with 403 | role | PUT /api/v1/admin/courses/:id/thumbnail – → 403 | PASS, 2 ms |
| stores the image as an 800 x 450 WebP served under /uploads | success | POST /api/v1/admin/courses 201 → 201; PUT /api/v1/admin/courses/:id/thumbnail 200 → 200 | PASS, 50 ms |
| replacing the image removes the previous file | success | POST /api/v1/admin/courses 201 → 201; PUT /api/v1/admin/courses/:id/thumbnail 200 → 200 (2 times) | PASS, 125 ms |
| rejects a file that is not an image, whatever its declared type | validation | POST /api/v1/admin/courses 201 → 201; PUT /api/v1/admin/courses/:id/thumbnail – → 400 | PASS, 8 ms |
| rejects a missing file and the wrong field name | validation | POST /api/v1/admin/courses 201 → 201; PUT /api/v1/admin/courses/:id/thumbnail – → 400 (2 times) | PASS, 17 ms |
| rejects a file over 2 MB with 413 | edge | POST /api/v1/admin/courses 201 → 201; PUT /api/v1/admin/courses/:id/thumbnail – → 413 | PASS, 13 ms |
| answers 404 for an unknown course | not-found | PUT /api/v1/admin/courses/:id/thumbnail – → 404 | PASS, 12 ms |

## E12 GET /api/v1/admin/courses/:id/students


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E12 answers 401 without a token | auth | GET /api/v1/admin/courses/:id/students – → 401 | PASS, 2 ms |
| E12 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/courses/:id/students – → 401 | PASS, 2 ms |
| E12 refuses a student with 403 | role | GET /api/v1/admin/courses/:id/students – → 403 | PASS, 2 ms |
| lists enrolled students with their enrollment date | success | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; GET /api/v1/admin/courses/:id/students 200 → 200 | PASS, 15 ms |
| an empty roster is an empty list | edge | POST /api/v1/admin/courses 201 → 201; GET /api/v1/admin/courses/:id/students 200 → 200 | PASS, 7 ms |
| answers 404 for an unknown course | not-found | GET /api/v1/admin/courses/:id/students – → 404 | PASS, 3 ms |
| rejects a malformed id and bad paging | validation | POST /api/v1/admin/courses 201 → 201; GET /api/v1/admin/courses/not-an-id/students – → 400; GET /api/v1/admin/courses/:id/students?pageSize=500 – → 400 | PASS, 6 ms |

## E13 GET /api/v1/admin/tests


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E13 answers 401 without a token | auth | GET /api/v1/admin/tests – → 401 | PASS, 2 ms |
| E13 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/tests – → 401 | PASS, 2 ms |
| E13 refuses a student with 403 | role | GET /api/v1/admin/tests – → 403 | PASS, 2 ms |
| lists tests with course, counts and status, without the questions | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/admin/tests?courseId=:id 200 → 200 | PASS, 36 ms |
| filters by course | success | POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/admin/tests?courseId=:id 200 → 200 | PASS, 26 ms |
| rejects a malformed course filter | validation | GET /api/v1/admin/tests?courseId=abc – → 400 | PASS, 3 ms |

## E14 POST /api/v1/admin/tests


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E14 answers 401 without a token | auth | POST /api/v1/admin/tests – → 401 | PASS, 2 ms |
| E14 answers 401 for a token signed with another secret | auth | POST /api/v1/admin/tests – → 401 | PASS, 2 ms |
| E14 refuses a student with 403 | role | POST /api/v1/admin/tests – → 403 | PASS, 2 ms |
| creates an inactive, empty test | success | POST /api/v1/admin/tests 201 → 201 | PASS, 5 ms |
| needs a course, a title and a whole duration from 1 to 300 | validation | POST /api/v1/admin/tests – → 400 (5 times) | PASS, 9 ms |
| accepts durations of 1 and 300 minutes | edge | POST /api/v1/admin/tests 201 → 201 (2 times) | PASS, 8 ms |
| answers 404 for an unknown or deleted course | not-found | POST /api/v1/admin/tests – → 404; POST /api/v1/admin/courses 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; POST /api/v1/admin/tests – → 404 | PASS, 12 ms |

## E15 GET /api/v1/admin/tests/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E15 answers 401 without a token | auth | GET /api/v1/admin/tests/:id – → 401 | PASS, 2 ms |
| E15 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/tests/:id – → 401 | PASS, 2 ms |
| E15 refuses a student with 403 | role | GET /api/v1/admin/tests/:id – → 403 | PASS, 2 ms |
| returns the test with questions and the correct answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/admin/tests/:id 200 → 200 | PASS, 20 ms |
| answers 404 for unknown and deleted tests and 400 for a bad id | not-found | GET /api/v1/admin/tests/:id – → 404; GET /api/v1/admin/tests/123 – → 400; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; DELETE /api/v1/admin/tests/:id 204 → 204; GET /api/v1/admin/tests/:id – → 404 | PASS, 22 ms |

## E16 PATCH /api/v1/admin/tests/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E16 answers 401 without a token | auth | PATCH /api/v1/admin/tests/:id – → 401 | PASS, 2 ms |
| E16 answers 401 for a token signed with another secret | auth | PATCH /api/v1/admin/tests/:id – → 401 | PASS, 2 ms |
| E16 refuses a student with 403 | role | PATCH /api/v1/admin/tests/:id – → 403 | PASS, 2 ms |
| edits title and duration, activates and deactivates | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200 (3 times) | PASS, 31 ms |
| cannot activate a test without questions | business | POST /api/v1/admin/tests 201 → 201; PATCH /api/v1/admin/tests/:id – → 409 | PASS, 12 ms |
| locks the duration once a student has started, but the title stays editable | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/tests/:id/attempts 201 → 201; PATCH /api/v1/admin/tests/:id – → 409; PATCH /api/v1/admin/tests/:id 200 → 200 | PASS, 97 ms |
| needs one known field; the course cannot change | validation | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; PATCH /api/v1/admin/tests/:id – → 400 (4 times) | PASS, 23 ms |
| answers 404 for an unknown test | not-found | PATCH /api/v1/admin/tests/:id – → 404 | PASS, 4 ms |

## E17 DELETE /api/v1/admin/tests/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E17 answers 401 without a token | auth | DELETE /api/v1/admin/tests/:id – → 401 | PASS, 1 ms |
| E17 answers 401 for a token signed with another secret | auth | DELETE /api/v1/admin/tests/:id – → 401 | PASS, 2 ms |
| E17 refuses a student with 403 | role | DELETE /api/v1/admin/tests/:id – → 403 | PASS, 2 ms |
| soft deletes the test; a second delete answers 404 | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; DELETE /api/v1/admin/tests/:id 204 → 204; GET /api/v1/admin/tests?courseId=:id&pageSize=100 200 → 200; DELETE /api/v1/admin/tests/:id – → 404 | PASS, 25 ms |
| rejects a malformed id | validation | DELETE /api/v1/admin/tests/abc – → 400 | PASS, 2 ms |

## E18 PUT /api/v1/admin/tests/:id/questions


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E18 answers 401 without a token | auth | PUT /api/v1/admin/tests/:id/questions – → 401 | PASS, 2 ms |
| E18 answers 401 for a token signed with another secret | auth | PUT /api/v1/admin/tests/:id/questions – → 401 | PASS, 2 ms |
| E18 refuses a student with 403 | role | PUT /api/v1/admin/tests/:id/questions – → 403 | PASS, 2 ms |
| replaces the questions, keeping ids that are sent back | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200 (2 times) | PASS, 19 ms |
| needs 2 to 6 options with exactly one correct, and text in each | validation | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PUT /api/v1/admin/tests/:id/questions – → 400 (5 times) | PASS, 20 ms |
| accepts 100 questions and rejects 101 | edge | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200 (2 times); PUT /api/v1/admin/tests/:id/questions – → 400 | PASS, 47 ms |
| a body over the 1 MB limit for this route answers 413 before validation | edge | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PUT /api/v1/admin/tests/:id/questions – → 413 | PASS, 21 ms |
| the route accepts bodies over the general 100 kB limit | edge | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200 (2 times) | PASS, 35 ms |
| refuses ids that belong to another test | validation | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PUT /api/v1/admin/tests/:id/questions – → 400 | PASS, 24 ms |
| an active test cannot be emptied | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; PUT /api/v1/admin/tests/:id/questions – → 409 | PASS, 19 ms |
| questions are locked once a student has started | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/tests/:id/attempts 201 → 201; PUT /api/v1/admin/tests/:id/questions – → 409 | PASS, 96 ms |
| answers 404 for an unknown test | not-found | PUT /api/v1/admin/tests/:id/questions – → 404 | PASS, 3 ms |

## E19 GET /api/v1/admin/stats


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E19 answers 401 without a token | auth | GET /api/v1/admin/stats – → 401 | PASS, 2 ms |
| E19 answers 401 for a token signed with another secret | auth | GET /api/v1/admin/stats – → 401 | PASS, 2 ms |
| E19 refuses a student with 403 | role | GET /api/v1/admin/stats – → 403 | PASS, 2 ms |
| counts students, live courses, live tests and attempts, with recent activity | success | GET /api/v1/admin/stats 200 → 200; POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/admin/courses 201 → 201 (2 times); DELETE /api/v1/admin/courses/:id 204 → 204; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; GET /api/v1/admin/stats 200 → 200 | PASS, 154 ms |
| recent lists stop at five entries | edge | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; GET /api/v1/admin/stats 200 → 200 | PASS, 119 ms |

## E20 GET /api/v1/courses


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E20 answers 401 without a token | auth | GET /api/v1/courses – → 401 | PASS, 2 ms |
| E20 answers 401 for a token signed with another secret | auth | GET /api/v1/courses – → 401 | PASS, 2 ms |
| E20 refuses an admin with 403 | role | GET /api/v1/courses – → 403 | PASS, 2 ms |
| lists enabled courses only, marking the ones the student joined | success | POST /api/v1/admin/courses 201 → 201 (3 times); POST /api/v1/courses/:id/enrollments 201 → 201; GET /api/v1/courses?pageSize=100 200 → 200 | PASS, 39 ms |
| paginates with page and pageSize | edge | GET /api/v1/courses?page=1&pageSize=1 200 → 200; GET /api/v1/courses?pageSize=0 – → 400 | PASS, 10 ms |

## E21 GET /api/v1/courses/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E21 answers 401 without a token | auth | GET /api/v1/courses/:id – → 401 | PASS, 2 ms |
| E21 answers 401 for a token signed with another secret | auth | GET /api/v1/courses/:id – → 401 | PASS, 2 ms |
| E21 refuses an admin with 403 | role | GET /api/v1/courses/:id – → 403 | PASS, 2 ms |
| shows an enabled course; progress appears once enrolled | success | POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/courses/:id 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; GET /api/v1/courses/:id 200 → 200 | PASS, 50 ms |
| a disabled course is hidden from new students but stays visible to enrolled ones | business | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; PATCH /api/v1/admin/courses/:id 200 → 200; GET /api/v1/courses/:id 200 → 200; POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; GET /api/v1/courses/:id – → 404 | PASS, 101 ms |
| answers 404 for unknown and deleted courses, 400 for a bad id | not-found | GET /api/v1/courses/:id – → 404; GET /api/v1/courses/xyz – → 400; POST /api/v1/admin/courses 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; GET /api/v1/courses/:id – → 404 | PASS, 15 ms |

## E22 POST /api/v1/courses/:id/enrollments


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E22 answers 401 without a token | auth | POST /api/v1/courses/:id/enrollments – → 401 | PASS, 2 ms |
| E22 answers 401 for a token signed with another secret | auth | POST /api/v1/courses/:id/enrollments – → 401 | PASS, 3 ms |
| E22 refuses an admin with 403 | role | POST /api/v1/courses/:id/enrollments – → 403 | PASS, 2 ms |
| enrolls the student | success | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201 | PASS, 8 ms |
| a second enrollment answers 409 ALREADY_ENROLLED and creates nothing | duplicate | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/courses/:id/enrollments – → 409; GET /api/v1/admin/courses/:id/students 200 → 200 | PASS, 20 ms |
| simultaneous enrollments create exactly one | duplicate | POST /api/v1/admin/courses 201 → 201; POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/courses/:id/enrollments – → 201; POST /api/v1/courses/:id/enrollments – → 409 (4 times) | PASS, 68 ms |
| cannot enroll in a disabled or deleted course | business | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments – → 404; POST /api/v1/admin/courses 201 → 201; DELETE /api/v1/admin/courses/:id 204 → 204; POST /api/v1/courses/:id/enrollments – → 404 | PASS, 14 ms |
| the body must be empty | validation | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments – → 400 | PASS, 5 ms |

## E23 GET /api/v1/me/courses


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E23 answers 401 without a token | auth | GET /api/v1/me/courses – → 401 | PASS, 2 ms |
| E23 answers 401 for a token signed with another secret | auth | GET /api/v1/me/courses – → 401 | PASS, 2 ms |
| E23 refuses an admin with 403 | role | GET /api/v1/me/courses – → 403 | PASS, 2 ms |
| lists only my enrollments with availability and progress | success | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/admin/courses 201 → 201 (3 times); POST /api/v1/courses/:id/enrollments 201 → 201 (2 times); PATCH /api/v1/admin/courses/:id 200 → 200; GET /api/v1/me/courses 200 → 200 | PASS, 78 ms |
| a new student has an empty list | edge | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; GET /api/v1/me/courses 200 → 200 | PASS, 53 ms |

## E24 GET /api/v1/me/dashboard


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E24 answers 401 without a token | auth | GET /api/v1/me/dashboard – → 401 | PASS, 2 ms |
| E24 answers 401 for a token signed with another secret | auth | GET /api/v1/me/dashboard – → 401 | PASS, 2 ms |
| E24 refuses an admin with 403 | role | GET /api/v1/me/dashboard – → 403 | PASS, 2 ms |
| summarises courses, progress and the latest results | success | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; GET /api/v1/me/dashboard 200 → 200 | PASS, 138 ms |
| a disabled course keeps attempted tests in progress but drops untaken ones | business | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; PATCH /api/v1/admin/courses/:id 200 → 200; GET /api/v1/me/dashboard 200 → 200 | PASS, 144 ms |
| a new student sees zeros and empty lists | edge | POST /api/v1/auth/register 201 → 201; POST /api/v1/auth/login 200 → 200; GET /api/v1/me/dashboard 200 → 200 | PASS, 68 ms |

## E25 GET /api/v1/me/tests


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E25 answers 401 without a token | auth | GET /api/v1/me/tests – → 401 | PASS, 2 ms |
| E25 answers 401 for a token signed with another secret | auth | GET /api/v1/me/tests – → 401 | PASS, 2 ms |
| E25 refuses an admin with 403 | role | GET /api/v1/me/tests – → 403 | PASS, 1 ms |
| lists active tests of enrolled, enabled courses only | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/me/tests?pageSize=100 200 → 200 | PASS, 86 ms |
| a student with no enrollments sees no tests | edge | GET /api/v1/me/tests 200 → 200 | PASS, 9 ms |

## E26 GET /api/v1/tests/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E26 answers 401 without a token | auth | GET /api/v1/tests/:id – → 401 | PASS, 2 ms |
| E26 answers 401 for a token signed with another secret | auth | GET /api/v1/tests/:id – → 401 | PASS, 2 ms |
| E26 refuses an admin with 403 | role | GET /api/v1/tests/:id – → 403 | PASS, 2 ms |
| returns the summary without questions or answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/tests/:id 200 → 200 | PASS, 39 ms |
| answers 403 NOT_ENROLLED for a student outside the course | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; GET /api/v1/tests/:id – → 403 | PASS, 27 ms |
| hides inactive, deleted and unknown tests | not-found | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; DELETE /api/v1/admin/tests/:id 204 → 204; GET /api/v1/tests/:id – → 404 (3 times); GET /api/v1/tests/nope – → 400 | PASS, 47 ms |

## E27 POST /api/v1/tests/:id/attempts


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E27 answers 401 without a token | auth | POST /api/v1/tests/:id/attempts – → 401 | PASS, 2 ms |
| E27 answers 401 for a token signed with another secret | auth | POST /api/v1/tests/:id/attempts – → 401 | PASS, 2 ms |
| E27 refuses an admin with 403 | role | POST /api/v1/tests/:id/attempts – → 403 | PASS, 2 ms |
| starts the timer and sends questions without correct answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201 | PASS, 30 ms |
| starting again resumes the same attempt with 200 and the same deadline | duplicate | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/tests/:id/attempts 200 → 200 | PASS, 35 ms |
| simultaneous starts create one attempt | duplicate | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts – → 201; POST /api/v1/tests/:id/attempts – → 200 (3 times) | PASS, 56 ms |
| a finished test cannot be taken again | duplicate | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; POST /api/v1/tests/:id/attempts – → 409 | PASS, 51 ms |
| needs an enrollment, an active test and an enabled course | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts – → 403; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; POST /api/v1/tests/:id/attempts – → 404; POST /api/v1/admin/courses 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/courses/:id/enrollments 201 → 201; PATCH /api/v1/admin/courses/:id 200 → 200; POST /api/v1/tests/:id/attempts – → 404 | PASS, 92 ms |
| the body must be empty | validation | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts – → 400 | PASS, 20 ms |

## E28 POST /api/v1/attempts/:id/submit


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E28 answers 401 without a token | auth | POST /api/v1/attempts/:id/submit – → 401 | PASS, 2 ms |
| E28 answers 401 for a token signed with another secret | auth | POST /api/v1/attempts/:id/submit – → 401 | PASS, 2 ms |
| E28 refuses an admin with 403 | role | POST /api/v1/attempts/:id/submit – → 403 | PASS, 2 ms |
| scores on the server and returns the review with correct answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200 | PASS, 35 ms |
| unanswered questions score zero; an empty submission scores 0 | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200 | PASS, 35 ms |
| a score sent by the client is rejected, not trusted | security | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit – → 400 | PASS, 31 ms |
| a second submit answers 409 and keeps the first score | duplicate | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; POST /api/v1/attempts/:id/submit – → 409; GET /api/v1/me/attempts/:id 200 → 200 | PASS, 36 ms |
| simultaneous submits score exactly once | duplicate | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit – → 200; POST /api/v1/attempts/:id/submit – → 409 (3 times) | PASS, 37 ms |
| rejects answers from another test and the same question twice | validation | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit – → 400 (4 times); POST /api/v1/attempts/:id/submit 200 → 200 | PASS, 61 ms |
| after the deadline and grace period the attempt expires with score 0 | business | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit – → 409; GET /api/v1/me/attempts/:id 200 → 200; POST /api/v1/tests/:id/attempts – → 409 | PASS, 42 ms |
| another student cannot submit my attempt | security | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit – → 404 | PASS, 26 ms |
| answers 404 for an unknown attempt and 400 for a bad id | not-found | POST /api/v1/attempts/:id/submit – → 404; POST /api/v1/attempts/bad/submit – → 400 | PASS, 5 ms |

## E29 GET /api/v1/me/attempts


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E29 answers 401 without a token | auth | GET /api/v1/me/attempts – → 401 | PASS, 2 ms |
| E29 answers 401 for a token signed with another secret | auth | GET /api/v1/me/attempts – → 401 | PASS, 2 ms |
| E29 refuses an admin with 403 | role | GET /api/v1/me/attempts – → 403 | PASS, 2 ms |
| lists my finished attempts, newest first, without answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; GET /api/v1/me/attempts 200 → 200 | PASS, 105 ms |
| never shows other students’ attempts | security | GET /api/v1/me/attempts 200 → 200 | PASS, 7 ms |

## E30 GET /api/v1/me/attempts/:id


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| E30 answers 401 without a token | auth | GET /api/v1/me/attempts/:id – → 401 | PASS, 2 ms |
| E30 answers 401 for a token signed with another secret | auth | GET /api/v1/me/attempts/:id – → 401 | PASS, 2 ms |
| E30 refuses an admin with 403 | role | GET /api/v1/me/attempts/:id – → 403 | PASS, 2 ms |
| an attempt in progress shows no questions or answers | security | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; GET /api/v1/me/attempts/:id 200 → 200 | PASS, 35 ms |
| a finished attempt shows score, selections and correct answers | success | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; GET /api/v1/me/attempts/:id 200 → 200 | PASS, 48 ms |
| another student gets 404 for my result | security | POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; GET /api/v1/me/attempts/:id – → 404 | PASS, 42 ms |
| results stay readable after the test and course are deleted | business | POST /api/v1/admin/courses 201 → 201; POST /api/v1/courses/:id/enrollments 201 → 201; POST /api/v1/admin/tests 201 → 201; PUT /api/v1/admin/tests/:id/questions 200 → 200; PATCH /api/v1/admin/tests/:id 200 → 200; POST /api/v1/tests/:id/attempts 201 → 201; POST /api/v1/attempts/:id/submit 200 → 200; DELETE /api/v1/admin/tests/:id 204 → 204; DELETE /api/v1/admin/courses/:id 204 → 204; GET /api/v1/me/attempts/:id 200 → 200 | PASS, 57 ms |
| answers 404 for an unknown attempt | not-found | GET /api/v1/me/attempts/:id – → 404 | PASS, 4 ms |

## E31 GET /api/health


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| answers 200 with status ok while the database is up | success | GET /api/health 200 → 200 | PASS, 6 ms |
| needs no token | auth | GET /api/health 200 → 200 | PASS, 3 ms |
| answers 404 for a method the contract does not list | edge | POST /api/health – → 404 | PASS, 8 ms |

## Shared behaviour (all endpoints)


| Scenario | Type | Requests: expected → actual | Result and time |
|---|---|---|---|
| the contract lists 31 endpoints: 3 public, 1 shared, 14 admin, 11 student, plus 2 cookie endpoints | security | (no recorded call) | PASS, 2 ms |
| a student token with a forged admin role claim is refused | role | GET /api/v1/admin/stats – → 401 | PASS, 2 ms |
| all API routes share a limit of 300 requests | security | GET /api/health 200 → 200; GET /api/health – → 429 | PASS, 143 ms |
| unknown API routes answer 404 in the error envelope | error | GET /api/v1/does-not-exist – → 404 | PASS, 3 ms |
| a body that is not JSON answers 400 INVALID_JSON | error | POST /api/v1/auth/login – → 400 | PASS, 3 ms |
| a JSON body over 100 kB answers 413 PAYLOAD_TOO_LARGE | error | POST /api/v1/auth/register – → 413 | PASS, 3 ms |
| sends security headers, a request id and hides the framework | security | GET /api/health – → 200 | PASS, 2 ms |
| does not send CORS headers to other origins | security | OPTIONS /api/v1/auth/login – → 200 | PASS, 2 ms |
| list endpoints reject page 0 and a page size over the maximum | edge | POST /api/v1/auth/login 200 → 200; GET /api/v1/admin/courses?page=0 – → 400; GET /api/v1/admin/courses?pageSize=101 – → 400; GET /api/v1/admin/courses?page=abc – → 400; GET /api/v1/admin/courses?sort=title – → 400 | PASS, 83 ms |

# Security


| Check | Test cases | Result |
|---|---:|---|
| Students are refused on every admin endpoint (403 FORBIDDEN) | 14 | PASS |
| Admins are refused on every student endpoint (403 FORBIDDEN) | 11 | PASS |
| Every protected endpoint answers 401 without a token or with a forged one | 53 | PASS |
| Expired, tampered, wrong-audience and role-forged tokens are refused | 2 | PASS |
| Correct answers are not sent before submission (start, summary, list, in-progress result) | 4 | PASS |
| Duplicate attempts are prevented (resume, concurrent start, second attempt, second submit) | 5 | PASS |
| Scores are computed on the server; a client-sent score is rejected | 2 | PASS |
| Students cannot read or submit other students’ attempts | 3 | PASS |
| Registration cannot create an admin | 1 | PASS |
| Refresh and logout refuse foreign origins; refresh tokens rotate and reuse revokes the session | 3 | PASS |
| Query operators are rejected instead of being used in filters | 1 | PASS |
| Rate limits apply to login, registration and all API routes | 4 | PASS |
| Security headers are sent; other origins get no CORS access | 2 | PASS |

101 test cases are tagged auth, role or security; 101 passed.

# Responses and errors


## Status codes returned


| Status | Responses |
|---|---:|
| 200 | 204 |
| 201 | 192 |
| 204 | 14 |
| 400 | 53 |
| 401 | 138 |
| 403 | 30 |
| 404 | 31 |
| 409 | 17 |
| 413 | 3 |
| 429 | 4 |

## Error codes returned


| Code | Responses |
|---|---:|
| UNAUTHENTICATED | 126 |
| VALIDATION_ERROR | 49 |
| NOT_FOUND | 31 |
| FORBIDDEN | 25 |
| INVALID_CREDENTIALS | 12 |
| ATTEMPT_ALREADY_COMPLETED | 6 |
| ALREADY_ENROLLED | 5 |
| RATE_LIMITED | 4 |
| PAYLOAD_TOO_LARGE | 3 |
| ORIGIN_NOT_ALLOWED | 3 |
| INVALID_FILE | 3 |
| NOT_ENROLLED | 2 |
| TEST_INCOMPLETE | 2 |
| TEST_LOCKED | 2 |
| ATTEMPT_EXPIRED | 1 |
| EMAIL_TAKEN | 1 |
| INVALID_JSON | 1 |

## Envelope conformance


All 685 recorded responses match the documented envelope: { data } or { data, meta } for success, { error: { code, message, details } } for errors, and an empty body for 204.

Not counted above: 1 OPTIONS request(s) from the CORS check. Express answers OPTIONS itself with 200 and a plain-text Allow list, without CORS headers; OPTIONS is not part of the contract.

## Documented versus observed status codes


Compared with the responses each operation lists in the OpenAPI document. 429 is documented on every operation because one limiter covers all /api routes; it is exercised on login, register, refresh and the shared limit. 500 is documented for unexpected failures and is not triggered on purpose; the error handler unit tests cover it.

| Endpoint | Documented | Observed | Observed but not documented | Documented but not observed |
|---|---|---|---|---|
| E01 | 201, 400, 409, 413, 429, 500 | 201, 400, 409, 413, 429 | – | 500 |
| E02 | 200, 400, 401, 413, 429, 500 | 200, 400, 401, 429 | – | 413, 500 |
| E03 | 200, 401, 403, 429, 500 | 200, 401, 403, 429 | – | 500 |
| E04 | 204, 403, 429, 500 | 204, 403 | – | 429, 500 |
| E05 | 200, 401, 429, 500 | 200, 401 | – | 429, 500 |
| E06 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E07 | 201, 400, 401, 403, 413, 429, 500 | 201, 400, 401, 403 | – | 413, 429, 500 |
| E08 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E09 | 200, 400, 401, 403, 404, 413, 429, 500 | 200, 400, 401, 403, 404 | – | 413, 429, 500 |
| E10 | 204, 400, 401, 403, 404, 429, 500 | 204, 400, 401, 403, 404 | – | 429, 500 |
| E11 | 200, 400, 401, 403, 404, 413, 429, 500 | 200, 400, 401, 403, 404, 413 | – | 429, 500 |
| E12 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E13 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E14 | 201, 400, 401, 403, 404, 413, 429, 500 | 201, 400, 401, 403, 404 | – | 413, 429, 500 |
| E15 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E16 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E17 | 204, 400, 401, 403, 404, 429, 500 | 204, 400, 401, 403, 404 | – | 429, 500 |
| E18 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409, 413 | – | 429, 500 |
| E19 | 200, 401, 403, 429, 500 | 200, 401, 403 | – | 429, 500 |
| E20 | 200, 400, 401, 403, 429, 500 | 200, 400, 401, 403 | – | 429, 500 |
| E21 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E22 | 201, 400, 401, 403, 404, 409, 413, 429, 500 | 201, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E23 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E24 | 200, 401, 403, 429, 500 | 200, 401, 403 | – | 429, 500 |
| E25 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E26 | 200, 400, 401, 403, 404, 429, 500 | 200, 400, 401, 403, 404 | – | 429, 500 |
| E27 | 200, 201, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 201, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E28 | 200, 400, 401, 403, 404, 409, 413, 429, 500 | 200, 400, 401, 403, 404, 409 | – | 413, 429, 500 |
| E29 | 200, 400, 401, 403, 429, 500 | 200, 401, 403 | – | 400, 429, 500 |
| E30 | 200, 400, 401, 403, 404, 429, 500 | 200, 401, 403, 404 | – | 400, 429, 500 |
| E31 | 200, 429, 503 | 200, 429 | – | 503 |

## Response times (recorded requests, local machine)


Median 4.1 ms, 95th percentile 30.1 ms, slowest 94.9 ms.

| Slowest requests | Status | Time |
|---|---|---:|
| POST /api/v1/auth/login | 200 | 94.9 ms |
| POST /api/v1/auth/login | 200 | 86.1 ms |
| POST /api/v1/auth/login | 200 | 85.6 ms |
| POST /api/v1/auth/login | 200 | 83.1 ms |
| POST /api/v1/auth/login | 200 | 79.6 ms |

# Final results


## By module


| Module | Endpoints | Tested | Tests | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|---:|---:|
| Auth | 5 | 5 | 26 | 26 | 0 | 0 |
| Courses | 9 | 9 | 56 | 56 | 0 | 0 |
| Tests | 6 | 6 | 43 | 43 | 0 | 0 |
| Dashboard | 2 | 2 | 11 | 11 | 0 | 0 |
| Enrollments | 2 | 2 | 13 | 13 | 0 | 0 |
| Attempts | 6 | 6 | 45 | 45 | 0 | 0 |
| System | 1 | 1 | 3 | 3 | 0 | 0 |
| Shared behaviour | – | – | 9 | 9 | 0 | 0 |

## Failures


None. No test failed in this run.

## Endpoints not tested


None: every documented endpoint was called and checked.

## Missing functionality


None: every endpoint in the contract is implemented.

## Documentation gaps found


None.

## Investigation notes: defects and unresolved issues


These notes are written by hand after investigating each failure and gap seen while building and running the suite. Everything else in this report is generated from the run.

**Defects found and fixed**

- **OpenAPI document did not list 413 for JSON bodies (documentation defect).** The server answers 413 PAYLOAD_TOO_LARGE to any JSON body over 100 kB (1 MB for E18), which the E01 large-body test showed, but the OpenAPI operations listed 413 only for E11 and E18. Fixed in apps/api/src/docs/openapi.js: every operation with a JSON body now documents 413; docs/api/openapi.json regenerated. Server behaviour did not change.

**Application behaviour**

- No test failed because of server behaviour. Every documented endpoint is implemented and behaved as the contract and the OpenAPI document describe.
- Failures seen while writing the suite were test-side and were fixed in the tests, not the API: fixtures registered more than the 10 accounts the register limiter allows per 15 minutes (the server correctly answered 429), and one expectation was loosened to "401 or 404" before being pinned to the implemented 401 for a valid token whose user no longer exists.

**Open observations (not defects, no change made)**

- OPTIONS requests get Express's automatic 200 with an Allow list and no CORS headers. OPTIONS is not in the contract and cross-origin access stays refused.
- Unsupported methods on known paths answer 404 NOT_FOUND, not 405. The contract does not ask for 405.
- 500 INTERNAL_ERROR is documented on every operation but cannot be produced over HTTP without fault injection; the error handler unit tests (apps/api/test/lib.test.js) cover it, including that no internal detail leaks.
- 429 is documented on every operation because one limiter covers all /api routes. The suite exercises it on login, register, refresh and the shared 300-request limit rather than on each endpoint.
- Rate limit counters live in memory per process. With several API instances they would need a shared store.

## Recommendations


- Run npm run api:test:report in CI against a disposable MongoDB so contract regressions fail the build.
- Rate limits are kept per process in memory; with more than one API instance they would need a shared store to stay accurate.

# Postman collection run

The last committed command line run of the Postman collection against a running server.

| Measure | Executed | Failed |
|---|---|---|
| Iterations | 1 | 0 |
| Requests | 84 | 0 |
| Test scripts | 168 | 0 |
| Pre-request scripts | 91 | 0 |
| Assertions | 369 | 0 |

# Recorded request and response examples

One success example for each endpoint, as recorded by the tests. Tokens, cookies and passwords are replaced with placeholders.

## E01 POST /api/v1/auth/register


Recorded from the test: creates a student and never returns the password or hash.

```
POST /api/v1/auth/register
```

Request body:

```
{
  "name": "  Asha Rao ",
  "email": "Asha.Rao@API-Test.example",
  "password": "<password>"
}
```

Response 201:

```
{
  "data": {
    "id": "6b130c20015958cfe308afea",
    "name": "Asha Rao",
    "email": "asha.rao@api-test.example",
    "role": "student"
  }
}
```

## E02 POST /api/v1/auth/login


Recorded from the test: returns an access token, the user and a locked-down refresh cookie.

```
POST /api/v1/auth/login
```

Request body:

```
{
  "email": "admin@api-test.example",
  "password": "<password>"
}
```

Response 200:

```
{
  "data": {
    "accessToken": "<accessToken>",
    "user": {
      "id": "6b130c1f0c48809f2206d363",
      "name": "Administrator",
      "email": "admin@api-test.example",
      "role": "admin"
    }
  }
}
```

## E03 POST /api/v1/auth/refresh


Recorded from the test: rotates the cookie and returns a new session; reusing the old one revokes the family.

```
POST /api/v1/auth/refresh
```

Response 200:

```
{
  "data": {
    "accessToken": "<accessToken>",
    "user": {
      "id": "6b130c1f0c48809f2206d363",
      "name": "Administrator",
      "email": "admin@api-test.example",
      "role": "admin"
    }
  }
}
```

## E04 POST /api/v1/auth/logout


Recorded from the test: answers 204, clears the cookie and ends the refresh session.

```
POST /api/v1/auth/logout
```

Response 204:

```
(empty body)
```

## E05 GET /api/v1/auth/me


Recorded from the test: returns the logged-in user for both roles.

```
GET /api/v1/auth/me
```

Response 200:

```
{
  "data": {
    "id": "6b130c1f0c48809f2206d363",
    "name": "Administrator",
    "email": "admin@api-test.example",
    "role": "admin"
  }
}
```

## E06 GET /api/v1/admin/courses


Recorded from the test: lists courses, newest first, with enrolled counts and page meta.

```
GET /api/v1/admin/courses?pageSize=2
```

Response 200:

```
{
  "data": [
    {
      "id": "6b130c2197a21da204b087a8",
      "title": "Newer course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 1,
      "createdAt": "2026-12-04T18:53:21.634Z",
      "updatedAt": "2026-12-04T18:53:21.634Z"
    },
    {
      "id": "6b130c2197a21da204b087a7",
      "title": "Older course",
      "description": "A course created by the API tests.",
      "status": "enabled",
      "thumbnailUrl": null,
      "enrolledCount": 0,
      "createdAt": "2026-12-04T18:53:21.629Z",
      "updatedAt": "2026-12-04T18:53:21.629Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 2,
    "total": 2
  }
}
```

## E07 POST /api/v1/admin/courses


Recorded from the test: creates a course, disabled by default, with trimmed text.

```
POST /api/v1/admin/courses
```

Request body:

```
{
  "title": "  Node.js APIs  ",
  "description": " REST with Express. "
}
```

Response 201:

```
{
  "data": {
    "id": "6b130c2197a21da204b087aa",
    "title": "Node.js APIs",
    "description": "REST with Express.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.655Z",
    "updatedAt": "2026-12-04T18:53:21.655Z"
  }
}
```

## E08 GET /api/v1/admin/courses/:id


Recorded from the test: returns one course, disabled ones included.

```
GET /api/v1/admin/courses/6b130c2197a21da204b087ad
```

Response 200:

```
{
  "data": {
    "id": "6b130c2197a21da204b087ad",
    "title": "Course mx9cdd3c6",
    "description": "A course created by the API tests.",
    "status": "disabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.674Z",
    "updatedAt": "2026-12-04T18:53:21.674Z"
  }
}
```

## E09 PATCH /api/v1/admin/courses/:id


Recorded from the test: edits fields and enables or disables the course.

```
PATCH /api/v1/admin/courses/6b130c2197a21da204b087ae
```

Request body:

```
{
  "title": "Renamed course",
  "status": "enabled"
}
```

Response 200:

```
{
  "data": {
    "id": "6b130c2197a21da204b087ae",
    "title": "Renamed course",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": null,
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.685Z",
    "updatedAt": "2026-12-04T18:53:21.689Z"
  }
}
```

## E10 DELETE /api/v1/admin/courses/:id


Recorded from the test: soft deletes: the course leaves the admin list and the catalogue.

```
DELETE /api/v1/admin/courses/6b130c2197a21da204b087b1
```

Response 204:

```
(empty body)
```

## E11 PUT /api/v1/admin/courses/:id/thumbnail


Recorded from the test: stores the image as an 800 x 450 WebP served under /uploads.

```
PUT /api/v1/admin/courses/6b130c2197a21da204b087b4/thumbnail
```

Request body:

```
<multipart/form-data: thumbnail>
```

Response 200:

```
{
  "data": {
    "id": "6b130c2197a21da204b087b4",
    "title": "Course mx9cdd5m12",
    "description": "A course created by the API tests.",
    "status": "enabled",
    "thumbnailUrl": "/uploads/courses/81ebefc81ebfe9a7.webp",
    "enrolledCount": 0,
    "createdAt": "2026-12-04T18:53:21.755Z",
    "updatedAt": "2026-12-04T18:53:21.797Z"
  }
}
```

## E12 GET /api/v1/admin/courses/:id/students


Recorded from the test: lists enrolled students with their enrollment date.

```
GET /api/v1/admin/courses/6b130c2197a21da204b087b9/students
```

Response 200:

```
{
  "data": [
    {
      "studentId": "6b130c2197a21da204b087a5",
      "name": "Roster Student",
      "email": "student-mx9cdd0h1@api-test.example",
      "enrolledAt": "2026-12-04T18:53:21.984Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

## E20 GET /api/v1/courses


Recorded from the test: lists enabled courses only, marking the ones the student joined.

```
GET /api/v1/courses?pageSize=100
```

Response 200:

```
{
  "data": [
    {
      "id": "6b130c1ee7cceed88fb5cf5f",
      "title": "Joined course",
      "description": "A course created by the API tests.",
      "thumbnailUrl": null,
      "enrolled": true
    },
    {
      "id": "6b130c1ee7cceed88fb5cf5e",
      "title": "Open course",
      "description": "A course created by the API tests.",
      "thumbnailUrl": null,
      "enrolled": false
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 100,
    "total": 2
  }
}
```

## E21 GET /api/v1/courses/:id


Recorded from the test: shows an enabled course; progress appears once enrolled.

```
GET /api/v1/courses/6b130c1ee7cceed88fb5cf62
```

Response 200:

```
{
  "data": {
    "id": "6b130c1ee7cceed88fb5cf62",
    "title": "Course mx9cdat25",
    "description": "A course created by the API tests.",
    "thumbnailUrl": null,
    "available": true,
    "enrolled": false,
    "progress": null
  }
}
```

## E13 GET /api/v1/admin/tests


Recorded from the test: lists tests with course, counts and status, without the questions.

```
GET /api/v1/admin/tests?courseId=6b130c1bf9954e511602875c
```

Response 200:

```
{
  "data": [
    {
      "id": "6b130c1bf9954e511602875d",
      "courseId": "6b130c1bf9954e511602875c",
      "courseTitle": "Authoring course",
      "courseStatus": "enabled",
      "courseDeleted": false,
      "title": "Listed test",
      "durationMinutes": 10,
      "status": "active",
      "hasAttempts": false,
      "questionCount": 3,
      "isComplete": true
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1
  }
}
```

## E14 POST /api/v1/admin/tests


Recorded from the test: creates an inactive, empty test.

```
POST /api/v1/admin/tests
```

Request body:

```
{
  "courseId": "6b130c1bf9954e511602875c",
  "title": "Closures",
  "durationMinutes": 20
}
```

Response 201:

```
{
  "data": {
    "id": "6b130c1bf9954e5116028790",
    "courseId": "6b130c1bf9954e511602875c",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Closures",
    "durationMinutes": 20,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 0,
    "isComplete": false,
    "questions": []
  }
}
```

## E15 GET /api/v1/admin/tests/:id


Recorded from the test: returns the test with questions and the correct answers.

```
GET /api/v1/admin/tests/6b130c1bf9954e5116028794
```

Response 200:

```
{
  "data": {
    "id": "6b130c1bf9954e5116028794",
    "courseId": "6b130c1bf9954e511602875c",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Test mx9cd85c6",
    "durationMinutes": 10,
    "status": "active",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b130c1bf9954e5116028795",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c1bf9954e5116028796",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e5116028797",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e5116028798",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e5116028799",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c1bf9954e511602879a",
            "text": "Option 2.0",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e511602879b",
            "text": "Option 2.1",
            "isCorrect": true
          },
```

Shortened here. The full example is in the API reference file under reports/api-testing.

## E16 PATCH /api/v1/admin/tests/:id


Recorded from the test: edits title and duration, activates and deactivates.

```
PATCH /api/v1/admin/tests/6b130c1bf9954e51160287c6
```

Request body:

```
{
  "title": "Renamed",
  "durationMinutes": 45
}
```

Response 200:

```
{
  "data": {
    "id": "6b130c1bf9954e51160287c6",
    "courseId": "6b130c1bf9954e511602875c",
    "courseTitle": "Authoring course",
    "courseStatus": "enabled",
    "courseDeleted": false,
    "title": "Renamed",
    "durationMinutes": 45,
    "status": "inactive",
    "hasAttempts": false,
    "questionCount": 3,
    "isComplete": true,
    "questions": [
      {
        "id": "6b130c1bf9954e51160287c7",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c1bf9954e51160287c8",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c1bf9954e51160287c9",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
            "id": "6b130c1bf9954e51160287ca",
            "text": "Option 1.2",
            "isCorrect": false
          }
        ]
      },
      {
        "id": "6b130c1bf9954e51160287cb",
        "text": "Question 2",
        "options": [
          {
```

Shortened here. The full example is in the API reference file under reports/api-testing.

## E17 DELETE /api/v1/admin/tests/:id


Recorded from the test: soft deletes the test; a second delete answers 404.

```
DELETE /api/v1/admin/tests/6b130c1bf9954e5116028816
```

Response 204:

```
(empty body)
```

## E18 PUT /api/v1/admin/tests/:id/questions


Recorded from the test: replaces the questions, keeping ids that are sent back.

```
PUT /api/v1/admin/tests/6b130c1bf9954e511602882f/questions
```

Request body:

```
{
  "questions": [
    {
      "text": "Question 1",
      "options": [
        {
          "text": "Option 1.0",
          "isCorrect": true
        },
        {
          "text": "Option 1.1",
          "isCorrect": false
        },
        {
          "text": "Option 1.2",
          "isCorrect": false
        }
      ]
    },
    {
      "text": "Question 2",
      "options": [
        {
          "text": "Option 2.0",
          "isCorrect": false
        },
        {
          "text": "Option 2.1",
          "isCorrect": true
        },
        {
          "text": "Option 2.2",
          "isCorrect": false
        }
      ]
    },
    {
      "text": "Question 3",
      "options": [
        {
          "text": "Option 3.0",
          "isCorrect": false
        },
        {
          "text": "Option 3.1",
          "isCorrect": false
        },
        {
          "text": "Option 3.2",
```

Shortened here. The full example is in the API reference file under reports/api-testing.

## E19 GET /api/v1/admin/stats


Recorded from the test: counts students, live courses, live tests and attempts, with recent activity.

```
GET /api/v1/admin/stats
```

Response 200:

```
{
  "data": {
    "totals": {
      "students": 0,
      "courses": 0,
      "tests": 0,
      "attempts": 0
    },
    "recentEnrollments": [],
    "recentSubmissions": []
  }
}
```

## E24 GET /api/v1/me/dashboard


Recorded from the test: summarises courses, progress and the latest results.

```
GET /api/v1/me/dashboard
```

Response 200:

```
{
  "data": {
    "enrolledCount": 1,
    "completedTests": 1,
    "courses": [
      {
        "id": "6b130c1d4dc750845779b963",
        "title": "Dashboard course",
        "available": true,
        "progress": {
          "completed": 1,
          "total": 2,
          "percent": 50
        }
      }
    ],
    "latestResults": [
      {
        "attemptId": "6b130c1d4dc750845779b997",
        "testTitle": "Dash one",
        "courseTitle": "Dashboard course",
        "status": "submitted",
        "score": 3,
        "totalQuestions": 3,
        "percent": 100,
        "finishedAt": "2026-12-04T18:53:17.261Z"
      }
    ]
  }
}
```

## E22 POST /api/v1/courses/:id/enrollments


Recorded from the test: enrolls the student.

```
POST /api/v1/courses/6b130c1ee7cceed88fb5cf82/enrollments
```

Request body:

```
{}
```

Response 201:

```
{
  "data": {
    "courseId": "6b130c1ee7cceed88fb5cf82",
    "enrolledAt": "2026-12-04T18:53:18.882Z"
  }
}
```

## E23 GET /api/v1/me/courses


Recorded from the test: lists only my enrollments with availability and progress.

```
GET /api/v1/me/courses
```

Response 200:

```
{
  "data": [
    {
      "id": "6b130c1fe7cceed88fb5cf95",
      "title": "Mine B",
      "thumbnailUrl": null,
      "available": false,
      "enrolledAt": "2026-12-04T18:53:19.057Z",
      "progress": {
        "completed": 0,
        "total": 0,
        "percent": null
      }
    },
    {
      "id": "6b130c1fe7cceed88fb5cf94",
      "title": "Mine A",
      "thumbnailUrl": null,
      "available": true,
      "enrolledAt": "2026-12-04T18:53:19.054Z",
      "progress": {
        "completed": 0,
        "total": 0,
        "percent": null
      }
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 2
  }
}
```

## E25 GET /api/v1/me/tests


Recorded from the test: lists active tests of enrolled, enabled courses only.

```
GET /api/v1/me/tests?pageSize=100
```

Response 200:

```
{
  "data": [
    {
      "id": "6b130c17bb93836d034f13f0",
      "title": "Active one",
      "courseId": "6b130c17bb93836d034f13e4",
      "courseTitle": "Attempts course",
      "durationMinutes": 10,
      "questionCount": 3,
      "myStatus": "not_started",
      "attemptId": null,
      "deadlineAt": null
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 100,
    "total": 1
  }
}
```

## E26 GET /api/v1/tests/:id


Recorded from the test: returns the summary without questions or answers.

```
GET /api/v1/tests/6b130c17bb93836d034f143c
```

Response 200:

```
{
  "data": {
    "id": "6b130c17bb93836d034f143c",
    "title": "Test mx9cd59x10",
    "courseId": "6b130c17bb93836d034f13e4",
    "courseTitle": "Attempts course",
    "durationMinutes": 10,
    "questionCount": 3,
    "myStatus": "not_started",
    "attemptId": null,
    "deadlineAt": null
  }
}
```

## E27 POST /api/v1/tests/:id/attempts


Recorded from the test: starts the timer and sends questions without correct answers.

```
POST /api/v1/tests/6b130c17bb93836d034f14a0/attempts
```

Request body:

```
{}
```

Response 201:

```
{
  "data": {
    "attemptId": "6b130c17bb93836d034f14b9",
    "testId": "6b130c17bb93836d034f14a0",
    "title": "Test mx9cd5d114",
    "startedAt": "2026-12-04T18:53:11.672Z",
    "deadlineAt": "2026-12-04T19:03:11.672Z",
    "serverTime": "2026-12-04T18:53:11.672Z",
    "questions": [
      {
        "id": "6b130c17bb93836d034f14a1",
        "text": "Question 1",
        "options": [
          {
            "id": "6b130c17bb93836d034f14a2",
            "text": "Option 1.0"
          },
          {
            "id": "6b130c17bb93836d034f14a3",
            "text": "Option 1.1"
          },
          {
            "id": "6b130c17bb93836d034f14a4",
            "text": "Option 1.2"
          }
        ]
      },
      {
        "id": "6b130c17bb93836d034f14a5",
        "text": "Question 2",
        "options": [
          {
            "id": "6b130c17bb93836d034f14a6",
            "text": "Option 2.0"
          },
          {
            "id": "6b130c17bb93836d034f14a7",
            "text": "Option 2.1"
          },
          {
            "id": "6b130c17bb93836d034f14a8",
            "text": "Option 2.2"
          }
```

Shortened here. The full example is in the API reference file under reports/api-testing.

## E28 POST /api/v1/attempts/:id/submit


Recorded from the test: scores on the server and returns the review with correct answers.

```
POST /api/v1/attempts/6b130c17bb93836d034f158a/submit
```

Request body:

```
{
  "answers": [
    {
      "questionId": "6b130c17bb93836d034f1572",
      "optionId": "6b130c17bb93836d034f1573"
    },
    {
      "questionId": "6b130c17bb93836d034f1576",
      "optionId": "6b130c17bb93836d034f1578"
    },
    {
      "questionId": "6b130c17bb93836d034f157a",
      "optionId": "6b130c17bb93836d034f157b"
    }
  ]
}
```

Response 200:

```
{
  "data": {
    "attemptId": "6b130c17bb93836d034f158a",
    "testId": "6b130c17bb93836d034f1571",
    "testTitle": "Test mx9cd5ky23",
    "courseTitle": "Attempts course",
    "status": "submitted",
    "score": 2,
    "totalQuestions": 3,
    "percent": 67,
    "finishedAt": "2026-12-04T18:53:11.967Z",
    "questions": [
      {
        "id": "6b130c17bb93836d034f1572",
        "text": "Question 1",
        "selectedOptionId": "6b130c17bb93836d034f1573",
        "options": [
          {
            "id": "6b130c17bb93836d034f1573",
            "text": "Option 1.0",
            "isCorrect": true
          },
          {
            "id": "6b130c17bb93836d034f1574",
            "text": "Option 1.1",
            "isCorrect": false
          },
          {
```

Shortened here. The full example is in the API reference file under reports/api-testing.

## E29 GET /api/v1/me/attempts


Recorded from the test: lists my finished attempts, newest first, without answers.

```
GET /api/v1/me/attempts
```

Response 200:

```
{
  "data": [
    {
      "attemptId": "6b130c18bb93836d034f168d",
      "testTitle": "History two",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 0,
      "totalQuestions": 3,
      "percent": 0,
      "finishedAt": "2026-12-04T18:53:12.308Z"
    },
    {
      "attemptId": "6b130c18bb93836d034f168c",
      "testTitle": "History one",
      "courseTitle": "Attempts course",
      "status": "submitted",
      "score": 3,
      "totalQuestions": 3,
      "percent": 100,
      "finishedAt": "2026-12-04T18:53:12.289Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 2
  }
}
```

## E30 GET /api/v1/me/attempts/:id


Recorded from the test: an attempt in progress shows no questions or answers.

```
GET /api/v1/me/attempts/6b130c18bb93836d034f16c1
```

Response 200:

```
{
  "data": {
    "attemptId": "6b130c18bb93836d034f16c1",
    "testId": "6b130c18bb93836d034f16a8",
    "status": "in_progress",
    "deadlineAt": "2026-12-04T19:03:12.377Z"
  }
}
```

## E31 GET /api/health


Recorded from the test: answers 200 with status ok while the database is up.

```
GET /api/health
```

Response 200:

```
{
  "data": {
    "status": "ok"
  }
}
```


# Glossary

| Term | Meaning |
|---|---|
| API | The server interface that the web app calls over HTTP. |
| Endpoint | One method and path of the API. Numbered E01 to E31. |
| JWT access token | A signed, short-lived proof of who is calling, sent with each request. |
| Refresh token | A longer-lived random value in a protected cookie, used to get a new access token. |
