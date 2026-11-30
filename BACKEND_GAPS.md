# NabhaCare Backend Gaps & Resolutions

## Resolved Gaps (Implemented Securely in Backend)
1. **Authenticated Self-Profile Update & Full Profile Fields (`GET /api/auth/me`, `PATCH /api/auth/profile`)**
   - Gap: `PATCH /api/auth/complete-profile` rejected `LOCAL` users and already-completed `GOOGLE` users, and `GET /api/auth/me` omitted `dateOfBirth`, `gender`, `address`, and `profileImage`.
   - Resolution: Updated `formatUserResponse` in `server/src/controllers/auth.controller.js` and added `PATCH /api/auth/profile` with strict field allowlisting and rejection of privileged fields (`role`, `email`, `authProvider`, `passwordHash`, `googleId`, `isActive`, `isProfileComplete`).
2. **Mongoose 9 `.execPopulate()` Runtime Bug (`server/src/controllers/appointment.controller.js`)**
   - Gap: 4 calls to `.execPopulate()` (removed in Mongoose 6+) would throw `TypeError` on appointment creation, status updates, cancellation, and completion under Mongoose `^9.13.1`.
   - Resolution: Replaced with `await doc.populate([...])`.
3. **Booked Slots Lookup (`GET /api/appointments/booked-slots`)**
   - Gap: No endpoint existed for patients to check which 30-minute slots were already taken for a doctor on a given date without exposing patient PII.
   - Resolution: Added `getBookedSlots` returning only ISO timestamps for active (`PENDING`/`APPROVED`) slots.
4. **Medical Record Populate & Doctor Ownership Check (`server/src/controllers/medicalRecord.controller.js`)**
   - Gap: `populate('doctor', 'name specialization')` failed because `name` lives on `doctor.user`; `populate('appointment', 'date mode')` used wrong field names (`appointmentDate`, `consultationMode`); `getMedicalRecordById` compared `record.doctor` (Doctor `_id`) against `req.user.id` (User `_id`).
   - Resolution: Fixed nested population, field names, and doctor `_id` lookup.
5. **Doctor Private Profile & Route Ordering (`server/src/controllers/doctor.controller.js`, `doctor.routes.js`)**
   - Gap: `getMyProfile` hid `registrationNumber`, `verificationStatus`, and `rejectionReason`; `/profile/me` was declared after `/:id`.
   - Resolution: Added `formatDoctorPrivate` and reordered routes.
6. **Admin Dashboard & Monitoring Endpoints (`server/src/controllers/admin.controller.js`, `admin.routes.js`)**
   - Gap: Admin lacked `/stats`, `/doctors` (all), `/doctors/:id`, `/users/:id`, and `/appointments`.
   - Resolution: Implemented all 5 endpoints behind `protect`, `requireCompleteProfile`, and `authorizeRoles('ADMIN')`, excluding clinical medical records from `/admin/appointments`.

## Remaining Unsupported Features (Documented Honestly)
1. **Public Contact Form Email Dispatch (`/contact`)**: No backend email/ticket endpoint exists. `Contact.jsx` performs client-side validation and explicitly informs the user that automated email dispatch is not configured.
2. **Profile Image Upload**: `User.js` has `profileImage` schema fields, but no profile-image upload endpoint exists. The frontend displays `profileImage.secureUrl` if present and initials avatar otherwise.
