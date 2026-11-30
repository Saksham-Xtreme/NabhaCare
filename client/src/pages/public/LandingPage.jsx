import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  CalendarCheck,
  FileText,
  ShieldCheck,
  MessageSquareText,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import heroImg from '../../assets/hero.png';

const TRUST_FACTS = [
  'Admin-Verified Doctors',
  'Role-Based Secure Access',
  'JWT-Protected Sessions',
  'Private, Owner-Only Records',
];

const SERVICES = [
  {
    icon: Stethoscope,
    title: 'Doctor Discovery',
    desc: 'Browse admin-verified doctors by specialization, experience and consultation fee before you commit to anything.',
  },
  {
    icon: CalendarCheck,
    title: 'Appointment Booking',
    desc: 'Pick a doctor, a time, and a reason for the visit. Track every request as pending, approved, or completed.',
  },
  {
    icon: FileText,
    title: 'Digital Medical Records',
    desc: 'Diagnosis, prescription, notes and follow-up dates saved automatically after every consultation.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Document Access',
    desc: 'Lab reports and files open through short-lived signed links — never sitting in a public folder.',
  },
  {
    icon: MessageSquareText,
    title: 'Patient–Doctor Coordination',
    desc: 'Consultation notes and meeting details stay attached to the right appointment, for both sides to review.',
  },
];

const STEPS = [
  { n: '01', title: 'Create your account', desc: 'Register as a patient in a couple of minutes — no clinic visit required.' },
  { n: '02', title: 'Find a verified doctor', desc: 'Filter by specialization, experience, and fee until one feels right.' },
  { n: '03', title: 'Book your slot', desc: 'Choose a time, add your reason for the visit, and send the request.' },
  { n: '04', title: 'Get your records', desc: 'Diagnosis, prescription and follow-up date — saved for the next visit.' },
];

const FAQS = [
  {
    q: 'Is my health information private?',
    a: 'Only you and the doctors you book with can see your medical records. Documents open through short-lived secure links rather than public files, and nobody can change their own role or verification status.',
  },
  {
    q: 'How do you verify a doctor?',
    a: 'Every doctor account is reviewed by a platform administrator — qualifications and registration number are checked — before the profile appears in search results.',
  },
  {
    q: "What if a doctor can't take my appointment?",
    a: "You'll see the decision on your dashboard as soon as the doctor responds, and can rebook with another available doctor in a few taps.",
  },
  {
    q: 'Can NabhaCare handle a medical emergency?',
    a: 'No. NabhaCare is for scheduled consultations only. For emergencies, please go to your nearest hospital or clinic directly.',
  },
];

