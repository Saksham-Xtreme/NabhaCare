import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Upload, FileSearch, Eye, Download, CheckCircle2, Lock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getMyAppointments } from '../../services/appointmentService';
import {
  getDocumentAccessUrl,
  getMyDocuments,
  uploadDocument,
} from '../../services/medicalDocumentService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export default function PatientDocuments() {
  const [searchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appointmentId, setAppointmentId] = useState(searchParams.get('appointmentId') || '');
  const [documentType, setDocumentType] = useState('LAB_REPORT');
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
        getMyDocuments({ limit: 50 }),
        getMyAppointments({ limit: 50 }),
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
      setError(err.response?.data?.message || 'Could not load documents.');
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

    if (!appointmentId) {
      setUploadError('Please select an eligible appointment.');
      return;
    }
    if (!file) {
      setUploadError('Please choose a file to upload.');
      return;
    }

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
      title="Medical Documents"
      subtitle="Upload lab reports or attachments and access your files using short-lived authenticated links."
    >
      <div className="space-y-6">
        {/* Upload Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="h-4 w-4 text-blue-600" />
              <span>Upload Medical Document</span>
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Private Authenticated Storage
            </span>
          </div>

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
            <p className="text-sm text-slate-600">
              You need at least one Pending, Approved, or Completed appointment before uploading documents.
            </p>
          ) : (
            <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="doc-appt" className="block text-xs font-medium text-slate-700 mb-1">
                  Appointment *
                </label>
                <select
                  id="doc-appt"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select appointment --</option>
                  {appointments.map((appt) => (
                    <option key={appt.id} value={appt.id}>
                      Dr. {appt.doctor?.name} — {new Date(appt.appointmentDate).toLocaleDateString()} ({appt.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-type" className="block text-xs font-medium text-slate-700 mb-1">
                  Document Type *
                </label>
                <select
                  id="doc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PATIENT_ATTACHMENT">Patient Attachment</option>
                  <option value="LAB_REPORT">Lab Report</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-file" className="block text-xs font-medium text-slate-700 mb-1">
                  File (JPG, PNG, PDF • max 10MB) *
                </label>
                <input
                  id="doc-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {uploading && (
                <div className="md:col-span-3">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">Uploading... {progress}%</p>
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

        {/* Document List */}
        {accessError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {accessError}
          </div>
        )}

        {loading && <LoadingState message="Loading your documents..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && documents.length === 0 && (
          <EmptyState
            icon={FileSearch}
            title="No documents uploaded yet"
            description="Upload lab reports or prescriptions above to share them securely with your doctor."
          />
        )}

        {!loading && !error && documents.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {doc.originalFilename}
                    </p>
                    <StatusBadge status={doc.documentType} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {(doc.bytes / 1024).toFixed(1)} KB • {doc.format?.toUpperCase()} • Uploaded{' '}
                    {new Date(doc.createdAt).toLocaleString()}
                    {doc.doctor?.user?.name ? ` • Dr. ${doc.doctor.user.name}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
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
