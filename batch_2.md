# Batch 2: Public Pages & AuthContext

## `client/src/pages/public/LandingPage.jsx`

```jsx
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-teal-50 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl font-bold text-blue-700">Healthcare, Closer to Home.</h1>
              <p className="mt-4 text-lg text-slate-700">
                Connect with verified doctors, book consultations and manage your medical records — without travelling long distances.
              </p>
              <div className="mt-6 flex space-x-4">
                <Link to="/find-doctors" className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                  Find a Doctor
                </Link>
                <Link to="/register" className="px-6 py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition">
                  Join as a Doctor
                </Link>
              </div>
            </div>
            <div>
              <img src="/hero.png" alt="Healthcare illustration" className="w-full rounded-lg shadow" />
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-12">What We Offer</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Verified Doctor Discovery</h3>
                  <p className="mt-1 text-slate-600">Search and view profiles of verified medical professionals.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Appointment Booking</h3>
                  <p className="mt-1 text-slate-600">Schedule and manage appointments online.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Digital Medical Records</h3>
                  <p className="mt-1 text-slate-600">Securely store and access your health data.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Document Management</h3>
                  <p className="mt-1 text-slate-600">Upload, view and download medical documents securely.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Patient‑Doctor Coordination</h3>
                  <p className="mt-1 text-slate-600">Communicate and share information within the platform.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-slate-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-8">How NabhaCare Works</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <ol className="list-decimal list-inside space-y-4 text-slate-700">
                <li>Create an account</li>
                <li>Find a verified doctor</li>
                <li>Book an appointment</li>
                <li>Manage your consultation records</li>
              </ol>
              <div className="flex items-center justify-center">
                <img src="/hero.png" alt="Workflow illustration" className="rounded-lg shadow" />
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-12">Why Choose NabhaCare?</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-medium text-slate-900">For Patients</h3>
                <ul className="mt-4 list-disc list-inside text-slate-600 space-y-2">
                  <li>Easier access to verified doctors</li>
                  <li>Simple appointment management</li>
                  <li>Centralized medical records</li>
                  <li>Secure digital document access</li>
                  <li>Reduced travel time</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-medium text-slate-900">For Doctors</h3>
                <ul className="mt-4 list-disc list-inside text-slate-600 space-y-2">
                  <li>Professional profile showcase</li>
                  <li>Manage appointments efficiently</li>
                  <li>Coordinate with patients securely</li>
                  <li>Create and share medical records</li>
                  <li>Digital presence without overhead</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="py-16 bg-teal-50" id="about">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-6">About NabhaCare</h2>
            <p className="text-center text-slate-700 max-w-3xl mx-auto">
              NabhaCare improves access to organized healthcare services for people in and around Nabha by providing a simple digital platform that connects patients with verified doctors, streamlines appointments, and securely stores medical information.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-white" id="contact">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-semibold text-slate-800 mb-4">Contact</h2>
            <p className="text-slate-600 mb-8">Reach us via the website contact form.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/FindDoctors.jsx`

```jsx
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
```

