import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  CheckCircle2,
  FileText,
  FileSearch,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getMyAppointments } from '../../services/appointmentService';
import { getPatientRecords } from '../../services/medicalRecordService';
import { getMyDocuments } from '../../services/medicalDocumentService';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [counts, setCounts] = useState({ total: 0, upcoming: 0, pending: 0, completed: 0 });

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, recRes, docRes] = await Promise.all([
        getMyAppointments({ limit: 50 }),
        getPatientRecords({ limit: 5 }),
        getMyDocuments({ limit: 5 }),
      ]);
      const appts = apptRes.data || [];
      const now = new Date();
      setAppointments(appts.slice(0, 5));
      setRecords(recRes.data || []);
      setDocuments(docRes.data || []);
      setCounts({
        total: apptRes.total ?? appts.length,
        upcoming: appts.filter(
          (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
        ).length,
        pending: appts.filter((a) => a.status === 'PENDING').length,
        completed: appts.filter((a) => a.status === 'COMPLETED').length,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Patient'}`}
      subtitle="Manage your consultations, medical records, and uploaded health documents."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {loading && <LoadingState variant="cards" message="Loading your health overview..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Clickable Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Appointments"
              value={counts.total}
              subtitle="View all history"
              icon={CalendarCheck}
              to="/patient/appointments"
              tone="blue"
            />
            <StatCard
              title="Upcoming"
              value={counts.upcoming}
              subtitle="Scheduled consultations"
              icon={Clock}
              to="/patient/appointments?filter=upcoming"
              tone="teal"
            />
            <StatCard
              title="Pending Approval"
              value={counts.pending}
              subtitle="Awaiting doctor review"
              icon={Clock}
              to="/patient/appointments?filter=PENDING"
              tone="amber"
            />
            <StatCard
              title="Completed"
              value={counts.completed}
              subtitle="Past consultations"
              icon={CheckCircle2}
              to="/patient/appointments?filter=COMPLETED"
              tone="emerald"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/patient/doctors"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Find Doctors</h2>
                  <p className="text-xs text-slate-600">Browse verified specialists</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/medical-records"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Records</h2>
                  <p className="text-xs text-slate-600">Diagnoses & prescriptions</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/documents"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <FileSearch className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Documents</h2>
                  <p className="text-xs text-slate-600">Upload & access reports</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          {/* Recent Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Appointments */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
                <Link to="/patient/appointments" className="text-xs font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              </div>
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No appointments yet. Book your first consultation with a verified doctor.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {appointments.map((appt) => (
                    <Link
                      key={appt.id}
                      to={`/patient/appointments/${appt.id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          Dr. {appt.doctor?.name || 'Doctor'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(appt.appointmentDate).toLocaleString()} • {appt.doctor?.specialization}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Medical Records & Documents */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Medical Records</h2>
                  <Link to="/patient/medical-records" className="text-xs font-medium text-blue-600 hover:underline">
                    View all
                  </Link>
                </div>
                {records.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical records recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {records.slice(0, 3).map((rec) => (
                      <Link
                        key={rec._id}
                        to={`/patient/medical-records/${rec._id}`}
                        className="py-2.5 block hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                      >
                        <p className="text-sm font-medium text-slate-900 truncate">{rec.diagnosis}</p>
                        <p className="text-xs text-slate-500">
                          Dr. {rec.doctor?.user?.name || 'Doctor'} •{' '}
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Documents</h2>
                  <Link to="/patient/documents" className="text-xs font-medium text-blue-600 hover:underline">
                    Manage
                  </Link>
                </div>
                {documents.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical documents uploaded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {documents.slice(0, 3).map((doc) => (
                      <div key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {doc.originalFilename}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={doc.documentType} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
