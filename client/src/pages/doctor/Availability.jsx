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
