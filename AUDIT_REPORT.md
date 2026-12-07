# NabhaCare Backend Security Audit

## 1. Executive summary

The application has useful protections already: role guards, active-user checks on authenticated requests, a unique partial index for active doctor slots, private authenticated medical-document storage, short-lived signed URLs, upload type and magic-byte checks, and generic production error responses.

The audit found a predictable fallback password in the admin provisioning script, uncapped pagination on most list APIs, missing meeting-link write and validation handling, and a self-deactivation check that can be bypassed with an uppercase ObjectId. Several findings are static only; no database-backed requests were run.

**Overall verdict: READY WITH FIXES** for a controlled demo after the default admin credential path and the other P0/P1 findings below are addressed. This MVP is not clinically ready and must not be presented as emergency care.

## 2. Route inventory

`protect` validates the bearer token and reloads the user; `profile` means `requireCompleteProfile`; `role(X)` is the role guard. A route-level guard may be followed by controller ownership checks.

| Method | Full path | Middleware chain | Controller |
|---|---|---|---|
| POST | `/api/auth/register` | authLimiter | `register` |
| POST | `/api/auth/login` | authLimiter | `login` |
| GET | `/api/auth/google` | authLimiter | `startGoogleAuth` |
| GET | `/api/auth/google/callback` | none | `googleCallback` |
| GET | `/api/auth/me` | protect | `getMe` |
| PATCH | `/api/auth/complete-profile` | protect | `completeProfile` |
| PATCH | `/api/auth/profile` | protect, profile | `updateProfile` |
| GET | `/api/doctors/profile/me` | protect, profile, role(DOCTOR) | `getMyProfile` |
| PATCH | `/api/doctors/profile` | protect, profile, role(DOCTOR) | `updateMyProfile` |
| GET | `/api/doctors` | public | `getDoctors` |
| GET | `/api/doctors/:id` | public | `getDoctorById` |
| GET | `/api/admin/stats` | protect, profile, role(ADMIN) | `getAdminStats` |
| GET | `/api/admin/doctors` | protect, profile, role(ADMIN) | `getAllDoctors` |
| GET | `/api/admin/doctors/pending` | protect, profile, role(ADMIN) | `getPendingDoctors` |
| GET | `/api/admin/doctors/:id` | protect, profile, role(ADMIN) | `getDoctorByIdAdmin` |
| PATCH | `/api/admin/doctors/:id/verify` | protect, profile, role(ADMIN) | `verifyDoctor` |
| PATCH | `/api/admin/doctors/:id/reject` | protect, profile, role(ADMIN) | `rejectDoctor` |
| PATCH | `/api/admin/doctors/:id/status` | protect, profile, role(ADMIN) | `updateDoctorAvailability` |
| GET | `/api/admin/users` | protect, profile, role(ADMIN) | `getUsers` |
| GET | `/api/admin/users/:id` | protect, profile, role(ADMIN) | `getUserByIdAdmin` |
| PATCH | `/api/admin/users/:id/status` | protect, profile, role(ADMIN) | `updateUserStatus` |
| GET | `/api/admin/appointments` | protect, profile, role(ADMIN) | `getAdminAppointments` |
| GET | `/api/appointments/booked-slots` | protect, profile | `getBookedSlots` |
| POST | `/api/appointments` | protect, profile, role(PATIENT) | `createAppointment` |
| GET | `/api/appointments/my` | protect, profile, role(PATIENT) | `getMyAppointments` |
| PATCH | `/api/appointments/:id/cancel` | protect, profile, role(PATIENT, DOCTOR) | `cancelAppointment` plus owner check |
| GET | `/api/appointments/doctor` | protect, profile, role(DOCTOR) | `getDoctorAppointments` |
| PATCH | `/api/appointments/:id/status` | protect, profile, role(DOCTOR) | `updateAppointmentStatus` plus assigned-doctor check |
| PATCH | `/api/appointments/:id/complete` | protect, profile, role(DOCTOR) | `completeAppointment` plus assigned-doctor check |
| GET | `/api/appointments/:id` | protect, profile, role(PATIENT, DOCTOR) | `getAppointmentById` plus owner check |
| POST | `/api/medical-records` | protect, profile, role(DOCTOR) | `createMedicalRecord` plus assigned-doctor check |
| GET | `/api/medical-records/my` | protect, profile, role(PATIENT) | `getPatientHistory` |
| GET | `/api/medical-records/doctor/my` | protect, profile, role(DOCTOR) | `getDoctorMyRecords` |
| GET | `/api/medical-records/patient/:patientId` | protect, profile, role(DOCTOR) | `getDoctorPatientRecords` filtered to that doctor |
| GET | `/api/medical-records/:id` | protect, profile | `getMedicalRecordById` plus patient/doctor owner check |
| POST | `/api/medical-documents/upload` | protect, profile, role(PATIENT, DOCTOR), upload middleware | `uploadDocument` plus appointment ownership/type check |
| GET | `/api/medical-documents/my` | protect, profile, role(PATIENT) | `getMyDocuments` |
| GET | `/api/medical-documents/doctor/my` | protect, profile, role(DOCTOR) | `getDoctorDocuments` |
| GET | `/api/medical-documents/appointment/:appointmentId` | protect, profile, role(PATIENT, DOCTOR) | `getAppointmentDocuments` plus owner check |
| GET | `/api/medical-documents/:id/access` | protect, profile, role(PATIENT, DOCTOR) | `getDocumentAccessUrl` plus owner check |
| GET | `/api/medical-documents/:id` | protect, profile, role(PATIENT, DOCTOR) | `getDocumentById` plus owner check |

