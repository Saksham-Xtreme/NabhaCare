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
