# E-Learning Application: UX and Interaction Blueprint

Source of truth: [implementation-plan.md](implementation-plan.md). Requirement IDs (`AUTH-`, `CRS-`, `STU-`, `TST-`, `ATT-`, `DASH-`, `PLT-`), security IDs (`SEC-`) and assumptions (`A1` to `A23`) come from that document and the technical blueprint.

No source code and no visual design are included. No user research was done.

[Section 13](#13-assumptions-and-clarification-points) lists gaps found while designing. G-01 and G-02 are resolved in the implementation plan.

| ID prefix | Meaning |
|---|---|
| P- | Persona |
| J- | Journey |
| F- | Detailed flow |
| SCR- | Screen |
| CMP- | Reusable component |
| IX- | Interaction |
| UX- | UX decision proposed here, not written in the requirements |
| G- | Gap or clarification |

---

## 1. User Persona Document

Personas are role-based archetypes. **Roles** (the permission system) are `student` and `admin`. "Visitor" is an unauthenticated state, not a stored role.

### P-01 The Newcomer (Visitor)

| Item | Detail |
|---|---|
| Role | None (not logged in) |
| Description (confirmed) | A person who has no session |
| Primary goals | Create a student account; log in |
| Secondary goals | Recover from a failed attempt without retyping everything |
| Tasks | Register, log in |
| Features | AUTH-001, AUTH-002, AUTH-009 |
| Permissions | Public pages only |
| Restrictions | No student or admin page or API |
| Expected interactions | Two short forms with clear errors |
| Usability challenges (assumption) | Password rule not known in advance; duplicate email; rate limit after repeated tries; no password reset exists (A10) |
| Success criteria | Reaches the correct home page after login |

### P-02 The Learner (Student)

| Item | Detail |
|---|---|
| Role | `student` |
| Description (confirmed) | Self-registered user who enrolls and takes tests |
| Primary goals | Find courses, enroll, pass through tests, see scores |
| Secondary goals | Track progress; look back at earlier results |
| Tasks | Browse, view details, enroll, view my courses, start and submit tests, review results and history |
| Features | STU-001 to STU-006, ATT-001 to ATT-007 |
| Permissions | Read available courses; create own enrollment; create and submit own attempts; read own data |
| Restrictions | No admin pages or APIs; no other student's data; no correct answers before submitting; one attempt per test |
| Expected interactions | Dashboard, card grids, a focused timed test screen |
| Usability challenges (assumption) | One-attempt rule and running timer cause stress; selections are lost on reload (A5); network failure near the deadline; phone screens |
| Success criteria | Enrolls without help; knows the rules before starting a test; always knows whether answers were submitted |

### P-03 The Course Administrator (Admin)

| Item | Detail |
|---|---|
| Role | `admin` (seeded, A1) |
| Description (confirmed) | Maintains courses and tests and watches activity |
| Primary goals | Publish courses and tests |
| Secondary goals | See enrollments and statistics; maintain content |
| Tasks | Create, edit, enable, disable, delete courses; upload thumbnails; view enrolled students; build and activate tests; view statistics |
| Features | CRS-001 to CRS-007, TST-001 to TST-007, DASH-001 to DASH-007 |
| Permissions | Full management of courses and tests; read statistics and enrolled students |
| Restrictions | Cannot enroll or take tests; cannot manage users; cannot view a student's individual answers (no such requirement) |
| Expected interactions | Tables, forms, a long question builder, confirmations |
| Usability challenges (assumption) | Losing a long unsaved question list; not knowing why a test cannot be activated or edited; accidental delete or disable |
| Success criteria | Publishes a course and an active test without dead ends; understands every refusal |

---

## 2. Role & Permission Matrix

V view, C create, E edit, D delete, S submit, M manage, R restricted information. "own" limits to the user's records. A dash means no access.

| Module / feature | Visitor | Student | Admin | Requirement |
|---|---|---|---|---|
| Registration | C | none | none | AUTH-001 |
| Login | S | none (already in) | none (already in) | AUTH-002 |
| Session, logout | none | own | own | AUTH-003, 004 |
| Course catalogue | none | V enabled only | V all, through admin list | STU-001, CRS-003 |
| Course details | none | V enabled or enrolled | V | STU-002 |
| Course records | none | none | C E D M | CRS-001, 004, 005, 006 |
| Thumbnail | V file by URL | V | C E | CRS-002 |
| Enrolled students list | none | none | V R (name, email, date) | CRS-007 |
| Enrollment | none | C own, V own | V through lists | STU-003, 004 |
| Progress, student dashboard | none | V own | none | STU-005, 006 |
| Test records and questions | none | none | V C E D M R (correct answers) | TST-001 to 007 |
| Available tests | none | V enrolled courses | none | ATT-001 |
| Test attempt | none | C S own, once | none | ATT-002 to 004, 007 |
| Results and history | none | V own; correct answers only after finishing (R) | none | ATT-005, 006 |
| Admin statistics | none | none | V R | DASH-001 to 007 |

`/uploads/*` is public, so thumbnails are readable by anyone who has the URL.

### Protected pages and actions

| Subject | Rule | UI behaviour | API expectation |
|---|---|---|---|
| Student pages | Student only | Visitor → `/login`; admin → `/403` | 401 without token; 403 for admin |
| Admin pages | Admin only | Visitor → `/login`; student → `/403` | 401; 403 |
| Login, register | Not logged in | Logged-in user → role home | Public, rate limited |
| Admin actions | Admin only | Controls exist only in admin area | Role checked on every request, never trusted from UI |
| Start, submit test | Enrolled student, own attempt | Action shown only when eligible | 403 not enrolled; 404 other student's attempt; 409 already finished |
| Edit questions or duration | No attempts yet | Locked notice, inputs read-only | 409 |
| Expired session | Token invalid | One silent refresh and retry; else `/login` with message | 401 |

---

## 3. User Journey Maps

### Visitor

#### J-V01 Registration (includes duplicate registration)

| Field | Detail |
|---|---|
| Persona / goal | P-01; get a student account |
| Entry point | `/register`, or link on login page |
| Preconditions | Not logged in |
| Actions | Enter name, email, password → Create account |
| Application response | Validates, creates account, shows success toast, opens login |
| Decision points | Input valid? Email free? Rate limit? |
| Alternative paths | Duplicate email → field error with link to login |
| Success | Account created; on `/login` with email prefilled (UX-01) |
| Failure | Stays on form; values kept except password after a server error (UX-02) |
| Flow | F-01 |

#### J-V02 Login (includes invalid login)

| Field | Detail |
|---|---|
| Persona / goal | P-01; reach own area |
| Entry point | `/login`, or redirect from a protected page |
| Preconditions | Account exists |
| Actions | Enter email and password → Log in |
| Application response | Opens session; redirects by role |
| Decision points | Credentials correct? Role? Safe return path? |
| Alternative paths | Wrong credentials → one generic message; too many tries → wait message |
| Success | `/student` or `/admin`, or the page first requested if the role allows it (UX-03) |
| Failure | Stays on login; password cleared |
| Flow | F-01 |

#### J-V03 Unauthorized navigation

| Field | Detail |
|---|---|
| Persona / goal | Any; opens a URL not permitted |
| Entry point | Typed or bookmarked URL |
| Preconditions | None |
| Actions | Open URL |
| Application response | Restores session first, then decides |
| Decision points | Session? Role? Route exists? |
| Alternative paths | Visitor → login; wrong role → `/403`; unknown → not found |
| Success | User lands somewhere with a way forward |
| Failure | None allowed: no protected content may flash |
| Flow | F-02 |

### Student

#### J-S01 First login and dashboard

| Field | Detail |
|---|---|
| Persona / goal | P-02; understand what to do next |
| Entry point | After login; "Dashboard" in navigation |
| Preconditions | Student session |
| Actions | Open dashboard → read summary → choose next step |
| Application response | Shows enrolled count, completed tests, progress, latest 5 results |
| Decision points | Any enrollment? Any result? |
| Alternative paths | New student: empty state with "Browse courses" |
| Success | Moves to catalogue, my courses, tests or a result |
| Failure | Load error with retry |
| Flow | F-03 |

#### J-S02 Browse, view and enroll (includes duplicate enrollment)

| Field | Detail |
|---|---|
| Persona / goal | P-02; join a course |
| Entry point | "Courses" navigation; dashboard empty state |
| Preconditions | Student session |
| Actions | Browse cards → open course → Enroll |
| Application response | Creates enrollment; shows enrolled state |
| Decision points | Course available? Already enrolled? |
| Alternative paths | Already enrolled → enrolled state and message; course disabled meanwhile → unavailable message |
| Success | Course in My courses; link to Available tests |
| Failure | Not enrolled; retry or back to catalogue |
| Flow | F-03 |

#### J-S03 My courses and progress

| Field | Detail |
|---|---|
| Persona / goal | P-02; see enrolled courses and progress |
| Entry point | "My courses" |
| Preconditions | Student session |
| Actions | View list → open a course |
| Application response | Shows "x of y tests" and bar; unavailable badge for disabled courses |
| Decision points | Any course? Any test in course? |
| Alternative paths | No courses → catalogue link; no tests → "No tests yet" |
| Success | Progress understood |
| Failure | Load error with retry |
| Flow | F-03 |

#### J-S04 Take a timed test (browse, start, answer, submit, timeout)

| Field | Detail |
|---|---|
| Persona / goal | P-02; complete a test once |
| Entry point | "Tests" navigation; course detail link; dashboard |
| Preconditions | Enrolled; not completed. A new start also needs an enabled course and active test |
| Actions | Pick test → read rules → Start → select and change answers → Submit → confirm |
| Application response | Opens attempt with server deadline; counts down; scores on the server; shows result |
| Decision points | Eligible? Existing attempt? Unanswered questions? Time left? |
| Alternative paths | In progress → Resume; time reaches zero → auto-submit; leave page → warning |
| Success | Result screen with score |
| Failure | Late or abandoned → "Expired", score 0; not eligible → message and back to list |
| Flow | F-04, F-05 |

#### J-S05 View scores and history

| Field | Detail |
|---|---|
| Persona / goal | P-02; review performance |
| Entry point | After submit; "History"; dashboard result row |
| Preconditions | At least one finished attempt |
| Actions | Open history → open a result |
| Application response | Score, percentage, per-question review (A4) |
| Decision points | Own attempt? Finished? |
| Alternative paths | No history → link to tests; deleted course or test still shown |
| Success | Result understood |
| Failure | Unknown or other student's attempt → not found |
| Flow | F-06 |

### Admin

#### J-A01 Login and dashboard

| Field | Detail |
|---|---|
| Persona / goal | P-03; check activity |
| Entry point | Login; "Dashboard" |
| Preconditions | Admin session |
| Actions | View four totals, recent enrollments, recent submissions |
| Application response | Loads statistics in one request |
| Decision points | Any activity? |
| Alternative paths | Empty system: zeros and "No activity yet" with "Create course" |
| Success | Status understood |
| Failure | Error with retry |
| Flow | F-02, F-10 |

#### J-A02 Create and publish a course (includes thumbnail)

| Field | Detail |
|---|---|
| Persona / goal | P-03; make a course available |
| Entry point | Courses → New course |
| Preconditions | Admin session |
| Actions | Enter title, description, status, optional image → Save |
| Application response | Creates course, then uploads image; opens course detail |
| Decision points | Valid? Image valid? Enable now? |
| Alternative paths | Upload fails: course kept, retry from edit; saved as disabled: enable later |
| Success | Enabled course visible to students |
| Failure | Form errors; nothing created |
| Flow | F-07 |

#### J-A03 Maintain courses (edit, enable, disable, delete, view students)

| Field | Detail |
|---|---|
| Persona / goal | P-03; keep the catalogue correct |
| Entry point | Course list or detail |
| Preconditions | Course exists and is not deleted |
| Actions | Edit and save; switch status; delete with confirmation; view enrolled students |
| Application response | Updates list; explains effect of disable and delete |
| Decision points | Confirm disable (UX-04)? Confirm delete? |
| Alternative paths | Course already deleted → not found and list refresh; no students → empty state |
| Success | Change visible |
| Failure | Previous value restored; error shown |
| Flow | F-08 |

#### J-A04 Build and publish a test

| Field | Detail |
|---|---|
| Persona / goal | P-03; create an active test |
| Entry point | Tests → New test |
| Preconditions | At least one course |
| Actions | Choose course, title, duration → add questions, options, correct answer → Save → Activate |
| Application response | Creates inactive test; validates questions; activates when complete |
| Decision points | Each question complete? Activate now? |
| Alternative paths | Save later; activation refused with reason; course disabled → warning that students will not see the test |
| Success | Active test visible to enrolled students |
| Failure | Field errors; test stays inactive |
| Flow | F-09 |

#### J-A05 Maintain tests

| Field | Detail |
|---|---|
| Persona / goal | P-03; change, deactivate or delete a test |
| Entry point | Test list |
| Preconditions | Test exists |
| Actions | Edit title or duration; edit questions; deactivate; delete |
| Application response | Applies change or shows lock |
| Decision points | Has attempts? |
| Alternative paths | Locked: only title and status editable |
| Success | Change visible |
| Failure | 409 message; reload current state |
| Flow | F-09 |

### All logged-in users

#### J-X01 Session restore, expiry and logout

| Field | Detail |
|---|---|
| Persona / goal | P-02, P-03; stay signed in safely |
| Entry point | Reload; any API call; Logout button |
| Preconditions | Session existed |
| Actions | Reload, continue working, or log out |
| Application response | Refreshes silently; on failure ends session |
| Decision points | Refresh succeeds? |
| Alternative paths | Several tabs share one refresh lock |
| Success | Continues, or logged out and on `/login` |
| Failure | `/login` with "Your session ended. Please log in again." |
| Flow | F-02 |

---

## 4. Detailed User Flows

"UI" is the frontend. "API" is the backend.

### F-01 Registration and login (J-V01, J-V02)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Opens `/register` | UI: form | 2 | Visitor |
| 2 | Submits | UI: validates name 2 to 80, email, password 8 to 128 | 3 or stay | Invalid → field errors, no request |
| 3 | Waits | UI: button disabled with loader. API: `POST /auth/register`: rate limit, validate, hash, insert | 4 | |
| 4 | Reads response | UI: 201 → toast, go to login. 409 → email field error. 429 → wait message. Other → banner, retry | 5 or 2 | |
| 5 | Submits login | UI: checks both fields. API: `POST /auth/login` | 6 | |
| 6 | Reads response | UI: 200 → keep token in memory, set user. 401 → "Email or password is incorrect". 429 → wait message | 7 or 5 | |
| 7 | None | UI: redirect to safe return path or role home | End | |

```mermaid
flowchart TD
  A["UI: login form"] --> B{"UI: fields valid?"}
  B -- No --> A
  B -- Yes --> C["API: POST /auth/login"]
  C --> D{"API: result"}
  D -- "401" --> E["UI: generic error, clear password"] --> A
  D -- "429" --> F["UI: ask to wait"] --> A
  D -- "Network or 500" --> G["UI: banner with retry"] --> A
  D -- "200" --> H{"UI: role"}
  H -- admin --> I["/admin"]
  H -- student --> J["/student"]
```

### F-02 Session restore and route guard (J-V03, J-X01, J-A01)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Opens any URL | UI: full-page loader. API: `POST /auth/refresh` (cookie, origin check) | 2 | |
| 2 | None | API: 200 with user, or 401 | 3 | |
| 3 | None | UI: guard compares route and role | Page, `/login`, `/403` or not found | |
| 4 | Uses the page | API: `requireAuth`, `requireRole` on every request | 5 | |
| 5 | None | UI: on 401, refresh once and retry once | Continue or `/login` | Refresh failed → clear state and cache |
| 6 | Clicks Logout | API: revoke token family, clear cookie. UI: clear state | `/login` | If the request fails, the UI shows an error and stays logged in, because the cookie is still valid (UX-05) |

```mermaid
flowchart TD
  S["Open URL"] --> L["UI: loader"] --> R["API: POST /auth/refresh"]
  R --> A{"Session valid?"}
  A -- No --> P{"Route public?"}
  P -- Yes --> PUB["Show login or register"]
  P -- No --> LOG["Redirect /login, remember path"]
  A -- Yes --> X{"Route exists?"}
  X -- No --> NF["Not found"]
  X -- Yes --> AU{"Public auth page?"}
  AU -- Yes --> HOME["Redirect to role home"]
  AU -- No --> RO{"Role allowed?"}
  RO -- No --> F["/403"]
  RO -- Yes --> PAGE["Show page"]
  PAGE --> CALL["API: protected request"]
  CALL -- "401" --> RF{"Refresh works?"}
  RF -- Yes --> CALL
  RF -- No --> LOG
  CALL -- "403" --> F
```

### F-03 Dashboard, catalogue, enrollment, progress (J-S01 to J-S03)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Lands on dashboard | API: `GET /me/dashboard`. UI: skeleton, then cards or empty state | 2 | |
| 2 | Opens Courses | API: `GET /courses?page`. UI: card grid with enrolled badges | 3 | Empty → "No courses available" |
| 3 | Opens a course | API: `GET /courses/:id` | 4 | 404 → not available, back link |
| 4 | Clicks Enroll | UI: disable and load. API: `POST /courses/:id/enrollments`: check course, unique insert | 5 | Button absent if enrolled |
| 5 | None | UI: 201 → enrolled state, toast, "View tests". 409 → enrolled state, "You are already enrolled". 404 → "This course is no longer available". Network → retry | 6 | |
| 6 | Opens My courses | API: `GET /me/courses`: expire overdue, progress. UI: list with bars | End | |

```mermaid
flowchart TD
  C["UI: catalogue"] --> D["API: GET /courses/:id"]
  D --> AV{"Course available to this student?"}
  AV -- No --> NA["UI: not available, back to catalogue"]
  AV -- Yes --> EN{"Already enrolled?"}
  EN -- Yes --> ES["UI: enrolled state"]
  EN -- No --> BT["UI: Enroll button"] --> PO["API: POST enrollment"]
  PO -- "201" --> OK["UI: toast, enrolled state"]
  PO -- "409" --> ES
  PO -- "404" --> NA
  PO -- "Network or 500" --> RT["UI: error, retry"] --> BT
  OK --> T["Link to Available tests"]
  ES --> T
```

### F-04 Start or resume a test (J-S04)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Opens Tests | API: `GET /me/tests` (includes every in-progress attempt). UI: rows with Start, Resume, Completed or Expired | 2 | Empty → explain enrollment |
| 2 | Clicks Start or Resume | UI: Start opens dialog with duration, one-attempt rule, reload warning. Resume goes to step 4 | 3 | |
| 3 | Confirms | UI: button disabled | 4 | Cancel → list |
| 4 | None | API: `POST /tests/:id/attempts`: enrolled; returns an in-progress attempt at once; otherwise course enabled, test active, no finished attempt | 5 | |
| 5 | None | UI: 200/201 → attempt screen. 403 → "You must enroll first". 404 → "This test is not available". 409 → "You have already completed this test" with result link | Attempt or list | |

```mermaid
flowchart TD
  L["UI: available tests"] --> S{"Own status"}
  S -- "Completed or expired" --> RES["View result"]
  S -- "In progress" --> POST["API: POST /tests/:id/attempts"]
  S -- "Not started" --> DLG{"UI: confirm start?"}
  DLG -- No --> L
  DLG -- Yes --> POST
  POST --> E{"API: enrolled?"}
  E -- No --> M403["UI: enroll first"] --> L
  E -- Yes --> EX{"API: existing attempt?"}
  EX -- Finished --> M409["UI: already completed"] --> RES
  EX -- "In progress" --> SAME["Return same attempt and deadline"]
  EX -- None --> AV{"API: test and course available?"}
  AV -- No --> M404["UI: not available"] --> L
  AV -- Yes --> NEW["Create attempt with deadline"]
  SAME --> ATT["Attempt screen"]
  NEW --> ATT
```

### F-05 Answer, submit and expiry (J-S04)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Reads questions | UI: countdown from `deadlineAt` and server time offset | 2 | |
| 2 | Selects or changes options | UI: local state only; answered count updates. No API call | 2 or 3 | |
| 3 | Clicks Submit | UI: dialog showing unanswered count | 4 | Cancel → 2 |
| 4 | Confirms | UI: lock inputs, loader. API: `POST /attempts/:id/submit`: own, in progress, within deadline + 30 s, IDs valid; score; atomic update | 5 | |
| 5 | None | UI: success → result. 409 → fetch result and show it. 400 → error, keep answers. 404 → back to tests | Result or 2 | |
| 6 | Timer reaches zero | UI: close dialogs, lock inputs, "Time is up", submit current selections once | 5 | |
| 7 | Network fails | UI: keep selections, "Not submitted yet", Retry; retry automatically while time remains (UX-06) | 4 | |
| 8 | Retries after deadline + 30 s | API: 409, marks expired, score 0. UI: explain and show result | Result | |

```mermaid
flowchart TD
  A["UI: attempt screen"] --> SEL["Select or change answers"]
  SEL --> T{"UI: time left?"}
  T -- No --> AUTO["UI: lock, auto-submit"]
  T -- Yes --> W{"User action"}
  W -- Answer --> SEL
  W -- Leave --> WARN{"Confirm leaving?"}
  WARN -- No --> SEL
  WARN -- Yes --> LEFT["Selections lost; attempt keeps running"]
  W -- Submit --> CF{"Confirm submit?"}
  CF -- No --> SEL
  CF -- Yes --> API["API: POST submit"]
  AUTO --> API
  API --> R{"API: result"}
  R -- Accepted --> OK["Result screen"]
  R -- "409 already submitted" --> OK
  R -- "409 past deadline" --> EXP["Expired, score 0"] --> OK
  R -- "Network or 500" --> RET["Keep answers, retry"] --> API
  LEFT --> D{"Returns before deadline?"}
  D -- Yes --> A
  D -- No --> EXP
```

### F-06 Results and history (J-S05)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Opens History | API: `GET /me/attempts`: expire overdue, own finished | 2 | Empty → link to tests |
| 2 | Opens a row | API: `GET /me/attempts/:id` with ownership filter | 3 | |
| 3 | Reviews | UI: score, percentage, status, per question: chosen, correct, unanswered | End | 404 → not found. In progress → go to attempt screen, never show answers |

### F-07 Create a course with thumbnail (J-A02)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | New course | UI: form, status "Disabled" (A16) | 2 | |
| 2 | Picks image | UI: checks type and 2 MB, shows preview | 3 | Invalid → field error, file removed |
| 3 | Saves | UI: validates. API: `POST /admin/courses` | 4 | Errors → stay |
| 4 | None | API: `PUT /admin/courses/:id/thumbnail`: decode, re-encode | 5 | Only if a file was chosen |
| 5 | None | UI: course detail, success toast. If upload failed: warning "Course saved. Image not uploaded." with link to edit | End | |

```mermaid
flowchart TD
  F["UI: course form"] --> V{"UI: valid?"}
  V -- No --> F
  V -- Yes --> C["API: create course"]
  C -- "400 or error" --> F
  C -- "201" --> H{"Image chosen?"}
  H -- No --> D["Course detail"]
  H -- Yes --> U["API: upload thumbnail"]
  U -- "200" --> D
  U -- "400 or 413 or error" --> W["Course detail with warning and retry in edit"]
```

### F-08 Maintain a course (J-A03)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Edits and saves | API: `PATCH /admin/courses/:id` | Detail | 404 → list |
| 2 | Switches status | UI: confirm when disabling. API: `PATCH`. UI: switch shows loader, changes only on success | Same page | Failure → previous value |
| 3 | Clicks Delete | UI: dialog naming the course and effects | 4 | Cancel → no change |
| 4 | Confirms | API: `DELETE`: soft delete. UI: list, toast | End | 404 → "Already deleted", refresh |
| 5 | Opens detail | API: course and `GET .../students` | End | Empty → "No students enrolled" |

### F-09 Build, publish and maintain a test (J-A04, J-A05)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | New test | API: `GET /admin/courses` for selector | 2 | No course → "Create a course first" |
| 2 | Saves title, course, duration | API: `POST /admin/tests` (inactive) | 3 | Go to builder |
| 3 | Adds questions and options, marks correct | UI: local state; per-question completeness marks | 4 | |
| 4 | Saves questions | UI: validate all. API: `PUT .../questions` | 5 | 400 → jump to first invalid. 409 → locked notice, reload |
| 5 | Activates | API: `PATCH` status | 6 | 409 → reason shown |
| 6 | Deactivates or deletes | UI: confirm. API: `PATCH` or `DELETE` | End | Running attempts may still submit (A6) |

```mermaid
flowchart TD
  N["UI: new test"] --> CR["API: create inactive test"]
  CR --> B["UI: question builder"]
  B --> V{"UI: all questions complete?"}
  V -- No --> ER["Mark invalid questions"] --> B
  V -- Yes --> SV["API: save questions"]
  SV -- "409 has attempts" --> LK["Locked: read-only"]
  SV -- Saved --> ACT{"Activate?"}
  ACT -- Later --> LIST["Test list"]
  ACT -- Yes --> PA["API: activate"]
  PA -- "409 incomplete" --> B
  PA -- OK --> LIVE{"Course enabled?"}
  LIVE -- No --> HINT["Active, but hidden until course is enabled"]
  LIVE -- Yes --> VIS["Visible to enrolled students"]
```

### F-10 Admin statistics (J-A01)

| Step | User Action | Application Response | Next Step | Condition |
|---|---|---|---|---|
| 1 | Opens dashboard | UI: skeleton. API: `GET /admin/stats` (admin only; expire overdue first) | 2 | 403 → `/403` |
| 2 | Reads | UI: four cards, two tables of latest 5 | End | Empty → "No activity yet"; error → retry |

---

## 5. Application Sitemap and Information Architecture

```mermaid
flowchart TD
  ROOT["/"] --> LOGIN["Login"]
  LOGIN --- REG["Registration"]
  ROOT --> SD["Student dashboard"]
  SD --> CAT["Course catalogue"] --> CDET["Course details"]
  SD --> MY["My courses"] --> CDET
  SD --> TESTS["Available tests"] --> ATT["Test attempt"] --> RES["Test result"]
  SD --> HIS["Test history"] --> RES
  ROOT --> AD["Admin dashboard"]
  AD --> CL["Courses"]
  CL --> CN["Create course"]
  CL --> CV["Course details with enrolled students"]
  CV --> CE["Edit course"]
  AD --> TL["Tests"]
  TL --> TN["Create test"]
  TL --> TE["Edit test"] --> QB["Question builder"]
```

Primary navigation. Student: Dashboard, Courses, My courses, Tests, History. Admin: Dashboard, Courses, Tests. Both: user name and Logout.

| Screen | Route | Page name | Role | Parent nav | Entry point | Actions | Destinations |
|---|---|---|---|---|---|---|---|
| SCR-P01 | `/login` | Login | Visitor | none | Redirect, link | Log in | Role home, SCR-P02 |
| SCR-P02 | `/register` | Register | Visitor | none | Link | Create account | SCR-P01 |
| SCR-S01 | `/student` | Dashboard | Student | Dashboard | Login | Open course, result | S02, S04, S05, S07 |
| SCR-S02 | `/student/courses` | Course catalogue | Student | Courses | Nav, S01 | Open, paginate | S03 |
| SCR-S03 | `/student/courses/:courseId` | Course details | Student | Courses | S02, S04 | Enroll | S05, S02 |
| SCR-S04 | `/student/my-courses` | My courses | Student | My courses | Nav, S01 | Open course | S03, S02 |
| SCR-S05 | `/student/tests` | Available tests | Student | Tests | Nav, S03 | Start, resume, view result | S06, S07 |
| SCR-S06 | `/student/tests/:testId/attempt` | Test attempt | Student | none (focus view) | S05 | Answer, submit | S07 |
| SCR-S07 | `/student/results/:attemptId` | Test result | Student | History | S06, S08, S01, S05 | Review | S08, S05 |
| SCR-S08 | `/student/history` | Test history | Student | History | Nav | Open result | S07 |
| SCR-A01 | `/admin` | Dashboard | Admin | Dashboard | Login | View | A02, A06 |
| SCR-A02 | `/admin/courses` | Courses | Admin | Courses | Nav | New, view, edit, status, delete | A03, A04, A05 |
| SCR-A03 | `/admin/courses/new` | Create course | Admin | Courses | A02 | Save, cancel | A05, A02 |
| SCR-A04 | `/admin/courses/:courseId/edit` | Edit course | Admin | Courses | A02, A05 | Save, cancel | A05 |
| SCR-A05 | `/admin/courses/:courseId` | Course details and enrolled students | Admin | Courses | A02, A03, A04 | Edit, status, delete | A04, A02 |
| SCR-A06 | `/admin/tests` | Tests | Admin | Tests | Nav | New, edit, questions, status, delete | A07, A08, A09 |
| SCR-A07 | `/admin/tests/new` | Create test | Admin | Tests | A06 | Save, cancel | A09, A06 |
| SCR-A08 | `/admin/tests/:testId/edit` | Edit test | Admin | Tests | A06, A09 | Save, status, delete | A09, A06 |
| SCR-A09 | `/admin/tests/:testId/questions` | Question builder | Admin | Tests | A07, A08, A06 | Add, edit, order, save, activate | A06, A08 |
| SCR-G01 | `/403` | Not allowed | Any | none | Guard | Go home | Role home |
| SCR-G02 | `*` | Not found | Any | none | Bad URL, missing record | Go home | Role home or login |
| SCR-G03 | any | Session loader | Any | none | App start | None | Target route |

---

## 6. Screen Inventory

### 6.1 Shared shells

| Shell | Header | Navigation | Content | Responsive |
|---|---|---|---|---|
| Public | App name | None | Centered single card | Full width on phones |
| Student, Admin | App name, user name, Logout | Left sidebar with active item | Page header (title, primary action) then content | Under 768 px the sidebar becomes a menu drawer; tables scroll horizontally |
| Focus (attempt) | Test title, countdown, Submit | None | Question list | Sticky header; single column |

Toasts appear for completed actions. Page-level failures appear inline with Retry. Lists have no filters unless stated; the only filter in scope is course on the test list.

### 6.2 Screens

| ID | Module | Persona | Purpose and layout | Cards, forms, tables | Buttons | Dialogs | Filter / paging | Notifications | Responsive | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|
| SCR-P01 | AUTH | P-01 | Sign in; public shell | Form: email, password | Log in; link Register | none | none | Session-ended banner | Single column | AUTH-002, 009 |
| SCR-P02 | AUTH | P-01 | Create account; public shell | Form: name, email, password with 8 to 128 hint | Create account; link Login | none | none | Success toast | Single column | AUTH-001, 005 |
| SCR-S01 | STU | P-02 | Own summary | 2 stat cards; progress list; latest 5 results table | Browse courses; View tests | none | none | none | Cards stack | STU-005, 006 |
| SCR-S02 | STU | P-02 | Find courses | Course card grid | Card opens detail | none | Paging | none | 1, 2, 3 columns | STU-001 |
| SCR-S03 | STU | P-02 | Read and enroll | Thumbnail, title, description, status | Enroll; View tests; Back | none | none | Enroll toast | Image above text | STU-002, 003, 005 |
| SCR-S04 | STU | P-02 | Own courses | Card list with progress bar and unavailable badge | Open; Browse courses | none | Paging | none | 1, 2, 3 columns | STU-004, 005 |
| SCR-S05 | ATT | P-02 | Tests to take | Table: test, course, duration, questions, status | Start; Resume; View result | Start confirmation | Paging | Eligibility errors | Rows become cards | ATT-001, 002 |
| SCR-S06 | ATT | P-02 | Timed attempt; focus shell | Question cards with radio options; answered count | Submit | Submit confirm; leave warning | none | Time notices, submit error | Single column | ATT-002, 003, 004, 007 |
| SCR-S07 | ATT | P-02 | Score and review | Score summary card; question review cards | Back to tests; History | none | none | Expired notice | Stacked | ATT-005 |
| SCR-S08 | ATT | P-02 | Past results | Table: test, course, date, score, status | View | none | Paging | none | Rows become cards | ATT-006 |
| SCR-A01 | DASH | P-03 | Platform activity | 4 stat cards; enrollments table; submissions table | New course (empty state) | none | none | none | 1, 2, 4 cards per row | DASH-001 to 007 |
| SCR-A02 | CRS | P-03 | Manage courses | Table: image, title, status, enrolled, actions | New course; View; Edit; status switch; Delete | Delete; disable confirm | Paging | Action toasts | Table scrolls | CRS-003, 005, 006 |
| SCR-A03 | CRS | P-03 | New course | Course form with image and preview | Save; Cancel | Unsaved changes | none | Created or upload warning | Single column | CRS-001, 002 |
| SCR-A04 | CRS | P-03 | Change course | Course form, current image | Save; Cancel | Unsaved changes; disable confirm | none | Saved toast | Single column | CRS-002, 004, 005 |
| SCR-A05 | CRS | P-03 | View course and students | Course summary; enrolled table: name, email, date | Edit; status switch; Delete | Delete; disable confirm | Paging (students) | Action toasts | Stacked | CRS-003, 005, 006, 007 |
| SCR-A06 | TST | P-03 | Manage tests | Table: title, course, questions, duration, status | New test; Edit; Questions; status switch; Delete | Delete; deactivate confirm | Course filter; paging | Action toasts | Table scrolls | TST-002, 007 |
| SCR-A07 | TST | P-03 | New test | Form: course select, title, duration | Create and add questions; Cancel | none | none | Errors | Single column | TST-001, 006 |
| SCR-A08 | TST | P-03 | Change test | Form: title, duration; course read-only; status | Save; Questions; Delete | Delete; deactivate confirm | none | Saved, locked notice | Single column | TST-002, 006, 007 |
| SCR-A09 | TST | P-03 | Edit questions | Question cards with option rows; summary of invalid items | Add question; add option; move up, down; remove; Save; Activate | Remove question; unsaved changes | none | Saved, errors, locked | Cards stack; sticky Save bar | TST-003, 004, 005, 007 |
| SCR-G01 | PLT | Any | Refused | Message | Go to home | none | none | none | Centered | AUTH-007, 008, 009 |
| SCR-G02 | PLT | Any | Missing page or record | Message | Go to home | none | none | none | Centered | PLT-005 |
| SCR-G03 | PLT | Any | Restore session | Loader | none | none | none | Slow or failed: Retry | Centered | AUTH-003 |

---

## 7. Screen-Level UI Specifications

Content order is top to bottom. "Required" fields are marked on the form.

| Screen | Content order and field detail |
|---|---|
| SCR-P01 | Title; session-ended or error banner; email (autocomplete `username`); password (autocomplete `current-password`, show toggle); Log in; register link |
| SCR-P02 | Title; banner; name 2 to 80; email; password with hint (autocomplete `new-password`); Create account; login link. No role field |
| SCR-S01 | Greeting with name; cards "Enrolled courses", "Completed tests"; course progress list (each opens SCR-S03); "Latest results" (5, each opens SCR-S07) |
| SCR-S02 | Page title; card grid (thumbnail or placeholder, title, two-line description, "Enrolled" badge); pagination |
| SCR-S03 | Back link; thumbnail; title; availability notice if disabled; description as plain text keeping line breaks; progress if enrolled; Enroll or "Enrolled" with "View tests" |
| SCR-S04 | Title; course cards with progress text and bar; "Unavailable" badge; pagination |
| SCR-S05 | Title; note "Each test can be taken once"; table; status labels Not started, In progress, Completed, Expired; pagination |
| SCR-S06 | Before start (direct open or reload): test title, course, duration, question count and Start or Resume from `GET /tests/:id`; finished shows a result link. Sticky: title, time remaining, "answered x of y", Submit. Numbered questions, each a radio group with 2 to 6 options. Submit repeated at the end. No correct-answer data anywhere |
| SCR-S07 | Status (Submitted or Expired); score "x / y" and whole-number percentage (UX-07); submitted date. Each question: text, options, "Your answer", "Correct answer", or "Not answered". Marking uses icon and text, not color alone |
| SCR-S08 | Title; table newest first; score "x / y"; status; dates in browser locale |
| SCR-A01 | Cards: Students, Courses, Tests, Attempts; "Recent enrollments" (student, course, date); "Recent submissions" (student, test, score, date) |
| SCR-A02 | Header with New course; table newest first; status switch labelled with the course title; pagination |
| SCR-A03 | Title 3 to 120; description 1 to 5000 with counter; status (default Disabled); image (JPEG, PNG, WebP, 2 MB) with preview and hint "Cropped to 16:9"; Save, Cancel |
| SCR-A04 | As A03 with current values and image; choosing a new image replaces it. No remove-image control |
| SCR-A05 | Title, status, actions; image, description; "Enrolled students (n)" table; pagination |
| SCR-A06 | Header with New test; course filter; table; incomplete tests show "No questions" and a disabled switch with reason; pagination |
| SCR-A07 | Course select (non-deleted courses; disabled courses labelled); title 3 to 120; duration in minutes 1 to 300, whole number |
| SCR-A08 | Course name (read only); title; duration; status switch; link to builder; Delete. With attempts: duration read-only with explanation |
| SCR-A09 | Test title, status, question count "n / 100"; each question card: text 1 to 1000, 2 to 6 options of 1 to 500, one radio "Correct", move, remove; Add question; sticky Save and Activate. With attempts: all read-only with explanation |
| SCR-G01 | "You do not have access to this page." Button to role home |
| SCR-G02 | "We could not find that page." Button to home or login |
| SCR-G03 | Spinner with accessible label |

Accessibility baseline (A12, WCAG 2.1 AA basics): visible labels; keyboard operation; focus moves to the first error and into dialogs and back; errors linked to fields; toasts announced; countdown announced at 5 minutes, 1 minute and 10 seconds (UX-08).

---

## 8. Reusable Component Inventory

| ID | Component | Used on | Key states and notes |
|---|---|---|---|
| CMP-01 | AppShell (header, sidebar, drawer) | All S and A screens except S06 | Items by role; active item |
| CMP-02 | PublicLayout | P01, P02, G01, G02 | |
| CMP-03 | PageHeader | All S and A screens | Title, back link, primary action |
| CMP-04 | DataTable with pagination | S05, S08, S01, A01, A02, A05, A06 | Loading, empty, error; card layout on phones |
| CMP-05 | StateBoundary (loading, empty, error with retry) | Every data view | One component, not one per page |
| CMP-06 | CourseCard | S02, S04 | Badge, progress, unavailable |
| CMP-07 | CourseThumbnail with placeholder | S02, S03, S04, A02, A04, A05 | Broken image falls back; alt text is the course title |
| CMP-08 | ProgressBar with text | S01, S03, S04 | "No tests yet" |
| CMP-09 | StatCard | S01, A01 | |
| CMP-10 | CourseForm | A03, A04 | Create and edit modes |
| CMP-11 | ImageUpload with preview | Inside CMP-10 | Type and size errors |
| CMP-12 | TestForm | A07, A08 | Course editable only on create; locked mode |
| CMP-13 | QuestionBuilder | A09 | Contains CMP-14, CMP-15 |
| CMP-14 | QuestionCard | A09 (edit), S06 (answer), S07 (review) | One component with three modes. Answer mode must receive no correctness data |
| CMP-15 | AnswerOption | Inside CMP-14 | Edit, select, review |
| CMP-16 | CountdownTimer | S06 | Normal, warning, expired |
| CMP-17 | StatusBadge and StatusSwitch | S05, S08, A02, A05, A06, A08 | Switch has pending state |
| CMP-18 | ConfirmDialog | All confirmations | Title, consequence, cancel (default focus), confirm |
| CMP-19 | Toast | All actions | Success, error, warning |
| CMP-20 | FormErrorBanner | All forms | Server errors without a field |
| CMP-21 | SubmitButton | All forms and actions | Disabled with loader while pending |
| CMP-22 | RequireRole and session loader | All protected routes | |

---

## 9. UI Interaction Specifications

Rules that apply to every interaction: the control is disabled with a loader while its request runs; 401 follows F-02; 403 goes to SCR-G01 unless stated; network or 500 shows a message with Retry and keeps user input.

| ID | Screen / feature | Initial | User action | Processing | Success | Specific failures |
|---|---|---|---|---|---|---|
| IX-01 | P02 Register | Empty form | Submit | Validate, `POST /auth/register` | Toast, to login | 409: "An account with this email exists" with login link. 429: wait |
| IX-02 | P01 Log in | Empty form | Submit | `POST /auth/login` | Redirect | 401: generic message. 429: wait |
| IX-03 | Shell Logout | Button | Click | `POST /auth/logout` | Clear data, to login | Stay logged in, error (UX-05). With unsaved builder changes: confirm first |
| IX-04 | S02, S04, S05, S08, tables: paginate | Page 1 | Choose page | `?page=` kept in URL (UX-09) | New rows, scroll to top | Out of range: empty with link to page 1 |
| IX-05 | S02, S04 open course | Card | Click or Enter | Navigate | S03 | 404: G02 |
| IX-06 | S03 Enroll | Button | Click | `POST .../enrollments` | Toast, "Enrolled", View tests | 409: show enrolled. 404: "No longer available" |
| IX-07 | S05 Start | Start button | Click, confirm | `POST /tests/:id/attempts` | S06 | 403: enroll first. 404: not available, refresh list. 409: completed, result link |
| IX-08 | S05 Resume | Resume | Click | Same call | S06 with original deadline, selections empty | As IX-07 |
| IX-09 | S06 direct open or reload | Test summary panel from `GET /tests/:id` (UX-10) | Click Start or Resume | `POST /tests/:id/attempts` | Questions | As IX-07. Finished: result link. Opening the URL alone never starts the timer |
| IX-10 | S06 select answer | Nothing selected | Choose option | Local only | Selection and count update; can change, cannot clear (UX-11) | none |
| IX-11 | S06 countdown | Remaining time | None | Ticks from server deadline | Warning style in last minute | At zero: IX-13 |
| IX-12 | S06 Submit | Button | Click, confirm | `POST /attempts/:id/submit` | To S07, replace history entry | 409: show result. 400: keep answers, message. Network: IX-14 |
| IX-13 | S06 auto-submit | Running | Timer zero | One submit, inputs locked | "Time is up", S07 | As IX-12 |
| IX-14 | S06 retry submit | "Not submitted" banner | Retry | Same payload | S07 | Past deadline + 30 s: "Time expired. Score 0", S07 |
| IX-15 | S06 leave | In progress | Navigate, close, reload | Browser or app warning | Stay | Leave: selections lost, timer continues |
| IX-16 | S05, S08, S01 view result | Link | Click | `GET /me/attempts/:id` | S07 | 404: G02 |
| IX-17 | A03 Save new course | Empty form | Submit | Create, then upload | A05, toast | 400: field errors. Upload failure: warning, course kept |
| IX-18 | A03, A04 choose image | No file | Pick | Client check, preview | Preview shown | Wrong type or over 2 MB: error; server 400 or 413 also handled |
| IX-19 | A04 Save | Current values | Submit | `PATCH`, upload if new image | A05, toast | No change: Save disabled. 404: to list |
| IX-20 | A02, A05, A04 status switch | Current status | Toggle | Disabling asks confirm: "Hidden from catalogue; no new enrollments or test starts" | Status updates | Failure: revert, error |
| IX-21 | A02, A05 delete course | Delete | Click, confirm | `DELETE` | To list, toast | 404: "Already deleted" |
| IX-22 | A02 view, edit, New | Buttons | Click | Navigate | A05, A04, A03 | none |
| IX-23 | A06 course filter | "All courses" | Select | `GET /admin/tests?courseId` | Filtered, page 1 | Empty: "No tests for this course" |
| IX-24 | A07 create test | Empty | Submit | `POST /admin/tests` | A09 | 404 course: reload selector |
| IX-25 | A08 save test | Current | Submit | `PATCH` | Toast | 409 locked: reload read-only |
| IX-26 | A09 add or remove question and option | List | Click | Local; removal confirms if it has text | List updates | At 100 questions or 6 options add is disabled; at 2 options remove is disabled |
| IX-27 | A09 mark correct | None marked | Choose radio | Local; one per question | Mark moves | none |
| IX-28 | A09 move question | Order | Up or down | Local | Focus follows question | First and last disabled |
| IX-29 | A09 Save | Disabled until changed | Click | Validate, `PUT .../questions` | Toast, clean state | 400: jump to first error. 409: locked |
| IX-30 | A06, A08, A09 activate, deactivate | Status | Toggle | Save changes first on A09 (disabled while unsaved); confirm deactivate: "Students cannot start it; running attempts can finish" | Status updates | 409: list what is incomplete |
| IX-31 | A06, A08 delete test | Delete | Click, confirm | `DELETE` | A06, toast | 404: refresh |
| IX-32 | A09 leave with changes | Dirty | Navigate | Warn | Stay or discard | Session loss cannot be warned about (G-06) |
| IX-33 | Any Retry | Error state | Click | Repeat request | Content | Error stays |
| IX-34 | S01, A01 open row or card | Link | Click | Navigate | Target screen | Admin recent rows are not links: no student or attempt page exists for admin |

---

## 10. UI States and Edge Cases

### 10.1 States per screen

L loading, E empty, X error with retry, S success, V validation, D disabled control, C confirmation, U unauthorized.

| Screen | Initial | L | E | X | S | V | D | C | U |
|---|---|---|---|---|---|---|---|---|---|
| P01 | Empty form | Button | none | Banner | Redirect | Fields | While sending | none | none |
| P02 | Empty form | Button | none | Banner | Toast | Fields | While sending | none | none |
| S01 | Skeleton | Yes | "Start by browsing courses" | Yes | Content | none | none | none | Guard |
| S02 | Skeleton | Cards | "No courses available" | Yes | Grid | none | Paging ends | none | Guard |
| S03 | Skeleton | Yes | none | Yes, or G02 | Enrolled | none | Enroll pending | none | Guard |
| S04 | Skeleton | Cards | "Not enrolled yet" with link | Yes | List | none | none | none | Guard |
| S05 | Skeleton | Rows | "No tests available. Enroll in a course." | Yes | Table | none | While starting | Start | Guard |
| S06 | Start panel or questions | Yes | none | Yes | To result | Server rejection | Locked on submit and expiry | Submit, leave | Guard, 403, 404 |
| S07 | Skeleton | Yes | none | Yes, or G02 | Review | none | none | none | Own only |
| S08 | Skeleton | Rows | "No results yet" with link | Yes | Table | none | none | none | Guard |
| A01 | Skeleton | Cards, tables | Zeros, "No activity yet" | Yes | Content | none | none | none | Guard |
| A02 | Skeleton | Rows | "No courses yet" with New | Yes | Toast | none | Switch pending | Delete, disable | Guard |
| A03 | Empty form | Button | none | Banner | Toast, warning | Fields, image | While saving | Leave | Guard |
| A04 | Filled form | Yes | none | Yes, G02 | Toast | Fields, image | Until changed | Leave, disable | Guard |
| A05 | Skeleton | Yes | "No students enrolled" | Yes, G02 | Toast | none | Switch pending | Delete, disable | Guard |
| A06 | Skeleton | Rows | "No tests yet" | Yes | Toast | none | Incomplete switch | Delete, deactivate | Guard |
| A07 | Empty form | Selector | "Create a course first" | Banner | To builder | Fields | While saving | none | Guard |
| A08 | Filled form | Yes | none | Yes, G02 | Toast | Fields | Locked duration | Delete, deactivate | Guard |
| A09 | Questions | Yes | "Add the first question" | Yes | Toast | Per question | Locked, limits | Remove, leave | Guard |
| G01 | Message | none | none | none | none | none | none | none | This is the state |
| G02 | Message | none | none | none | none | none | none | none | none |
| G03 | Loader | Yes | none | Retry on network failure | Target route | none | none | none | Leads to login |

### 10.2 Edge cases

| ID | Area | Case | Expected behaviour |
|---|---|---|---|
| E-01 | Timer | Device clock wrong | Server time offset used |
| E-02 | Timer | Tab in background or device sleeps | On return, recompute from deadline; if past, submit at once |
| E-03 | Timer | Offline at zero | Keep answers, retry; accepted only within 30 s grace |
| E-04 | Timer | Time ends with no answers | Submit empty list; score 0, status Submitted |
| E-05 | Timer | Time ends while confirm dialog open | Dialog closes, auto-submit |
| E-06 | One attempt | Double click or two tabs submit | One accepted; the other shows the same result |
| E-07 | One attempt | Same test open in two tabs | Same attempt, separate selections; first submit wins |
| E-08 | One attempt | Browser Back after submit | Result replaces attempt in history; revisiting attempt URL shows "already completed" |
| E-09 | One attempt | Reload during attempt | Warning; resume with same deadline, selections empty |
| E-10 | Answers | Student inspects network data | No `isCorrect` before finishing |
| E-11 | Answers | Student opens result URL of in-progress attempt | No review; go to attempt screen |
| E-12 | Answers | Student changes attempt ID in URL | Not found |
| E-13 | Disabled course | Disabled while student browses | Enroll shows unavailable |
| E-14 | Disabled course | Disabled during an attempt | Resume and submit work (A19) |
| E-15 | Disabled course | Enrolled student opens it | Detail with unavailable notice; no test starts |
| E-16 | Test change | Deactivated during attempt | Still listed; resume and submit work (A6, A19) |
| E-17 | Test change | Test or course deleted | History and result remain |
| E-18 | Test change | Admin edits just as a student starts | One wins; admin may get 409 locked |
| E-19 | Session | Access token expires during test | Silent refresh, then submit |
| E-20 | Session | Refresh fails during test | Submit cannot be authorized; **see G-03** |
| E-21 | Admin protection | Student calls admin route or API | `/403`; API 403 |
| E-22 | Admin protection | Two admins edit the same record | Last save wins (G-07) |
| E-23 | Content | Very long titles or unbroken words | Wrap; truncate in tables with full text available |
| E-24 | Content | HTML typed into any text | Shown as plain text |
| E-25 | Upload | Image upload fails after course created | Course kept; retry from edit |

---

## 11. Navigation and Routing Specification

### 11.1 Route access matrix

"→" means redirect.

| Route group | Visitor | Student | Admin |
|---|---|---|---|
| `/` | → `/login` | → `/student` | → `/admin` |
| `/login`, `/register` | Allow | → `/student` | → `/admin` |
| `/student/**` | → `/login` | Allow | → `/403` |
| `/admin/**` | → `/login` | → `/403` | Allow |
| `/403` | → `/login` | Allow | Allow |
| Unknown | Not found | Not found | Not found |

Frontend routes are outside `/api` and `/uploads`. All role areas are protected by one guard per area.

### 11.2 Redirect rules

| Trigger | Destination |
|---|---|
| Protected page, no session | `/login`, remembering the path |
| Login success | Remembered path only if it is an internal path allowed for the role; otherwise role home (UX-03) |
| Registration success | `/login` |
| Logout | `/login`, cache cleared |
| Session lost | `/login` with message |
| Record not found | Not found screen inside the shell |
| API 403 on a page load | `/403` |
| API 403 on test start | Stay, "enroll first" |

**Session restoration:** show SCR-G03 until refresh answers; render nothing protected before that. A network failure here shows Retry, not the login page (UX-12).

### 11.3 Navigation after success

| Action | Goes to |
|---|---|
| Register | Login |
| Log in | Role home or remembered path |
| Enroll | Stays on course detail |
| Start test | Attempt |
| Submit test | Result (replaces history entry) |
| Create course | Course detail |
| Edit course | Course detail |
| Delete course | Course list |
| Create test | Question builder |
| Save test details | Stays |
| Save questions | Stays |
| Activate or deactivate | Stays |
| Delete test | Test list |

---

## 12. End-to-End User Journey Validation

Desk check of this blueprint against the requirements. Nothing was tested with users or software.

| Question | Path | Result |
|---|---|---|
| Can a visitor register and log in? | P02 → P01 → role home | Pass |
| Can a student complete enrollment? | S01 → S02 → S03 → Enroll → S04 | Pass |
| Can an enrolled student take an eligible test? | S03 → S05 → S06 → S07 | Pass |
| Can the student view result and history? | S07, S08 → S07 | Pass |
| Can an admin create a course and publish a test? | A02 → A03 → enable → A06 → A07 → A09 → activate | Pass |
| Can an admin view enrollments and statistics? | A05, A01 | Pass |
| Are role restrictions respected? | Section 11.1 and API checks | Pass by design; verify with plan tests TC-AUTH-11 to 13 |
| Dead ends? | Every error and empty state has a link, retry or navigation | None found |
| Missing feedback? | Section 9 gives feedback per action | G-03, G-06 remain |

### Requirement coverage

| Requirements | Screens | Interactions |
|---|---|---|
| AUTH-001, 002, 003, 004 | P01, P02, G03, shell | IX-01, 02, 03 |
| AUTH-005, 006 | No screen: hashing and admin seed are system functions | none |
| AUTH-007, 008, 009 | G01, all protected routes | F-02 |
| CRS-001, 002 | A03, A04 | IX-17, 18 |
| CRS-003, 004 | A02, A04, A05 | IX-19, 22 |
| CRS-005, 006, 007 | A02, A05 | IX-20, 21 |
| STU-001, 002, 003 | S02, S03 | IX-05, 06 |
| STU-004, 005, 006 | S01, S03, S04 | IX-04, 05, 34 |
| TST-001, 002 | A06, A07, A08 | IX-23, 24, 25, 31 |
| TST-003, 004, 005 | A09 | IX-26 to 29 |
| TST-006, 007 | A06 to A09 | IX-24, 25, 30 |
| ATT-001, 002 | S05, S06 | IX-07, 08, 09 |
| ATT-003, 004, 007 | S06 | IX-10 to 15 |
| ATT-005, 006 | S07, S08 | IX-16 |
| DASH-001 to 007 | A01 | IX-33, 34 |
| PLT-001, 002, 003 | All screens | Sections 6 to 10 |
| PLT-004, 005 | Error and validation states | Section 10 |
| PLT-006, 007 | No screen: configuration and data layer | none |

---

## 13. Assumptions and Clarification Points

### 13.1 Gaps found in the requirements

| ID | Priority | Gap | Effect | Recommendation |
|---|---|---|---|---|
| G-01 | Resolved | A running attempt was hidden after its test or course became unavailable | None | ATT-001 lists it and ATT-002 resumes it |
| G-02 | Resolved | No summary of a single test | None | `GET /tests/:id`, part of ATT-001 |
| G-03 | Medium | If the session cannot be refreshed during a test, the selections cannot be submitted | Work lost; score 0 | Accept, or add answer autosave (changes A5) |
| G-04 | Medium | Selections are not saved (A5) | Reload or crash loses all answers | Confirm; autosave is the fix |
| G-05 | Medium | Course selector on test creation and list filter relies on a paged list (maximum 100) | Courses beyond 100 cannot be chosen | Accept at this scale |
| G-06 | Medium | A lost admin session discards unsaved builder content | Rework | Accept; admins should save often |
| G-07 | Low | Concurrent admin edits are undefined | Last save wins | Accept |
| G-08 | Low | Admin has no per-test or per-student results view | Admin sees only totals and latest 5 | Out of scope unless requested |
| G-09 | Low | The admin test list and detail must report `hasAttempts` and question completeness | Needed to show locks and disable activation | Include in the API responses |
| G-10 | Low | The result response must include question and option text | Needed for review | Include in `GET /me/attempts/:id` |

Still open from the plan and affecting screens: meaning of progress (A3), single correct answer and no pass mark (A2), review of correct answers after submission (A4). There is no password reset (A10), so the login page offers none.

### 13.2 UX decisions proposed here

These are not in the requirements. Reject any that are unwanted.

| ID | Decision |
|---|---|
| UX-01 | Prefill email on login after registration |
| UX-02 | Keep form values after a server error, except passwords |
| UX-03 | Return to the originally requested internal page after login |
| UX-04 | Confirm before disabling a course or deactivating a test |
| UX-05 | If logout fails, say so and stay logged in |
| UX-06 | Retry a failed submission automatically while time remains |
| UX-07 | Show whole-number percentages |
| UX-08 | Announce the countdown at 5 minutes, 1 minute and 10 seconds |
| UX-09 | Keep page number and course filter in the URL |
| UX-10 | A directly opened attempt URL shows a start panel first |
| UX-11 | A selected answer can be changed but not cleared |
| UX-12 | A network failure during session restore shows Retry |

### 13.3 Assumed, not researched

Persona usability challenges are design judgment. There are no demographics, usage data or device statistics behind this document.
