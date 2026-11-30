# NabhaCare — Frontend Redesign Edit Sheet

Use this file to customize the design direction, preferences, file batches, and per-page notes before running the redesign.

---

## 1. Visual Direction & Design Tokens (Editable)

- **Theme:** Forest & Sage editorial style + clinical-trust UX
- **Palette:**
  - Forest: `#01472e`
  - Sage: `#ccd5ae`
  - Olive: `#e9edc9`
  - Cream: `#fefae0`
  - Moss: `#a3b18a`
- **Typography:**
  - Display headings: `Anton`
  - UI / Uppercase tracked labels / Body: `Inter`
- **Radii:** `5rem` / `2.5rem` (large sections/cards)
- **Effects & Motion:**
  - Noise overlay: `enabled`
  - Reveal easing: `cubic-bezier(0.16, 1, 0.3, 1)`
- **Icons:** `lucide-react`

---

## 2. Project Preferences (Fill in or edit below)

- **Brand name / Logo status:**
  - Text + Lucide `Stethoscope` icon (or replace with custom image logo path: `________`)
- **Hero style:**
  - [ ] Include Meridian-style hero dashboard mockup
  - [x] Use NabhaCare-specific content (`hero.png` / clinical overview)
- **Pages excluded from redesign:**
  - None (or list routes to skip: `________`)
- **Additional notes / constraints:**
  - Preserve existing API contracts (`VITE_API_URL=http://localhost:8080/api`, no duplicate `/api/` prefixes).
  - Preserve AuthContext, ProtectedRoute, RoleBasedRoute, and Google OAuth flow.

---

## 3. File Batches (Verified Repository Paths)

### Batch 1: Foundation
- [ ] `client/index.html`
- [ ] `client/src/index.css` (Tailwind v4 `@import "tailwindcss";` / `@theme` block)
- [ ] `client/package.json`
- [ ] `client/src/main.jsx`
- [ ] `client/src/App.jsx`
- [ ] `client/src/routes/AppRouter.jsx`
- [ ] `client/src/components/layout/Header.jsx`
- [ ] `client/src/components/layout/Footer.jsx`
- [ ] Assets:
  - `client/public/`: `favicon.svg`, `icons.svg`
  - `client/src/assets/`: `hero.png`, `react.svg`, `vite.svg`

### Batch 2: Public Pages (P0)
- [ ] `client/src/pages/public/LandingPage.jsx`
- [ ] `client/src/pages/public/FindDoctors.jsx`
- [ ] `client/src/pages/public/DoctorDetails.jsx`
- [ ] `client/src/pages/public/About.jsx`
- [ ] `client/src/pages/public/Contact.jsx`

### Batch 3: Auth Pages
- [ ] `client/src/pages/auth/Login.jsx`
- [ ] `client/src/pages/auth/RegisterPatient.jsx`
- [ ] `client/src/pages/auth/RegisterDoctor.jsx`
- [ ] `client/src/pages/auth/RoleSelect.jsx`
- [ ] `client/src/pages/auth/CompleteProfile.jsx`
- [ ] `client/src/pages/auth/GoogleCallback.jsx`

### Batch 4: Patient Portal (P0 & P1)
- [ ] `client/src/pages/patient/Dashboard.jsx`
- [ ] `client/src/pages/patient/Doctors.jsx`
- [ ] `client/src/pages/patient/DoctorDetail.jsx`
- [ ] `client/src/pages/patient/BookAppointment.jsx`
- [ ] `client/src/pages/patient/Appointments.jsx`
- [ ] `client/src/pages/patient/AppointmentDetail.jsx`
- [ ] `client/src/pages/patient/Documents.jsx`
- [ ] `client/src/pages/patient/MedicalRecords.jsx`
- [ ] `client/src/pages/patient/MedicalRecordDetail.jsx`
- [ ] `client/src/pages/patient/Profile.jsx`

### Batch 5: Doctor Portal (P0 & P1)
- [ ] `client/src/pages/doctor/Dashboard.jsx`
- [ ] `client/src/pages/doctor/Appointments.jsx`
- [ ] `client/src/pages/doctor/AppointmentDetail.jsx`
- [ ] `client/src/pages/doctor/Documents.jsx`
- [ ] `client/src/pages/doctor/MedicalRecords.jsx`
- [ ] `client/src/pages/doctor/MedicalRecordDetail.jsx`
- [ ] `client/src/pages/doctor/Patients.jsx`
- [ ] `client/src/pages/doctor/PatientDetail.jsx`
- [ ] `client/src/pages/doctor/Availability.jsx`
- [ ] `client/src/pages/doctor/Profile.jsx`

### Batch 6: Admin Portal (P1 & P2)
- [ ] `client/src/pages/admin/Dashboard.jsx`
- [ ] `client/src/pages/admin/PendingDoctors.jsx`
- [ ] `client/src/pages/admin/DoctorDetail.jsx`
- [ ] `client/src/pages/admin/Doctors.jsx`
- [ ] `client/src/pages/admin/Users.jsx`
- [ ] `client/src/pages/admin/UserDetail.jsx`
- [ ] `client/src/pages/admin/Appointments.jsx`
- [ ] `client/src/pages/admin/AdminLogin.jsx`

### Batch 7: Shared Components, Context & Services
- [ ] `client/src/components/dashboard/DashboardLayout.jsx`
- [ ] `client/src/components/dashboard/Sidebar.jsx`
- [ ] `client/src/components/ProtectedRoute.jsx`
- [ ] `client/src/components/RoleBasedRoute.jsx`
- [ ] `client/src/components/common/StatusBadge.jsx`
- [ ] `client/src/components/common/LoadingState.jsx`
- [ ] `client/src/components/common/EmptyState.jsx`
- [ ] `client/src/components/common/ErrorState.jsx`
- [ ] `client/src/components/common/ConfirmationDialog.jsx`
- [ ] `client/src/components/common/StatCard.jsx`
- [ ] `client/src/components/common/PageHeader.jsx`
- [ ] `client/src/context/AuthContext.jsx`
- [ ] `client/src/lib/api.js`
- [ ] `client/src/services/` (`authService.js`, `userService.js`, `doctorService.js`, `appointmentService.js`, `medicalRecordService.js`, `medicalDocumentService.js`, `adminService.js`)

---

## 4. Custom Edits / Per-Page Notes

*(Add any page-specific overrides or copy changes below)*

- `LandingPage.jsx`: 
- `BookAppointment.jsx`: 
- `FindDoctors.jsx`: 
- `Dashboard.jsx` (Patient): 
