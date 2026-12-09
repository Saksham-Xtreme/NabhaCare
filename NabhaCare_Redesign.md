# NabhaCare Redesign

# Batch 3: Auth Pages

## `client/src/pages/auth/Login.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl } from '../../services/authService';

const OAUTH_ERROR_MESSAGES = {
  google_cancelled: 'Google sign-in was cancelled.',
  invalid_oauth_state: 'Google authentication session expired. Please try again.',
  account_inactive: 'Your account is inactive. Please contact support.',
  role_mismatch: 'This Google account is already registered under a different role.',
  google_account_conflict: 'An account conflict occurred with this Google email.',
  google_auth_failed: 'Google authentication failed. Please try again.',
};

export default function Login() {
  const { login, isAuthenticated, user, isProfileComplete } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const oauthErrorCode = searchParams.get('error');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    oauthErrorCode ? OAUTH_ERROR_MESSAGES[oauthErrorCode] || 'Authentication failed.' : ''
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (!isProfileComplete) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(getDashboardPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, isProfileComplete, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (!res.user.isProfileComplete) {
        navigate('/complete-profile', { replace: true });
        return;
      }
      const fromPath = location.state?.from?.pathname;
      navigate(fromPath || getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Sign in to NabhaCare</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your consultations, records, and medical documents.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider text-center mb-3">
              Or continue with Google
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={getGoogleAuthUrl('PATIENT')}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Patient)
              </a>
              <a
                href={getGoogleAuthUrl('DOCTOR')}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Doctor)
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to NabhaCare?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/RegisterPatient.jsx`

```jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl } from '../../services/authService';

const TODAY_ISO = new Date().toISOString().split('T')[0];

export default function RegisterPatient() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: 'PREFER_NOT_TO_SAY',
    dateOfBirth: '',
    village: '',
    district: '',
    pincode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Enter a valid email address.';
    }
    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.';
    }
    if (form.password.length < 8) {
      return 'Password must contain at least 8 characters.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    if (form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim())) {
      return 'PIN code must be 6 digits.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        role: 'PATIENT',
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        gender: form.gender,
      };
      if (form.dateOfBirth) {
        payload.dateOfBirth = form.dateOfBirth;
      }
      if (form.village.trim() || form.district.trim() || form.pincode.trim()) {
        payload.address = {
          village: form.village.trim(),
          district: form.district.trim(),
          pincode: form.pincode.trim(),
        };
      }

      const res = await register(payload);
      navigate(getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <Link
            to="/register"
            className="inline-flex items-center space-x-1 text-sm text-slate-600 hover:text-blue-600 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Change role</span>
          </Link>

          <h1 className="text-2xl font-bold text-slate-900">Patient Registration</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create your NabhaCare patient account.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  max={TODAY_ISO}
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Village / Town
                </label>
                <input
                  type="text"
                  name="village"
                  value={form.village}
                  onChange={handleChange}
                  placeholder="Nabha"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  District
                </label>
                <input
                  type="text"
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="Patiala"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="147201"
                  maxLength={6}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create Patient Account'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-200">
            <a
              href={getGoogleAuthUrl('PATIENT')}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
            >
              Continue with Google as Patient
            </a>
          </div>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/RegisterDoctor.jsx`

```jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl } from '../../services/authService';

