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
