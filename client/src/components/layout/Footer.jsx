import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-sage pt-16 pb-8 rounded-t-[2.5rem] sm:rounded-t-[5rem]">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-sage/15">
          {/* Brand + contact CTA */}
          <div className="md:col-span-6">
            <p className="font-sans font-extrabold text-lg tracking-tight text-cream">
              <span className="text-moss">-</span>NABHACARE
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-sage/80">
              A digital front door to organized healthcare for Nabha and the
              villages around it — verified doctors, simple booking, and
              records that stay with you.
            </p>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-2 border-b border-sage/40 pb-1 text-[11px] font-bold uppercase tracking-[0.3em] text-olive hover:text-cream hover:border-cream transition"
            >
              Talk to our coordinator
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Link columns */}
          <div className="md:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-moss mb-4">
              Patients
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/find-doctors" className="hover:text-cream transition">
                  Find Doctors
                </Link>
              </li>
              <li>
                <Link to="/register/patient" className="hover:text-cream transition">
                  Patient Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-cream transition">
                  Patient Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-moss mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/register/doctor" className="hover:text-cream transition">
                  Join as a Doctor
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-cream transition">
                  About NabhaCare
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-cream transition">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center text-[11px] uppercase tracking-[0.2em] text-sage/40">
          <span>© {new Date().getFullYear()} NabhaCare — academic project</span>
          <span>Built for rural access in Punjab</span>
          <span>Designed &amp; developed by Saksham Tripathi</span>
        </div>
      </div>
    </footer>
  );
}
