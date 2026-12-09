# NabhaCare API Contract Inventory

Base URL: `VITE_API_URL=http://localhost:8080/api` (Axios `baseURL` includes `/api`). All client service paths omit `/api`.

## Authentication (`/auth`)
- `POST /auth/register` — Public (PATIENT / DOCTOR)
- `POST /auth/login` — Public (LOCAL accounts)
- `GET /auth/google?role=PATIENT|DOCTOR` — Public OAuth initiation (302)
- `GET /auth/google/callback` — OAuth callback -> `${CLIENT_URL}/auth/callback#token=...&next=...`
- `GET /auth/me` — Protected (`protect`); returns `{ success, user }` including `dateOfBirth`, `gender`, `address`, `profileImage`
- `PATCH /auth/complete-profile` — Protected (`protect`); GOOGLE incomplete profiles only
- `PATCH /auth/profile` — **Added**; Protected (`protect`, `requireCompleteProfile`); updates allowlisted fields (`name`, `phone`, `dateOfBirth`, `gender`, `address`)

## Doctors (`/doctors`)
- `GET /doctors` — Public verified & available doctor directory (`search`, `specialization`, `sortBy`, `order`, `page`, `limit`)
- `GET /doctors/:id` — Public verified & available doctor details
- `GET /doctors/profile/me` — Protected (`DOCTOR`); returns private doctor profile (`registrationNumber`, `verificationStatus`, `rejectionReason`, `isAvailable`, etc.)
- `PATCH /doctors/profile` — Protected (`DOCTOR`); updates allowlisted doctor fields (resets `VERIFIED` to `PENDING` if `specialization`/`qualification` changes)

## Appointments (`/appointments`)
- `GET /appointments/booked-slots?doctorId=...&date=YYYY-MM-DD` — **Added**; Protected; returns ISO timestamps of active (`PENDING`/`APPROVED`) slots
- `POST /appointments` — Protected (`PATIENT`); 30-min boundary UTC slot, future date, `reason` (3-500 chars), `consultationMode` (`PHONE` | `MEETING_LINK`)
- `GET /appointments/my` — Protected (`PATIENT`)
- `GET /appointments/doctor` — Protected (`DOCTOR`)
- `GET /appointments/:id` — Protected (`PATIENT` owner or assigned `DOCTOR`)
- `PATCH /appointments/:id/status` — Protected (`DOCTOR`); `PENDING -> APPROVED | REJECTED`
- `PATCH /appointments/:id/complete` — Protected (`DOCTOR`); `APPROVED -> COMPLETED`
- `PATCH /appointments/:id/cancel` — Protected (`PATIENT` | `DOCTOR`); `PENDING | APPROVED -> CANCELLED` with `reason` (min 5 chars)

## Medical Records (`/medical-records`)
- `POST /medical-records` — Protected (`DOCTOR`); for `APPROVED`/`COMPLETED` appointment owned by doctor
- `GET /medical-records/my` — Protected (`PATIENT`)
- `GET /medical-records/doctor/my` — Protected (`DOCTOR`)
- `GET /medical-records/patient/:patientId` — Protected (`DOCTOR`)
- `GET /medical-records/:id` — Protected (`PATIENT` owner or authoring `DOCTOR`)

## Medical Documents (`/medical-documents`)
- `POST /medical-documents/upload` — Protected (`PATIENT` | `DOCTOR`); multipart `file` (JPG/JPEG/PNG/PDF <= 10MB), `appointmentId`, `documentType`
- `GET /medical-documents/my` — Protected (`PATIENT`)
- `GET /medical-documents/doctor/my` — Protected (`DOCTOR`)
- `GET /medical-documents/appointment/:appointmentId` — Protected (`PATIENT` | `DOCTOR`)
- `GET /medical-documents/:id` — Protected (`PATIENT` | `DOCTOR`)
- `GET /medical-documents/:id/access?download=true|false` — Protected (`PATIENT` | `DOCTOR`); returns short-lived (300s) signed Cloudinary URL