Static routes (`/profile/me`, `/booked-slots`, `/doctor/my`, `/my`, `/pending`, `/stats`) are registered before conflicting `/:id` routes. The appointment and document detail routes are also ordered after their more specific paths.

## 3. Contract mismatch table

| Endpoint | Client expects | Server does | Severity |
|---|---|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, profile PATCH routes | `{ success, message?, token?, user }` and user fields without password | Returns these shapes; `passwordHash` is excluded from the response formatter and schema-default queries | Match |
| Google OAuth callback | Redirect to client callback with token in fragment and safe `next` value | Verifies state cookie, Google ID token, and `email_verified`; redirects with token in `#token=...&next=...` | Match |
| `GET /api/doctors`, `GET /api/doctors/:id` | `{ data, total }`; `doctor.id` and public profile fields; only verified and available active doctors; no email, phone, registration number, rejection reason | Serializes `id` and requested public fields, filters verified/available/active users, and omits those private fields. `total` does not use the same filters as `data` (A-04). | Medium |
| `GET /api/doctors/profile/me`, `PATCH /api/doctors/profile` | Private doctor data including registration and verification status | Returns those fields; updates are allow-listed and changes to specialization/qualification reset verification to PENDING | Match |
| `POST /api/appointments` | `{ doctorId, appointmentDate, reason, consultationMode }` -> `{ data }`; UTC slot unchanged | Accepts and returns these fields; validates future 30-minute UTC boundaries and doctor eligibility; unique partial index conflicts map to 409 | Match |
| `GET /api/appointments/my`, `/api/appointments/doctor` | `{ data[], total }` | Returns `{ success, page, limit, total, data }`; no server maximum for `limit` (A-03) | Medium |
| `GET /api/appointments/booked-slots?doctorId&date` | `{ data: ISO string[] }` | Returns active PENDING/APPROVED slot ISO timestamps; date range is UTC | Match |
| `PATCH /api/appointments/:id/status` | `{ status }`; meeting-link appointments need a validated link | Accepts only `status`; there is no request field or update path for `meetingLink`, and no URL validation. An appointment can be APPROVED in MEETING_LINK mode with no link (A-02). | Medium |
| Medical-record endpoints | Client reads record `_id`; one record per appointment | Returns Mongoose records with `_id`; `appointment` has a unique schema index; record creation checks doctor assignment and APPROVED/COMPLETED status | Match |
| Medical-document endpoints | Document `id`; access endpoint returns `{ data: { url } }` | Serializer returns `id`; access response returns signed URL after owner check, with five-minute lifetime. Upload checks extension, MIME, magic bytes, one-file/10 MB limits and cleans up failed DB uploads | Match |
| Admin endpoints | `{ data, total }`; appointment monitoring metadata only | Returns paginated data; `GET /admin/appointments` selects appointment metadata and patient/doctor labels, not medical notes, records, or document content | Match |
| README doctor examples and model descriptions | Current field names `experienceYears`, `verificationStatus` | Current server serializers use those names; README still includes older `experience` / `isVerified` examples (e.g. README lines 352–355, 471, 730–771, 1152–1178) | INFO |
| README meeting-link rules | Meeting URL required for MEETING_LINK and validated | README lines 928–960 describe this, but server create/update handlers do not accept or validate a meeting link (A-02) | Medium |

