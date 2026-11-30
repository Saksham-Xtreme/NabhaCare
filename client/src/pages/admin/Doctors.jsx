import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Stethoscope, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAllDoctorsAdmin, updateDoctorAvailability } from '../../services/adminService';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (statusFilter) params.verificationStatus = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await getAllDoctorsAdmin(params);
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadDoctors, 250);
    return () => clearTimeout(t);
  }, [loadDoctors]);

  const toggleAvailability = async (doc) => {
    try {
      await updateDoctorAvailability(doc.id, !doc.isAvailable);
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <DashboardLayout
      title="All Doctors"
      subtitle="Monitor doctor verification status and booking availability."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, specialization, or reg number..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Verification Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading && <LoadingState message="Loading doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
      {!loading && !error && doctors.length === 0 && (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Try adjusting your filters." />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {doctors.map((doc) => (
            <div key={doc.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">Dr. {doc.user?.name}</h2>
                  <StatusBadge status={doc.verificationStatus} />
                  <StatusBadge status={doc.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
                </div>
                <p className="text-xs text-slate-600">
                  {doc.specialization} • Reg: {doc.registrationNumber} • {doc.user?.email}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/admin/doctors/${doc.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Details</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleAvailability(doc)}
                  className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  {doc.isAvailable ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
