import React from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-slate-900">About NabhaCare</h1>
        <p className="mt-3 text-slate-600">
          NabhaCare connects patients in Nabha and nearby rural communities with verified doctors for accessible telemedicine consultations.
        </p>
      </main>
      <Footer />
    </div>
  );
}