function Faq({ item, isOpen, onToggle }) {
  return (
    <div className="border-b border-forest/15 py-5">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <span className="font-sans font-semibold text-forest text-base sm:text-lg">
          {item.q}
        </span>
        <ChevronDown
          className={`h-5 w-5 text-forest shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
            }`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <p className="pt-3 pr-8 text-sm leading-relaxed text-forest/70">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen">
      <Header />

      <main>
        {/* ---------------- HERO ---------------- */}
        <section className="relative overflow-hidden bg-sage rounded-b-[2.5rem] sm:rounded-b-[5rem] pt-36 pb-20 px-6">
          <div className="max-w-5xl mx-auto text-center relative">
            <div className="reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-forest/20 bg-cream/70 text-[11px] font-bold uppercase tracking-[0.25em] text-forest/80">
              <span className="w-1.5 h-1.5 rounded-full bg-forest pulse-dot" />
              Serving Nabha &amp; Nearby Villages, Punjab
            </div>

            <h1 className="mt-8 font-display text-forest leading-[0.92] text-[13vw] sm:text-[9vw] lg:text-[6.5vw]">
              {['HEALTHCARE,', 'CLOSER', 'TO', 'HOME.'].map((word, i) => (
                <span
                  key={word}
                  className="word-in mr-[0.25em]"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {word}
                </span>
              ))}
            </h1>

            <p
              className="reveal mt-6 max-w-xl mx-auto text-base sm:text-lg text-forest/75 leading-relaxed"
              style={{ animationDelay: '0.3s' }}
            >
              NabhaCare connects you with admin-verified doctors for online
              consultations, appointment booking, and medical records — from
              your phone, without the trip to the city.
            </p>

            <div
              className="reveal mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
              style={{ animationDelay: '0.4s' }}
            >
              <Link
                to="/find-doctors"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-forest text-cream text-sm font-bold uppercase tracking-[0.15em] hover:bg-forest-deep transition"
              >
                Find a Doctor
              </Link>
              <Link
                to="/register/patient"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full border-2 border-forest text-forest text-sm font-bold uppercase tracking-[0.15em] hover:bg-forest hover:text-cream transition"
              >
                Register as Patient
              </Link>
            </div>

            <Link
              to="/register/doctor"
              className="reveal mt-5 inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-forest/60 border-b border-forest/30 hover:text-forest hover:border-forest transition"
              style={{ animationDelay: '0.5s' }}
            >
              Are you a doctor? Join NabhaCare
            </Link>

            {/* Floating hero image */}
            <div className="hidden lg:block absolute -right-6 top-10 w-48">
              <img
                src={heroImg}
                alt=""
                aria-hidden="true"
                className="floaty w-full rounded-[2.5rem] shadow-2xl shadow-forest/20 border-4 border-cream object-cover"
              />
            </div>
            <div className="hidden lg:block absolute -left-10 bottom-0 w-32">
              <img
                src={heroImg}
                alt=""
                aria-hidden="true"
                className="floaty-delay w-full rounded-[2rem] shadow-2xl shadow-forest/20 border-4 border-cream object-cover opacity-90"
              />
            </div>
          </div>

          {/* Bottom location / mode labels */}
          <div className="max-w-3xl mx-auto mt-16 grid grid-cols-2 gap-6 text-left border-t border-forest/15 pt-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-forest/50">
                Serving
              </p>
              <p className="mt-1 text-sm font-semibold text-forest">
                Nabha &amp; surrounding villages, Punjab
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-forest/50">
                Consultation Mode
              </p>
              <p className="mt-1 text-sm font-semibold text-forest">
                Phone call or secure meeting link
              </p>
            </div>
          </div>
        </section>

        {/* ---------------- TRUST STRIP ---------------- */}
        <section className="bg-cream py-6 px-6">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {TRUST_FACTS.map((fact, i) => (
              <span
                key={fact}
                className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/55"
              >
                {i > 0 && <span className="hidden sm:inline text-moss">·</span>}
                {fact}
              </span>
            ))}
          </div>
        </section>

        {/* ---------------- SERVICES ---------------- */}
        <section className="bg-olive rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 pt-16 sm:pt-20 pb-20 px-6 sm:px-12">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
              <h2 className="font-display text-forest leading-[0.9] text-[14vw] sm:text-[7vw] lg:text-[5vw]">
                WHAT WE
                <br />
                OFFER
              </h2>
              <Link
                to="/find-doctors"
                className="shrink-0 w-16 h-16 rounded-full bg-forest text-cream flex items-center justify-center hover:bg-forest-deep transition"
                aria-label="Find a doctor"
              >
                <ArrowUpRight className="h-6 w-6" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SERVICES.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group relative rounded-[2.5rem] bg-cream border-2 border-forest/10 p-7 overflow-hidden"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest/10 flex items-center justify-center mb-5">
                    <Icon className="h-6 w-6 text-forest" />
                  </div>
                  <h3 className="font-sans font-bold text-lg text-forest">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest/65">{desc}</p>

                  {/* Blur-reveal overlay */}
                  <div
                    className="absolute inset-0 flex items-end justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: 'rgba(1,71,46,0.35)', backdropFilter: 'blur(2px)' }}
                  >
                    <span className="translate-y-8 group-hover:translate-y-0 transition-transform duration-300 px-5 py-2.5 rounded-full bg-cream text-forest text-[11px] font-bold uppercase tracking-[0.2em]">
                      {title}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- HOW IT WORKS ---------------- */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-forest text-center text-[10vw] sm:text-[5vw] leading-none mb-16">
              FOUR STEPS TO CARE
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {STEPS.map((step) => (
                <div key={step.n}>
                  <span className="font-display text-5xl text-moss">{step.n}</span>
                  <h3 className="mt-3 font-sans font-bold text-forest text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest/65">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- BENEFITS ---------------- */}
        <section className="bg-sage/50 rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 py-16 sm:py-20 px-6 sm:px-12">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="font-display text-forest text-3xl sm:text-4xl mb-5">
                FOR PATIENTS
              </h3>
              <ul className="space-y-3 text-sm text-forest/75">
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Easier access to admin-verified doctors
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  A clear status on every appointment request
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  One place for every diagnosis and prescription
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Secure, owner-only document access
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Less travel for routine consultations
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-forest text-3xl sm:text-4xl mb-5">
                FOR DOCTORS
              </h3>
              <ul className="space-y-3 text-sm text-forest/75">
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  A verified professional profile patients can trust
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Appointment requests organized by status
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Patient history available for authorized consultations
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  Diagnosis and prescriptions recorded in one place
                </li>
                <li className="flex gap-3">
                  <span className="text-forest font-bold">—</span>
                  A digital presence with no clinic overhead
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ---------------- ABOUT TEASER ---------------- */}
        <section className="py-20 sm:py-28 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-forest text-[9vw] sm:text-[4.5vw] leading-none mb-6">
              ABOUT NABHACARE
            </h2>
            <p className="text-forest/70 leading-relaxed">
              NabhaCare is a telemedicine platform built to make organized
              healthcare more accessible for patients in Nabha and the rural
              communities around it — connecting them with verified doctors,
              structured appointments, and medical records they can actually
              keep track of.
            </p>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 border-b-2 border-forest pb-1 text-sm font-bold uppercase tracking-[0.15em] text-forest"
            >
              Read more
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section className="bg-olive rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 py-16 sm:py-20 px-6 sm:px-12">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-forest text-[10vw] sm:text-[4.5vw] leading-[0.95]">
                BEFORE
                <br />
                YOU ASK.
              </h2>
            </div>
            <div>
              {FAQS.map((item, i) => (
                <Faq
                  key={item.q}
                  item={item}
                  isOpen={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- CTA BANNER ---------------- */}
        <section className="bg-forest text-cream rounded-[2.5rem] sm:rounded-[5rem] mx-3 sm:mx-6 my-3 sm:my-6 py-20 px-6 text-center">
          <h2 className="font-display text-[11vw] sm:text-[5.5vw] leading-[0.95] max-w-3xl mx-auto">
            START YOUR FIRST CONSULTATION.
          </h2>
          <p className="mt-5 text-sage/80 max-w-md mx-auto">
            Register in a few minutes, or browse verified doctors first — no
            pressure either way.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register/patient"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-cream text-forest text-sm font-bold uppercase tracking-[0.15em] hover:bg-sage transition"
            >
              Register as Patient
            </Link>
            <Link
              to="/find-doctors"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full border-2 border-cream text-cream text-sm font-bold uppercase tracking-[0.15em] hover:bg-cream hover:text-forest transition"
            >
              Find a Doctor
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}