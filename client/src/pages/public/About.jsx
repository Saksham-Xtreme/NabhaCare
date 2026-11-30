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
