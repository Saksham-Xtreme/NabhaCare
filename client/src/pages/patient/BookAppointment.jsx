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
