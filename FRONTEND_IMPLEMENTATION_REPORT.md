# NabhaCare Frontend Implementation Report

## Architecture Implemented
- **API Layer**: Single Axios instance in `client/src/lib/api.js` (`baseURL = VITE_API_URL = http://localhost:8080/api`). Service modules in `client/src/services/` (`authService.js`, `userService.js`, `doctorService.js`, `appointmentService.js`, `medicalRecordService.js`, `medicalDocumentService.js`, `adminService.js`) never repeat `/api`.
- **State & Guards**: `AuthContext.jsx` manages session initialization, login, registration, Google OAuth callback, profile completion, `updateUserProfile`, and logout. `ProtectedRoute.jsx` and `RoleBasedRoute.jsx` enforce authentication, profile completion, and role isolation.
- **Shared Components**: `StatusBadge`, `StatCard`, `PageHeader`, `LoadingState`, `EmptyState`, `ErrorState`, `ConfirmationDialog`, role-aware `Sidebar`, responsive `DashboardLayout`, and `Footer`.

## Pages Created / Updated
- **Public**: `LandingPage.jsx`, `FindDoctors.jsx`, `DoctorDetails.jsx`, `About.jsx`, `Contact.jsx`
- **Auth (preserved)**: `RoleSelect.jsx`, `RegisterPatient.jsx`, `RegisterDoctor.jsx`, `Login.jsx`, `GoogleCallback.jsx`, `CompleteProfile.jsx`
- **Patient Portal**: `Dashboard.jsx`, `Profile.jsx`, `Doctors.jsx`, `DoctorDetail.jsx`, `BookAppointment.jsx`, `Appointments.jsx`, `AppointmentDetail.jsx`, `MedicalRecords.jsx`, `MedicalRecordDetail.jsx`, `Documents.jsx`
- **Doctor Portal**: `Dashboard.jsx`, `Profile.jsx`, `Availability.jsx`, `Appointments.jsx`, `AppointmentDetail.jsx`, `Patients.jsx`, `PatientDetail.jsx`, `MedicalRecords.jsx`, `MedicalRecordDetail.jsx`, `Documents.jsx`
- **Admin Portal**: `Dashboard.jsx`, `PendingDoctors.jsx`, `Doctors.jsx`, `DoctorDetail.jsx`, `Users.jsx`, `UserDetail.jsx`, `Appointments.jsx`

## Security Controls
- Protected and role-guarded routes for `/patient/*`, `/doctor/*`, and `/admin/*`.
- No public admin registration route.
- Email, role, authProvider, and doctor registrationNumber are read-only in profile UIs and enforced server-side.
- Medical documents are accessed strictly via short-lived (300s) signed URLs from `/medical-documents/:id/access`.
- Zero duplicated `/api/` prefixes in `client/src/`.
