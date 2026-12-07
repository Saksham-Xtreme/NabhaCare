import React from 'react';
import { Link } from 'react-router-dom';
import { Clock3, IndianRupee, Languages, MapPin, ShieldCheck } from 'lucide-react';

export default function DoctorCard({ doctor, isAuthenticated, role }) {
  const initials = (doctor.name || 'Doctor')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const appointmentPath = `/patient/book-appointment?doctorId=${doctor.id}`;
  const bookPath = isAuthenticated && role === 'PATIENT'
    ? appointmentPath
    : `/login?redirect=${encodeURIComponent(appointmentPath)}`;
  const canBook = !isAuthenticated || role === 'PATIENT';
  const location = [doctor.address?.village, doctor.address?.district].filter(Boolean).join(', ');

  return (
    <article className="flex h-full flex-col justify-between rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-forest/30 sm:p-7">
      <div>
        <div className="flex items-start gap-4">
          <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-cream">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-sans text-lg font-bold tracking-tight text-forest">Dr. {doctor.name}</h2>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest/70">{doctor.specialization}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-forest">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Verified
          </span>
        </div>

        <p className="mt-4 text-sm font-medium text-forest/80">{doctor.qualification}</p>
        <dl className="mt-5 space-y-3 border-t border-forest/10 pt-5 text-sm text-forest/80">
          <div className="flex items-center gap-2.5">
            <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
            <dt className="sr-only">Experience</dt>
            <dd>{doctor.experienceYears} years experience</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <IndianRupee aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
            <dt className="sr-only">Consultation fee</dt>
            <dd>{doctor.consultationFee > 0 ? `₹${doctor.consultationFee} consultation` : 'Free consultation'}</dd>
          </div>
          {doctor.languages?.length > 0 && (
            <div className="flex items-center gap-2.5">
              <Languages aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
              <dt className="sr-only">Languages</dt>
              <dd className="truncate">{doctor.languages.join(', ')}</dd>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-2.5">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-forest/65" />
              <dt className="sr-only">Location</dt>
              <dd>{location}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className={`mt-6 grid gap-2.5 ${canBook ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Link to={`/doctors/${doctor.id}`} className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-forest px-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-forest transition hover:bg-forest hover:text-cream">
          View Profile
        </Link>
        {canBook && (
          <Link to={bookPath} className="inline-flex min-h-11 items-center justify-center rounded-full bg-forest px-3 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-cream transition hover:bg-forest-deep">
            Book
          </Link>
        )}
      </div>
    </article>
  );
}
