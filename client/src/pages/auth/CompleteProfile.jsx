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
