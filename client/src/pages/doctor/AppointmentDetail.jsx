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
