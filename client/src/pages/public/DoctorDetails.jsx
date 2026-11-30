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
