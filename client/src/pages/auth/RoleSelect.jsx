import React from 'react';
import { Link } from 'react-router-dom';
import { User, Stethoscope, ArrowRight } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getGoogleAuthUrl } from '../../services/authService';

export default function RoleSelect() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-3xl w-full">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900">Join NabhaCare</h1>
            <p className="mt-2 text-slate-600">
              Select how you would like to register on the platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
                  <User className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900">I am a Patient</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Book consultations with verified doctors, view your prescriptions, and manage medical records securely.
                </p>
              </div>
              <div className="mt-6 space-y-3">
                <Link
                  to="/register/patient"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                >
                  <span>Register as Patient</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={getGoogleAuthUrl('PATIENT')}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
                >
                  Continue with Google as Patient
                </a>
              </div>
            </div>

            {/* Doctor Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                  <Stethoscope className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900">I am a Doctor</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Provide online and in-clinic consultations, write clinical notes, and support patients in Nabha.
                </p>
              </div>
              <div className="mt-6 space-y-3">
                <Link
                  to="/register/doctor"
                  className="w-full inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition"
                >
                  <span>Register as Doctor</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={getGoogleAuthUrl('DOCTOR')}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition text-sm"
                >
                  Continue with Google as Doctor
                </a>
              </div>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
