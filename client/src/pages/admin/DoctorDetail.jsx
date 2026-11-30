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