`VITE_API_URL` is read by the client and the README documents a `/api` base URL. No `.env.example` file exists under `server/`; the server's actual `.env` was not opened or printed.

## 4. Findings

### HIGH

#### A-01 — Admin provisioner contains a predictable fallback password

- **Severity:** HIGH
- **Status:** STATIC ONLY
- **File:** `server/src/scripts/seedAdmin.js:21-26, 49-60`
- **What is wrong:** If `SEED_ADMIN_PASSWORD` is absent, the script creates `testadmin@nabhacare.local` with the source-defined fallback `Admin@123`. Unlike `seed.js`, this script has no development-only environment guard. Anyone who runs it against a reachable database without setting the variable provisions a known admin credential.
- **How to reproduce:** On a disposable DB, unset `SEED_ADMIN_PASSWORD`, run `npm run seed:admin`, then authenticate as the seeded email with the fallback password. Not run here because the audit is read-only and no throwaway DB was created.
- **Real impact:** A seeded account can expose every admin route if the credential is used in a reachable environment.
- **Minimal fix:** Remove the fallback and fail closed; also reject provisioning when `NODE_ENV === 'production'` unless an explicit, reviewed provisioning path is used.

```js
if (!process.env.SEED_ADMIN_PASSWORD) throw new Error('SEED_ADMIN_PASSWORD is required');
if (process.env.NODE_ENV === 'production') throw new Error('Use the production admin provisioning procedure');
```

### MEDIUM

#### A-02 — MEETING_LINK appointments can be approved without a usable link

- **Severity:** MEDIUM
- **Status:** STATIC ONLY
- **Files:** `server/src/controllers/appointment.controller.js:80-106, 265-300`; `server/src/models/Appointment.js:43-53`; `README.md:928-960`
- **What is wrong:** Booking accepts `consultationMode: 'MEETING_LINK'`, but does not accept a `meetingLink`; status update accepts only `{ status }`; the schema merely stores an optional string. No handler validates a link's presence, URL syntax, or protocol. Thus an approved MEETING_LINK appointment can return `meetingLink: null` or an unchecked stored value. The README promises a required validated link.
- **How to reproduce:** Static request path: create an appointment with `consultationMode: 'MEETING_LINK'`, then PATCH its status to APPROVED with `{ "status": "APPROVED" }`. The handler approves without reading a link. No server request was run.
- **Real impact:** The consultation can be marked approved while the patient has no usable meeting destination; if another write path is later added without protocol validation, unsafe schemes could be stored.
- **Minimal fix:** Accept a meeting link only on the assigned doctor's approval action, require a valid `http:` or `https:` URL when mode is MEETING_LINK, and persist it atomically with the transition.

#### A-03 — Most list endpoints allow uncapped limits and invalid page values

- **Severity:** MEDIUM
- **Status:** STATIC ONLY
- **Files:** `server/src/controllers/doctor.controller.js:39-41`; `server/src/controllers/appointment.controller.js:153-155, 193-195`; `server/src/controllers/medicalRecord.controller.js:76-78, 178-180, 218-220`; `server/src/controllers/admin.controller.js:53-55, 192-194, 308-310, 420-422`
- **What is wrong:** These handlers parse `page`/`limit` but set no maximum; negative page/limit values are not rejected. A request such as `?limit=100000` can force a large read/populate/response, while negative values can cause query errors. Medical documents are the exception: their `getPagination` helper clamps page to at least 1 and limit to 1–50.
- **How to reproduce:** Request an authenticated list with `?limit=100000` or `?page=-1`; inspect response/query behavior. Not run because no isolated DB was started.
- **Real impact:** Excessive database work and response memory can degrade or exhaust the API using a normal authenticated account.
- **Minimal fix:** Use one shared parser that rejects non-integers and pages below 1 and clamps each limit to a small server maximum (for example 50).

