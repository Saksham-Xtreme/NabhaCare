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
