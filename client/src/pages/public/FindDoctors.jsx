import React from 'react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function FindDoctors() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-slate-900">Find Doctors</h1>
        <p className="mt-3 text-slate-600">
          Verified doctor directory integration will be available in the next phase.
        </p>
      </main>
      <Footer />
    </div>
  );
}
