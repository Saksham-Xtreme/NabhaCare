import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, ShieldCheck, FileText, CalendarCheck, ArrowUpRight } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Medical Professionals',
    desc: 'Every doctor registration is reviewed and verified by platform administrators before patients can book consultations.',
  },
  {
    icon: CalendarCheck,
    title: 'Structured Consultations',
    desc: 'Patients book 30-minute consultation slots and track approval, completion, or cancellation statuses transparently.',
  },
  {
    icon: FileText,
    title: 'Protected Records & Documents',
    desc: 'Medical records and uploaded lab reports are protected with strict role-based ownership checks and short-lived authenticated access links.',
  },
  {
    icon: HeartPulse,
    title: 'Built for Rural Accessibility',
    desc: 'Simple workflows designed to work smoothly on mobile phones and low-bandwidth connections.',
  },
];

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1">
        {/* Hero Band */}
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-16 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-forest/20 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="w-1.5 h-1.5 rounded-full bg-forest pulse-dot" />
              Telemedicine for Rural Punjab
            </div>

            <h1 className="reveal mt-6 font-display text-forest leading-[0.94] text-[12vw] sm:text-[7vw] lg:text-[4.75vw]">
              ABOUT NABHACARE
            </h1>

            <p
              className="reveal mt-5 max-w-2xl text-base sm:text-lg text-forest/75 leading-relaxed"
              style={{ animationDelay: '0.15s' }}
            >
              NabhaCare is a telemedicine platform built to make organized healthcare more
              accessible for patients in Nabha and surrounding rural communities across
              Punjab. It connects patients with verified doctors, streamlines appointment
              scheduling, and keeps clinical records and medical documents organized in one
              secure place.
            </p>
          </div>
        </section>

        {/* Pillars Grid */}
        <section className="bg-olive rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 my-10 sm:my-14 py-14 sm:py-20 px-6 sm:px-12">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-forest text-[10vw] sm:text-[4.5vw] leading-none mb-10">
              HOW WE WORK
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PILLARS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-[2.5rem] bg-cream border-2 border-forest/10 p-7"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest/10 flex items-center justify-center mb-5">
                    <Icon className="h-6 w-6 text-forest" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-forest">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest/70">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-forest text-cream rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 mb-10 py-16 px-6 text-center">
          <h2 className="font-display text-[10vw] sm:text-[4.5vw] leading-[0.95] max-w-2xl mx-auto">
            READY WHEN YOU ARE.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-sage/80 max-w-md mx-auto">
            Browse verified doctors serving Nabha or create your account in a couple of minutes.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/find-doctors"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-cream text-forest text-xs font-bold uppercase tracking-[0.18em] hover:bg-sage transition"
            >
              Browse Verified Doctors
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full border-2 border-cream text-cream text-xs font-bold uppercase tracking-[0.18em] hover:bg-cream hover:text-forest transition"
            >
              Create an Account
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}