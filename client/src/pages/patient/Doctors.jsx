import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, Clock, IndianRupee, Languages, Stethoscope } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctors } from '../../services/doctorService';

export default function PatientDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 24 };
      if (search.trim()) params.search = search.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      const res = await getDoctors(params);
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load verified doctors.');
    } finally {
      setLoading(false);
    }
  }, [search, specialization]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  return (
    <DashboardLayout
      title="Find Doctors"
      subtitle="Browse verified doctors available for teleconsultation."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <input
          type="text"
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          placeholder="Filter by specialization (e.g. General Medicine)"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <LoadingState variant="cards" message="Loading doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
      {!loading && !error && doctors.length === 0 && (
        <EmptyState
          icon={Stethoscope}
          title="No verified doctors found"
          description="Try adjusting your search or specialization filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setSpecialization('');
          }}
        />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Dr. {doc.name}</h2>
                    <p className="text-sm font-medium text-blue-700">{doc.specialization}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{doc.qualification}</p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{doc.experienceYears} years experience</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                    <span>{doc.consultationFee > 0 ? `₹${doc.consultationFee}` : 'Free consultation'}</span>
                  </div>
                  {doc.languages?.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Languages className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{doc.languages.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex gap-2">
                <Link
                  to={`/patient/doctors/${doc.id}`}
                  className="flex-1 text-center px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  Details
                </Link>
                <Link
                  to={`/patient/book-appointment?doctorId=${doc.id}`}
                  className="flex-1 text-center px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Book Slot
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
