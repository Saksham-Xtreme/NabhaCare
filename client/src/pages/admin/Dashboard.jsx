import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Stethoscope, ShieldAlert, ShieldCheck, CalendarCheck, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getAdminStats, getPendingDoctors } from '../../services/adminService';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, pendingRes] = await Promise.all([
        getAdminStats(),
        getPendingDoctors({ limit: 5 }),
      ]);
      setStats(statsRes.data);
      setPendingDoctors(pendingRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle={`Signed in as ${user?.name || 'Admin'}. Oversee doctor verification, users, and appointments.`}
    >
      {loading && <LoadingState variant="cards" message="Loading platform metrics..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              subtitle={`${stats.totalPatients} patients`}
              icon={Users}
              to="/admin/users"
              tone="blue"
            />
            <StatCard
              title="Total Doctors"
              value={stats.totalDoctors}
              subtitle={`${stats.verifiedDoctors} verified`}
              icon={Stethoscope}
              to="/admin/doctors"
              tone="teal"
            />
            <StatCard
              title="Pending Verification"
              value={stats.pendingDoctors}
              subtitle="Awaiting admin review"
              icon={ShieldAlert}
              to="/admin/doctors/pending"
              tone="amber"
            />
            <StatCard
              title="Verified Doctors"
              value={stats.verifiedDoctors}
              subtitle="Eligible for booking"
              icon={ShieldCheck}
              to="/admin/doctors"
              tone="emerald"
            />
            <StatCard
              title="Total Appointments"
              value={stats.totalAppointments}
              subtitle={`${stats.pendingAppointments} pending • ${stats.completedAppointments} completed`}
              icon={CalendarCheck}
              to="/admin/appointments"
              tone="blue"
            />
            <StatCard
              title="Rejected Doctors"
              value={stats.rejectedDoctors}
              subtitle="Failed verification"
              icon={ShieldAlert}
              to="/admin/doctors"
              tone="red"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Pending Doctor Verifications</h2>
              <Link to="/admin/doctors/pending" className="text-xs font-medium text-blue-600 hover:underline">
                Review all
              </Link>
            </div>
            {pendingDoctors.length === 0 ? (
              <p className="text-sm text-slate-500 py-3">No doctors awaiting verification.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingDoctors.map((doc) => (
                  <Link
                    key={doc.id}
                    to={`/admin/doctors/${doc.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        Dr. {doc.user?.name} — {doc.specialization}
                      </p>
                      <p className="text-xs text-slate-500">
                        Reg: {doc.registrationNumber} • {doc.qualification}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={doc.verificationStatus} />
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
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