## Admin (`/admin`)
- `GET /admin/stats` — **Added**; Protected (`ADMIN`); real counts from `User`, `Doctor`, `Appointment`
- `GET /admin/doctors` — **Added**; Protected (`ADMIN`); all doctors with `verificationStatus` & `search`
- `GET /admin/doctors/pending` — Protected (`ADMIN`)
- `GET /admin/doctors/:id` — **Added**; Protected (`ADMIN`)
- `PATCH /admin/doctors/:id/verify` — Protected (`ADMIN`)
- `PATCH /admin/doctors/:id/reject` — Protected (`ADMIN`); requires `reason` (min 5 chars)
- `PATCH /admin/doctors/:id/status` — Protected (`ADMIN`); toggles `isAvailable`
- `GET /admin/users` — Protected (`ADMIN`)
- `GET /admin/users/:id` — **Added**; Protected (`ADMIN`)
- `PATCH /admin/users/:id/status` — Protected (`ADMIN`); toggles `isActive` (blocks self-deactivation)
- `GET /admin/appointments` — **Added**; Protected (`ADMIN`); excludes clinical notes/records

## Frontend routes and API wiring

The React Router configuration is in `client/src/routes/AppRouter.jsx`. All listed client paths are relative to the frontend origin; authenticated route groups are protected by session and role guards. Client API requests use the services in `client/src/services/` and omit `/api` because Axios `baseURL` already includes it.

| Frontend path(s) | Access | API services |
|---|---|---|
| `/`, `/find-doctors`, `/doctors/:id`, `/about`, `/contact` | Public | Public directory/detail use `doctorService` (`GET /doctors`, `GET /doctors/:id`) |
| `/register`, `/register/patient`, `/register/doctor`, `/login`, `/admin/login`, `/auth/callback` | Public | `authService` (`POST /auth/register`, `POST /auth/login`, Google OAuth, `GET /auth/me`) |
| `/complete-profile` | Signed in; incomplete profile allowed | `PATCH /auth/complete-profile` |
| `/dashboard` | Signed in; redirects by role | No direct API call |
| `/patient/dashboard`, `/patient/profile`, `/patient/doctors`, `/patient/doctors/:id`, `/patient/book-appointment`, `/patient/appointments`, `/patient/appointments/:id`, `/patient/medical-records`, `/patient/medical-records/:id`, `/patient/documents` | `PATIENT` | `authService`, `userService`, `doctorService`, `appointmentService`, `medicalRecordService`, `medicalDocumentService` |
| `/doctor/dashboard`, `/doctor/profile`, `/doctor/availability`, `/doctor/appointments`, `/doctor/appointments/:id`, `/doctor/patients`, `/doctor/patients/:id`, `/doctor/medical-records`, `/doctor/medical-records/:id`, `/doctor/documents` | `DOCTOR` | `doctorService`, `appointmentService`, `medicalRecordService`, `medicalDocumentService` |
| `/admin/dashboard`, `/admin/doctors`, `/admin/doctors/pending`, `/admin/doctors/:id`, `/admin/users`, `/admin/users/:id`, `/admin/appointments` | `ADMIN` | `adminService` |
| `*` | Public fallback to `/` | No direct API call |

The shared navigation exposes public pages, registration, sign-in, and Patient/Doctor Google OAuth. `Login.jsx` honors a `redirect` query path or the protected route's saved path. OAuth keeps that destination in session storage, then `GoogleCallback.jsx` accepts only same-origin app paths and sends incomplete profiles to `/complete-profile`.

Profile completion is required only for incomplete Google sign-ups. Local accounts collect their required details during registration; the server and client treat LOCAL accounts as complete, including legacy rows with a false database default, so later logins go directly to the dashboard.

The Vercel SPA rewrite in `client/vercel.json` serves `index.html` for direct requests to nested React routes, including `/auth/callback` and role-specific dashboards, so a refresh or OAuth return URL reaches React Router.

The API allows credentialed browser requests from the two local development origins and the exact origin parsed from server `CLIENT_URL`. Set `CLIENT_URL` to the deployed frontend origin for hosted login, profile fetches, and Google OAuth callback requests.
