import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, CalendarPlus, Clock3, GraduationCap, IndianRupee,
  Languages, MapPin, ShieldCheck,
} from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorById } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDetails() {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getDoctorById(id);
      setDoctor(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found or unavailable.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadDoctor(); }, [loadDoctor]);

  const bookingAvailable = role !== 'DOCTOR' && role !== 'ADMIN';
  const appointmentPath = `/patient/book-appointment?doctorId=${id}`;
  const bookPath = isAuthenticated ? appointmentPath : `/login?redirect=${encodeURIComponent(appointmentPath)}`;
  const location = doctor && [doctor.address?.village, doctor.address?.district, doctor.address?.state, doctor.address?.pincode].filter(Boolean).join(', ');

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className={`mx-auto w-full max-w-7xl flex-1 px-4 pt-28 sm:px-6 sm:pt-32 lg:px-8 ${bookingAvailable ? 'pb-28 lg:pb-16' : 'pb-16'}`}>
        <Link to="/find-doctors" className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-full border border-forest/15 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-forest/80 transition hover:border-forest/35 hover:text-forest">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> Back to Doctors
        </Link>
        {loading && <LoadingState message="Loading doctor profile..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}
        {!loading && !error && doctor && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <article className="reveal rounded-[2.5rem] border-2 border-forest/10 bg-olive/45 p-6 sm:p-10">
              <div className="flex flex-col gap-5 border-b border-forest/15 pb-7 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                    <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Admin-verified doctor
                  </span>
                  <h1 className="font-display text-4xl leading-[0.95] text-forest sm:text-5xl">DR. {doctor.name?.toUpperCase()}</h1>
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-forest/75">{doctor.specialization}</p>
                </div>
                <div className="rounded-[1.5rem] bg-forest px-4 py-3 text-cream sm:max-w-52">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sage">Verified profile</p>
                  <p className="mt-1 text-sm leading-relaxed">Qualifications are reviewed before doctors appear in this directory.</p>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <GraduationCap aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Qualification</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.qualification || 'Not provided'}</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <Clock3 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Experience</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.experienceYears} years</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <IndianRupee aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Consultation fee</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.consultationFee > 0 ? `₹${doctor.consultationFee}` : 'Free'}</dd></div>
                </div>
                <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4">
                  <Languages aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Languages</dt><dd className="mt-1 text-sm font-semibold text-forest">{doctor.languages?.length ? doctor.languages.join(', ') : 'Not provided'}</dd></div>
                </div>
                {location && (
                  <div className="flex items-start gap-3 rounded-[1.5rem] bg-cream p-4 sm:col-span-2">
                    <MapPin aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                    <div><dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest/60">Location</dt><dd className="mt-1 text-sm font-semibold text-forest">{location}</dd></div>
                  </div>
                )}
              </dl>

              <div className="border-t border-forest/15 pt-6">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-forest/65">About the doctor</h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-forest/80 sm:text-base">{doctor.bio || 'No biography provided by the doctor yet.'}</p>
              </div>
            </article>

            {bookingAvailable && (
              <aside className="hidden lg:sticky lg:top-24 lg:block">
                <div className="rounded-[2rem] bg-forest p-6 text-cream">
                  <CalendarPlus aria-hidden="true" className="h-6 w-6 text-sage" />
                  <h2 className="mt-4 font-display text-3xl leading-none">BOOK A VISIT</h2>
                  <p className="mt-3 text-sm leading-relaxed text-sage">Choose an available time and send an appointment request.</p>
                  <Link to={bookPath} className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-cream px-5 text-[10px] font-bold uppercase tracking-[0.16em] text-forest transition hover:bg-sage">
                    {isAuthenticated ? 'Choose a time' : 'Sign in to book'}
                  </Link>
                </div>
              </aside>
            )}
          </div>
        )}
      </main>
      {bookingAvailable && !loading && !error && doctor && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-forest/15 bg-cream/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <Link to={bookPath} className="mx-auto flex min-h-12 max-w-lg items-center justify-center gap-2 rounded-full bg-forest px-6 text-[11px] font-bold uppercase tracking-[0.18em] text-cream transition hover:bg-forest-deep">
            <CalendarPlus aria-hidden="true" className="h-4 w-4" /> {isAuthenticated ? 'Book Appointment' : 'Sign in to Book'}
          </Link>
        </div>
      )}
      <Footer />
    </div>
  );
}
