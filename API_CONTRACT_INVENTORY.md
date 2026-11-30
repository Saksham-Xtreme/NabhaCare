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