## `client/src/pages/public/DoctorDetails.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  IndianRupee,
  Languages,
  MapPin,
  GraduationCap,
  CalendarPlus,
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

  const loadDoctor = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorById(id);
      setDoctor(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found or unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
  }, [id]);

  const bookPath =
    isAuthenticated && role === 'PATIENT'
      ? `/patient/book-appointment?doctorId=${id}`
      : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/find-doctors"
          className="inline-flex items-center space-x-1.5 text-sm text-slate-600 hover:text-blue-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Doctors</span>
        </Link>

        {loading && <LoadingState message="Loading doctor profile..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}

        {!loading && !error && doctor && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-slate-900">Dr. {doctor.name}</h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Doctor
                  </span>
                </div>
                <p className="mt-1 text-base font-medium text-blue-700">{doctor.specialization}</p>
              </div>

              {(role !== 'DOCTOR' && role !== 'ADMIN') && (
                <Link
                  to={bookPath}
                  className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition shrink-0"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>{isAuthenticated ? 'Book Appointment' : 'Sign in to Book'}</span>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <GraduationCap className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Qualification</p>
                  <p className="font-medium">{doctor.qualification}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Clock className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Experience</p>
                  <p className="font-medium">{doctor.experienceYears} years</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <IndianRupee className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Consultation Fee</p>
                  <p className="font-medium">
                    {doctor.consultationFee > 0 ? `₹${doctor.consultationFee}` : 'Free'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Languages className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Languages</p>
                  <p className="font-medium">{doctor.languages?.join(', ') || 'English'}</p>
                </div>
              </div>
              {doctor.address && (doctor.address.village || doctor.address.district) && (
                <div className="flex items-center gap-3 text-slate-700 sm:col-span-2">
                  <MapPin className="h-5 w-5 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="font-medium">
                      {[doctor.address.village, doctor.address.district, doctor.address.state, doctor.address.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-6">
              <h2 className="text-base font-semibold text-slate-900">About</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {doctor.bio || 'No biography provided by the doctor yet.'}
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/About.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, ShieldCheck, FileText, CalendarCheck } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">About NabhaCare</h1>
          <p className="mt-4 text-slate-600 leading-relaxed">
            NabhaCare is a telemedicine platform built to make organized healthcare more accessible
            for patients in Nabha and surrounding rural communities across Punjab. It connects
            patients with verified doctors, streamlines appointment scheduling, and keeps clinical
            records and medical documents organized in one secure place.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <ShieldCheck className="h-6 w-6 text-blue-700 mb-2" />
              <h2 className="font-semibold text-slate-900">Verified Medical Professionals</h2>
              <p className="mt-1 text-sm text-slate-600">
                Every doctor registration is reviewed and verified by platform administrators before
                patients can book consultations.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <CalendarCheck className="h-6 w-6 text-blue-700 mb-2" />
              <h2 className="font-semibold text-slate-900">Structured Consultations</h2>
              <p className="mt-1 text-sm text-slate-600">
                Patients book 30-minute consultation slots and track approval, completion, or
                cancellation statuses transparently.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <FileText className="h-6 w-6 text-blue-700 mb-2" />
              <h2 className="font-semibold text-slate-900">Protected Records & Documents</h2>
              <p className="mt-1 text-sm text-slate-600">
                Medical records and uploaded lab reports are protected with strict role-based
                ownership checks and short-lived authenticated access links.
              </p>
            </div>
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <HeartPulse className="h-6 w-6 text-blue-700 mb-2" />
              <h2 className="font-semibold text-slate-900">Built for Rural Accessibility</h2>
              <p className="mt-1 text-sm text-slate-600">
                Simple workflows designed to work smoothly on mobile phones and low-bandwidth
                connections.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/find-doctors"
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Browse Verified Doctors
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/pages/public/Contact.jsx`

```jsx
import React, { useState } from 'react';
import { Info } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setNotice(
      'Your input was validated locally, but automated contact email delivery is not configured on the backend yet. Please contact your clinic coordinator directly or sign in to manage appointments.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">Contact Support</h1>
          <p className="mt-2 text-slate-600">
            Questions about NabhaCare? Reach out to your local clinic coordinator or validate your
            inquiry details below.
          </p>

          <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Note: Online contact form submission is not yet backed by an email dispatch endpoint.
              For urgent medical issues, please visit the nearest clinic or hospital directly.
            </span>
          </div>

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your name"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-1">
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="How can we help?"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
            >
              Validate Inquiry
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## `client/src/context/AuthContext.jsx`

```jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TOKEN_STORAGE_KEY } from '../lib/api';
import {
  completeUserProfile,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';
import { updateProfile as updateProfileRequest } from '../services/userService';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user || null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const handleOAuthCallback = useCallback(
    async (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        return data.user;
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession]
  );

  const completeProfile = useCallback(async (payload) => {
    const data = await completeUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const updateUserProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      role: user?.role || null,
      isProfileComplete: Boolean(user?.isProfileComplete),
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      refreshUser: initializeAuth,
    }),
    [
      user,
      isLoading,
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
```