#### A-04 — Doctor-directory total does not match its filtered result set

- **Severity:** MEDIUM
- **Status:** STATIC ONLY
- **File:** `server/src/controllers/doctor.controller.js:43-79, 89-98`
- **What is wrong:** The aggregation applies active-user and name/specialization/qualification search filters before pagination. `total` is instead calculated with `Doctor.countDocuments(matchStage)`, which excludes the joined `user.isActive` filter and the `search` filter. The client therefore receives an inflated total and incorrect page count after searching, including possible inactive accounts.
- **How to reproduce:** Compare `total` for a search that matches one of several verified doctors, or include an inactive doctor's profile. Static query comparison only; no data-backed reproduction was run.
- **Real impact:** Directory pagination and “showing X of Y” counts are wrong; users can navigate to empty pages.
- **Minimal fix:** Compute `total` from the same aggregation filters before `$skip`/`$limit`, or use a `$facet` to return rows and count together.

#### A-05 — Admin self-deactivation guard compares ObjectId strings case-sensitively

- **Severity:** MEDIUM
- **Status:** STATIC ONLY
- **File:** `server/src/controllers/admin.controller.js:225-244`
- **What is wrong:** The controller checks `id === req.user.id` before calling `User.findById(id)`. Mongo ObjectId hex strings are case-insensitive, while this string comparison is not. An uppercase spelling of the authenticated admin's own 24-hex ID passes the guard and resolves to the same account.
- **How to reproduce:** With an admin token, send `PATCH /api/admin/users/<UPPERCASE_OWN_ID>/status` with `{ "isActive": false }`. The route accepts the valid ObjectId and the string guard does not match. Not sent here.
- **Real impact:** The only admin can deactivate their own account and lose access to admin functions, contrary to the explicit safeguard.
- **Minimal fix:** Compare canonical ObjectIds rather than raw path strings, for example `new mongoose.Types.ObjectId(id).equals(req.user.id)`.

#### A-06 — A doctor can approve an appointment whose slot is already past

- **Severity:** MEDIUM
- **Status:** STATIC ONLY
- **File:** `server/src/controllers/appointment.controller.js:265-300`
- **What is wrong:** Approval checks ownership and the status transition, but never compares `appointment.appointmentDate` to the current time. A pending appointment that has aged into the past can still transition to APPROVED.
- **How to reproduce:** Create a future PENDING appointment, wait until its slot passes, then PATCH status to APPROVED as its assigned doctor. Not run here.
- **Real impact:** The UI can show an approved consultation whose booked time has already elapsed.
- **Minimal fix:** Before setting APPROVED, reject when `appointment.appointmentDate <= new Date()` and return a clear 4xx response.

#### A-07 — User-controlled search values are compiled as raw regular expressions

- **Severity:** MEDIUM
- **Status:** LIKELY
- **Files:** `server/src/controllers/doctor.controller.js:48-50, 68-78`; `server/src/controllers/admin.controller.js:202-205, 330-342`
- **What is wrong:** `search` and specialization values are passed directly to `new RegExp(...)` with no escaping or length limit. This treats user text as regex syntax and permits pathological patterns to consume database CPU; malformed patterns throw into generic 500 paths.
- **How to reproduce:** Send a long pathological regex pattern in `search` to the public doctor list and observe query latency. Not run; no database-backed service was started.
- **Real impact:** Repeated expensive searches can degrade public directory and admin list endpoints. Regex syntax also produces surprising matches for ordinary punctuation.
- **Minimal fix:** Bound input length, escape literal search strings, and set a server-side query time budget.

