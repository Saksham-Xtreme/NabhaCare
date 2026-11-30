export default function Footer() {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-sm text-slate-600">
        <div>
          <h3 className="font-semibold text-slate-800 mb-2">NabhaCare</h3>
          <p className="text-slate-500">Improving access to organized healthcare for rural Nabha.</p>
        </div>
        <div>
          <h4 className="font-medium mb-2">Patients</h4>
          <ul className="space-y-1">
            <li><a href="#" className="hover:underline">Find Doctors</a></li>
            <li><a href="#" className="hover:underline">Book Appointment</a></li>
            <li><a href="#" className="hover:underline">Medical Records</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium mb-2">Doctors</h4>
          <ul className="space-y-1">
            <li><a href="#" className="hover:underline">My Dashboard</a></li>
            <li><a href="#" className="hover:underline">Appointments</a></li>
            <li><a href="#" className="hover:underline">Patient Records</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium mb-2">Contact</h4>
          <p className="text-slate-500">Reach us via the website contact form.</p>
        </div>
      </div>
    </footer>
  );
}
