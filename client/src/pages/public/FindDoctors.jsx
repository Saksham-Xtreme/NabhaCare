import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Stethoscope, ShieldCheck, Languages, IndianRupee, Clock, MapPin } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctors } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

export default function FindDoctors() {
  const { isAuthenticated, role } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [sortBy, setSortBy] = useState('experienceYears');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12, sortBy, order };
      if (search.trim()) params.search = search.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      const res = await getDoctors(params);
      setDoctors(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order, search, specialization]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDoctors();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const handleReset = () => {
    setSearch('');
    setSpecialization('');
    setSortBy('experienceYears');
    setOrder('desc');
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Find Verified Doctors</h1>
          <p className="mt-2 text-slate-600">
            Browse verified, available doctors serving Nabha and surrounding communities.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by doctor name..."
                aria-label="Search doctors by name"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <input
                type="text"
                value={specialization}
                onChange={(e) => {
                  setSpecialization(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter specialization (e.g. Pediatrics)"
                aria-label="Filter by specialization"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={`${sortBy}:${order}`}
                onChange={(e) => {
                  const [sb, ord] = e.target.value.split(':');
                  setSortBy(sb);
                  setOrder(ord);
                  setPage(1);
                }}
                aria-label="Sort doctors"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="experienceYears:desc">Most Experienced</option>
                <option value="consultationFee:asc">Lowest Fee</option>
                <option value="consultationFee:desc">Highest Fee</option>
              </select>
            </div>
          </div>
        </div>

        {loading && <LoadingState variant="cards" message="Loading verified doctors..." />}

        {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}

        {!loading && !error && doctors.length === 0 && (
          <EmptyState
            icon={Stethoscope}
            title="No doctors match your search"
            description="Try clearing your filters or searching with a different name or specialization."
            actionLabel="Reset Filters"
            onAction={handleReset}
          />
        )}

        {!loading && !error && doctors.length > 0 && (
          <>
            <p className="text-sm text-slate-600 mb-4">
              Showing <span className="font-medium text-slate-900">{doctors.length}</span> of{' '}
              <span className="font-medium text-slate-900">{total}</span> verified doctors
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doc) => {
                const bookTarget =
                  isAuthenticated && role === 'PATIENT'
                    ? `/patient/book-appointment?doctorId=${doc.id}`
                    : '/login';
                return (
                  <div
                    key={doc.id}
                    className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-semibold text-slate-900">
                            Dr. {doc.name}
                          </h2>
                          <p className="text-sm font-medium text-blue-700">{doc.specialization}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-slate-600">{doc.qualification}</p>

                      <div className="mt-4 space-y-1.5 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>{doc.experienceYears} years experience</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <IndianRupee className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>
                            {doc.consultationFee > 0 ? `₹${doc.consultationFee} consultation` : 'Free consultation'}
                          </span>
                        </div>
                        {doc.languages?.length > 0 && (
                          <div className="flex items-center gap-2">
                            <Languages className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="truncate">{doc.languages.join(', ')}</span>
                          </div>
                        )}
                        {doc.address?.district && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                            <span>
                              {[doc.address.village, doc.address.district].filter(Boolean).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                      <Link
                        to={`/doctors/${doc.id}`}
                        className="flex-1 text-center px-3 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                      >
                        View Profile
                      </Link>
                      <Link
                        to={bookTarget}
                        className="flex-1 text-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