#### A-08 — CORS only permits localhost origins

- **Severity:** MEDIUM
- **Status:** FIXED IN WORKSPACE; deployment not rechecked
- **File:** `server/src/app.js:22-33`
- **What was wrong:** Credentialed CORS permitted only `http://localhost:5173` and `http://127.0.0.1:5173`; the deployed client origin was not allowed. The server now adds the origin from `CLIENT_URL` to its exact allow-list.
- **How to reproduce:** From the deployed client origin, issue a request and inspect the missing `Access-Control-Allow-Origin` response. Deployment was not contacted.
- **Real impact:** Without the workspace fix deployed and `CLIENT_URL` configured to the frontend origin, browsers still block hosted client API calls.
- **Minimal fix:** Applied: add the parsed `CLIENT_URL` origin to the exact CORS allow-list while retaining credentialed requests. No wildcard origin was introduced.

## 5. Authorization matrix

Legend: **Public** means route has no auth guard; **Own/assigned** means controller verifies patient ownership or assigned doctor; **403** means route-level role guard denies; **N/A** means the route is not intended for that role. This matrix is from route middleware and controller code; no role-token requests were executed.

| Endpoint group | Anonymous | PATIENT | DOCTOR | ADMIN |
|---|---|---|---|---|
| `POST /auth/register`, `POST /auth/login`, `GET /auth/google`, callback | Public | Public | Public | Public |
| `GET /auth/me`, profile PATCH routes | 401 | Own user | Own user | Own user |
| Public `/doctors`, `/doctors/:id` | Public | Public | Public | Public |
| `/doctors/profile/*` | 401 | 403 | Own profile | 403 |
| `/admin/*` | 401 | 403 | 403 | Admin |
| `GET /appointments/booked-slots` | 401 | Authenticated | Authenticated | Authenticated |
| Create/list patient appointments | 401 | Patient | 403 | 403 |
| List doctor appointments/status/complete | 401 | 403 | Assigned doctor | 403 |
| Cancel appointment | 401 | Own patient or assigned doctor | Own patient or assigned doctor | 403 |
| `GET /appointments/:id` | 401 | Own appointment | Assigned appointment | 403 |
| Create/list medical records | 401 | Patient history only | Doctor-owned records only | 403 |
| Medical record detail | 401 | Own record | Authoring doctor | 403 |
| Upload/list/read medical documents and signed URL | 401 | Owner | Assigned doctor | 403 |
| `GET /admin/appointments` | 401 | 403 | 403 | Admin metadata only |

Static IDOR review found owner checks on appointment detail, cancellation, record detail, appointment document lists, document metadata, signed URL generation, and uploads. The record list for doctors filters by that doctor's ID. Admin appointment queries select only appointment metadata and do not expose clinical notes or document content. These controls were not exercised with separate seeded identities.

## 6. Test evidence appendix

### Commands and outputs

- `npm run lint` in `client/`: **exit 0**. Oxlint reports existing React warnings (mostly state updates in effects, plus existing hook dependency/purity warnings); no lint error blocked the command.
- `npm audit --omit=dev` in `server/`: **not completed**. Registry request failed with `getaddrinfo ENOTFOUND registry.npmjs.org`; no advisory result was available.
- `npm audit --omit=dev` in `client/`: **not completed** for the same DNS/network failure.
- `npm ci`: not run. It would replace `node_modules`, which is outside this read-only audit's permitted project-file writes.
- `npm run build`: not run because it writes generated build output into the project. No test script is defined in either package manifest.
- `git diff --check`: not used as a security test; this audit did not modify source files.

### Dynamic security and end-to-end checks

Not run. A `mongod` executable and installed dependencies are present, but starting a database requires creating database files, and the brief allows writing only this report. No configured `.env` database was used, no production/shared database was contacted, and no user records or secrets were read. Therefore the authorization matrix, IDOR cases, concurrent booking behavior, invalid-input status codes, seed flow, and end-to-end flow remain **static only / not reproduced**.

### Configuration and dependency inventory

