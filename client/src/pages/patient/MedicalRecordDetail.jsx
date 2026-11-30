import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getMedicalRecordById } from '../../services/medicalRecordService';

export default function PatientMedicalRecordDetail() {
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
          to="/patient/medical-records"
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
              Dr. {record.doctor?.user?.name || 'Doctor'} — {record.doctor?.specialization || 'Specialist'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Record created: {new Date(record.createdAt).toLocaleString()}
              {record.appointment?.appointmentDate &&
                ` • Appointment: ${new Date(record.appointment.appointmentDate).toLocaleString()}`}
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
              <h3 className="font-semibold text-slate-900">Doctor Notes</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.notes || 'No additional notes'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Follow-up Date</h3>
              <p className="mt-1 text-slate-700">
                {record.followUpDate ? new Date(record.followUpDate).toLocaleDateString() : 'No follow-up scheduled'}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
