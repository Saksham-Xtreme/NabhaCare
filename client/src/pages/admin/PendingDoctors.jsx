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
