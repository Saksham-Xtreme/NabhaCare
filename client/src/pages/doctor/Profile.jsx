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
