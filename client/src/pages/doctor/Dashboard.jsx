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
