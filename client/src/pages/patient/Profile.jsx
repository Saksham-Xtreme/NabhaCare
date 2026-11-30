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