export default function RegisterDoctor() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialization: '',
    qualification: '',
    registrationNumber: '',
    experienceYears: '',
    consultationFee: '0',
    languages: 'Punjabi, Hindi',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (form.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Enter a valid email address.';
    }
    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.';
    }
    if (form.password.length < 8) {
      return 'Password must contain at least 8 characters.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    if (!form.specialization.trim()) return 'Specialization is required.';
    if (!form.qualification.trim()) return 'Qualification is required.';
    if (!form.registrationNumber.trim()) return 'Medical registration number is required.';
    const exp = Number(form.experienceYears);
    if (form.experienceYears === '' || Number.isNaN(exp) || exp < 0 || exp > 70) {
      return 'Experience years must be between 0 and 70.';
    }
    const fee = Number(form.consultationFee);
    if (form.consultationFee !== '' && (Number.isNaN(fee) || fee < 0)) {
      return 'Consultation fee must be 0 or greater.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const parsedLanguages = form.languages
        .split(',')
        .map((lang) => lang.trim())
        .filter(Boolean);

      const payload = {
        role: 'DOCTOR',
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        specialization: form.specialization.trim(),
        qualification: form.qualification.trim(),
        registrationNumber: form.registrationNumber.trim(),
        experienceYears: Number(form.experienceYears),
        consultationFee: form.consultationFee === '' ? 0 : Number(form.consultationFee),
        languages: parsedLanguages.length > 0 ? parsedLanguages : ['Punjabi', 'Hindi'],
        bio: form.bio.trim(),
      };

      const res = await register(payload);
      navigate(getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-2xl w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <Link
            to="/register"
            className="inline-flex items-center space-x-1 text-sm text-slate-600 hover:text-blue-600 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Change role</span>
          </Link>

          <h1 className="text-2xl font-bold text-slate-900">Doctor Registration</h1>
          <p className="mt-1 text-sm text-slate-600">
            Register your medical profile. Accounts undergo admin verification before going live.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Dr. Harpreet Singh"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="doctor@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200">
              <h2 className="text-sm font-semibold text-slate-800 mb-3">
                Professional Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Specialization *
                  </label>
                  <input
                    type="text"
                    name="specialization"
                    required
                    maxLength={100}
                    value={form.specialization}
                    onChange={handleChange}
                    placeholder="General Medicine"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Qualification *
                  </label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    maxLength={150}
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="MBBS, MD"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Medical Registration Number *
                  </label>
                  <input
                    type="text"
                    name="registrationNumber"
                    required
                    maxLength={50}
                    value={form.registrationNumber}
                    onChange={handleChange}
                    placeholder="PMC-12345"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    name="experienceYears"
                    required
                    min={0}
                    max={70}
                    value={form.experienceYears}
                    onChange={handleChange}
                    placeholder="5"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Consultation Fee (INR)
                  </label>
                  <input
                    type="number"
                    name="consultationFee"
                    min={0}
                    value={form.consultationFee}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="languages"
                    value={form.languages}
                    onChange={handleChange}
                    placeholder="Punjabi, Hindi, English"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Short Bio
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  maxLength={500}
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Brief overview of your clinical experience..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create Doctor Account'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-200">
            <a
              href={getGoogleAuthUrl('DOCTOR')}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
            >
              Continue with Google as Doctor
            </a>
          </div>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/RoleSelect.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { User, Stethoscope, ArrowRight } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getGoogleAuthUrl } from '../../services/authService';

export default function RoleSelect() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-3xl w-full">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900">Join NabhaCare</h1>
            <p className="mt-2 text-slate-600">
              Select how you would like to register on the platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                  <User className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900">I am a Patient</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Book consultations with verified doctors, view your prescriptions, and manage medical records securely.
                </p>
              </div>
              <div className="mt-6 space-y-3">
                <Link
                  to="/register/patient"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                >
                  <span>Register as Patient</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={getGoogleAuthUrl('PATIENT')}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
                >
                  Continue with Google as Patient
                </a>
              </div>
            </div>

            {/* Doctor Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                  <Stethoscope className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900">I am a Doctor</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Provide online and in-clinic consultations, write clinical notes, and support patients in Nabha.
                </p>
              </div>
              <div className="mt-6 space-y-3">
                <Link
                  to="/register/doctor"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition"
                >
                  <span>Register as Doctor</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={getGoogleAuthUrl('DOCTOR')}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
                >
                  Continue with Google as Doctor
                </a>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/CompleteProfile.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

const TODAY_ISO = new Date().toISOString().split('T')[0];

export default function CompleteProfile() {
  const { user, isProfileComplete, completeProfile, logout } = useAuth();
  const navigate = useNavigate();

  const isDoctor = user?.role === 'DOCTOR';

  const [form, setForm] = useState({
    phone: '',
    dateOfBirth: '',
    gender: 'PREFER_NOT_TO_SAY',
    village: '',
    district: '',
    pincode: '',
    specialization: '',
    qualification: '',
    registrationNumber: '',
    experienceYears: '',
    consultationFee: '0',
    languages: 'Punjabi, Hindi',
    bio: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && isProfileComplete) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [user, isProfileComplete, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.';
    }
    if (!form.dateOfBirth) {
      return 'Date of birth is required.';
    }
    if (!form.gender) {
      return 'Gender is required.';
    }
    if (!form.village.trim() || !form.district.trim()) {
      return 'Village/Town and District are required.';
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      return 'Enter a valid 6-digit PIN code.';
    }
    if (isDoctor) {
      if (!form.specialization.trim()) return 'Specialization is required.';
      if (!form.qualification.trim()) return 'Qualification is required.';
      if (!form.registrationNumber.trim()) return 'Medical registration number is required.';
      const exp = Number(form.experienceYears);
      if (form.experienceYears === '' || Number.isNaN(exp) || exp < 0 || exp > 70) {
        return 'Experience years must be between 0 and 70.';
      }
      const fee = Number(form.consultationFee);
      if (form.consultationFee !== '' && (Number.isNaN(fee) || fee < 0)) {
        return 'Consultation fee must be 0 or greater.';
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        address: {
          village: form.village.trim(),
          district: form.district.trim(),
          pincode: form.pincode.trim(),
        },
      };

      if (isDoctor) {
        const parsedLanguages = form.languages
          .split(',')
          .map((lang) => lang.trim())
          .filter(Boolean);

        payload.specialization = form.specialization.trim();
        payload.qualification = form.qualification.trim();
        payload.registrationNumber = form.registrationNumber.trim();
        payload.experienceYears = Number(form.experienceYears);
        payload.consultationFee =
          form.consultationFee === '' ? 0 : Number(form.consultationFee);
        payload.languages =
          parsedLanguages.length > 0 ? parsedLanguages : ['Punjabi', 'Hindi'];
        payload.bio = form.bio.trim();
      }

      const res = await completeProfile(payload);
      navigate(getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not complete profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Complete Your Profile</h1>
              <p className="mt-1 text-sm text-slate-600">
                Signed in as <span className="font-medium">{user?.email}</span> ({user?.role}).
                Please provide the required details to continue.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
              className="text-xs font-medium text-slate-600 hover:text-red-600 underline shrink-0 cursor-pointer"
            >
              Sign out
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  required
                  max={TODAY_ISO}
                  value={form.dateOfBirth}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Gender *
              </label>
              <select
                name="gender"
                required
                value={form.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Village / Town *
                </label>
                <input
                  type="text"
                  name="village"
                  required
                  value={form.village}
                  onChange={handleChange}
                  placeholder="Nabha"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  District *
                </label>
                <input
                  type="text"
                  name="district"
                  required
                  value={form.district}
                  onChange={handleChange}
                  placeholder="Patiala"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="147201"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {isDoctor && (
              <div className="pt-3 border-t border-slate-200 space-y-4">
                <h2 className="text-sm font-semibold text-slate-800">
                  Doctor Professional Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Specialization *
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      required
                      value={form.specialization}
                      onChange={handleChange}
                      placeholder="General Medicine"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Qualification *
                    </label>
                    <input
                      type="text"
                      name="qualification"
                      required
                      value={form.qualification}
                      onChange={handleChange}
                      placeholder="MBBS, MD"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Registration Number *
                    </label>
                    <input
                      type="text"
                      name="registrationNumber"
                      required
                      value={form.registrationNumber}
                      onChange={handleChange}
                      placeholder="PMC-12345"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Experience (Years) *
                    </label>
                    <input
                      type="number"
                      name="experienceYears"
                      required
                      min={0}
                      max={70}
                      value={form.experienceYears}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Consultation Fee (INR)
                    </label>
                    <input
                      type="number"
                      name="consultationFee"
                      min={0}
                      value={form.consultationFee}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Languages (comma-separated)
                    </label>
                    <input
                      type="text"
                      name="languages"
                      value={form.languages}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Bio
                  </label>
                  <textarea
                    name="bio"
                    rows={3}
                    maxLength={500}
                    value={form.bio}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Saving profile...' : 'Save and Continue'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/GoogleCallback.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function GoogleCallback() {
  const { handleOAuthCallback } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const processCallback = async () => {
      const hash = window.location.hash.replace(/^#/, '');
      const params = new URLSearchParams(hash);
      const token = params.get('token');
      const nextPath = params.get('next');

      // Remove sensitive token from URL fragment immediately
      window.history.replaceState(null, '', window.location.pathname);

      if (!token) {
        if (active) {
          navigate('/login?error=google_auth_failed', { replace: true });
        }
        return;
      }

      try {
        const user = await handleOAuthCallback(token);
        if (!active) return;

        if (!user?.isProfileComplete || nextPath === '/complete-profile') {
          navigate('/complete-profile', { replace: true });
          return;
        }

        navigate(getDashboardPath(user.role), { replace: true });
      } catch {
        if (active) {
          setError('Could not complete Google sign-in.');
          navigate('/login?error=google_auth_failed', { replace: true });
        }
      }
    };

    processCallback();
    return () => {
      active = false;
    };
  }, [handleOAuthCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center max-w-sm w-full">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h1 className="text-lg font-semibold text-slate-900">
          {error ? 'Redirecting...' : 'Completing Google Sign-In'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Please wait while we verify your session.
        </p>
      </div>
    </div>
  );
}
```

# Batch 4: Patient Portal (P0 & P1)

## `client/src/pages/patient/Dashboard.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  CheckCircle2,
  FileText,
  FileSearch,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getMyAppointments } from '../../services/appointmentService';
import { getPatientRecords } from '../../services/medicalRecordService';
import { getMyDocuments } from '../../services/medicalDocumentService';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [counts, setCounts] = useState({ total: 0, upcoming: 0, pending: 0, completed: 0 });

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, recRes, docRes] = await Promise.all([
        getMyAppointments({ limit: 50 }),
        getPatientRecords({ limit: 5 }),
        getMyDocuments({ limit: 5 }),
      ]);
      const appts = apptRes.data || [];
      const now = new Date();
      setAppointments(appts.slice(0, 5));
      setRecords(recRes.data || []);
      setDocuments(docRes.data || []);
      setCounts({
        total: apptRes.total ?? appts.length,
        upcoming: appts.filter(
          (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
        ).length,
        pending: appts.filter((a) => a.status === 'PENDING').length,
        completed: appts.filter((a) => a.status === 'COMPLETED').length,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Patient'}`}
      subtitle="Manage your consultations, medical records, and uploaded health documents."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {loading && <LoadingState variant="cards" message="Loading your health overview..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Clickable Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Appointments"
              value={counts.total}
              subtitle="View all history"
              icon={CalendarCheck}
              to="/patient/appointments"
              tone="blue"
            />
            <StatCard
              title="Upcoming"
              value={counts.upcoming}
              subtitle="Scheduled consultations"
              icon={Clock}
              to="/patient/appointments?filter=upcoming"
              tone="teal"
            />
            <StatCard
              title="Pending Approval"
              value={counts.pending}
              subtitle="Awaiting doctor review"
              icon={Clock}
              to="/patient/appointments?filter=PENDING"
              tone="amber"
            />
            <StatCard
              title="Completed"
              value={counts.completed}
              subtitle="Past consultations"
              icon={CheckCircle2}
              to="/patient/appointments?filter=COMPLETED"
              tone="emerald"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/patient/doctors"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Find Doctors</h2>
                  <p className="text-xs text-slate-600">Browse verified specialists</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/medical-records"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Records</h2>
                  <p className="text-xs text-slate-600">Diagnoses & prescriptions</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/documents"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <FileSearch className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Documents</h2>
                  <p className="text-xs text-slate-600">Upload & access reports</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          {/* Recent Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Appointments */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
                <Link to="/patient/appointments" className="text-xs font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              </div>
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No appointments yet. Book your first consultation with a verified doctor.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {appointments.map((appt) => (
                    <Link
                      key={appt.id}
                      to={`/patient/appointments/${appt.id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          Dr. {appt.doctor?.name || 'Doctor'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(appt.appointmentDate).toLocaleString()} • {appt.doctor?.specialization}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Medical Records & Documents */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Medical Records</h2>
                  <Link to="/patient/medical-records" className="text-xs font-medium text-blue-600 hover:underline">
                    View all
                  </Link>
                </div>
                {records.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical records recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {records.slice(0, 3).map((rec) => (
                      <Link
                        key={rec._id}
                        to={`/patient/medical-records/${rec._id}`}
                        className="py-2.5 block hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                      >
                        <p className="text-sm font-medium text-slate-900 truncate">{rec.diagnosis}</p>
                        <p className="text-xs text-slate-500">
                          Dr. {rec.doctor?.user?.name || 'Doctor'} •{' '}
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Documents</h2>
                  <Link to="/patient/documents" className="text-xs font-medium text-blue-600 hover:underline">
                    Manage
                  </Link>
                </div>
                {documents.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical documents uploaded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {documents.slice(0, 3).map((doc) => (
                      <div key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {doc.originalFilename}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={doc.documentType} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Doctors.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, Clock, IndianRupee, Languages, Stethoscope } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctors } from '../../services/doctorService';

export default function PatientDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 24 };
      if (search.trim()) params.search = search.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      const res = await getDoctors(params);
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load verified doctors.');
    } finally {
      setLoading(false);
    }
  }, [search, specialization]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  return (
    <DashboardLayout
      title="Find Doctors"
      subtitle="Browse verified doctors available for teleconsultation."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          placeholder="Filter by specialization (e.g. General Medicine)"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <LoadingState variant="cards" message="Loading doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
      {!loading && !error && doctors.length === 0 && (
        <EmptyState
          icon={Stethoscope}
          title="No verified doctors found"
          description="Try adjusting your search or specialization filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setSpecialization('');
          }}
        />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Dr. {doc.name}</h2>
                    <p className="text-sm font-medium text-blue-700">{doc.specialization}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{doc.qualification}</p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{doc.experienceYears} years experience</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                    <span>{doc.consultationFee > 0 ? `₹${doc.consultationFee}` : 'Free consultation'}</span>
                  </div>
                  {doc.languages?.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Languages className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{doc.languages.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex gap-2">
                <Link
                  to={`/patient/doctors/${doc.id}`}
                  className="flex-1 text-center px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  Details
                </Link>
                <Link
                  to={`/patient/book-appointment?doctorId=${doc.id}`}
                  className="flex-1 text-center px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/DoctorDetail.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, ShieldCheck, GraduationCap, Clock, IndianRupee, Languages, MapPin } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorById } from '../../services/doctorService';

export default function PatientDoctorDetail() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctor = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorById(id);
      setDoctor(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
  }, [id]);

  return (
    <DashboardLayout
      title={doctor ? `Dr. ${doctor.name}` : 'Doctor Profile'}
      subtitle={doctor ? doctor.specialization : 'Verified medical specialist'}
      actions={
        <Link
          to="/patient/doctors"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Doctors</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading doctor details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}

      {!loading && !error && doctor && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">Dr. {doctor.name}</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified & Available
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-blue-700">{doctor.specialization}</p>
            </div>
            <Link
              to={`/patient/book-appointment?doctorId=${doctor.id}`}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Book Appointment</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-sm">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Qualification</p>
                <p className="font-medium text-slate-900">{doctor.qualification}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="font-medium text-slate-900">{doctor.experienceYears} years</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IndianRupee className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Consultation Fee</p>
                <p className="font-medium text-slate-900">
                  {doctor.consultationFee > 0 ? `₹${doctor.consultationFee}` : 'Free'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Languages className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Languages</p>
                <p className="font-medium text-slate-900">{doctor.languages?.join(', ') || 'English'}</p>
              </div>
            </div>
            {doctor.address && (doctor.address.village || doctor.address.district) && (
              <div className="flex items-center gap-3 sm:col-span-2">
                <MapPin className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">
                    {[doctor.address.village, doctor.address.district, doctor.address.state, doctor.address.pincode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-6">
            <h3 className="text-sm font-semibold text-slate-900">About</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {doctor.bio || 'No biography provided.'}
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/BookAppointment.jsx`

```jsx
import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctors } from '../../services/doctorService';
import { createAppointment, getBookedSlots } from '../../services/appointmentService';

// Generate standard 30-minute UTC slots from 09:00 to 17:30 UTC (matching backend 30-min boundary rule)
const SLOT_TIMES = [
  '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30',
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30',
];

export default function BookAppointment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || '');
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);
  const [date, setDate] = useState(tomorrow);
  const [bookedIsos, setBookedIsos] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [selectedIso, setSelectedIso] = useState('');
  const [consultationMode, setConsultationMode] = useState('PHONE');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdAppointment, setCreatedAppointment] = useState(null);

  useEffect(() => {
    const fetchDocs = async () => {
      setLoadingDoctors(true);
      try {
        const res = await getDoctors({ limit: 50 });
        setDoctors(res.data || []);
      } catch (err) {
        setLoadError(err.response?.data?.message || 'Failed to load verified doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDocs();
  }, []);

  useEffect(() => {
    if (!doctorId || !date) {
      setBookedIsos([]);
      return;
    }
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedIso('');
      try {
        const res = await getBookedSlots(doctorId, date);
        setBookedIsos(res.data || []);
      } catch {
        setBookedIsos([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [doctorId, date]);

  const selectedDoctor = doctors.find((d) => d.id === doctorId);

  const slotOptions = useMemo(() => {
    if (!date) return [];
    const now = new Date();
    return SLOT_TIMES.map((time) => {
      const iso = `${date}T${time}:00.000Z`;
      const dt = new Date(iso);
      const isPast = dt <= now;
      const isBooked = bookedIsos.includes(iso);
      return {
        iso,
        label: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        disabled: isPast || isBooked,
        isBooked,
        isPast,
      };
    });
  }, [date, bookedIsos]);

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!doctorId) {
      setSubmitError('Please select a verified doctor.');
      return;
    }
    if (!selectedIso) {
      setSubmitError('Please select an available 30-minute time slot.');
      return;
    }
    if (reason.trim().length < 3 || reason.trim().length > 500) {
      setSubmitError('Consultation reason must be between 3 and 500 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createAppointment({
        doctorId,
        appointmentDate: selectedIso,
        reason: reason.trim(),
        consultationMode,
      });
      setCreatedAppointment(res.data);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not book appointment. Please try another slot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdAppointment) {
    return (
      <DashboardLayout title="Appointment Booked">
        <div className="max-w-xl bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
          <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Appointment Request Submitted</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your appointment with <strong>Dr. {createdAppointment.doctor?.name}</strong> is currently{' '}
            <span className="font-semibold text-amber-700">{createdAppointment.status}</span>.
          </p>
          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left space-y-1.5">
            <p><span className="text-slate-500">Date & Time:</span> {new Date(createdAppointment.appointmentDate).toLocaleString()}</p>
            <p><span className="text-slate-500">Mode:</span> {createdAppointment.consultationMode}</p>
            <p><span className="text-slate-500">Reason:</span> {createdAppointment.reason}</p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/patient/appointments/${createdAppointment.id}`}
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              View Appointment
            </Link>
            <button
              type="button"
              onClick={() => navigate('/patient/appointments')}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition cursor-pointer"
            >
              My Appointments
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Book Appointment"
      subtitle="Select a verified doctor, choose an available 30-minute slot, and confirm your consultation."
    >
      {loadingDoctors && <LoadingState message="Loading available doctors..." />}
      {!loadingDoctors && loadError && <ErrorState message={loadError} />}

      {!loadingDoctors && !loadError && (
        <form onSubmit={handleConfirm} className="max-w-3xl space-y-6">
          {submitError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {submitError}
            </div>
          )}

          {/* Step 1: Doctor */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <label htmlFor="book-doctor" className="block text-sm font-semibold text-slate-900 mb-2">
              1. Select Verified Doctor *
            </label>
            <select
              id="book-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Choose a doctor --</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  Dr. {doc.name} — {doc.specialization} ({doc.consultationFee > 0 ? `₹${doc.consultationFee}` : 'Free'})
                </option>
              ))}
            </select>
            {selectedDoctor && (
              <p className="mt-2 text-xs text-slate-600">
                {selectedDoctor.qualification} • {selectedDoctor.experienceYears} yrs experience • Languages:{' '}
                {selectedDoctor.languages?.join(', ')}
              </p>
            )}
          </div>

          {/* Step 2: Date & Slots */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <label htmlFor="book-date" className="block text-sm font-semibold text-slate-900 mb-2">
                2. Choose Date *
              </label>
              <div className="relative max-w-xs">
                <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="book-date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 mb-2">
                3. Select 30-Minute Time Slot *
              </p>
              {!doctorId ? (
                <p className="text-xs text-slate-500">Select a doctor first to view available slots.</p>
              ) : loadingSlots ? (
                <p className="text-xs text-slate-500">Checking booked slots...</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {slotOptions.map((slot) => {
                    const active = selectedIso === slot.iso;
                    return (
                      <button
                        key={slot.iso}
                        type="button"
                        disabled={slot.disabled}
                        onClick={() => setSelectedIso(slot.iso)}
                        className={`px-2.5 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1 transition ${
                          slot.disabled
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                            : active
                              ? 'bg-blue-600 text-white border-blue-600 cursor-pointer'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 cursor-pointer'
                        }`}
                      >
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{slot.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Mode & Reason */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                4. Consultation Mode *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { value: 'PHONE', label: 'Phone Consultation' },
                  { value: 'MEETING_LINK', label: 'Video / Meeting Link' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer text-sm ${
                      consultationMode === opt.value
                        ? 'border-blue-600 bg-blue-50 text-blue-800 font-medium'
                        : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="consultationMode"
                      value={opt.value}
                      checked={consultationMode === opt.value}
                      onChange={(e) => setConsultationMode(e.target.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="book-reason" className="block text-sm font-semibold text-slate-900 mb-2">
                5. Symptoms / Consultation Reason *
              </label>
              <textarea
                id="book-reason"
                rows={3}
                required
                minLength={3}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly describe your symptoms or reason for consultation..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !doctorId || !selectedIso}
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Appointments.jsx`

```jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, Eye, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { cancelAppointment, getMyAppointments } from '../../services/appointmentService';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function PatientAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'ALL';
  const [filter, setFilter] = useState(initialFilter);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyAppointments({ limit: 50 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    const now = new Date();
    if (filter === 'ALL') return appointments;
    if (filter === 'upcoming') {
      return appointments.filter(
        (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
      );
    }
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const handleFilterChange = (key) => {
    setFilter(key);
    if (key === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ filter: key });
    }
  };

  const handleCancelConfirm = async (reason) => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError('');
    try {
      await cancelAppointment(cancelTarget.id, reason);
      setCancelTarget(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="My Appointments"
      subtitle="Track your scheduled, pending, completed, and cancelled consultations."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFilterChange(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              filter === f.key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading your appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description={
            filter === 'ALL'
              ? 'You have not booked any appointments yet.'
              : `No appointments match the "${filter.toLowerCase()}" filter.`
          }
          actionLabel="Book an Appointment"
          actionTo="/patient/book-appointment"
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((appt) => {
            const canCancel = ['PENDING', 'APPROVED'].includes(appt.status);
            return (
              <div
                key={appt.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base font-semibold text-slate-900">
                      Dr. {appt.doctor?.name || 'Doctor'}
                    </h2>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="text-sm text-blue-700 font-medium">{appt.doctor?.specialization}</p>
                  <p className="text-xs text-slate-600">
                    {new Date(appt.appointmentDate).toLocaleString()} • Mode: {appt.consultationMode}
                    {appt.doctor?.consultationFee > 0 ? ` • Fee: ₹${appt.doctor.consultationFee}` : ''}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">Reason: {appt.reason}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/patient/appointments/${appt.id}`}
                    className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(appt)}
                      className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-red-200 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your appointment with Dr. ${cancelTarget.doctor?.name} on ${new Date(cancelTarget.appointmentDate).toLocaleString()}?`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        requireReason
        reasonLabel="Cancellation Reason"
        reasonPlaceholder="Explain why you are cancelling (minimum 5 characters)..."
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/AppointmentDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, XCircle, FileSearch, ExternalLink, Download } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { cancelAppointment, getAppointmentById } from '../../services/appointmentService';
import { getAppointmentDocuments, getDocumentAccessUrl } from '../../services/medicalDocumentService';

export default function PatientAppointmentDetail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [docError, setDocError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, docRes] = await Promise.all([
        getAppointmentById(id),
        getAppointmentDocuments(id).catch(() => ({ data: [] })),
      ]);
      setAppointment(apptRes.data);
      setDocuments(docRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Appointment not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (reason) => {
    setCancelling(true);
    try {
      await cancelAppointment(id, reason);
      setCancelOpen(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel appointment.');
      setCancelOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handleOpenDocument = async (docId, download = false) => {
    setDocError('');
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setDocError(err.response?.data?.message || 'Could not generate secure document link.');
    }
  };

  return (
    <DashboardLayout
      title="Appointment Details"
      actions={
        <Link
          to="/patient/appointments"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Appointments</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading appointment details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && appointment && (
        <div className="max-w-3xl space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900">
                    Dr. {appointment.doctor?.name}
                  </h2>
                  <StatusBadge status={appointment.status} />
                </div>
                <p className="text-sm font-medium text-blue-700 mt-0.5">
                  {appointment.doctor?.specialization} • {appointment.doctor?.qualification}
                </p>
              </div>

              {['PENDING', 'APPROVED'].includes(appointment.status) && (
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 text-sm font-medium border border-red-200 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel Appointment</span>
                </button>
              )}
            </div>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Scheduled Date & Time</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {new Date(appointment.appointmentDate).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Consultation Mode</dt>
                <dd className="mt-1 font-medium text-slate-900">{appointment.consultationMode}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Consultation Fee</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {appointment.doctor?.consultationFee > 0 ? `₹${appointment.doctor.consultationFee}` : 'Free'}
                </dd>
              </div>
              {appointment.meetingLink && (
                <div>
                  <dt className="text-slate-500">Meeting Link</dt>
                  <dd className="mt-1">
                    <a
                      href={appointment.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
                    >
                      <span>Join Meeting</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Reason / Symptoms</dt>
                <dd className="mt-1 text-slate-900">{appointment.reason}</dd>
              </div>
              {appointment.cancellationReason && (
                <div className="sm:col-span-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <dt className="text-xs font-medium text-slate-500">Cancellation Reason</dt>
                  <dd className="mt-1 text-sm text-slate-800">{appointment.cancellationReason}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Linked Documents */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-blue-600" />
                <span>Appointment Documents</span>
              </h3>
              <Link
                to={`/patient/documents?appointmentId=${appointment.id}`}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Upload Document
              </Link>
            </div>

            {docError && (
              <p role="alert" className="text-xs text-red-600 mb-3">
                {docError}
              </p>
            )}

            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents attached to this appointment yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <div key={doc.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {doc.originalFilename}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.documentType.replace(/_/g, ' ')} • {(doc.bytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, false)}
                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={cancelOpen}
        title="Cancel Appointment"
        message="Please provide a reason to cancel this appointment."
        confirmLabel="Cancel Appointment"
        requireReason
        reasonLabel="Cancellation Reason"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Documents.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Upload, FileSearch, Eye, Download, CheckCircle2, Lock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getMyAppointments } from '../../services/appointmentService';
import {
  getDocumentAccessUrl,
  getMyDocuments,
  uploadDocument,
} from '../../services/medicalDocumentService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export default function PatientDocuments() {
  const [searchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appointmentId, setAppointmentId] = useState(searchParams.get('appointmentId') || '');
  const [documentType, setDocumentType] = useState('LAB_REPORT');
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [accessError, setAccessError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docRes, apptRes] = await Promise.all([
        getMyDocuments({ limit: 50 }),
        getMyAppointments({ limit: 50 }),
      ]);
      setDocuments(docRes.data || []);
      const eligible = (apptRes.data || []).filter((a) =>
        ['PENDING', 'APPROVED', 'COMPLETED'].includes(a.status)
      );
      setAppointments(eligible);
      if (!appointmentId && eligible.length > 0) {
        setAppointmentId(eligible[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFileChange = (e) => {
    setUploadError('');
    const selected = e.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setUploadError('Only JPG, JPEG, PNG, and PDF files are supported.');
      setFile(null);
      return;
    }
    if (selected.size > MAX_BYTES) {
      setUploadError('File size must be 10 MB or less.');
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');

    if (!appointmentId) {
      setUploadError('Please select an eligible appointment.');
      return;
    }
    if (!file) {
      setUploadError('Please choose a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('appointmentId', appointmentId);
    formData.append('documentType', documentType);
    formData.append('file', file);

    setUploading(true);
    setProgress(0);
    try {
      await uploadDocument(formData, setProgress);
      setFile(null);
      setProgress(0);
      setUploadSuccess('Document uploaded securely.');
      await loadData();
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleAccess = async (docId, download = false) => {
    setAccessError('');
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setAccessError(err.response?.data?.message || 'Could not obtain secure document link.');
    }
  };

  return (
    <DashboardLayout
      title="Medical Documents"
      subtitle="Upload lab reports or attachments and access your files using short-lived authenticated links."
    >
      <div className="space-y-6">
        {/* Upload Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="h-4 w-4 text-blue-600" />
              <span>Upload Medical Document</span>
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Private Authenticated Storage
            </span>
          </div>

          {uploadError && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div role="status" className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {appointments.length === 0 && !loading ? (
            <p className="text-sm text-slate-600">
              You need at least one Pending, Approved, or Completed appointment before uploading documents.
            </p>
          ) : (
            <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="doc-appt" className="block text-xs font-medium text-slate-700 mb-1">
                  Appointment *
                </label>
                <select
                  id="doc-appt"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select appointment --</option>
                  {appointments.map((appt) => (
                    <option key={appt.id} value={appt.id}>
                      Dr. {appt.doctor?.name} — {new Date(appt.appointmentDate).toLocaleDateString()} ({appt.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-type" className="block text-xs font-medium text-slate-700 mb-1">
                  Document Type *
                </label>
                <select
                  id="doc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PATIENT_ATTACHMENT">Patient Attachment</option>
                  <option value="LAB_REPORT">Lab Report</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-file" className="block text-xs font-medium text-slate-700 mb-1">
                  File (JPG, PNG, PDF • max 10MB) *
                </label>
                <input
                  id="doc-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {uploading && (
                <div className="md:col-span-3">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">Uploading... {progress}%</p>
                </div>
              )}

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={uploading || !file || !appointmentId}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Document List */}
        {accessError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {accessError}
          </div>
        )}

        {loading && <LoadingState message="Loading your documents..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && documents.length === 0 && (
          <EmptyState
            icon={FileSearch}
            title="No documents uploaded yet"
            description="Upload lab reports or prescriptions above to share them securely with your doctor."
          />
        )}

        {!loading && !error && documents.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {doc.originalFilename}
                    </p>
                    <StatusBadge status={doc.documentType} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {(doc.bytes / 1024).toFixed(1)} KB • {doc.format?.toUpperCase()} • Uploaded{' '}
                    {new Date(doc.createdAt).toLocaleString()}
                    {doc.doctor?.user?.name ? ` • Dr. ${doc.doctor.user.name}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/MedicalRecords.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getPatientRecords } from '../../services/medicalRecordService';

export default function PatientMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPatientRecords({ limit: 50 });
      setRecords(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your medical records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return (
    <DashboardLayout
      title="Medical Records"
      subtitle="Review your consultation diagnoses, prescriptions, doctor notes, and follow-up dates."
    >
      {loading && <LoadingState message="Loading medical records..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecords} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No medical records yet"
          description="Medical records created by doctors after your consultations will appear here."
          actionLabel="View Appointments"
          actionTo="/patient/appointments"
        />
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-4">
          {records.map((rec) => (
            <Link
              key={rec._id}
              to={`/patient/medical-records/${rec._id}`}
              className="block bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{rec.diagnosis}</h2>
                  <p className="text-sm text-blue-700 font-medium">
                    Dr. {rec.doctor?.user?.name || 'Doctor'} • {rec.doctor?.specialization || 'Specialist'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Recorded: {new Date(rec.createdAt).toLocaleDateString()}
                    {rec.appointment?.appointmentDate &&
                      ` • Consultation: ${new Date(rec.appointment.appointmentDate).toLocaleDateString()}`}
                    {rec.followUpDate &&
                      ` • Follow-up: ${new Date(rec.followUpDate).toLocaleDateString()}`}
                  </p>
                  {rec.symptoms && (
                    <p className="text-xs text-slate-600 line-clamp-2 pt-1">
                      <span className="font-medium">Symptoms:</span> {rec.symptoms}
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/MedicalRecordDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getMedicalRecordById } from '../../services/medicalRecordService';

export default function PatientMedicalRecordDetail() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMedicalRecordById(id);
      setRecord(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Medical record not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  return (
    <DashboardLayout
      title="Medical Record Details"
      actions={
        <Link
          to="/patient/medical-records"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Records</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading medical record..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecord} />}

      {!loading && !error && record && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="pb-5 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">{record.diagnosis}</h2>
            <p className="mt-1 text-sm text-blue-700 font-medium">
              Dr. {record.doctor?.user?.name || 'Doctor'} — {record.doctor?.specialization || 'Specialist'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Record created: {new Date(record.createdAt).toLocaleString()}
              {record.appointment?.appointmentDate &&
                ` • Appointment: ${new Date(record.appointment.appointmentDate).toLocaleString()}`}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900">Symptoms</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.symptoms || 'None recorded'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Prescription</h3>
              <div className="mt-1 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-line">
                {record.prescription || 'No prescription recorded'}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Doctor Notes</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.notes || 'No additional notes'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Follow-up Date</h3>
              <p className="mt-1 text-slate-700">
                {record.followUpDate ? new Date(record.followUpDate).toLocaleDateString() : 'No follow-up scheduled'}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Profile.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Edit2, Save, X, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import { useAuth } from '../../context/AuthContext';

export default function PatientProfile() {
  const { user, updateUserProfile, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    dateOfBirth: '',
    gender: 'PREFER_NOT_TO_SAY',
    village: '',
    district: '',
    pincode: '',
  });

  const syncFromUser = (u) => {
    if (!u) return;
    setForm({
      name: u.name || '',
      phone: u.phone || '',
      dateOfBirth: u.dateOfBirth ? new Date(u.dateOfBirth).toISOString().split('T')[0] : '',
      gender: u.gender || 'PREFER_NOT_TO_SAY',
      village: u.address?.village || '',
      district: u.address?.district || '',
      pincode: u.address?.pincode || '',
    });
  };

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    syncFromUser(user);
  }, [user]);

  const validate = () => {
    if (form.name.trim().length < 2) return 'Full name must be at least 2 characters.';
    if (form.phone.trim() && !/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.';
    }
    if (form.dateOfBirth && new Date(form.dateOfBirth) >= new Date()) {
      return 'Date of birth must be in the past.';
    }
    if (form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim())) {
      return 'PIN code must be 6 digits.';
    }
    return '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender,
        address: {
          village: form.village.trim(),
          district: form.district.trim(),
          state: user?.address?.state || 'Punjab',
          pincode: form.pincode.trim(),
        },
      });
      await refreshUser();
      setEditing(false);
      setSuccess('Your profile has been updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    syncFromUser(user);
    setError('');
    setEditing(false);
  };

  if (!user) {
    return (
      <DashboardLayout title="My Profile">
        <LoadingState message="Loading your profile..." />
      </DashboardLayout>
    );
  }

  const initials = (user.name || 'P')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="View and manage your personal contact and address information."
      actions={
        !editing && (
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setEditing(true);
            }}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        )
      }
    >
      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {/* Avatar & Account Badges */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200">
          {user.profileImage?.secureUrl ? (
            <img
              src={user.profileImage.secureUrl}
              alt={user.name}
              className="h-16 w-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-blue-100 text-blue-700 font-bold text-xl flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-sm text-slate-600">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Role: {user.role}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Sign-in: {user.authProvider}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {!editing ? (
          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <dt className="text-slate-500">Full Name</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.name || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email Address (Read-only)</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.phone || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Date of Birth</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Gender</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {(user.gender || 'PREFER_NOT_TO_SAY').replace(/_/g, ' ')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Village / Town</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.village || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">District</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.district || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">PIN Code</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.pincode || '—'}</dd>
            </div>
          </dl>
        ) : (
          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email || ''}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={form.dateOfBirth}
                  onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Village / Town</label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                  placeholder="147201"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center space-x-2 px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
```

# Batch 5: Doctor Portal (P0 & P1)

## `client/src/pages/doctor/Dashboard.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Users,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getDoctorProfile } from '../../services/doctorService';
import { getDoctorAppointments } from '../../services/appointmentService';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, apptRes] = await Promise.all([
        getDoctorProfile(),
        getDoctorAppointments({ limit: 50 }),
      ]);
      setProfile(profRes.data);
      setAppointments(apptRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const counts = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'PENDING').length,
    approved: appointments.filter((a) => a.status === 'APPROVED').length,
    completed: appointments.filter((a) => a.status === 'COMPLETED').length,
  };

  const recentPatients = [];
  const seen = new Set();
  for (const appt of appointments) {
    if (appt.patient?.id && !seen.has(appt.patient.id)) {
      seen.add(appt.patient.id);
      recentPatients.push(appt.patient);
      if (recentPatients.length >= 5) break;
    }
  }

  return (
    <DashboardLayout
      title={`Welcome, Dr. ${user?.name || 'Doctor'}`}
      subtitle="Review appointment requests, manage consultations, and maintain your clinical profile."
    >
      {loading && <LoadingState variant="cards" message="Loading doctor dashboard..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Verification Banner */}
          {profile?.verificationStatus === 'PENDING' && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900">
                <p className="font-semibold">Verification Pending</p>
                <p className="mt-0.5 text-amber-800">
                  Your medical registration is awaiting administrator verification. Patients cannot
                  discover or book you until your account is verified.
                </p>
              </div>
            </div>
          )}

          {profile?.verificationStatus === 'REJECTED' && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
              <div className="text-sm text-red-900">
                <p className="font-semibold">Verification Rejected</p>
                <p className="mt-0.5 text-red-800">
                  {profile.rejectionReason || 'Your registration was rejected by an administrator.'}
                </p>
              </div>
            </div>
          )}

          {profile?.verificationStatus === 'VERIFIED' && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3 text-sm text-emerald-900">
                <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
                <span>
                  Verified Doctor • Availability:{' '}
                  <strong>{profile.isAvailable ? 'Available for booking' : 'Unavailable'}</strong>
                </span>
              </div>
              <Link
                to="/doctor/availability"
                className="text-xs font-medium text-emerald-800 hover:underline"
              >
                Manage Availability
              </Link>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Appointments"
              value={counts.total}
              subtitle="All consultations"
              icon={CalendarCheck}
              to="/doctor/appointments"
              tone="blue"
            />
            <StatCard
              title="Pending Requests"
              value={counts.pending}
              subtitle="Needs approval"
              icon={Clock}
              to="/doctor/appointments?filter=PENDING"
              tone="amber"
            />
            <StatCard
              title="Approved Upcoming"
              value={counts.approved}
              subtitle="Ready for consultation"
              icon={CalendarCheck}
              to="/doctor/appointments?filter=APPROVED"
              tone="teal"
            />
            <StatCard
              title="Completed"
              value={counts.completed}
              subtitle="Finished consultations"
              icon={CheckCircle2}
              to="/doctor/appointments?filter=COMPLETED"
              tone="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Appointments */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
                <Link to="/doctor/appointments" className="text-xs font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              </div>
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No appointments assigned yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {appointments.slice(0, 5).map((appt) => (
                    <Link
                      key={appt.id}
                      to={`/doctor/appointments/${appt.id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {appt.patient?.name || 'Patient'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Patients */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>Recent Patients</span>
                </h2>
                <Link to="/doctor/patients" className="text-xs font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              </div>
              {recentPatients.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No patients yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentPatients.map((p) => (
                    <Link
                      key={p.id}
                      to={`/doctor/patients/${p.id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs text-slate-500 truncate">{p.phone || p.email}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/Appointments.jsx`

```jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Check, X, CheckCircle2, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  completeAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
} from '../../services/appointmentService';

const FILTERS = ['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function DoctorAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState(searchParams.get('filter') || 'ALL');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { appt, type: 'APPROVE' | 'REJECT' | 'COMPLETE' }
  const [processing, setProcessing] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorAppointments({ limit: 50 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return appointments;
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    setActionError('');
    try {
      const { appt, type } = confirmAction;
      if (type === 'APPROVE') {
        await updateAppointmentStatus(appt.id, 'APPROVED');
      } else if (type === 'REJECT') {
        await updateAppointmentStatus(appt.id, 'REJECTED');
      } else if (type === 'COMPLETE') {
        await completeAppointment(appt.id);
      }
      setConfirmAction(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed.');
      setConfirmAction(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Doctor Appointments"
      subtitle="Review incoming requests, approve or reject consultations, and mark completed visits."
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFilter(f);
              setSearchParams(f === 'ALL' ? {} : { filter: f });
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              filter === f
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f === 'ALL' ? 'All' : f}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments in this category"
          description="Appointments matching this filter will appear here."
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">
                    {appt.patient?.name || 'Patient'}
                  </h2>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode} •{' '}
                  {appt.patient?.phone || appt.patient?.email}
                </p>
                <p className="text-xs text-slate-500">Reason: {appt.reason}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/doctor/appointments/${appt.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Details</span>
                </Link>

                {appt.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ appt, type: 'APPROVE' })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ appt, type: 'REJECT' })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {appt.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ appt, type: 'COMPLETE' })}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Completed</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'APPROVE'
            ? 'Approve Appointment'
            : confirmAction?.type === 'REJECT'
              ? 'Reject Appointment'
              : 'Complete Appointment'
        }
        message={
          confirmAction
            ? `Confirm ${confirmAction.type.toLowerCase()} for ${confirmAction.appt.patient?.name} on ${new Date(
                confirmAction.appt.appointmentDate
              ).toLocaleString()}?`
            : ''
        }
        confirmLabel={
          confirmAction?.type === 'APPROVE'
            ? 'Approve'
            : confirmAction?.type === 'REJECT'
              ? 'Reject'
              : 'Mark Completed'
        }
        confirmTone={confirmAction?.type === 'REJECT' ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/AppointmentDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X, CheckCircle2, FilePlus, Download, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  cancelAppointment,
  completeAppointment,
  getAppointmentById,
  updateAppointmentStatus,
} from '../../services/appointmentService';
import { createMedicalRecord } from '../../services/medicalRecordService';
import { getAppointmentDocuments, getDocumentAccessUrl } from '../../services/medicalDocumentService';

export default function DoctorAppointmentDetail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Create Medical Record form
  const [recordForm, setRecordForm] = useState({
    symptoms: '',
    diagnosis: '',
    prescription: '',
    notes: '',
    followUpDate: '',
  });
  const [creatingRecord, setCreatingRecord] = useState(false);
  const [recordError, setRecordError] = useState('');
  const [recordSuccess, setRecordSuccess] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, docRes] = await Promise.all([
        getAppointmentById(id),
        getAppointmentDocuments(id).catch(() => ({ data: [] })),
      ]);
      setAppointment(apptRes.data);
      setDocuments(docRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Appointment not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (nextStatus) => {
    setActionError('');
    try {
      if (nextStatus === 'COMPLETED') {
        await completeAppointment(id);
      } else {
        await updateAppointmentStatus(id, nextStatus);
      }
      await loadData();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not update appointment status.');
    }
  };

  const handleCancel = async (reason) => {
    setCancelling(true);
    try {
      await cancelAppointment(id, reason);
      setCancelOpen(false);
      await loadData();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not cancel appointment.');
      setCancelOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    setRecordError('');
    setRecordSuccess('');
    if (!recordForm.diagnosis.trim()) {
      setRecordError('Diagnosis is required.');
      return;
    }
    setCreatingRecord(true);
    try {
      await createMedicalRecord({
        appointmentId: id,
        symptoms: recordForm.symptoms.trim(),
        diagnosis: recordForm.diagnosis.trim(),
        prescription: recordForm.prescription.trim(),
        notes: recordForm.notes.trim(),
        followUpDate: recordForm.followUpDate || undefined,
      });
      setRecordSuccess('Medical record created successfully.');
      setRecordForm({ symptoms: '', diagnosis: '', prescription: '', notes: '', followUpDate: '' });
    } catch (err) {
      setRecordError(err.response?.data?.message || 'Failed to create medical record.');
    } finally {
      setCreatingRecord(false);
    }
  };

  const handleOpenDocument = async (docId, download = false) => {
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not open document.');
    }
  };

  return (
    <DashboardLayout
      title="Appointment Details"
      actions={
        <Link
          to="/doctor/appointments"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Appointments</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading appointment..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && appointment && (
        <div className="max-w-4xl space-y-6">
          {actionError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {actionError}
            </div>
          )}

          {/* Summary Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900">{appointment.patient?.name}</h2>
                  <StatusBadge status={appointment.status} />
                </div>
                <p className="text-sm text-slate-600 mt-0.5">
                  {appointment.patient?.email} • {appointment.patient?.phone}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {appointment.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusChange('APPROVED')}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange('REJECTED')}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                )}
                {appointment.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange('COMPLETED')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Complete</span>
                  </button>
                )}
                {['PENDING', 'APPROVED'].includes(appointment.status) && (
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Scheduled Date & Time</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {new Date(appointment.appointmentDate).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Consultation Mode</dt>
                <dd className="mt-1 font-medium text-slate-900">{appointment.consultationMode}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Patient Reason / Symptoms</dt>
                <dd className="mt-1 text-slate-900">{appointment.reason}</dd>
              </div>
            </dl>
          </div>

          {/* Appointment Documents */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900 mb-3">Appointment Documents</h3>
            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents attached to this appointment.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <div key={doc.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{doc.originalFilename}</p>
                      <p className="text-xs text-slate-500">
                        {doc.documentType.replace(/_/g, ' ')} • {(doc.bytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Create Medical Record (eligible only if APPROVED or COMPLETED) */}
          {['APPROVED', 'COMPLETED'].includes(appointment.status) && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <FilePlus className="h-4 w-4 text-blue-600" />
                <span>Create Medical Record</span>
              </h3>

              {recordError && (
                <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {recordError}
                </div>
              )}
              {recordSuccess && (
                <div role="status" className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                  {recordSuccess}
                </div>
              )}

              <form onSubmit={handleCreateRecord} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis *</label>
                  <input
                    type="text"
                    required
                    value={recordForm.diagnosis}
                    onChange={(e) => setRecordForm((p) => ({ ...p, diagnosis: e.target.value }))}
                    placeholder="Primary diagnosis"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Symptoms</label>
                  <textarea
                    rows={2}
                    value={recordForm.symptoms}
                    onChange={(e) => setRecordForm((p) => ({ ...p, symptoms: e.target.value }))}
                    placeholder="Observed symptoms"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prescription</label>
                  <textarea
                    rows={3}
                    value={recordForm.prescription}
                    onChange={(e) => setRecordForm((p) => ({ ...p, prescription: e.target.value }))}
                    placeholder="Medications, dosage, and instructions"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Clinical Notes</label>
                    <input
                      type="text"
                      value={recordForm.notes}
                      onChange={(e) => setRecordForm((p) => ({ ...p, notes: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Date</label>
                    <input
                      type="date"
                      min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                      value={recordForm.followUpDate}
                      onChange={(e) => setRecordForm((p) => ({ ...p, followUpDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={creatingRecord}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {creatingRecord ? 'Saving Record...' : 'Save Medical Record'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      <ConfirmationDialog
        open={cancelOpen}
        title="Cancel Appointment"
        message="Please provide a cancellation reason."
        confirmLabel="Cancel Appointment"
        requireReason
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/Documents.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Upload, FileSearch, Eye, Download, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorAppointments } from '../../services/appointmentService';
import {
  getDoctorDocuments,
  getDocumentAccessUrl,
  uploadDocument,
} from '../../services/medicalDocumentService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_BYTES = 10 * 1024 * 1024;

export default function DoctorDocuments() {
  const [documents, setDocuments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appointmentId, setAppointmentId] = useState('');
  const [documentType, setDocumentType] = useState('PRESCRIPTION');
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [accessError, setAccessError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docRes, apptRes] = await Promise.all([
        getDoctorDocuments({ limit: 50 }),
        getDoctorAppointments({ limit: 50 }),
      ]);
      setDocuments(docRes.data || []);
      const eligible = (apptRes.data || []).filter((a) =>
        ['PENDING', 'APPROVED', 'COMPLETED'].includes(a.status)
      );
      setAppointments(eligible);
      if (!appointmentId && eligible.length > 0) {
        setAppointmentId(eligible[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFileChange = (e) => {
    setUploadError('');
    const selected = e.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setUploadError('Only JPG, JPEG, PNG, and PDF files are supported.');
      setFile(null);
      return;
    }
    if (selected.size > MAX_BYTES) {
      setUploadError('File size must be 10 MB or less.');
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');
    if (!appointmentId || !file) return;

    const formData = new FormData();
    formData.append('appointmentId', appointmentId);
    formData.append('documentType', documentType);
    formData.append('file', file);

    setUploading(true);
    setProgress(0);
    try {
      await uploadDocument(formData, setProgress);
      setFile(null);
      setProgress(0);
      setUploadSuccess('Document uploaded securely.');
      await loadData();
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleAccess = async (docId, download = false) => {
    setAccessError('');
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setAccessError(err.response?.data?.message || 'Could not obtain secure document link.');
    }
  };

  return (
    <DashboardLayout
      title="Patient Documents"
      subtitle="Review patient-uploaded reports and attach prescriptions securely."
    >
      <div className="space-y-6">
        {/* Upload Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
            <Upload className="h-4 w-4 text-blue-600" />
            <span>Attach Prescription or Report</span>
          </h2>

          {uploadError && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {uploadError}
            </div>
          )}
          {uploadSuccess && (
            <div role="status" className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {appointments.length === 0 && !loading ? (
            <p className="text-sm text-slate-600">No eligible appointments to attach documents to.</p>
          ) : (
            <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Appointment *</label>
                <select
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {appointments.map((appt) => (
                    <option key={appt.id} value={appt.id}>
                      {appt.patient?.name} — {new Date(appt.appointmentDate).toLocaleDateString()} ({appt.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Document Type *</label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="PRESCRIPTION">Prescription</option>
                  <option value="LAB_REPORT">Lab Report</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  File (JPG, PNG, PDF • max 10MB) *
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700"
                />
              </div>

              {uploading && (
                <div className="md:col-span-3">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={uploading || !file || !appointmentId}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          )}
        </div>

        {accessError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {accessError}
          </div>
        )}

        {loading && <LoadingState message="Loading documents..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && documents.length === 0 && (
          <EmptyState
            icon={FileSearch}
            title="No documents yet"
            description="Documents uploaded for your appointments will appear here."
          />
        )}

        {!loading && !error && documents.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {documents.map((doc) => (
              <div key={doc.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900 truncate">{doc.originalFilename}</p>
                    <StatusBadge status={doc.documentType} />
                  </div>
                  <p className="text-xs text-slate-500">
                    Patient: {doc.patient?.name || 'Patient'} • {(doc.bytes / 1024).toFixed(1)} KB •{' '}
                    {new Date(doc.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/MedicalRecords.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorRecords } from '../../services/medicalRecordService';

export default function DoctorMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorRecords({ limit: 50 });
      setRecords(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medical records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return (
    <DashboardLayout
      title="Medical Records"
      subtitle="Consultation records you have authored for your patients."
    >
      {loading && <LoadingState message="Loading medical records..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecords} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No medical records authored yet"
          description="Open an Approved or Completed appointment to create a consultation record."
          actionLabel="View Appointments"
          actionTo="/doctor/appointments"
        />
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-4">
          {records.map((rec) => (
            <Link
              key={rec._id}
              to={`/doctor/medical-records/${rec._id}`}
              className="block bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{rec.diagnosis}</h2>
                  <p className="text-sm text-blue-700 font-medium">
                    Patient: {rec.patient?.name || 'Patient'} ({rec.patient?.email})
                  </p>
                  <p className="text-xs text-slate-500">
                    Recorded: {new Date(rec.createdAt).toLocaleDateString()}
                    {rec.followUpDate && ` • Follow-up: ${new Date(rec.followUpDate).toLocaleDateString()}`}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/MedicalRecordDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getMedicalRecordById } from '../../services/medicalRecordService';

export default function DoctorMedicalRecordDetail() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMedicalRecordById(id);
      setRecord(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Medical record not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  return (
    <DashboardLayout
      title="Medical Record Details"
      actions={
        <Link
          to="/doctor/medical-records"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Records</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading medical record..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecord} />}

      {!loading && !error && record && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="pb-5 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">{record.diagnosis}</h2>
            <p className="mt-1 text-sm text-blue-700 font-medium">
              Patient: {record.patient?.name} ({record.patient?.email})
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Created: {new Date(record.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900">Symptoms</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.symptoms || 'None recorded'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Prescription</h3>
              <div className="mt-1 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-line">
                {record.prescription || 'No prescription recorded'}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Notes</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.notes || 'None'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Follow-up Date</h3>
              <p className="mt-1 text-slate-700">
                {record.followUpDate ? new Date(record.followUpDate).toLocaleDateString() : 'None scheduled'}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/Patients.jsx`

```jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorAppointments } from '../../services/appointmentService';

export default function DoctorPatients() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorAppointments({ limit: 100 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your patients.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const patients = useMemo(() => {
    const map = new Map();
    for (const appt of appointments) {
      const p = appt.patient;
      if (!p?.id) continue;
      if (!map.has(p.id)) {
        map.set(p.id, {
          ...p,
          appointmentCount: 1,
          lastAppointment: appt.appointmentDate,
        });
      } else {
        const prev = map.get(p.id);
        prev.appointmentCount += 1;
        if (new Date(appt.appointmentDate) > new Date(prev.lastAppointment)) {
          prev.lastAppointment = appt.appointmentDate;
        }
      }
    }
    const list = Array.from(map.values());
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q)
    );
  }, [appointments, search]);

  return (
    <DashboardLayout
      title="My Patients"
      subtitle="Patients with whom you have an assigned appointment relationship."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patients by name, email, or phone..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading patients..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadPatients} />}
      {!loading && !error && patients.length === 0 && (
        <EmptyState
          icon={Users}
          title="No patients found"
          description="Patients who book appointments with you will appear here."
        />
      )}

      {!loading && !error && patients.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {patients.map((p) => (
            <Link
              key={p.id}
              to={`/doctor/patients/${p.id}`}
              className="p-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
            >
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-900 truncate">{p.name}</p>
                <p className="text-xs text-slate-600">
                  {p.email} {p.phone ? `• ${p.phone}` : ''}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {p.appointmentCount} appointment{p.appointmentCount > 1 ? 's' : ''} • Last:{' '}
                  {new Date(p.lastAppointment).toLocaleDateString()}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/PatientDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorAppointments } from '../../services/appointmentService';
import { getDoctorPatientRecords } from '../../services/medicalRecordService';

export default function DoctorPatientDetail() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, recRes] = await Promise.all([
        getDoctorAppointments({ limit: 100 }),
        getDoctorPatientRecords(id, { limit: 50 }),
      ]);
      const matching = (apptRes.data || []).filter((a) => a.patient?.id === id);
      setAppointments(matching);
      setPatient(matching[0]?.patient || null);
      setRecords(recRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load patient records.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <DashboardLayout
      title={patient ? patient.name : 'Patient History'}
      subtitle={patient ? `${patient.email} ${patient.phone ? `• ${patient.phone}` : ''}` : ''}
      actions={
        <Link
          to="/doctor/patients"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Patients</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading patient clinical history..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Appointments With You ({appointments.length})
            </h2>
            {appointments.length === 0 ? (
              <p className="text-sm text-slate-500">No appointments found for this patient.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <Link
                    key={a.id}
                    to={`/doctor/appointments/${a.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(a.appointmentDate).toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">{a.reason}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-3">
              <FileText className="h-4 w-4 text-blue-600" />
              <span>Medical Records Authored by You ({records.length})</span>
            </h2>
            {records.length === 0 ? (
              <p className="text-sm text-slate-500">No medical records created for this patient yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <Link
                    key={rec._id}
                    to={`/doctor/medical-records/${rec._id}`}
                    className="py-3 block hover:bg-slate-50 -mx-2 px-2 rounded-lg"
                  >
                    <p className="text-sm font-semibold text-slate-900">{rec.diagnosis}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(rec.createdAt).toLocaleDateString()}
                      {rec.followUpDate && ` • Follow-up: ${new Date(rec.followUpDate).toLocaleDateString()}`}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/Availability.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorProfile, updateDoctorProfile } from '../../services/doctorService';

export default function DoctorAvailability() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorProfile();
      setProfile(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load availability status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleToggle = async () => {
    if (!profile) return;
    setUpdating(true);
    setSuccess('');
    setError('');
    try {
      const res = await updateDoctorProfile({ isAvailable: !profile.isAvailable });
      setProfile(res.data);
      setSuccess(
        res.data.isAvailable
          ? 'You are now marked as AVAILABLE for patient bookings.'
          : 'You are now marked as UNAVAILABLE for new bookings.'
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardLayout
      title="Availability Management"
      subtitle="Control whether patients can discover you and book new appointments."
    >
      {loading && <LoadingState message="Loading availability..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadProfile} />}

      {!loading && !error && profile && (
        <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Booking Availability</h2>
                <p className="text-sm text-slate-600">
                  Verification Status: <StatusBadge status={profile.verificationStatus} className="ml-1" />
                </p>
              </div>
            </div>
            <StatusBadge status={profile.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
          </div>

          {success && (
            <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <p className="text-sm text-slate-600">
            The backend enforces both <strong>VERIFIED</strong> status and{' '}
            <strong>isAvailable = true</strong> before patients can book a 30-minute consultation slot
            with you.
          </p>

          <button
            type="button"
            disabled={updating}
            onClick={handleToggle}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium text-white transition cursor-pointer disabled:opacity-60 ${
              profile.isAvailable
                ? 'bg-slate-700 hover:bg-slate-800'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {updating
              ? 'Updating...'
              : profile.isAvailable
                ? 'Set as Unavailable'
                : 'Set as Available'}
          </button>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/doctor/Profile.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Save, CheckCircle2, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorProfile, updateDoctorProfile } from '../../services/doctorService';

export default function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    specialization: '',
    qualification: '',
    experienceYears: 0,
    consultationFee: 0,
    languages: '',
    bio: '',
    isAvailable: true,
  });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorProfile();
      const d = res.data;
      setProfile(d);
      setForm({
        specialization: d.specialization || '',
        qualification: d.qualification || '',
        experienceYears: d.experienceYears ?? 0,
        consultationFee: d.consultationFee ?? 0,
        languages: Array.isArray(d.languages) ? d.languages.join(', ') : '',
        bio: d.bio || '',
        isAvailable: Boolean(d.isAvailable),
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctor profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSuccess('');

    if (!form.specialization.trim() || !form.qualification.trim()) {
      setSaveError('Specialization and qualification are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        specialization: form.specialization.trim(),
        qualification: form.qualification.trim(),
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
        languages: form.languages
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        bio: form.bio.trim(),
        isAvailable: form.isAvailable,
      };
      const res = await updateDoctorProfile(payload);
      setProfile(res.data);
      setSuccess('Professional profile updated successfully.');
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Doctor Profile"
      subtitle="Manage your professional credentials, consultation fee, and bio."
    >
      {loading && <LoadingState message="Loading doctor profile..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadProfile} />}

      {!loading && !error && profile && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Dr. {profile.name}</h2>
              <p className="text-sm text-slate-600">{profile.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={profile.verificationStatus} />
              <StatusBadge status={profile.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
            </div>
          </div>

          {profile.verificationStatus === 'VERIFIED' && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Note: Changing your specialization or qualification will reset your verification status
                to PENDING for administrator re-review. Registration number is read-only.
              </span>
            </div>
          )}

          {saveError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {saveError}
            </div>
          )}

          {success && (
            <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Registration Number (Read-only)
                </label>
                <input
                  type="text"
                  disabled
                  value={profile.registrationNumber || ''}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Specialization *</label>
                <input
                  type="text"
                  required
                  value={form.specialization}
                  onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Qualification *</label>
                <input
                  type="text"
                  required
                  value={form.qualification}
                  onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Experience (Years) *</label>
                <input
                  type="number"
                  min={0}
                  max={70}
                  required
                  value={form.experienceYears}
                  onChange={(e) => setForm((p) => ({ ...p, experienceYears: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Consultation Fee (₹) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.consultationFee}
                  onChange={(e) => setForm((p) => ({ ...p, consultationFee: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Languages (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.languages}
                  onChange={(e) => setForm((p) => ({ ...p, languages: e.target.value }))}
                  placeholder="Punjabi, Hindi, English"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
              <textarea
                rows={3}
                maxLength={500}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="doc-available"
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
              />
              <label htmlFor="doc-available" className="text-sm text-slate-700">
                Available for new appointment bookings
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
```

# Batch 6: Admin Portal (P1 & P2)

## `client/src/pages/admin/Dashboard.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Stethoscope, ShieldAlert, ShieldCheck, CalendarCheck, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getAdminStats, getPendingDoctors } from '../../services/adminService';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, pendingRes] = await Promise.all([
        getAdminStats(),
        getPendingDoctors({ limit: 5 }),
      ]);
      setStats(statsRes.data);
      setPendingDoctors(pendingRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle={`Signed in as ${user?.name || 'Admin'}. Oversee doctor verification, users, and appointments.`}
    >
      {loading && <LoadingState variant="cards" message="Loading platform metrics..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              subtitle={`${stats.totalPatients} patients`}
              icon={Users}
              to="/admin/users"
              tone="blue"
            />
            <StatCard
              title="Total Doctors"
              value={stats.totalDoctors}
              subtitle={`${stats.verifiedDoctors} verified`}
              icon={Stethoscope}
              to="/admin/doctors"
              tone="teal"
            />
            <StatCard
              title="Pending Verification"
              value={stats.pendingDoctors}
              subtitle="Awaiting admin review"
              icon={ShieldAlert}
              to="/admin/doctors/pending"
              tone="amber"
            />
            <StatCard
              title="Verified Doctors"
              value={stats.verifiedDoctors}
              subtitle="Eligible for booking"
              icon={ShieldCheck}
              to="/admin/doctors"
              tone="emerald"
            />
            <StatCard
              title="Total Appointments"
              value={stats.totalAppointments}
              subtitle={`${stats.pendingAppointments} pending • ${stats.completedAppointments} completed`}
              icon={CalendarCheck}
              to="/admin/appointments"
              tone="blue"
            />
            <StatCard
              title="Rejected Doctors"
              value={stats.rejectedDoctors}
              subtitle="Failed verification"
              icon={ShieldAlert}
              to="/admin/doctors"
              tone="red"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Pending Doctor Verifications</h2>
              <Link to="/admin/doctors/pending" className="text-xs font-medium text-blue-600 hover:underline">
                Review all
              </Link>
            </div>
            {pendingDoctors.length === 0 ? (
              <p className="text-sm text-slate-500 py-3">No doctors awaiting verification.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingDoctors.map((doc) => (
                  <Link
                    key={doc.id}
                    to={`/admin/doctors/${doc.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        Dr. {doc.user?.name} — {doc.specialization}
                      </p>
                      <p className="text-xs text-slate-500">
                        Reg: {doc.registrationNumber} • {doc.qualification}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={doc.verificationStatus} />
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/PendingDoctors.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Check, X, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { getPendingDoctors, rejectDoctor, verifyDoctor } from '../../services/adminService';

export default function AdminPendingDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [dialog, setDialog] = useState(null); // { doc, type: 'VERIFY' | 'REJECT' }
  const [processing, setProcessing] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPendingDoctors({ limit: 50 });
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load pending doctors.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleConfirm = async (reason) => {
    if (!dialog) return;
    setProcessing(true);
    setActionError('');
    try {
      if (dialog.type === 'VERIFY') {
        await verifyDoctor(dialog.doc.id);
      } else {
        await rejectDoctor(dialog.doc.id, reason);
      }
      setDialog(null);
      await loadDoctors();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed.');
      setDialog(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Pending Doctor Verifications"
      subtitle="Review medical credentials and approve or reject doctor registrations."
    >
      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading pending doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}

      {!loading && !error && doctors.length === 0 && (
        <EmptyState
          icon={ShieldCheck}
          title="All caught up"
          description="There are no pending doctor registrations right now."
          actionLabel="View All Doctors"
          actionTo="/admin/doctors"
        />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="space-y-4">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">Dr. {doc.user?.name}</h2>
                  <StatusBadge status={doc.verificationStatus} />
                </div>
                <p className="text-sm text-blue-700 font-medium">
                  {doc.specialization} • {doc.qualification}
                </p>
                <p className="text-xs text-slate-600">
                  Reg No: <span className="font-mono font-medium">{doc.registrationNumber}</span> •{' '}
                  {doc.experienceYears} yrs experience • {doc.user?.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/admin/doctors/${doc.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspect</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDialog({ doc, type: 'VERIFY' })}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDialog({ doc, type: 'REJECT' })}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(dialog)}
        title={dialog?.type === 'VERIFY' ? 'Approve Doctor Verification' : 'Reject Doctor Verification'}
        message={
          dialog
            ? `Are you sure you want to ${dialog.type === 'VERIFY' ? 'verify' : 'reject'} Dr. ${dialog.doc.user?.name} (${dialog.doc.registrationNumber})?`
            : ''
        }
        confirmLabel={dialog?.type === 'VERIFY' ? 'Approve Doctor' : 'Reject Doctor'}
        confirmTone={dialog?.type === 'REJECT' ? 'danger' : 'primary'}
        requireReason={dialog?.type === 'REJECT'}
        reasonLabel="Rejection Reason"
        reasonPlaceholder="Provide a clear reason (minimum 5 characters)..."
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/DoctorDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  getDoctorByIdAdmin,
  rejectDoctor,
  updateDoctorAvailability,
  verifyDoctor,
} from '../../services/adminService';

export default function AdminDoctorDetail() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState(null); // 'VERIFY' | 'REJECT'
  const [processing, setProcessing] = useState(false);

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorByIdAdmin(id);
      setDoctor(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const handleConfirm = async (reason) => {
    setProcessing(true);
    try {
      if (dialog === 'VERIFY') {
        await verifyDoctor(id);
      } else {
        await rejectDoctor(id, reason);
      }
      setDialog(null);
      await loadDoctor();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
      setDialog(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleAvailability = async () => {
    try {
      await updateDoctorAvailability(id, !doctor.isAvailable);
      await loadDoctor();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <DashboardLayout
      title="Doctor Review"
      actions={
        <Link
          to="/admin/doctors"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Doctors</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading doctor details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}

      {!loading && !error && doctor && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">Dr. {doctor.user?.name}</h2>
                <StatusBadge status={doctor.verificationStatus} />
                <StatusBadge status={doctor.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
              </div>
              <p className="text-sm text-slate-600 mt-1">{doctor.user?.email}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {doctor.verificationStatus === 'PENDING' && (
                <>
                  <button
                    type="button"
                    onClick={() => setDialog('VERIFY')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDialog('REJECT')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleToggleAvailability}
                className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {doctor.isAvailable ? 'Set Unavailable' : 'Set Available'}
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Specialization</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.specialization}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Qualification</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.qualification}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Registration Number</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">{doctor.registrationNumber}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Experience</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.experienceYears} years</dd>
            </div>
            <div>
              <dt className="text-slate-500">Consultation Fee</dt>
              <dd className="mt-1 font-medium text-slate-900">₹{doctor.consultationFee}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.user?.phone || '—'}</dd>
            </div>
            {doctor.rejectionReason && (
              <div className="sm:col-span-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <dt className="text-xs font-medium text-red-700">Rejection Reason</dt>
                <dd className="mt-1 text-sm text-red-900">{doctor.rejectionReason}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(dialog)}
        title={dialog === 'VERIFY' ? 'Approve Doctor' : 'Reject Doctor'}
        message={`Confirm ${dialog === 'VERIFY' ? 'approval' : 'rejection'} for Dr. ${doctor?.user?.name}?`}
        confirmLabel={dialog === 'VERIFY' ? 'Approve' : 'Reject'}
        confirmTone={dialog === 'REJECT' ? 'danger' : 'primary'}
        requireReason={dialog === 'REJECT'}
        reasonLabel="Rejection Reason"
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Doctors.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Stethoscope, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAllDoctorsAdmin, updateDoctorAvailability } from '../../services/adminService';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (statusFilter) params.verificationStatus = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await getAllDoctorsAdmin(params);
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadDoctors, 250);
    return () => clearTimeout(t);
  }, [loadDoctors]);

  const toggleAvailability = async (doc) => {
    try {
      await updateDoctorAvailability(doc.id, !doc.isAvailable);
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <DashboardLayout
      title="All Doctors"
      subtitle="Monitor doctor verification status and booking availability."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, specialization, or reg number..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Verification Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading && <LoadingState message="Loading doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
      {!loading && !error && doctors.length === 0 && (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Try adjusting your filters." />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {doctors.map((doc) => (
            <div key={doc.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">Dr. {doc.user?.name}</h2>
                  <StatusBadge status={doc.verificationStatus} />
                  <StatusBadge status={doc.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
                </div>
                <p className="text-xs text-slate-600">
                  {doc.specialization} • Reg: {doc.registrationNumber} • {doc.user?.email}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/admin/doctors/${doc.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Details</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleAvailability(doc)}
                  className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  {doc.isAvailable ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Users.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { getUsers, updateUserStatus } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();
      const res = await getUsers(params);
      setUsers(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 250);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggleConfirm = async () => {
    if (!toggleTarget) return;
    setProcessing(true);
    try {
      await updateUserStatus(toggleTarget.id, !toggleTarget.isActive);
      setToggleTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update user status.');
      setToggleTarget(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="View registered users and manage account activation status."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="PATIENT">Patients</option>
          <option value="DOCTOR">Doctors</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {loading && <LoadingState message="Loading users..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadUsers} />}
      {!loading && !error && users.length === 0 && (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search or role filter." />
      )}

      {!loading && !error && users.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {users.map((u) => {
            const isSelf = u.id === currentUser?.id;
            return (
              <div key={u.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-base font-semibold text-slate-900 truncate">{u.name}</p>
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {u.role}
                    </span>
                    <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </div>
                  <p className="text-xs text-slate-600 truncate">
                    {u.email} {u.phone ? `• ${u.phone}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/admin/users/${u.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </Link>
                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => setToggleTarget(u)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                        u.isActive
                          ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? 'Deactivate User Account' : 'Activate User Account'}
        message={`Are you sure you want to ${toggleTarget?.isActive ? 'deactivate' : 'activate'} ${toggleTarget?.name}?`}
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        confirmTone={toggleTarget?.isActive ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleToggleConfirm}
        onCancel={() => setToggleTarget(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/UserDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getUserByIdAdmin } from '../../services/adminService';

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUser = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getUserByIdAdmin(id);
      setUser(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'User not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <DashboardLayout
      title="User Details"
      actions={
        <Link
          to="/admin/users"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Users</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading user details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadUser} />}

      {!loading && !error && user && (
        <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-600">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {user.role}
              </span>
              <StatusBadge status={user.isActive ? 'ACTIVE' : 'INACTIVE'} />
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.phone || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Auth Provider</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.authProvider || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Profile Complete</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.isProfileComplete ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Gender</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {(user.gender || 'PREFER_NOT_TO_SAY').replace(/_/g, ' ')}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Address</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {[user.address?.village, user.address?.district, user.address?.state, user.address?.pincode]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Appointments.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAdminAppointments } from '../../services/adminService';

const STATUSES = ['', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (status) params.status = status;
      const res = await getAdminAppointments(params);
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  return (
    <DashboardLayout
      title="Appointment Monitoring"
      subtitle="Platform-level appointment oversight (clinical notes and medical records remain private)."
    >
      <div className="mb-6 max-w-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by appointment status"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUSES.map((s) => (
            <option key={s || 'ALL'} value={s}>
              {s || 'All Statuses'}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState message="Loading appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}
      {!loading && !error && appointments.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description="No appointments match the selected status filter."
        />
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm overflow-hidden">
          {appointments.map((appt) => (
            <div key={appt.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <p className="text-sm font-semibold text-slate-900">
                    {appt.patient?.name || 'Patient'} → Dr. {appt.doctor?.name || 'Doctor'}
                  </p>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode} •{' '}
                  {appt.doctor?.specialization}
                </p>
              </div>
              <span className="text-xs text-slate-500 shrink-0">
                Created {new Date(appt.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/AdminLogin.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login, logout, isAuthenticated, user, isProfileComplete } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (!isProfileComplete) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(getDashboardPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, isProfileComplete, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Admin email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (res.user?.role !== 'ADMIN') {
        logout();
        setError('Access denied. Administrator credentials are required.');
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Administrator Sign In</h1>
              <p className="text-xs text-slate-500">NabhaCare Governance & Verification Portal</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="testadmin@nabhacare.local"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Patient or doctor?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Use the standard sign-in page
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

# Batch 7: Shared Components, Context & Services

## `client/src/components/dashboard/DashboardLayout.jsx`

```jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Stethoscope } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const profilePath =
    role === 'PATIENT'
      ? '/patient/profile'
      : role === 'DOCTOR'
        ? '/doctor/profile'
        : '/admin/dashboard';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <Stethoscope className="h-6 w-6 text-blue-700" />
              <span className="font-semibold text-xl text-blue-700">NabhaCare</span>
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            {user && (
              <Link
                to={profilePath}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <span className="font-medium text-slate-800">{user.name}</span>
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {user.role}
                  </span>
                </div>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-w-0">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto w-full">
          {(title || actions) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {title && <h1 className="text-2xl font-bold text-slate-900">{title}</h1>}
                {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
```

## `client/src/components/dashboard/Sidebar.jsx`

```jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  X,
  Home,
  Stethoscope,
  CalendarCheck,
  CalendarPlus,
  FileText,
  FileSearch,
  User,
  Users,
  ShieldCheck,
  Clock,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ROLE_LINKS = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Overview', icon: Home },
    { to: '/patient/doctors', label: 'Find Doctors', icon: Stethoscope },
    { to: '/patient/book-appointment', label: 'Book Appointment', icon: CalendarPlus },
    { to: '/patient/appointments', label: 'My Appointments', icon: CalendarCheck },
    { to: '/patient/medical-records', label: 'Medical Records', icon: FileText },
    { to: '/patient/documents', label: 'Medical Documents', icon: FileSearch },
    { to: '/patient/profile', label: 'My Profile', icon: User },
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Overview', icon: Home },
    { to: '/doctor/appointments', label: 'Appointments', icon: CalendarCheck },
    { to: '/doctor/patients', label: 'My Patients', icon: Users },
    { to: '/doctor/medical-records', label: 'Medical Records', icon: FileText },
    { to: '/doctor/documents', label: 'Documents', icon: FileSearch },
    { to: '/doctor/availability', label: 'Availability', icon: Clock },
    { to: '/doctor/profile', label: 'My Profile', icon: User },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview', icon: Home },
    { to: '/admin/doctors/pending', label: 'Pending Doctors', icon: ShieldCheck },
    { to: '/admin/doctors', label: 'All Doctors', icon: Stethoscope },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const links = ROLE_LINKS[role] || [];

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Dashboard navigation"
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transform transition-transform duration-200 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between md:hidden pb-3 mb-3 border-b border-slate-200">
            <span className="font-semibold text-blue-700">Menu</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/admin/doctors'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 w-full transition cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
```

## `client/src/components/ProtectedRoute.jsx`

```jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ requireComplete = true }) {
  const { isAuthenticated, isLoading, isProfileComplete } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireComplete && !isProfileComplete) {
    return <Navigate to="/complete-profile" replace />;
  }

  return <Outlet />;
}
```

## `client/src/components/RoleBasedRoute.jsx`

```jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../context/AuthContext';

export default function RoleBasedRoute({ allowedRoles }) {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Outlet />;
}
```

## `client/src/components/common/StatusBadge.jsx`

```jsx
import React from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-blue-50 text-blue-800 border-blue-200',
  VERIFIED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-800 border-red-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border-slate-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  INACTIVE: 'bg-red-50 text-red-800 border-red-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  UNAVAILABLE: 'bg-slate-100 text-slate-700 border-slate-200',
  PATIENT_ATTACHMENT: 'bg-blue-50 text-blue-700 border-blue-200',
  PRESCRIPTION: 'bg-teal-50 text-teal-700 border-teal-200',
  LAB_REPORT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  OTHER: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const display = label || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {display}
    </span>
  );
}
```

## `client/src/components/common/LoadingState.jsx`

```jsx
import React from 'react';

export default function LoadingState({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
            <div className="h-4 w-1/3 bg-slate-200 rounded mb-3" />
            <div className="h-7 w-1/2 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-2/3 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-10 flex flex-col items-center justify-center text-center" aria-busy="true">
      <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm text-slate-600">{message}</p>
    </div>
  );
}
```

## `client/src/components/common/EmptyState.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">{description}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
```

## `client/src/components/common/ErrorState.jsx`

```jsx
import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data. Please try again.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-lg mx-auto my-4"
    >
      <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
```

## `client/src/components/common/ConfirmationDialog.jsx`

```jsx
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmTone = 'danger',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Enter reason (minimum 5 characters)...',
  minReasonLength = 5,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setReasonError('');
    }
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && reason.trim().length < minReasonLength) {
      setReasonError(`Please enter at least ${minReasonLength} characters.`);
      return;
    }
    onConfirm(requireReason ? reason.trim() : undefined);
  };

  const btnTone =
    confirmTone === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}

        {requireReason && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {reasonLabel} *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              placeholder={reasonPlaceholder}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {reasonError && <p className="mt-1 text-xs text-red-600">{reasonError}</p>}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-medium rounded-lg disabled:opacity-60 transition cursor-pointer ${btnTone}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
```

## `client/src/components/common/StatCard.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function StatCard({ title, value, subtitle, icon: Icon, to, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-700',
    red: 'bg-red-50 text-red-700',
  };

  const content = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex items-start justify-between gap-4 h-full">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600 truncate">{title}</p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${tones[tone] || tones.blue}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}
```

## `client/src/components/common/PageHeader.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions = null }) {
  return (
    <div className="mb-6">
      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs text-slate-500 mb-2 flex-wrap">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-blue-600 transition">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-slate-700 font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
```

## `client/src/context/AuthContext.jsx`

```jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TOKEN_STORAGE_KEY } from '../lib/api';
import {
  completeUserProfile,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';
import { updateProfile as updateProfileRequest } from '../services/userService';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user || null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const handleOAuthCallback = useCallback(
    async (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        return data.user;
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession]
  );

  const completeProfile = useCallback(async (payload) => {
    const data = await completeUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const updateUserProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      role: user?.role || null,
      isProfileComplete: Boolean(user?.isProfileComplete),
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      refreshUser: initializeAuth,
    }),
    [
      user,
      isLoading,
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
```

## `client/src/lib/api.js`

```js
import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'nabhacare_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token on every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Notify AuthContext on 401 Unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
```

## `client/src/services/authService.js`

```js
import api from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Register a new PATIENT or DOCTOR account.
 * POST /auth/register
 */
export async function registerUser(payload) {
  // Axios baseURL already includes '/api', so we only use the route after that.
  const { data } = await api.post('/auth/register', payload);
  return data;
}

/**
 * Log in with email and password.
 * POST /auth/login
 */
export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Fetch the currently authenticated user.
 * GET /auth/me
 */
export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

/**
 * Complete profile for a Google OAuth user.
 * PATCH /auth/complete-profile
 */
export async function completeUserProfile(payload) {
  const { data } = await api.patch('/auth/complete-profile', payload);
  return data;
}

/**
 * Build the backend Google OAuth start URL for the selected role.
 * GET /auth/google?role=PATIENT|DOCTOR
 */
export function getGoogleAuthUrl(role) {
  // API_BASE already ends with '/api', so we append the route without another '/api'.
  return `${API_BASE}/auth/google?role=${encodeURIComponent(role)}`;
}
```

## `client/src/services/userService.js`

```js
import api from '../lib/api';

export async function getProfile() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload);
  return data;
}
```

## `client/src/services/doctorService.js`

```js
import api from '../lib/api';

export async function getDoctors(params = {}) {
  const { data } = await api.get('/doctors', { params });
  return data;
}

export async function getDoctorById(id) {
  const { data } = await api.get(`/doctors/${id}`);
  return data;
}

export async function getDoctorProfile() {
  const { data } = await api.get('/doctors/profile/me');
  return data;
}

export async function updateDoctorProfile(payload) {
  const { data } = await api.patch('/doctors/profile', payload);
  return data;
}
```

## `client/src/services/appointmentService.js`

```js
import api from '../lib/api';

export async function createAppointment(payload) {
  const { data } = await api.post('/appointments', payload);
  return data;
}

export async function getMyAppointments(params = {}) {
  const { data } = await api.get('/appointments/my', { params });
  return data;
}

export async function getDoctorAppointments(params = {}) {
  const { data } = await api.get('/appointments/doctor', { params });
  return data;
}

export async function getAppointmentById(id) {
  const { data } = await api.get(`/appointments/${id}`);
  return data;
}

export async function updateAppointmentStatus(id, status) {
  const { data } = await api.patch(`/appointments/${id}/status`, { status });
  return data;
}

export async function cancelAppointment(id, reason) {
  const { data } = await api.patch(`/appointments/${id}/cancel`, { reason });
  return data;
}

export async function completeAppointment(id) {
  const { data } = await api.patch(`/appointments/${id}/complete`);
  return data;
}

export async function getBookedSlots(doctorId, date) {
  const { data } = await api.get('/appointments/booked-slots', {
    params: { doctorId, date },
  });
  return data;
}
```

## `client/src/services/medicalRecordService.js`

```js
import api from '../lib/api';

export async function createMedicalRecord(payload) {
  const { data } = await api.post('/medical-records', payload);
  return data;
}

export async function getPatientRecords(params = {}) {
  const { data } = await api.get('/medical-records/my', { params });
  return data;
}

export async function getDoctorRecords(params = {}) {
  const { data } = await api.get('/medical-records/doctor/my', { params });
  return data;
}

export async function getDoctorPatientRecords(patientId, params = {}) {
  const { data } = await api.get(`/medical-records/patient/${patientId}`, { params });
  return data;
}

export async function getMedicalRecordById(id) {
  const { data } = await api.get(`/medical-records/${id}`);
  return data;
}
```

## `client/src/services/medicalDocumentService.js`

```js
import api from '../lib/api';

export async function uploadDocument(formData, onProgress) {
  const { data } = await api.post('/medical-documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
  return data;
}

export async function getMyDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/my', { params });
  return data;
}

export async function getDoctorDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/doctor/my', { params });
  return data;
}

export async function getAppointmentDocuments(appointmentId, params = {}) {
  const { data } = await api.get(`/medical-documents/appointment/${appointmentId}`, { params });
  return data;
}

export async function getDocumentById(id) {
  const { data } = await api.get(`/medical-documents/${id}`);
  return data;
}

export async function getDocumentAccessUrl(id, download = false) {
  const { data } = await api.get(`/medical-documents/${id}/access`, {
    params: { download: download ? 'true' : undefined },
  });
  return data;
}
```

## `client/src/services/adminService.js`

```js
import api from '../lib/api';

export async function getPendingDoctors(params = {}) {
  const { data } = await api.get('/admin/doctors/pending', { params });
  return data;
}

export async function verifyDoctor(id) {
  const { data } = await api.patch(`/admin/doctors/${id}/verify`);
  return data;
}

export async function rejectDoctor(id, reason) {
  const { data } = await api.patch(`/admin/doctors/${id}/reject`, { reason });
  return data;
}

export async function updateDoctorAvailability(id, isAvailable) {
  const { data } = await api.patch(`/admin/doctors/${id}/status`, { isAvailable });
  return data;
}

export async function getUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function updateUserStatus(id, isActive) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
  return data;
}

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function getAllDoctorsAdmin(params = {}) {
  const { data } = await api.get('/admin/doctors', { params });
  return data;
}

export async function getDoctorByIdAdmin(id) {
  const { data } = await api.get(`/admin/doctors/${id}`);
  return data;
}

export async function getUserByIdAdmin(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}

export async function getAdminAppointments(params = {}) {
  const { data } = await api.get('/admin/appointments', { params });
  return data;
}
```

# Batch A: Public Pages and Shared States

Checklist: `FindDoctors`, `DoctorDetails`, `About`, `Contact`, `DoctorCard`, `Pagination`, `LoadingState`, `EmptyState`, and `ErrorState`.

## `client/src/pages/public/FindDoctors.jsx`

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import { Search, Stethoscope, X } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import DoctorCard from '../../components/doctors/DoctorCard';
import { getDoctors } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

const PAGE_SIZE = 12;
const SPECIALIZATIONS = ['All', 'General Medicine', 'Pediatrics', 'Gynecology', 'Cardiology', 'Dermatology'];

export default function FindDoctors() {
  const { isAuthenticated, role } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [specializationText, setSpecializationText] = useState('');
  const [sortBy, setSortBy] = useState('experienceYears');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: PAGE_SIZE, sortBy, order };
      if (search.trim()) params.search = search.trim();
      if (specializationText.trim()) params.specialization = specializationText.trim();
      else if (specialization) params.specialization = specialization;
      const response = await getDoctors(params);
      setDoctors(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order, search, specialization, specializationText]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const handleReset = () => {
    setSearch('');
    setSpecialization('');
    setSpecializationText('');
    setSortBy('experienceYears');
    setOrder('desc');
    setPage(1);
  };

  const hasActiveFilters = Boolean(search.trim() || specialization || specializationText.trim());
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-14 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-forest/20 bg-cream/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-forest" />
              Admin-Verified Directory
            </div>
            <h1 className="reveal mt-6 font-display text-[12vw] leading-[0.94] text-forest sm:text-[7vw] lg:text-[4.75vw]">
              FIND VERIFIED DOCTORS
            </h1>
            <p className="reveal mt-4 max-w-xl text-base leading-relaxed text-forest/75" style={{ animationDelay: '0.15s' }}>
              Browse verified doctors serving Nabha and nearby villages. Compare qualifications, experience, and fees before booking.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mb-8 rounded-[2rem] border-2 border-forest/10 bg-olive/50 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter by specialization">
              {SPECIALIZATIONS.map((item) => {
                const value = item === 'All' ? '' : item;
                const selected = specialization === value;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSpecialization(value);
                      setSpecializationText('');
                      setPage(1);
                    }}
                    className={`min-h-10 rounded-full border px-4 text-[10px] font-bold uppercase tracking-[0.12em] transition ${selected ? 'border-forest bg-forest text-cream' : 'border-forest/20 bg-cream text-forest hover:bg-sage/60'}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/55" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  placeholder="Search by doctor name..."
                  aria-label="Search doctors by name"
                  className="w-full rounded-full border border-forest/15 bg-cream py-3 pl-11 pr-4 text-sm text-forest placeholder:text-forest/50 focus:outline-forest"
                />
              </div>
              <label className="sr-only" htmlFor="specialization-filter">Search specialization</label>
              <input
                id="specialization-filter"
                type="search"
                value={specializationText}
                onChange={(event) => { setSpecializationText(event.target.value); setSpecialization(''); setPage(1); }}
                placeholder="Other specialization..."
                aria-label="Search by another specialization"
                className="w-full rounded-full border border-forest/15 bg-cream px-4 py-3 text-sm text-forest placeholder:text-forest/50 focus:outline-forest"
              />
              <div className="flex gap-2">
                <label className="sr-only" htmlFor="doctor-sort">Sort doctors</label>
                <select
                  id="doctor-sort"
                  value={`${sortBy}:${order}`}
                  onChange={(event) => { const [field, direction] = event.target.value.split(':'); setSortBy(field); setOrder(direction); setPage(1); }}
                  className="w-full rounded-full border border-forest/15 bg-cream px-4 py-3 text-sm font-medium text-forest focus:outline-forest"
                >
                  <option value="experienceYears:desc">Most Experienced</option>
                  <option value="consultationFee:asc">Lowest Fee</option>
                  <option value="consultationFee:desc">Highest Fee</option>
                </select>
                {hasActiveFilters && (
                  <button type="button" onClick={handleReset} aria-label="Reset filters" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-forest/20 bg-cream px-3.5 text-forest transition hover:bg-forest hover:text-cream">
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading && <LoadingState variant="cards" message="Loading verified doctors..." />}
          {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
          {!loading && !error && doctors.length === 0 && (
            <EmptyState icon={Stethoscope} title="No doctors match your search" description="Try clearing your filters or searching with a different name or specialization." actionLabel="Reset Filters" onAction={handleReset} />
          )}
          {!loading && !error && doctors.length > 0 && (
            <>
              <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/65" aria-live="polite">
                Showing <span className="text-forest">{doctors.length}</span> of <span className="text-forest">{total}</span> verified doctors
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} isAuthenticated={isAuthenticated} role={role} />)}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/DoctorDetails.jsx`

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, CalendarPlus, Clock3, GraduationCap, IndianRupee,
  Languages, MapPin, ShieldCheck,
} from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorById } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDetails() {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDoctorById(id);
      setDoctor(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found or unavailable.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadDoctor(); }, [loadDoctor]);

  const bookingAvailable = role !== 'DOCTOR' && role !== 'ADMIN';
  const appointmentPath = `/patient/book-appointment?doctorId=${id}`;
  const bookPath = isAuthenticated ? appointmentPath : `/login?redirect=${encodeURIComponent(appointmentPath)}`;
  const location = doctor && [doctor.address?.village, doctor.address?.district, doctor.address?.state, doctor.address?.pincode].filter(Boolean).join(', ');

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className={`mx-auto w-full max-w-7xl flex-1 px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8 ${bookingAvailable ? 'pb-28 lg:pb-16' : 'pb-16'}`}>
        <Link to="/find-doctors" className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-full border border-forest/15 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-forest/80 transition hover:border-forest/35 hover:text-forest">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> Back to Doctors
        </Link>
        {loading && <LoadingState message="Loading doctor profile..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}
        {!loading && !error && doctor && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <article className="reveal rounded-[2.5rem] border-2 border-forest/10 bg-olive/45 p-6 sm:p-10">
              <div className="flex flex-col gap-5 border-b border-forest/15 pb-7 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                    <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Admin-verified doctor
                  </span>
                  <h1 className="font-display text-4xl leading-[0.95] text-forest sm:text-5xl">DR. {doctor.name?.toUpperCase()}</h1>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-forest/75">{doctor.specialization}</p>
                </div>
                <div className="rounded-[1.5rem] bg-forest px-4 py-3 text-cream sm:max-w-52">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">Verified profile</p>
                  <p className="mt-1 text-sm leading-relaxed">Qualifications are reviewed before doctors appear in this directory.</p>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <GraduationCap aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Qualification</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.qualification || 'Not provided'}</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <Clock3 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Experience</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.experienceYears} years</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <IndianRupee aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Consultation fee</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.consultationFee > 0 ? `₹${doctor.consultationFee}` : 'Free'}</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <Languages aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Languages</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.languages?.length ? doctor.languages.join(', ') : 'Not provided'}</dd></div>
                </div>
                {location && (
                  <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4 sm:col-span-2">
                    <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                    <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Location</dt><dd className="mt-1 text-sm font-semibold text-forest">{location}</dd></div>
                  </div>
                )}
              </dl>

              <div className="border-t border-forest/15 pt-6">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-forest/65">About the doctor</h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-forest/80 sm:text-base">{doctor.bio || 'No biography provided by the doctor yet.'}</p>
              </div>
            </article>

            {bookingAvailable && (
              <aside className="hidden lg:sticky lg:top-24 lg:block">
                <div className="rounded-[2rem] bg-forest p-6 text-cream">
                  <CalendarPlus aria-hidden="true" className="h-6 w-6 text-sage" />
                  <h2 className="mt-4 font-display text-3xl leading-none">BOOK A VISIT</h2>
                  <p className="mt-3 text-sm leading-relaxed text-sage">Choose an available time and send an appointment request.</p>
                  <Link to={bookPath} className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-cream px-5 text-[10px] font-bold uppercase tracking-[0.16em] text-forest transition hover:bg-sage">
                    {isAuthenticated ? 'Choose a time' : 'Sign in to book'}
                  </Link>
                </div>
              </aside>
            )}
          </div>
        )}
      </main>
      {bookingAvailable && !loading && !error && doctor && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-forest/15 bg-cream/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <Link to={bookPath} className="mx-auto flex min-h-12 max-w-lg items-center justify-center gap-2 rounded-full bg-forest px-6 text-[11px] font-bold uppercase tracking-[0.18em] text-cream transition hover:bg-forest-deep">
            <CalendarPlus aria-hidden="true" className="h-4 w-4" /> {isAuthenticated ? 'Book Appointment' : 'Sign in to Book'}
          </Link>
        </div>
      )}
      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/About.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, ShieldCheck, FileText, CalendarCheck, ArrowUpRight } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Medical Professionals',
    desc: 'Every doctor registration is reviewed and verified by platform administrators before patients can book consultations.',
  },
  {
    icon: CalendarCheck,
    title: 'Structured Consultations',
    desc: 'Patients book 30-minute consultation slots and track approval, completion, or cancellation statuses transparently.',
  },
  {
    icon: FileText,
    title: 'Protected Records & Documents',
    desc: 'Medical records and uploaded lab reports are protected with strict role-based ownership checks and short-lived authenticated access links.',
  },
  {
    icon: HeartPulse,
    title: 'Built for Rural Accessibility',
    desc: 'Simple workflows designed to work smoothly on mobile phones and low-bandwidth connections.',
  },
];

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1">
        {/* Hero Band */}
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-16 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-forest/20 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="w-1.5 h-1.5 rounded-full bg-forest pulse-dot" />
              Telemedicine for Rural Punjab
            </div>

            <h1 className="reveal mt-6 font-display text-forest leading-[0.94] text-[12vw] sm:text-[7vw] lg:text-[4.75vw]">
              ABOUT NABHACARE
            </h1>

            <p
              className="reveal mt-5 max-w-2xl text-base sm:text-lg text-forest/75 leading-relaxed"
              style={{ animationDelay: '0.15s' }}
            >
              NabhaCare is a telemedicine platform built to make organized healthcare more
              accessible for patients in Nabha and surrounding rural communities across
              Punjab. It connects patients with verified doctors, streamlines appointment
              scheduling, and keeps clinical records and medical documents organized in one
              secure place.
            </p>
          </div>
        </section>

        {/* Pillars Grid */}
        <section className="bg-olive rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 my-10 sm:my-14 py-14 sm:py-20 px-6 sm:px-12">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-forest text-[10vw] sm:text-[4.5vw] leading-none mb-10">
              HOW WE WORK
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-[2.5rem] bg-cream border-2 border-forest/10 p-7"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest/10 flex items-center justify-center mb-5">
                    <Icon className="h-6 w-6 text-forest" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-forest">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest/70">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-forest text-cream rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 mb-10 py-16 px-6 text-center">
          <h2 className="font-display text-[10vw] sm:text-[4.5vw] leading-[0.95] max-w-2xl mx-auto">
            READY WHEN YOU ARE.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-sage/80 max-w-md mx-auto">
            Browse verified doctors serving Nabha or create your account in a couple of minutes.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/find-doctors"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-cream text-forest text-xs font-bold uppercase tracking-[0.18em] hover:bg-sage transition"
            >
              Browse Verified Doctors
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full border-2 border-cream text-cream text-xs font-bold uppercase tracking-[0.18em] hover:bg-cream hover:text-forest transition"
            >
              Create an Account
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/Contact.jsx`

```jsx
import React, { useState } from 'react';
import { Info } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setNotice(
      'Your input was validated locally, but automated contact email delivery is not configured on the backend yet. Please contact your clinic coordinator directly or sign in to manage appointments.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1">
        {/* Hero Band */}
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-14 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-forest/20 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="w-1.5 h-1.5 rounded-full bg-forest pulse-dot" />
              Coordinator &amp; Helpdesk
            </div>

            <h1 className="reveal mt-6 font-display text-forest leading-[0.94] text-[12vw] sm:text-[7vw] lg:text-[4.75vw]">
              CONTACT SUPPORT
            </h1>

            <p
              className="reveal mt-4 max-w-xl text-base text-forest/75 leading-relaxed"
              style={{ animationDelay: '0.15s' }}
            >
              Questions about NabhaCare? Reach out to your local clinic coordinator or
              validate your inquiry details below.
            </p>
          </div>
        </section>

        {/* Form Section */}
        <section className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-[2.5rem] bg-olive/45 border-2 border-forest/10 p-6 sm:p-10">
            <div className="p-4 rounded-[1.5rem] bg-amber-50/90 border border-amber-300/60 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-800" />
              <span>
                Note: Online contact form submission is not yet backed by an email dispatch
                endpoint. NabhaCare is not for medical emergencies. For urgent medical issues,
                please visit the nearest clinic or hospital directly.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 p-4 rounded-[1.5rem] bg-red-50/90 border border-red-200 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mt-5 p-4 rounded-[1.5rem] bg-sage/70 border border-forest/20 text-sm text-forest"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <button
                type="submit"
                className="px-7 py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition cursor-pointer"
              >
                Validate Inquiry
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
```

## `client/src/components/doctors/DoctorCard.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Clock3, IndianRupee, Languages, MapPin, ShieldCheck } from 'lucide-react';

export default function DoctorCard({ doctor, isAuthenticated, role }) {
  const initials = (doctor.name || 'Doctor')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const appointmentPath = `/patient/book-appointment?doctorId=${doctor.id}`;
  const bookPath = isAuthenticated && role === 'PATIENT'
    ? appointmentPath
    : `/login?redirect=${encodeURIComponent(appointmentPath)}`;
  const canBook = !isAuthenticated || role === 'PATIENT';
  const location = [doctor.address?.village, doctor.address?.district].filter(Boolean).join(', ');

  return (
    <article className="flex h-full flex-col justify-between rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-forest/30 sm:p-7">
      <div>
        <div className="flex items-start gap-4">
          <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-cream">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-sans text-lg font-bold tracking-tight text-forest">Dr. {doctor.name}</h2>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest/70">{doctor.specialization}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-forest">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Verified
          </span>
        </div>

        <p className="mt-4 text-sm font-medium text-forest/80">{doctor.qualification}</p>
        <dl className="mt-5 space-y-3 border-t border-forest/10 pt-5 text-sm text-forest/80">
          <div className="flex items-center gap-2.5">
            <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
            <dt className="sr-only">Experience</dt>
            <dd>{doctor.experienceYears} years experience</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <IndianRupee aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
            <dt className="sr-only">Consultation fee</dt>
            <dd>{doctor.consultationFee > 0 ? `₹${doctor.consultationFee} consultation` : 'Free consultation'}</dd>
          </div>
          {doctor.languages?.length > 0 && (
            <div className="flex items-center gap-2.5">
              <Languages aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
              <dt className="sr-only">Languages</dt>
              <dd className="truncate">{doctor.languages.join(', ')}</dd>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-2.5">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
              <dt className="sr-only">Location</dt>
              <dd>{location}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className={`mt-6 grid gap-2.5 ${canBook ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Link to={`/doctors/${doctor.id}`} className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-forest px-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-forest transition hover:bg-forest hover:text-cream">
          View Profile
        </Link>
        {canBook && (
          <Link to={bookPath} className="inline-flex min-h-11 items-center justify-center rounded-full bg-forest px-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-cream transition hover:bg-forest-deep">
            Book
          </Link>
        )}
      </div>
    </article>
  );
}
```

## `client/src/components/common/Pagination.jsx`

```jsx
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Doctor directory pages" className="mt-8 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/20 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-forest transition hover:bg-forest hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Previous
      </button>
      <span aria-live="polite" className="text-xs font-semibold text-forest/75">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/20 px-4 text-[11px] font-bold uppercase tracking-[0.16em] text-forest transition hover:bg-forest hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight aria-hidden="true" className="h-4 w-4" />
      </button>
    </nav>
  );
}
```

## `client/src/components/common/LoadingState.jsx`

```jsx
import React from 'react';

export default function LoadingState({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-6 animate-pulse">
            <div className="mb-3 h-4 w-1/3 rounded-full bg-sage" />
            <div className="mb-2 h-7 w-1/2 rounded-full bg-sage" />
            <div className="h-3 w-2/3 rounded-full bg-sage/70" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-10 text-center" aria-busy="true">
      <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-forest border-t-transparent" />
      <p className="text-sm text-forest/75">{message}</p>
    </div>
  );
}
```

## `client/src/components/common/EmptyState.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-8 text-center sm:p-10">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-forest">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-forest/75">{description}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-forest-deep"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-forest-deep cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
```

## `client/src/components/common/ErrorState.jsx`

```jsx
import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data. Please try again.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-4 max-w-lg rounded-[2rem] border border-red-200 bg-red-50 p-6 text-center"
    >
      <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-11 items-center space-x-1.5 rounded-full bg-red-800 px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-red-900 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
```

## Notes & things to check

- No new dependencies. Doctor search uses the existing `getDoctors` service and its `page`, `limit`, `sortBy`, and `order` parameters.
- Unauthenticated booking links preserve the selected doctor through `?redirect=`. Doctor and admin roles do not get patient booking actions.
- `client/src/assets/hero.png` exists; no new image was needed. The contact notice still explains that email delivery is not configured and the service is not for emergencies.
- `npm run lint` exits successfully but reports existing React warnings elsewhere in the app.

# Navigation & OAuth Routing (Dec 8, 2026)

Shared navigation now includes role-specific Google sign-in on desktop and mobile. Password and OAuth sign-in honor safe same-origin destinations, and Vercel serves the SPA entry point for nested React routes. Backend CORS includes the exact origin configured in `CLIENT_URL`.

## `client/src/components/layout/Header.jsx`

```jsx
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl, saveOAuthRedirect } from '../../services/authService';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [googleMenuOpen, setGoogleMenuOpen] = useState(false);
  const { isAuthenticated, user, isProfileComplete, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/find-doctors', label: 'Find Doctors' },
    { to: '/about', label: 'About' },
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

  const closeMenus = () => {
    setOpen(false);
    setGoogleMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-20 flex items-center">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenus}
          className="shrink-0 font-sans font-extrabold text-lg tracking-tight text-forest"
        >
          <span className="text-moss">-</span>NABHACARE
        </Link>

        {/* Desktop pill nav */}
        <nav
          className="hidden md:flex items-center gap-1 px-2 py-2 rounded-full border border-forest/10 shadow-sm"
          style={{ background: 'rgba(254,250,224,0.65)', backdropFilter: 'blur(16px)' }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-forest/70 hover:text-forest hover:bg-white/60 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardTarget}
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest/5 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-forest/80 hover:text-forest transition"
              >
                Sign in
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGoogleMenuOpen((value) => !value)}
                  aria-haspopup="menu"
                  aria-expanded={googleMenuOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-forest hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
                >
                  <GoogleMark />
                  Google
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${googleMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {googleMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-56 rounded-2xl border border-forest/10 bg-cream p-2 shadow-lg shadow-forest/15"
                  >
                    <p className="px-3 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-forest/55">Continue as</p>
                    <a role="menuitem" href={getGoogleAuthUrl('PATIENT')} onClick={() => saveOAuthRedirect(null)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-forest hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50">Patient</a>
                    <a role="menuitem" href={getGoogleAuthUrl('DOCTOR')} onClick={() => saveOAuthRedirect(null)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-forest hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50">Doctor</a>
                  </div>
                )}
              </div>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition"
                onClick={closeMenus}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-full border border-forest/15 text-forest"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile full-screen overlay */}
      {open && (
        <nav className="md:hidden fixed inset-0 top-20 bg-cream z-40 flex flex-col px-6 py-10">
          <div className="flex-1 flex flex-col justify-center gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMenus}
                className="font-display text-4xl leading-none text-forest py-3 border-b border-forest/10"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 pb-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardTarget}
                  onClick={closeMenus}
                  className="w-full text-center py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-3.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="w-full text-center py-3.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Sign in
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={getGoogleAuthUrl('PATIENT')} onClick={() => saveOAuthRedirect(null)} className="w-full text-center py-3 rounded-full border border-forest/20 text-forest text-[10px] font-bold uppercase tracking-[0.1em]">Google · Patient</a>
                  <a href={getGoogleAuthUrl('DOCTOR')} onClick={() => saveOAuthRedirect(null)} className="w-full text-center py-3 rounded-full border border-forest/20 text-forest text-[10px] font-bold uppercase tracking-[0.1em]">Google · Doctor</a>
                </div>
                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="w-full text-center py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em]"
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

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18Z" />
      <path fill="#1976D2" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.7 6-8.1 11.2-8.1Z" />
    </svg>
  );
}
```

## `client/src/pages/auth/Login.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl, getSafeInternalPath, saveOAuthRedirect } from '../../services/authService';

const OAUTH_ERROR_MESSAGES = {
  google_cancelled: 'Google sign-in was cancelled.',
  invalid_oauth_state: 'Google authentication session expired. Please try again.',
  account_inactive: 'Your account is inactive. Please contact support.',
  role_mismatch: 'This Google account is already registered under a different role.',
  google_account_conflict: 'An account conflict occurred with this Google email.',
  google_auth_failed: 'Google authentication failed. Please try again.',
};

export default function Login() {
  const { login, isAuthenticated, user, isProfileComplete } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const oauthErrorCode = searchParams.get('error');
  const requestedPath = getSafeInternalPath(searchParams.get('redirect'));
  const statePath = getSafeInternalPath(location.state?.from?.pathname);
  const destination = requestedPath || statePath;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    oauthErrorCode ? OAUTH_ERROR_MESSAGES[oauthErrorCode] || 'Authentication failed.' : ''
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (!isProfileComplete) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(destination || getDashboardPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, isProfileComplete, navigate, destination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (!res.user.isProfileComplete) {
        navigate('/complete-profile', { replace: true });
        return;
      }
      navigate(destination || getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Sign in to NabhaCare</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your consultations, records, and medical documents.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider text-center mb-3">
              Or continue with Google
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={getGoogleAuthUrl('PATIENT')}
                onClick={() => saveOAuthRedirect(destination)}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Patient)
              </a>
              <a
                href={getGoogleAuthUrl('DOCTOR')}
                onClick={() => saveOAuthRedirect(destination)}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Doctor)
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to NabhaCare?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/auth/GoogleCallback.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getSafeInternalPath } from '../../services/authService';

export default function GoogleCallback() {
  const { handleOAuthCallback } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const processCallback = async () => {
      const hash = window.location.hash.replace(/^#/, '');
      const params = new URLSearchParams(hash);
      const token = params.get('token');
      const callbackPath = getSafeInternalPath(params.get('next'));
      const storedPath = getSafeInternalPath(window.sessionStorage.getItem('oauth_next_path'));
      window.sessionStorage.removeItem('oauth_next_path');

      // Remove sensitive token from URL fragment immediately
      window.history.replaceState(null, '', window.location.pathname);

      if (!token) {
        if (active) {
          navigate('/login?error=google_auth_failed', { replace: true });
        }
        return;
      }

      try {
        const user = await handleOAuthCallback(token);
        if (!active) return;

        if (!user?.isProfileComplete) {
          navigate('/complete-profile', { replace: true });
          return;
        }

        const destination = storedPath && storedPath !== '/complete-profile'
          ? storedPath
          : callbackPath && callbackPath !== '/complete-profile'
            ? callbackPath
            : getDashboardPath(user.role);
        navigate(destination, { replace: true });
      } catch {
        if (active) {
          setError('Could not complete Google sign-in.');
          navigate('/login?error=google_auth_failed', { replace: true });
        }
      }
    };

    processCallback();
    return () => {
      active = false;
    };
  }, [handleOAuthCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center max-w-sm w-full">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h1 className="text-lg font-semibold text-slate-900">
          {error ? 'Redirecting...' : 'Completing Google Sign-In'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Please wait while we verify your session.
        </p>
      </div>
    </div>
  );
}
```

## `client/src/services/authService.js`

```js
import api from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Register a new PATIENT or DOCTOR account.
 * POST /auth/register
 */
export async function registerUser(payload) {
  // Axios baseURL already includes '/api', so we only use the route after that.
  const { data } = await api.post('/auth/register', payload);
  return data;
}

/**
 * Log in with email and password.
 * POST /auth/login
 */
export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Fetch the currently authenticated user.
 * GET /auth/me
 */
export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

/**
 * Complete profile for a Google OAuth user.
 * PATCH /auth/complete-profile
 */
export async function completeUserProfile(payload) {
  const { data } = await api.patch('/auth/complete-profile', payload);
  return data;
}

/**
 * Build the backend Google OAuth start URL for the selected role.
 * GET /auth/google?role=PATIENT|DOCTOR
 */
export function getGoogleAuthUrl(role) {
  // API_BASE already ends with '/api', so we append the route without another '/api'.
  return `${API_BASE}/auth/google?role=${encodeURIComponent(role)}`;
}

export function saveOAuthRedirect(nextPath) {
  if (typeof window === 'undefined') return;
  const safePath = getSafeInternalPath(nextPath);
  if (safePath) window.sessionStorage.setItem('oauth_next_path', safePath);
  else window.sessionStorage.removeItem('oauth_next_path');
}

/** Only accept a same-origin app path as an authentication destination. */
export function getSafeInternalPath(candidate) {
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return null;
  }

  try {
    const url = new URL(candidate, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
```

## `client/vercel.json`

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```


# Profile Completion After Registration

Local accounts are considered complete because required account details are collected at registration. Only incomplete Google sign-ups are sent to the follow-up form. This also handles legacy local accounts whose stored flag is false.

## `client/src/context/AuthContext.jsx`

```jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TOKEN_STORAGE_KEY } from '../lib/api';
import {
  completeUserProfile,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';
import { updateProfile as updateProfileRequest } from '../services/userService';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user || null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const handleOAuthCallback = useCallback(
    async (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        return data.user;
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession]
  );

  const completeProfile = useCallback(async (payload) => {
    const data = await completeUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const updateUserProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      role: user?.role || null,
      isProfileComplete:
        user?.authProvider === 'LOCAL' || Boolean(user?.isProfileComplete),
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      refreshUser: initializeAuth,
    }),
    [
      user,
      isLoading,
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
```

## `server/src/controllers/auth.controller.js`

```js

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';

import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

// --------------------------------------------------
// GOOGLE OAUTH CLIENT
// --------------------------------------------------

const getGoogleClient = () => {
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
};

// --------------------------------------------------
// JWT TOKEN GENERATION
// --------------------------------------------------

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      authProvider: user.authProvider,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );
};

// --------------------------------------------------
// AUTH RESPONSE
// --------------------------------------------------

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  authProvider: user.authProvider,
  // Local registration collects the required account details up front.
  // Older LOCAL rows may still have the schema default (false), so only
  // Google accounts need this follow-up completion flow.
  isProfileComplete: user.authProvider === 'LOCAL' || user.isProfileComplete,
  dateOfBirth: user.dateOfBirth || null,
  gender: user.gender || 'PREFER_NOT_TO_SAY',
  address: user.address || { village: '', district: '', state: 'Punjab', pincode: '' },
  profileImage: user.profileImage || { publicId: null, secureUrl: null },
  createdAt: user.createdAt,
});

const sendAuthResponse = (
  res,
  user,
  statusCode = 200,
  message = 'Authentication successful'
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    token: generateToken(user),
    user: formatUserResponse(user),
  });
};

// --------------------------------------------------
// GOOGLE OAUTH COOKIE CONFIGURATION
// --------------------------------------------------

const oauthCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 10 * 60 * 1000,
  path: '/api/auth/google',
};

const clearOAuthCookies = (res) => {
  res.clearCookie('google_oauth_state', {
    ...oauthCookieOptions,
    maxAge: undefined,
  });

  res.clearCookie('google_oauth_role', {
    ...oauthCookieOptions,
    maxAge: undefined,
  });
};

const redirectToLogin = (res, error) => {
  return res.redirect(
    `${process.env.CLIENT_URL}/login?error=${encodeURIComponent(error)}`
  );
};

// --------------------------------------------------
// REGISTER WITH EMAIL AND PASSWORD
// POST /api/auth/register
// --------------------------------------------------

export const register = async (req, res) => {
  let session;

  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      dateOfBirth,
      gender,
      address,
      specialization,
      qualification,
      registrationNumber,
      experienceYears,
      consultationFee,
      languages,
      bio,
    } = req.body;

    // Validate role
    if (!['PATIENT', 'DOCTOR'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Select PATIENT or DOCTOR',
      });
    }

    // Basic validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone and password are required',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters',
      });
    }

    // Doctor-specific validation
    if (
      role === 'DOCTOR' &&
      (
        !specialization ||
        !qualification ||
        !registrationNumber ||
        experienceYears === undefined
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required professional details',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Only check LOCAL accounts.
    // GOOGLE accounts with the same email are separate.
    const existingUser = await User.findOne({
      email: normalizedEmail,
      authProvider: 'LOCAL',
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A local account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    session = await mongoose.startSession();

    let createdUser;

    // Create User and Doctor atomically.
    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            phone,
            passwordHash,
            role,
            authProvider: 'LOCAL',
            dateOfBirth,
            gender,
            address,
            isProfileComplete: true,
          },
        ],
        { session }
      );

      createdUser = user;

      if (role === 'DOCTOR') {
        await Doctor.create(
          [
            {
              user: user._id,
              specialization,
              qualification,
              registrationNumber,
              experienceYears,
              consultationFee,
              languages,
              bio,
              verificationStatus: 'PENDING',
            },
          ],
          { session }
        );
      }
    });

    return sendAuthResponse(
      res,
      createdUser,
      201,
      'Account registered successfully'
    );

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with these details already exists',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Registration failed',
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// --------------------------------------------------
// LOGIN WITH EMAIL AND PASSWORD
// POST /api/auth/login
// --------------------------------------------------

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Only LOCAL accounts can use password login.
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      authProvider: 'LOCAL',
    }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    return sendAuthResponse(
      res,
      user,
      200,
      'Login successful'
    );

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};

// --------------------------------------------------
// START GOOGLE OAUTH
// GET /api/auth/google?role=PATIENT
// GET /api/auth/google?role=DOCTOR
// --------------------------------------------------

export const startGoogleAuth = async (req, res) => {
  try {
    const { role } = req.query;

    if (!['PATIENT', 'DOCTOR'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Select PATIENT or DOCTOR before continuing',
      });
    }

    if (
      !process.env.GOOGLE_CLIENT_ID ||
      !process.env.GOOGLE_CLIENT_SECRET ||
      !process.env.GOOGLE_REDIRECT_URI
    ) {
      return res.status(500).json({
        success: false,
        message: 'Google OAuth is not configured',
      });
    }

    const state = crypto.randomBytes(32).toString('hex');

    res.cookie('google_oauth_state', state, oauthCookieOptions);

    res.cookie('google_oauth_role', role, oauthCookieOptions);

    const client = getGoogleClient();

    const authorizationUrl = client.generateAuthUrl({
      access_type: 'online',
      prompt: 'select_account',
      scope: ['openid', 'email', 'profile'],
      state,
    });

    return res.redirect(authorizationUrl);

  } catch (error) {
    console.error('Google OAuth start error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not start Google authentication',
    });
  }
};

// --------------------------------------------------
// GOOGLE OAUTH CALLBACK
// GET /api/auth/google/callback
// --------------------------------------------------

export const googleCallback = async (req, res) => {
  const stateCookie = req.cookies.google_oauth_state;
  const selectedRole = req.cookies.google_oauth_role;

  clearOAuthCookies(res);

  try {
    const { code, state, error } = req.query;

    if (error) {
      return redirectToLogin(res, 'google_cancelled');
    }

    if (
      typeof code !== 'string' ||
      typeof state !== 'string' ||
      !stateCookie ||
      state !== stateCookie ||
      !['PATIENT', 'DOCTOR'].includes(selectedRole)
    ) {
      return redirectToLogin(res, 'invalid_oauth_state');
    }

    const client = getGoogleClient();

    // Exchange authorization code for Google tokens.
    const { tokens } = await client.getToken(code);

    if (!tokens.id_token) {
      throw new Error('Google ID token was not returned');
    }

    // Verify Google identity.
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      !payload.email_verified
    ) {
      throw new Error('Google identity verification failed');
    }

    const email = payload.email.trim().toLowerCase();

    // Find existing GOOGLE account using Google's unique subject ID.
    let user = await User.findOne({
      googleId: payload.sub,
      authProvider: 'GOOGLE',
    });

    if (user) {
      if (!user.isActive) {
        return redirectToLogin(res, 'account_inactive');
      }

      // Existing account role cannot be changed during login.
      if (user.role !== selectedRole) {
        return redirectToLogin(res, 'role_mismatch');
      }

    } else {
      // Prevent two Google identities from claiming the same
      // GOOGLE-provider email account.
      const existingGoogleEmail = await User.findOne({
        email,
        authProvider: 'GOOGLE',
      });

      if (existingGoogleEmail) {
        return redirectToLogin(res, 'google_account_conflict');
      }

      // Create a new incomplete Google account.
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        authProvider: 'GOOGLE',
        role: selectedRole,
        isProfileComplete: false,
      });
    }

    const token = generateToken(user);

    const next = user.isProfileComplete
      ? '/dashboard'
      : '/complete-profile';

    // Redirect to frontend callback.
    // Token is in URL fragment, not query string.
    return res.redirect(
      `${process.env.CLIENT_URL}/auth/callback#token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`
    );

  } catch (error) {
    console.error('Google OAuth callback error:', error);

    return redirectToLogin(res, 'google_auth_failed');
  }
};

// --------------------------------------------------
// COMPLETE GOOGLE PROFILE
// PATCH /api/auth/complete-profile
// --------------------------------------------------

export const completeProfile = async (req, res) => {
  let session;

  try {
    const {
      phone,
      dateOfBirth,
      gender,
      address,
      specialization,
      qualification,
      registrationNumber,
      experienceYears,
      consultationFee,
      languages,
      bio,
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    if (user.authProvider !== 'GOOGLE') {
      return res.status(403).json({
        success: false,
        message: 'This endpoint is only for Google sign-ups',
      });
    }

    if (user.isProfileComplete) {
      return res.status(409).json({
        success: false,
        message: 'Your profile is already complete',
      });
    }

    // Common profile validation.
    if (
      !phone ||
      !dateOfBirth ||
      !gender ||
      !address?.village ||
      !address?.district ||
      !address?.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required personal details',
      });
    }

    // Doctor-specific validation.
    if (
      user.role === 'DOCTOR' &&
      (
        !specialization ||
        !qualification ||
        !registrationNumber ||
        experienceYears === undefined
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete all required professional details',
      });
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      user.phone = phone;
      user.dateOfBirth = dateOfBirth;
      user.gender = gender;
      user.address = address;
      user.isProfileComplete = true;

      await user.save({ session });

      if (user.role === 'DOCTOR') {
        await Doctor.create(
          [
            {
              user: user._id,
              specialization,
              qualification,
              registrationNumber,
              experienceYears,
              consultationFee,
              languages,
              bio,
              verificationStatus: 'PENDING',
            },
          ],
          { session }
        );
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Profile completed successfully',
      user: formatUserResponse(user),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Registration number or account details already exist',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Profile completion error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not complete profile',
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// --------------------------------------------------
// GET CURRENT AUTHENTICATED USER
// GET /api/auth/me
// --------------------------------------------------

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUserResponse(user),
    });

  } catch (error) {
    console.error('Get current user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not fetch user profile',
    });
  }
};

// --------------------------------------------------
// UPDATE OWN PROFILE (AUTHENTICATED)
// PATCH /api/auth/profile
// --------------------------------------------------

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = ['name', 'phone', 'dateOfBirth', 'gender', 'address'];
    const forbiddenFields = ['role', 'email', 'authProvider', 'passwordHash', 'googleId', 'isActive', 'isProfileComplete'];

    for (const field of forbiddenFields) {
      if (field in req.body) {
        return res.status(403).json({
          success: false,
          message: `Updating ${field} is not permitted`,
        });
      }
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    let hasUpdates = false;
    for (const key of allowedFields) {
      if (key in req.body && req.body[key] !== undefined) {
        if (key === 'address' && typeof req.body.address === 'object' && req.body.address !== null) {
          user.address = {
            village: req.body.address.village ?? user.address?.village ?? '',
            district: req.body.address.district ?? user.address?.district ?? '',
            state: req.body.address.state ?? user.address?.state ?? 'Punjab',
            pincode: req.body.address.pincode ?? user.address?.pincode ?? '',
          };
          hasUpdates = true;
        } else if (key === 'dateOfBirth') {
          user.dateOfBirth = req.body.dateOfBirth || null;
          hasUpdates = true;
        } else {
          user[key] = req.body[key];
          hasUpdates = true;
        }
      }
    }

    if (!hasUpdates) {
      return res.status(400).json({
        success: false,
        message: 'No valid profile fields provided for update',
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(user),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    console.error('Update profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not update profile',
    });
  }
};
```

## `server/src/middleware/auth.middleware.js`

```js

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account not found or inactive. Please log in again.',
      });
    }

    // Use database values, not potentially stale JWT role data.
    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      authProvider: user.authProvider,
      // Local accounts complete onboarding during registration. Treat legacy
      // LOCAL rows with the old schema default as complete as well.
      isProfileComplete: user.authProvider === 'LOCAL' || user.isProfileComplete,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token',
      });
    }

    next(error);
  }
};

export default protect;
```