Server environment names read by code: `CLIENT_URL`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`, `CLOUD_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `JWT_EXPIRES_IN`, `JWT_SECRET`, `MONGODB_URI`, `NODE_ENV`, `PORT`, `SEED_ADMIN_PASSWORD`. No `server/.env.example` exists, so there is no example file to compare. A `server/.env` exists but was not opened; no secret values were printed.

Installed direct dependency versions from `npm ls --depth=0` (package ranges are in the manifests):

- **Server:** bcryptjs 3.0.3, cloudinary 2.11.0, cookie-parser 1.4.7, cors 2.8.6, dotenv 18.0.10, express 5.3.0, express-rate-limit 8.7.5, google-auth-library 11.3.4, helmet 8.3.0, jsonwebtoken 9.0.3, mongoose 9.13.1, multer 2.5.0, validator 13.15.35, nodemon 3.1.14.
- **Client:** React/React DOM 19.3.1, React Router 7.18.7, Vite 8.4.0, Tailwind 4.3.5, Axios 1.21.1, Google Auth Library 11.3.4, Lucide React 1.84.0, Oxlint 1.95.0, React plugin 6.3.0.
- Dependency freshness/deprecation and known advisories could not be verified because npm registry access failed. No package was labeled deprecated based only on its version string.

## 7. Things done well

- Registration restricts self-selected roles to PATIENT or DOCTOR; admin is not publicly selectable. Profile updates use allow-lists, and `passwordHash` is `select: false` and absent from auth serializers.
- Passwords use bcryptjs with 12 rounds. Login/register share a 20-request/15-minute limiter and use a generic invalid-credentials response.
- OAuth uses a random state cookie, validates the returned state, verifies the Google ID token audience and `email_verified`, handles role mismatch, and puts the app token in the URL fragment rather than the query string.
- `protect` reloads the user from MongoDB, uses the database role rather than a stale token role, and rejects deactivated/deleted users. Expired and malformed JWTs are explicitly mapped to 401.
- Role guards, profile-completion guards, and controller-level ownership checks are present across clinical endpoints. Public doctor serializers omit contact and registration fields.
- Appointment booking rejects past dates and off-boundary times. The schema declares a partial unique index on doctor/date for PENDING or APPROVED appointments, and duplicate-key errors map to 409.
- A unique appointment index exists on medical records. Record reads are limited to the patient or authoring doctor.
- Medical document uploads are limited to one file and 10 MB; extension, MIME, and magic bytes are checked; Cloudinary assets use authenticated delivery; signed links are generated after ownership checks and expire after five minutes; failed DB writes trigger orphan cleanup.
- Admin appointment retrieval explicitly selects metadata fields and omits clinical notes, records, and document contents. Production error responses are generic.

## 8. Prioritized fix plan

### Fix before demo

- **A-01 (S):** Remove the admin password fallback; require a provisioning secret and a safe environment guard. Rotate any account that may have been provisioned with the fallback.
- **A-02 (M):** Implement required HTTP/HTTPS meeting-link validation as part of doctor approval, or remove the unsupported MEETING_LINK option and README promise until it exists.
- **A-03 (S):** Clamp and validate pagination for all list endpoints.
- **A-05 (S):** Compare admin/user IDs canonically to enforce the self-deactivation guard.
- **A-06 (S):** Reject approvals after appointment time.
- **A-08 (S):** Deploy the workspace CORS change and set production `CLIENT_URL` to the frontend origin before hosting the demo.

### Fix soon

- **A-04 (S):** Make doctor `total` use the same filters as returned rows.
- **A-07 (S):** Escape and length-bound search terms; set a query time budget.
- Add `server/.env.example` with variable names and safe placeholders, plus required-secret/startup validation. Keep real secrets out of the file.
- Re-run npm advisory checks and the full client build in a writable verification environment with registry access; run the authorization and state-machine suites against a disposable MongoDB instance.

### Nice to have

- Refresh README examples to use `experienceYears`, `verificationStatus`, and current route/response behavior; remove or correct the unsupported meeting-link claims.
- Add automated integration tests for role/IDOR boundaries, status transitions, and concurrent slot booking so the static findings can be converted into repeatable regression checks.
