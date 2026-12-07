import React, { useCallback, useEffect, useState } from 'react';
import { Search, Stethoscope, X } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Pagination from '../../components/common/Pagination';
import DoctorCard from '../../components/doctors/DoctorCard';
import { getDoctors } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

const PAGE_SIZE = 12;
const SPECIALIZATIONS = ['All', 'General Medicine', 'Pediatrics', 'Gynecology', 'Cardiology', 'Dermatology'];

export default function FindDoctors() {
  const { isAuthenticated, role } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [specializationText, setSpecializationText] = useState('');
  const [sortBy, setSortBy] = useState('experienceYears');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: PAGE_SIZE, sortBy, order };
      if (search.trim()) params.search = search.trim();
      if (specializationText.trim()) params.specialization = specializationText.trim();
      else if (specialization) params.specialization = specialization;
      const response = await getDoctors(params);
      setDoctors(response.data || []);
      setTotal(response.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order, search, specialization, specializationText]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const handleReset = () => {
    setSearch('');
    setSpecialization('');
    setSpecializationText('');
    setSortBy('experienceYears');
    setOrder('desc');
    setPage(1);
  };

  const hasActiveFilters = Boolean(search.trim() || specialization || specializationText.trim());
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-14 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-forest/20 bg-cream/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-forest" />
              Admin-Verified Directory
            </div>
            <h1 className="reveal mt-6 font-display text-[12vw] leading-[0.94] text-forest sm:text-[7vw] lg:text-[4.75vw]">
              FIND VERIFIED DOCTORS
            </h1>
            <p className="reveal mt-4 max-w-xl text-base leading-relaxed text-forest/75" style={{ animationDelay: '0.15s' }}>
              Browse verified doctors serving Nabha and nearby villages. Compare qualifications, experience, and fees before booking.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mb-8 rounded-[2rem] border-2 border-forest/10 bg-olive/50 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter by specialization">
              {SPECIALIZATIONS.map((item) => {
                const value = item === 'All' ? '' : item;
                const selected = specialization === value;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSpecialization(value);
                      setSpecializationText('');
                      setPage(1);
                    }}
                    className={`min-h-10 rounded-full border px-4 text-[10px] font-bold uppercase tracking-[0.12em] transition ${selected ? 'border-forest bg-forest text-cream' : 'border-forest/20 bg-cream text-forest hover:bg-sage/60'}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/55" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  placeholder="Search by doctor name..."
                  aria-label="Search doctors by name"
                  className="w-full rounded-full border border-forest/15 bg-cream py-3 pl-11 pr-4 text-sm text-forest placeholder:text-forest/50 focus:outline-forest"
                />
              </div>
              <label className="sr-only" htmlFor="specialization-filter">Search specialization</label>
              <input
                id="specialization-filter"
                type="search"
                value={specializationText}
                onChange={(event) => { setSpecializationText(event.target.value); setSpecialization(''); setPage(1); }}
                placeholder="Other specialization..."
                aria-label="Search by another specialization"
                className="w-full rounded-full border border-forest/15 bg-cream px-4 py-3 text-sm text-forest placeholder:text-forest/50 focus:outline-forest"
              />
              <div className="flex gap-2">
                <label className="sr-only" htmlFor="doctor-sort">Sort doctors</label>
                <select
                  id="doctor-sort"
                  value={`${sortBy}:${order}`}
                  onChange={(event) => { const [field, direction] = event.target.value.split(':'); setSortBy(field); setOrder(direction); setPage(1); }}
                  className="w-full rounded-full border border-forest/15 bg-cream px-4 py-3 text-sm font-medium text-forest focus:outline-forest"
                >
                  <option value="experienceYears:desc">Most Experienced</option>
                  <option value="consultationFee:asc">Lowest Fee</option>
                  <option value="consultationFee:desc">Highest Fee</option>
                </select>
                {hasActiveFilters && (
                  <button type="button" onClick={handleReset} aria-label="Reset filters" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-forest/20 bg-cream px-3.5 text-forest transition hover:bg-forest hover:text-cream">
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading && <LoadingState variant="cards" message="Loading verified doctors..." />}
          {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
          {!loading && !error && doctors.length === 0 && (
            <EmptyState icon={Stethoscope} title="No doctors match your search" description="Try clearing your filters or searching with a different name or specialization." actionLabel="Reset Filters" onAction={handleReset} />
          )}
          {!loading && !error && doctors.length > 0 && (
            <>
              <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/65" aria-live="polite">
                Showing <span className="text-forest">{doctors.length}</span> of <span className="text-forest">{total}</span> verified doctors
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {doctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} isAuthenticated={isAuthenticated} role={role} />)}
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
