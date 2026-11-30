# Batch 1: Foundation

## `client/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>client</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

## `client/src/index.css`

```css
@import "tailwindcss";

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
}
```

## `client/package.json`

```json
{
  "name": "client",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "axios": "^1.21.1",
    "google-auth-library": "^11.3.4",
    "lucide-react": "^1.84.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router-dom": "^7.18.7",
    "tailwindcss": "^4.3.5"
  },
  "devDependencies": {
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "oxlint": "^1.94.0",
    "vite": "^8.4.0"
  }
}
```

## `client/src/main.jsx`

```jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

## `client/src/App.jsx`

```jsx
import React from 'react';
import { AuthProvider } from './context/AuthContext';
import AppRouter from './routes/AppRouter';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

export default App;
```

## `client/src/routes/AppRouter.jsx`

```jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/public/LandingPage';
import FindDoctors from '../pages/public/FindDoctors';
import DoctorDetails from '../pages/public/DoctorDetails';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import RoleSelect from '../pages/auth/RoleSelect';
import RegisterPatient from '../pages/auth/RegisterPatient';
import RegisterDoctor from '../pages/auth/RegisterDoctor';
import Login from '../pages/auth/Login';
import GoogleCallback from '../pages/auth/GoogleCallback';
import CompleteProfile from '../pages/auth/CompleteProfile';

import PatientDashboard from '../pages/patient/Dashboard';
import PatientProfile from '../pages/patient/Profile';
import PatientDoctors from '../pages/patient/Doctors';
import PatientDoctorDetail from '../pages/patient/DoctorDetail';
import BookAppointment from '../pages/patient/BookAppointment';
import PatientAppointments from '../pages/patient/Appointments';
import PatientAppointmentDetail from '../pages/patient/AppointmentDetail';
import PatientMedicalRecords from '../pages/patient/MedicalRecords';
import PatientMedicalRecordDetail from '../pages/patient/MedicalRecordDetail';
import PatientDocuments from '../pages/patient/Documents';

import DoctorDashboard from '../pages/doctor/Dashboard';
import DoctorProfile from '../pages/doctor/Profile';
import DoctorAvailability from '../pages/doctor/Availability';
import DoctorAppointments from '../pages/doctor/Appointments';
import DoctorAppointmentDetail from '../pages/doctor/AppointmentDetail';
import DoctorPatients from '../pages/doctor/Patients';
import DoctorPatientDetail from '../pages/doctor/PatientDetail';
import DoctorMedicalRecords from '../pages/doctor/MedicalRecords';
import DoctorMedicalRecordDetail from '../pages/doctor/MedicalRecordDetail';
import DoctorDocuments from '../pages/doctor/Documents';

import AdminDashboard from '../pages/admin/Dashboard';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminPendingDoctors from '../pages/admin/PendingDoctors';
import AdminDoctors from '../pages/admin/Doctors';
import AdminDoctorDetail from '../pages/admin/DoctorDetail';
import AdminUsers from '../pages/admin/Users';
import AdminUserDetail from '../pages/admin/UserDetail';
import AdminAppointments from '../pages/admin/Appointments';

import ProtectedRoute from '../components/ProtectedRoute';
import RoleBasedRoute from '../components/RoleBasedRoute';
import { getDashboardPath, useAuth } from '../context/AuthContext';

