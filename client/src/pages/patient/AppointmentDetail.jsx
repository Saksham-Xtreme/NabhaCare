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
