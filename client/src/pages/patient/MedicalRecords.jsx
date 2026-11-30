import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getPatientRecords } from '../../services/medicalRecordService';

export default function PatientMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPatientRecords({ limit: 50 });
      setRecords(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your medical records.');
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
      subtitle="Review your consultation diagnoses, prescriptions, doctor notes, and follow-up dates."
    >
      {loading && <LoadingState message="Loading medical records..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecords} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No medical records yet"
          description="Medical records created by doctors after your consultations will appear here."
          actionLabel="View Appointments"
          actionTo="/patient/appointments"
        />
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-4">
          {records.map((rec) => (
            <Link
              key={rec._id}
              to={`/patient/medical-records/${rec._id}`}
              className="block bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{rec.diagnosis}</h2>
                  <p className="text-sm text-blue-700 font-medium">
                    Dr. {rec.doctor?.user?.name || 'Doctor'} • {rec.doctor?.specialization || 'Specialist'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Recorded: {new Date(rec.createdAt).toLocaleDateString()}
                    {rec.appointment?.appointmentDate &&
                      ` • Consultation: ${new Date(rec.appointment.appointmentDate).toLocaleDateString()}`}
                    {rec.followUpDate &&
                      ` • Follow-up: ${new Date(rec.followUpDate).toLocaleDateString()}`}
                  </p>
                  {rec.symptoms && (
                    <p className="text-xs text-slate-600 line-clamp-2 pt-1">
                      <span className="font-medium">Symptoms:</span> {rec.symptoms}
                    </p>
                  )}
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
