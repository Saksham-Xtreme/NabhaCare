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
