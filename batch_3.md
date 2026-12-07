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
