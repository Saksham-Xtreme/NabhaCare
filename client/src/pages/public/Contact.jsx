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
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1">
        {/* Hero Band */}
        <section className="bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-32 pb-14 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-forest/20 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="w-1.5 h-1.5 rounded-full bg-forest pulse-dot" />
              Coordinator &amp; Helpdesk
            </div>

            <h1 className="reveal mt-6 font-display text-forest leading-[0.94] text-[12vw] sm:text-[7vw] lg:text-[4.75vw]">
              CONTACT SUPPORT
            </h1>

            <p
              className="reveal mt-4 max-w-xl text-base text-forest/75 leading-relaxed"
              style={{ animationDelay: '0.15s' }}
            >
              Questions about NabhaCare? Reach out to your local clinic coordinator or
              validate your inquiry details below.
            </p>
          </div>
        </section>

        {/* Form Section */}
        <section className="max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-[2.5rem] bg-olive/45 border-2 border-forest/10 p-6 sm:p-10">
            <div className="p-4 rounded-[1.5rem] bg-amber-50/90 border border-amber-300/60 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-800" />
              <span>
                Note: Online contact form submission is not yet backed by an email dispatch
                endpoint. NabhaCare is not for medical emergencies. For urgent medical issues,
                please visit the nearest clinic or hospital directly.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 p-4 rounded-[1.5rem] bg-red-50/90 border border-red-200 text-sm text-red-900"
              >
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mt-5 p-4 rounded-[1.5rem] bg-sage/70 border border-forest/20 text-sm text-forest"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-bold uppercase tracking-[0.2em] text-forest/75 mb-2"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 rounded-2xl border border-forest/15 bg-cream text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest transition"
                />
              </div>

              <button
                type="submit"
                className="px-7 py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition cursor-pointer"
              >
                Validate Inquiry
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