function DashboardRedirect() {
  const { role, isProfileComplete } = useAuth();
  if (!isProfileComplete) {
    return <Navigate to="/complete-profile" replace />;
  }
  return <Navigate to={getDashboardPath(role)} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/find-doctors" element={<FindDoctors />} />
      <Route path="/doctors/:id" element={<DoctorDetails />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Authentication routes */}
      <Route path="/register" element={<RoleSelect />} />
      <Route path="/register/patient" element={<RegisterPatient />} />
      <Route path="/register/doctor" element={<RegisterDoctor />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/auth/callback" element={<GoogleCallback />} />

      {/* Authenticated route that does not require completed profile */}
      <Route element={<ProtectedRoute requireComplete={false} />}>
        <Route path="/complete-profile" element={<CompleteProfile />} />
      </Route>

      {/* Protected & profile-complete routes */}
      <Route element={<ProtectedRoute requireComplete={true} />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* Patient Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['PATIENT']} />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/doctors" element={<PatientDoctors />} />
          <Route path="/patient/doctors/:id" element={<PatientDoctorDetail />} />
          <Route path="/patient/book-appointment" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/appointments/:id" element={<PatientAppointmentDetail />} />
          <Route path="/patient/medical-records" element={<PatientMedicalRecords />} />
          <Route path="/patient/medical-records/:id" element={<PatientMedicalRecordDetail />} />
          <Route path="/patient/documents" element={<PatientDocuments />} />
        </Route>

        {/* Doctor Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['DOCTOR']} />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/profile" element={<DoctorProfile />} />
          <Route path="/doctor/availability" element={<DoctorAvailability />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/appointments/:id" element={<DoctorAppointmentDetail />} />
          <Route path="/doctor/patients" element={<DoctorPatients />} />
          <Route path="/doctor/patients/:id" element={<DoctorPatientDetail />} />
          <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
          <Route path="/doctor/medical-records/:id" element={<DoctorMedicalRecordDetail />} />
          <Route path="/doctor/documents" element={<DoctorDocuments />} />
        </Route>

        {/* Admin Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/doctors/pending" element={<AdminPendingDoctors />} />
          <Route path="/admin/doctors/:id" element={<AdminDoctorDetail />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/users/:id" element={<AdminUserDetail />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
```

## `client/src/components/layout/Header.jsx`

```jsx
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, isProfileComplete, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/find-doctors', label: 'Find Doctors' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' },
  ];

  const dashboardTarget = isProfileComplete
    ? getDashboardPath(user?.role)
    : '/complete-profile';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/', { replace: true });
  };

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center space-x-2">
          <svg
            className="h-8 w-8 text-blue-700"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 0C5.373 0 0 5.373 0 12c0 4.717 2.815 8.757 6.905 10.595L12 24l5.095-1.405C21.185 20.757 24 16.717 24 12 24 5.373 18.627 0 12 0z" />
          </svg>
          <span className="font-semibold text-xl text-blue-700">NabhaCare</span>
        </Link>

        {/* Desktop menu */}
        <nav className="hidden md:flex space-x-4 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-slate-600 hover:text-blue-600 transition"
            >
              {link.label}
            </Link>
          ))}

          {isAuthenticated ? (
            <>
              <Link
                to={dashboardTarget}
                className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 inline-flex items-center space-x-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-100 transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="ml-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 rounded-md hover:bg-slate-100"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="md:hidden bg-white border-t border-slate-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-100"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardTarget}
                  className="block w-full text-center px-3 py-2 mt-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full text-center px-3 py-2 mt-1 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block w-full text-center px-3 py-2 mt-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block w-full text-center px-3 py-2 mt-1 bg-teal-600 text-white rounded-md hover:bg-teal-700"
                  onClick={() => setOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
```

## `client/src/components/layout/Footer.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-sm text-slate-600">
        <div>
          <h3 className="font-semibold text-slate-800 mb-2">NabhaCare</h3>
          <p className="text-slate-500">
            Improving access to organized healthcare for Nabha and surrounding rural communities.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Patients</h4>
          <ul className="space-y-1.5">
            <li><Link to="/find-doctors" className="hover:text-blue-600 transition">Find Doctors</Link></li>
            <li><Link to="/register/patient" className="hover:text-blue-600 transition">Patient Registration</Link></li>
            <li><Link to="/login" className="hover:text-blue-600 transition">Patient Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Doctors</h4>
          <ul className="space-y-1.5">
            <li><Link to="/register/doctor" className="hover:text-blue-600 transition">Join as a Doctor</Link></li>
            <li><Link to="/login" className="hover:text-blue-600 transition">Doctor Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Platform</h4>
          <ul className="space-y-1.5">
            <li><Link to="/about" className="hover:text-blue-600 transition">About NabhaCare</Link></li>
            <li><Link to="/contact" className="hover:text-blue-600 transition">Contact & Support</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
```

## Assets

### `client/public/`

- `favicon.svg`
- `icons.svg`

### `client/src/assets/`

- `hero.png`
- `react.svg`
- `vite.svg`
