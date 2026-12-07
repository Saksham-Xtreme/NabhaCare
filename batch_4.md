# Batch 4: Patient Portal (P0 & P1)

## `client/src/pages/patient/Dashboard.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  CheckCircle2,
  FileText,
  FileSearch,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getMyAppointments } from '../../services/appointmentService';
import { getPatientRecords } from '../../services/medicalRecordService';
import { getMyDocuments } from '../../services/medicalDocumentService';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [counts, setCounts] = useState({ total: 0, upcoming: 0, pending: 0, completed: 0 });

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, recRes, docRes] = await Promise.all([
        getMyAppointments({ limit: 50 }),
        getPatientRecords({ limit: 5 }),
        getMyDocuments({ limit: 5 }),
      ]);
      const appts = apptRes.data || [];
      const now = new Date();
      setAppointments(appts.slice(0, 5));
      setRecords(recRes.data || []);
      setDocuments(docRes.data || []);
      setCounts({
        total: apptRes.total ?? appts.length,
        upcoming: appts.filter(
          (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
        ).length,
        pending: appts.filter((a) => a.status === 'PENDING').length,
        completed: appts.filter((a) => a.status === 'COMPLETED').length,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Patient'}`}
      subtitle="Manage your consultations, medical records, and uploaded health documents."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {loading && <LoadingState variant="cards" message="Loading your health overview..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && (
        <div className="space-y-6">
          {/* Clickable Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Appointments"
              value={counts.total}
              subtitle="View all history"
              icon={CalendarCheck}
              to="/patient/appointments"
              tone="blue"
            />
            <StatCard
              title="Upcoming"
              value={counts.upcoming}
              subtitle="Scheduled consultations"
              icon={Clock}
              to="/patient/appointments?filter=upcoming"
              tone="teal"
            />
            <StatCard
              title="Pending Approval"
              value={counts.pending}
              subtitle="Awaiting doctor review"
              icon={Clock}
              to="/patient/appointments?filter=PENDING"
              tone="amber"
            />
            <StatCard
              title="Completed"
              value={counts.completed}
              subtitle="Past consultations"
              icon={CheckCircle2}
              to="/patient/appointments?filter=COMPLETED"
              tone="emerald"
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/patient/doctors"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Find Doctors</h2>
                  <p className="text-xs text-slate-600">Browse verified specialists</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/medical-records"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Records</h2>
                  <p className="text-xs text-slate-600">Diagnoses & prescriptions</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              to="/patient/documents"
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <FileSearch className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Medical Documents</h2>
                  <p className="text-xs text-slate-600">Upload & access reports</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          {/* Recent Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Appointments */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
                <Link to="/patient/appointments" className="text-xs font-medium text-blue-600 hover:underline">
                  View all
                </Link>
              </div>
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No appointments yet. Book your first consultation with a verified doctor.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {appointments.map((appt) => (
                    <Link
                      key={appt.id}
                      to={`/patient/appointments/${appt.id}`}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          Dr. {appt.doctor?.name || 'Doctor'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(appt.appointmentDate).toLocaleString()} • {appt.doctor?.specialization}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Medical Records & Documents */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Medical Records</h2>
                  <Link to="/patient/medical-records" className="text-xs font-medium text-blue-600 hover:underline">
                    View all
                  </Link>
                </div>
                {records.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical records recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {records.slice(0, 3).map((rec) => (
                      <Link
                        key={rec._id}
                        to={`/patient/medical-records/${rec._id}`}
                        className="py-2.5 block hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                      >
                        <p className="text-sm font-medium text-slate-900 truncate">{rec.diagnosis}</p>
                        <p className="text-xs text-slate-500">
                          Dr. {rec.doctor?.user?.name || 'Doctor'} •{' '}
                          {new Date(rec.createdAt).toLocaleDateString()}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Documents</h2>
                  <Link to="/patient/documents" className="text-xs font-medium text-blue-600 hover:underline">
                    Manage
                  </Link>
                </div>
                {documents.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No medical documents uploaded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {documents.slice(0, 3).map((doc) => (
                      <div key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {doc.originalFilename}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={doc.documentType} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Doctors.jsx`

```jsx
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
```

## `client/src/pages/patient/DoctorDetail.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, ShieldCheck, GraduationCap, Clock, IndianRupee, Languages, MapPin } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctorById } from '../../services/doctorService';

export default function PatientDoctorDetail() {
  const { id } = useParams();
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
      setError(err.response?.data?.message || 'Doctor not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctor();
  }, [id]);

  return (
    <DashboardLayout
      title={doctor ? `Dr. ${doctor.name}` : 'Doctor Profile'}
      subtitle={doctor ? doctor.specialization : 'Verified medical specialist'}
      actions={
        <Link
          to="/patient/doctors"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Doctors</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading doctor details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}

      {!loading && !error && doctor && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">Dr. {doctor.name}</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified & Available
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-blue-700">{doctor.specialization}</p>
            </div>
            <Link
              to={`/patient/book-appointment?doctorId=${doctor.id}`}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Book Appointment</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-sm">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Qualification</p>
                <p className="font-medium text-slate-900">{doctor.qualification}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="font-medium text-slate-900">{doctor.experienceYears} years</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IndianRupee className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Consultation Fee</p>
                <p className="font-medium text-slate-900">
                  {doctor.consultationFee > 0 ? `₹${doctor.consultationFee}` : 'Free'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Languages className="h-5 w-5 text-blue-600 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Languages</p>
                <p className="font-medium text-slate-900">{doctor.languages?.join(', ') || 'English'}</p>
              </div>
            </div>
            {doctor.address && (doctor.address.village || doctor.address.district) && (
              <div className="flex items-center gap-3 sm:col-span-2">
                <MapPin className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">
                    {[doctor.address.village, doctor.address.district, doctor.address.state, doctor.address.pincode]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-6">
            <h3 className="text-sm font-semibold text-slate-900">About</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {doctor.bio || 'No biography provided.'}
            </p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/BookAppointment.jsx`

```jsx
import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getDoctors } from '../../services/doctorService';
import { createAppointment, getBookedSlots } from '../../services/appointmentService';

// Generate standard 30-minute UTC slots from 09:00 to 17:30 UTC (matching backend 30-min boundary rule)
const SLOT_TIMES = [
  '04:00', '04:30', '05:00', '05:30', '06:00', '06:30', '07:00', '07:30',
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30',
];

export default function BookAppointment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || '');
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);
  const [date, setDate] = useState(tomorrow);
  const [bookedIsos, setBookedIsos] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [selectedIso, setSelectedIso] = useState('');
  const [consultationMode, setConsultationMode] = useState('PHONE');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdAppointment, setCreatedAppointment] = useState(null);

  useEffect(() => {
    const fetchDocs = async () => {
      setLoadingDoctors(true);
      try {
        const res = await getDoctors({ limit: 50 });
        setDoctors(res.data || []);
      } catch (err) {
        setLoadError(err.response?.data?.message || 'Failed to load verified doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDocs();
  }, []);

  useEffect(() => {
    if (!doctorId || !date) {
      setBookedIsos([]);
      return;
    }
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedIso('');
      try {
        const res = await getBookedSlots(doctorId, date);
        setBookedIsos(res.data || []);
      } catch {
        setBookedIsos([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [doctorId, date]);

  const selectedDoctor = doctors.find((d) => d.id === doctorId);

  const slotOptions = useMemo(() => {
    if (!date) return [];
    const now = new Date();
    return SLOT_TIMES.map((time) => {
      const iso = `${date}T${time}:00.000Z`;
      const dt = new Date(iso);
      const isPast = dt <= now;
      const isBooked = bookedIsos.includes(iso);
      return {
        iso,
        label: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        disabled: isPast || isBooked,
        isBooked,
        isPast,
      };
    });
  }, [date, bookedIsos]);

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!doctorId) {
      setSubmitError('Please select a verified doctor.');
      return;
    }
    if (!selectedIso) {
      setSubmitError('Please select an available 30-minute time slot.');
      return;
    }
    if (reason.trim().length < 3 || reason.trim().length > 500) {
      setSubmitError('Consultation reason must be between 3 and 500 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createAppointment({
        doctorId,
        appointmentDate: selectedIso,
        reason: reason.trim(),
        consultationMode,
      });
      setCreatedAppointment(res.data);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Could not book appointment. Please try another slot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdAppointment) {
    return (
      <DashboardLayout title="Appointment Booked">
        <div className="max-w-xl bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
          <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Appointment Request Submitted</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your appointment with <strong>Dr. {createdAppointment.doctor?.name}</strong> is currently{' '}
            <span className="font-semibold text-amber-700">{createdAppointment.status}</span>.
          </p>
          <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left space-y-1.5">
            <p><span className="text-slate-500">Date & Time:</span> {new Date(createdAppointment.appointmentDate).toLocaleString()}</p>
            <p><span className="text-slate-500">Mode:</span> {createdAppointment.consultationMode}</p>
            <p><span className="text-slate-500">Reason:</span> {createdAppointment.reason}</p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/patient/appointments/${createdAppointment.id}`}
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              View Appointment
            </Link>
            <button
              type="button"
              onClick={() => navigate('/patient/appointments')}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition cursor-pointer"
            >
              My Appointments
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Book Appointment"
      subtitle="Select a verified doctor, choose an available 30-minute slot, and confirm your consultation."
    >
      {loadingDoctors && <LoadingState message="Loading available doctors..." />}
      {!loadingDoctors && loadError && <ErrorState message={loadError} />}

      {!loadingDoctors && !loadError && (
        <form onSubmit={handleConfirm} className="max-w-3xl space-y-6">
          {submitError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {submitError}
            </div>
          )}

          {/* Step 1: Doctor */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <label htmlFor="book-doctor" className="block text-sm font-semibold text-slate-900 mb-2">
              1. Select Verified Doctor *
            </label>
            <select
              id="book-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Choose a doctor --</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  Dr. {doc.name} — {doc.specialization} ({doc.consultationFee > 0 ? `₹${doc.consultationFee}` : 'Free'})
                </option>
              ))}
            </select>
            {selectedDoctor && (
              <p className="mt-2 text-xs text-slate-600">
                {selectedDoctor.qualification} • {selectedDoctor.experienceYears} yrs experience • Languages:{' '}
                {selectedDoctor.languages?.join(', ')}
              </p>
            )}
          </div>

          {/* Step 2: Date & Slots */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <label htmlFor="book-date" className="block text-sm font-semibold text-slate-900 mb-2">
                2. Choose Date *
              </label>
              <div className="relative max-w-xs">
                <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="book-date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 mb-2">
                3. Select 30-Minute Time Slot *
              </p>
              {!doctorId ? (
                <p className="text-xs text-slate-500">Select a doctor first to view available slots.</p>
              ) : loadingSlots ? (
                <p className="text-xs text-slate-500">Checking booked slots...</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {slotOptions.map((slot) => {
                    const active = selectedIso === slot.iso;
                    return (
                      <button
                        key={slot.iso}
                        type="button"
                        disabled={slot.disabled}
                        onClick={() => setSelectedIso(slot.iso)}
                        className={`px-2.5 py-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1 transition ${
                          slot.disabled
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                            : active
                              ? 'bg-blue-600 text-white border-blue-600 cursor-pointer'
                              : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 cursor-pointer'
                        }`}
                      >
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{slot.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Mode & Reason */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                4. Consultation Mode *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { value: 'PHONE', label: 'Phone Consultation' },
                  { value: 'MEETING_LINK', label: 'Video / Meeting Link' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer text-sm ${
                      consultationMode === opt.value
                        ? 'border-blue-600 bg-blue-50 text-blue-800 font-medium'
                        : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="consultationMode"
                      value={opt.value}
                      checked={consultationMode === opt.value}
                      onChange={(e) => setConsultationMode(e.target.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="book-reason" className="block text-sm font-semibold text-slate-900 mb-2">
                5. Symptoms / Consultation Reason *
              </label>
              <textarea
                id="book-reason"
                rows={3}
                required
                minLength={3}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly describe your symptoms or reason for consultation..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !doctorId || !selectedIso}
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Booking Appointment...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Appointments.jsx`

```jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, Eye, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { cancelAppointment, getMyAppointments } from '../../services/appointmentService';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function PatientAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'ALL';
  const [filter, setFilter] = useState(initialFilter);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyAppointments({ limit: 50 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    const now = new Date();
    if (filter === 'ALL') return appointments;
    if (filter === 'upcoming') {
      return appointments.filter(
        (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
      );
    }
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const handleFilterChange = (key) => {
    setFilter(key);
    if (key === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ filter: key });
    }
  };

  const handleCancelConfirm = async (reason) => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError('');
    try {
      await cancelAppointment(cancelTarget.id, reason);
      setCancelTarget(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="My Appointments"
      subtitle="Track your scheduled, pending, completed, and cancelled consultations."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFilterChange(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              filter === f.key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading your appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description={
            filter === 'ALL'
              ? 'You have not booked any appointments yet.'
              : `No appointments match the "${filter.toLowerCase()}" filter.`
          }
          actionLabel="Book an Appointment"
          actionTo="/patient/book-appointment"
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((appt) => {
            const canCancel = ['PENDING', 'APPROVED'].includes(appt.status);
            return (
              <div
                key={appt.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base font-semibold text-slate-900">
                      Dr. {appt.doctor?.name || 'Doctor'}
                    </h2>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="text-sm text-blue-700 font-medium">{appt.doctor?.specialization}</p>
                  <p className="text-xs text-slate-600">
                    {new Date(appt.appointmentDate).toLocaleString()} • Mode: {appt.consultationMode}
                    {appt.doctor?.consultationFee > 0 ? ` • Fee: ₹${appt.doctor.consultationFee}` : ''}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">Reason: {appt.reason}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/patient/appointments/${appt.id}`}
                    className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(appt)}
                      className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-red-200 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your appointment with Dr. ${cancelTarget.doctor?.name} on ${new Date(cancelTarget.appointmentDate).toLocaleString()}?`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        requireReason
        reasonLabel="Cancellation Reason"
        reasonPlaceholder="Explain why you are cancelling (minimum 5 characters)..."
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/AppointmentDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, XCircle, FileSearch, ExternalLink, Download } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { cancelAppointment, getAppointmentById } from '../../services/appointmentService';
import { getAppointmentDocuments, getDocumentAccessUrl } from '../../services/medicalDocumentService';

export default function PatientAppointmentDetail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [docError, setDocError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apptRes, docRes] = await Promise.all([
        getAppointmentById(id),
        getAppointmentDocuments(id).catch(() => ({ data: [] })),
      ]);
      setAppointment(apptRes.data);
      setDocuments(docRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Appointment not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (reason) => {
    setCancelling(true);
    try {
      await cancelAppointment(id, reason);
      setCancelOpen(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel appointment.');
      setCancelOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handleOpenDocument = async (docId, download = false) => {
    setDocError('');
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setDocError(err.response?.data?.message || 'Could not generate secure document link.');
    }
  };

  return (
    <DashboardLayout
      title="Appointment Details"
      actions={
        <Link
          to="/patient/appointments"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Appointments</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading appointment details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && appointment && (
        <div className="max-w-3xl space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900">
                    Dr. {appointment.doctor?.name}
                  </h2>
                  <StatusBadge status={appointment.status} />
                </div>
                <p className="text-sm font-medium text-blue-700 mt-0.5">
                  {appointment.doctor?.specialization} • {appointment.doctor?.qualification}
                </p>
              </div>

              {['PENDING', 'APPROVED'].includes(appointment.status) && (
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 text-sm font-medium border border-red-200 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel Appointment</span>
                </button>
              )}
            </div>

            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500">Scheduled Date & Time</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {new Date(appointment.appointmentDate).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Consultation Mode</dt>
                <dd className="mt-1 font-medium text-slate-900">{appointment.consultationMode}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Consultation Fee</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {appointment.doctor?.consultationFee > 0 ? `₹${appointment.doctor.consultationFee}` : 'Free'}
                </dd>
              </div>
              {appointment.meetingLink && (
                <div>
                  <dt className="text-slate-500">Meeting Link</dt>
                  <dd className="mt-1">
                    <a
                      href={appointment.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1"
                    >
                      <span>Join Meeting</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Reason / Symptoms</dt>
                <dd className="mt-1 text-slate-900">{appointment.reason}</dd>
              </div>
              {appointment.cancellationReason && (
                <div className="sm:col-span-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <dt className="text-xs font-medium text-slate-500">Cancellation Reason</dt>
                  <dd className="mt-1 text-sm text-slate-800">{appointment.cancellationReason}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Linked Documents */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-blue-600" />
                <span>Appointment Documents</span>
              </h3>
              <Link
                to={`/patient/documents?appointmentId=${appointment.id}`}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Upload Document
              </Link>
            </div>

            {docError && (
              <p role="alert" className="text-xs text-red-600 mb-3">
                {docError}
              </p>
            )}

            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents attached to this appointment yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <div key={doc.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {doc.originalFilename}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.documentType.replace(/_/g, ' ')} • {(doc.bytes / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, false)}
                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDocument(doc.id, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={cancelOpen}
        title="Cancel Appointment"
        message="Please provide a reason to cancel this appointment."
        confirmLabel="Cancel Appointment"
        requireReason
        reasonLabel="Cancellation Reason"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Documents.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Upload, FileSearch, Eye, Download, CheckCircle2, Lock } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getMyAppointments } from '../../services/appointmentService';
import {
  getDocumentAccessUrl,
  getMyDocuments,
  uploadDocument,
} from '../../services/medicalDocumentService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export default function PatientDocuments() {
  const [searchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [appointmentId, setAppointmentId] = useState(searchParams.get('appointmentId') || '');
  const [documentType, setDocumentType] = useState('LAB_REPORT');
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [accessError, setAccessError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docRes, apptRes] = await Promise.all([
        getMyDocuments({ limit: 50 }),
        getMyAppointments({ limit: 50 }),
      ]);
      setDocuments(docRes.data || []);
      const eligible = (apptRes.data || []).filter((a) =>
        ['PENDING', 'APPROVED', 'COMPLETED'].includes(a.status)
      );
      setAppointments(eligible);
      if (!appointmentId && eligible.length > 0) {
        setAppointmentId(eligible[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFileChange = (e) => {
    setUploadError('');
    const selected = e.target.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setUploadError('Only JPG, JPEG, PNG, and PDF files are supported.');
      setFile(null);
      return;
    }
    if (selected.size > MAX_BYTES) {
      setUploadError('File size must be 10 MB or less.');
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');

    if (!appointmentId) {
      setUploadError('Please select an eligible appointment.');
      return;
    }
    if (!file) {
      setUploadError('Please choose a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('appointmentId', appointmentId);
    formData.append('documentType', documentType);
    formData.append('file', file);

    setUploading(true);
    setProgress(0);
    try {
      await uploadDocument(formData, setProgress);
      setFile(null);
      setProgress(0);
      setUploadSuccess('Document uploaded securely.');
      await loadData();
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleAccess = async (docId, download = false) => {
    setAccessError('');
    try {
      const res = await getDocumentAccessUrl(docId, download);
      window.open(res.data.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setAccessError(err.response?.data?.message || 'Could not obtain secure document link.');
    }
  };

  return (
    <DashboardLayout
      title="Medical Documents"
      subtitle="Upload lab reports or attachments and access your files using short-lived authenticated links."
    >
      <div className="space-y-6">
        {/* Upload Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Upload className="h-4 w-4 text-blue-600" />
              <span>Upload Medical Document</span>
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Private Authenticated Storage
            </span>
          </div>

          {uploadError && (
            <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div role="status" className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {appointments.length === 0 && !loading ? (
            <p className="text-sm text-slate-600">
              You need at least one Pending, Approved, or Completed appointment before uploading documents.
            </p>
          ) : (
            <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="doc-appt" className="block text-xs font-medium text-slate-700 mb-1">
                  Appointment *
                </label>
                <select
                  id="doc-appt"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select appointment --</option>
                  {appointments.map((appt) => (
                    <option key={appt.id} value={appt.id}>
                      Dr. {appt.doctor?.name} — {new Date(appt.appointmentDate).toLocaleDateString()} ({appt.status})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="doc-type" className="block text-xs font-medium text-slate-700 mb-1">
                  Document Type *
                </label>
                <select
                  id="doc-type"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PATIENT_ATTACHMENT">Patient Attachment</option>
                  <option value="LAB_REPORT">Lab Report</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-file" className="block text-xs font-medium text-slate-700 mb-1">
                  File (JPG, PNG, PDF • max 10MB) *
                </label>
                <input
                  id="doc-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {uploading && (
                <div className="md:col-span-3">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">Uploading... {progress}%</p>
                </div>
              )}

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={uploading || !file || !appointmentId}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Document List */}
        {accessError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {accessError}
          </div>
        )}

        {loading && <LoadingState message="Loading your documents..." />}
        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && documents.length === 0 && (
          <EmptyState
            icon={FileSearch}
            title="No documents uploaded yet"
            description="Upload lab reports or prescriptions above to share them securely with your doctor."
          />
        )}

        {!loading && !error && documents.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {doc.originalFilename}
                    </p>
                    <StatusBadge status={doc.documentType} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {(doc.bytes / 1024).toFixed(1)} KB • {doc.format?.toUpperCase()} • Uploaded{' '}
                    {new Date(doc.createdAt).toLocaleString()}
                    {doc.doctor?.user?.name ? ` • Dr. ${doc.doctor.user.name}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, false)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccess(doc.id, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/MedicalRecords.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getPatientRecords } from '../../services/medicalRecordService';

export default function PatientMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPatientRecords({ limit: 50 });
      setRecords(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your medical records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return (
    <DashboardLayout
      title="Medical Records"
      subtitle="Review your consultation diagnoses, prescriptions, doctor notes, and follow-up dates."
    >
      {loading && <LoadingState message="Loading medical records..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecords} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No medical records yet"
          description="Medical records created by doctors after your consultations will appear here."
          actionLabel="View Appointments"
          actionTo="/patient/appointments"
        />
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-4">
          {records.map((rec) => (
            <Link
              key={rec._id}
              to={`/patient/medical-records/${rec._id}`}
              className="block bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="text-base font-semibold text-slate-900">{rec.diagnosis}</h2>
                  <p className="text-sm text-blue-700 font-medium">
                    Dr. {rec.doctor?.user?.name || 'Doctor'} • {rec.doctor?.specialization || 'Specialist'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Recorded: {new Date(rec.createdAt).toLocaleDateString()}
                    {rec.appointment?.appointmentDate &&
                      ` • Consultation: ${new Date(rec.appointment.appointmentDate).toLocaleDateString()}`}
                    {rec.followUpDate &&
                      ` • Follow-up: ${new Date(rec.followUpDate).toLocaleDateString()}`}
                  </p>
                  {rec.symptoms && (
                    <p className="text-xs text-slate-600 line-clamp-2 pt-1">
                      <span className="font-medium">Symptoms:</span> {rec.symptoms}
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/MedicalRecordDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getMedicalRecordById } from '../../services/medicalRecordService';

export default function PatientMedicalRecordDetail() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMedicalRecordById(id);
      setRecord(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Medical record not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  return (
    <DashboardLayout
      title="Medical Record Details"
      actions={
        <Link
          to="/patient/medical-records"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Records</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading medical record..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadRecord} />}

      {!loading && !error && record && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="pb-5 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">{record.diagnosis}</h2>
            <p className="mt-1 text-sm text-blue-700 font-medium">
              Dr. {record.doctor?.user?.name || 'Doctor'} — {record.doctor?.specialization || 'Specialist'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Record created: {new Date(record.createdAt).toLocaleString()}
              {record.appointment?.appointmentDate &&
                ` • Appointment: ${new Date(record.appointment.appointmentDate).toLocaleString()}`}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900">Symptoms</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.symptoms || 'None recorded'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Prescription</h3>
              <div className="mt-1 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-line">
                {record.prescription || 'No prescription recorded'}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Doctor Notes</h3>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{record.notes || 'No additional notes'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Follow-up Date</h3>
              <p className="mt-1 text-slate-700">
                {record.followUpDate ? new Date(record.followUpDate).toLocaleDateString() : 'No follow-up scheduled'}
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/patient/Profile.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Edit2, Save, X, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingState from '../../components/common/LoadingState';
import { useAuth } from '../../context/AuthContext';

export default function PatientProfile() {
  const { user, updateUserProfile, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    dateOfBirth: '',
    gender: 'PREFER_NOT_TO_SAY',
    village: '',
    district: '',
    pincode: '',
  });

  const syncFromUser = (u) => {
    if (!u) return;
    setForm({
      name: u.name || '',
      phone: u.phone || '',
      dateOfBirth: u.dateOfBirth ? new Date(u.dateOfBirth).toISOString().split('T')[0] : '',
      gender: u.gender || 'PREFER_NOT_TO_SAY',
      village: u.address?.village || '',
      district: u.address?.district || '',
      pincode: u.address?.pincode || '',
    });
  };

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    syncFromUser(user);
  }, [user]);

  const validate = () => {
    if (form.name.trim().length < 2) return 'Full name must be at least 2 characters.';
    if (form.phone.trim() && !/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      return 'Enter a valid 10 to 15 digit phone number.';
    }
    if (form.dateOfBirth && new Date(form.dateOfBirth) >= new Date()) {
      return 'Date of birth must be in the past.';
    }
    if (form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim())) {
      return 'PIN code must be 6 digits.';
    }
    return '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender,
        address: {
          village: form.village.trim(),
          district: form.district.trim(),
          state: user?.address?.state || 'Punjab',
          pincode: form.pincode.trim(),
        },
      });
      await refreshUser();
      setEditing(false);
      setSuccess('Your profile has been updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    syncFromUser(user);
    setError('');
    setEditing(false);
  };

  if (!user) {
    return (
      <DashboardLayout title="My Profile">
        <LoadingState message="Loading your profile..." />
      </DashboardLayout>
    );
  }

  const initials = (user.name || 'P')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="View and manage your personal contact and address information."
      actions={
        !editing && (
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setEditing(true);
            }}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        )
      }
    >
      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {/* Avatar & Account Badges */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200">
          {user.profileImage?.secureUrl ? (
            <img
              src={user.profileImage.secureUrl}
              alt={user.name}
              className="h-16 w-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-blue-100 text-blue-700 font-bold text-xl flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-sm text-slate-600">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Role: {user.role}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Sign-in: {user.authProvider}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {!editing ? (
          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <dt className="text-slate-500">Full Name</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.name || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email Address (Read-only)</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.phone || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Date of Birth</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Gender</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {(user.gender || 'PREFER_NOT_TO_SAY').replace(/_/g, ' ')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Village / Town</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.village || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">District</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.district || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">PIN Code</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.address?.pincode || '—'}</dd>
            </div>
          </dl>
        ) : (
          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email || ''}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  value={form.dateOfBirth}
                  onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Village / Town</label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                  placeholder="147201"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center space-x-2 px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
```
