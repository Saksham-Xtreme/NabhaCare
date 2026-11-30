import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-teal-50 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl font-bold text-blue-700">Healthcare, Closer to Home.</h1>
              <p className="mt-4 text-lg text-slate-700">
                Connect with verified doctors, book consultations and manage your medical records — without travelling long distances.
              </p>
              <div className="mt-6 flex space-x-4">
                <Link to="/find-doctors" className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                  Find a Doctor
                </Link>
                <Link to="/register" className="px-6 py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition">
                  Join as a Doctor
                </Link>
              </div>
            </div>
            <div>
              <img src="/hero.png" alt="Healthcare illustration" className="w-full rounded-lg shadow" />
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-12">What We Offer</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Verified Doctor Discovery</h3>
                  <p className="mt-1 text-slate-600">Search and view profiles of verified medical professionals.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Appointment Booking</h3>
                  <p className="mt-1 text-slate-600">Schedule and manage appointments online.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Digital Medical Records</h3>
                  <p className="mt-1 text-slate-600">Securely store and access your health data.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Document Management</h3>
                  <p className="mt-1 text-slate-600">Upload, view and download medical documents securely.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <svg className="h-8 w-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3"/></svg>
                <div>
                  <h3 className="text-xl font-medium text-slate-900">Patient‑Doctor Coordination</h3>
                  <p className="mt-1 text-slate-600">Communicate and share information within the platform.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-slate-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-8">How NabhaCare Works</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <ol className="list-decimal list-inside space-y-4 text-slate-700">
                <li>Create an account</li>
                <li>Find a verified doctor</li>
                <li>Book an appointment</li>
                <li>Manage your consultation records</li>
              </ol>
              <div className="flex items-center justify-center">
                <img src="/hero.png" alt="Workflow illustration" className="rounded-lg shadow" />
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-12">Why Choose NabhaCare?</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-medium text-slate-900">For Patients</h3>
                <ul className="mt-4 list-disc list-inside text-slate-600 space-y-2">
                  <li>Easier access to verified doctors</li>
                  <li>Simple appointment management</li>
                  <li>Centralized medical records</li>
                  <li>Secure digital document access</li>
                  <li>Reduced travel time</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-medium text-slate-900">For Doctors</h3>
                <ul className="mt-4 list-disc list-inside text-slate-600 space-y-2">
                  <li>Professional profile showcase</li>
                  <li>Manage appointments efficiently</li>
                  <li>Coordinate with patients securely</li>
                  <li>Create and share medical records</li>
                  <li>Digital presence without overhead</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="py-16 bg-teal-50" id="about">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-semibold text-center text-slate-800 mb-6">About NabhaCare</h2>
            <p className="text-center text-slate-700 max-w-3xl mx-auto">
              NabhaCare improves access to organized healthcare services for people in and around Nabha by providing a simple digital platform that connects patients with verified doctors, streamlines appointments, and securely stores medical information.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-white" id="contact">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-semibold text-slate-800 mb-4">Contact</h2>
            <p className="text-slate-600 mb-8">Reach us via the website contact form.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
