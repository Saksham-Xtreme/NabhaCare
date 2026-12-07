# Batch 6: Admin Portal (P1 & P2)

## `client/src/pages/admin/Dashboard.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Stethoscope, ShieldAlert, ShieldCheck, CalendarCheck, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getAdminStats, getPendingDoctors } from '../../services/adminService';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, pendingRes] = await Promise.all([
        getAdminStats(),
        getPendingDoctors({ limit: 5 }),
      ]);
      setStats(statsRes.data);
      setPendingDoctors(pendingRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle={`Signed in as ${user?.name || 'Admin'}. Oversee doctor verification, users, and appointments.`}
    >
      {loading && <LoadingState variant="cards" message="Loading platform metrics..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              subtitle={`${stats.totalPatients} patients`}
              icon={Users}
              to="/admin/users"
              tone="blue"
            />
            <StatCard
              title="Total Doctors"
              value={stats.totalDoctors}
              subtitle={`${stats.verifiedDoctors} verified`}
              icon={Stethoscope}
              to="/admin/doctors"
              tone="teal"
            />
            <StatCard
              title="Pending Verification"
              value={stats.pendingDoctors}
              subtitle="Awaiting admin review"
              icon={ShieldAlert}
              to="/admin/doctors/pending"
              tone="amber"
            />
            <StatCard
              title="Verified Doctors"
              value={stats.verifiedDoctors}
              subtitle="Eligible for booking"
              icon={ShieldCheck}
              to="/admin/doctors"
              tone="emerald"
            />
            <StatCard
              title="Total Appointments"
              value={stats.totalAppointments}
              subtitle={`${stats.pendingAppointments} pending • ${stats.completedAppointments} completed`}
              icon={CalendarCheck}
              to="/admin/appointments"
              tone="blue"
            />
            <StatCard
              title="Rejected Doctors"
              value={stats.rejectedDoctors}
              subtitle="Failed verification"
              icon={ShieldAlert}
              to="/admin/doctors"
              tone="red"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Pending Doctor Verifications</h2>
              <Link to="/admin/doctors/pending" className="text-xs font-medium text-blue-600 hover:underline">
                Review all
              </Link>
            </div>
            {pendingDoctors.length === 0 ? (
              <p className="text-sm text-slate-500 py-3">No doctors awaiting verification.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingDoctors.map((doc) => (
                  <Link
                    key={doc.id}
                    to={`/admin/doctors/${doc.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        Dr. {doc.user?.name} — {doc.specialization}
                      </p>
                      <p className="text-xs text-slate-500">
                        Reg: {doc.registrationNumber} • {doc.qualification}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={doc.verificationStatus} />
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/PendingDoctors.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Check, X, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { getPendingDoctors, rejectDoctor, verifyDoctor } from '../../services/adminService';

export default function AdminPendingDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [dialog, setDialog] = useState(null); // { doc, type: 'VERIFY' | 'REJECT' }
  const [processing, setProcessing] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPendingDoctors({ limit: 50 });
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load pending doctors.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleConfirm = async (reason) => {
    if (!dialog) return;
    setProcessing(true);
    setActionError('');
    try {
      if (dialog.type === 'VERIFY') {
        await verifyDoctor(dialog.doc.id);
      } else {
        await rejectDoctor(dialog.doc.id, reason);
      }
      setDialog(null);
      await loadDoctors();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed.');
      setDialog(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Pending Doctor Verifications"
      subtitle="Review medical credentials and approve or reject doctor registrations."
    >
      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading pending doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}

      {!loading && !error && doctors.length === 0 && (
        <EmptyState
          icon={ShieldCheck}
          title="All caught up"
          description="There are no pending doctor registrations right now."
          actionLabel="View All Doctors"
          actionTo="/admin/doctors"
        />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="space-y-4">
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">Dr. {doc.user?.name}</h2>
                  <StatusBadge status={doc.verificationStatus} />
                </div>
                <p className="text-sm text-blue-700 font-medium">
                  {doc.specialization} • {doc.qualification}
                </p>
                <p className="text-xs text-slate-600">
                  Reg No: <span className="font-mono font-medium">{doc.registrationNumber}</span> •{' '}
                  {doc.experienceYears} yrs experience • {doc.user?.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/admin/doctors/${doc.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Inspect</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDialog({ doc, type: 'VERIFY' })}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDialog({ doc, type: 'REJECT' })}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(dialog)}
        title={dialog?.type === 'VERIFY' ? 'Approve Doctor Verification' : 'Reject Doctor Verification'}
        message={
          dialog
            ? `Are you sure you want to ${dialog.type === 'VERIFY' ? 'verify' : 'reject'} Dr. ${dialog.doc.user?.name} (${dialog.doc.registrationNumber})?`
            : ''
        }
        confirmLabel={dialog?.type === 'VERIFY' ? 'Approve Doctor' : 'Reject Doctor'}
        confirmTone={dialog?.type === 'REJECT' ? 'danger' : 'primary'}
        requireReason={dialog?.type === 'REJECT'}
        reasonLabel="Rejection Reason"
        reasonPlaceholder="Provide a clear reason (minimum 5 characters)..."
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/DoctorDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  getDoctorByIdAdmin,
  rejectDoctor,
  updateDoctorAvailability,
  verifyDoctor,
} from '../../services/adminService';

export default function AdminDoctorDetail() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState(null); // 'VERIFY' | 'REJECT'
  const [processing, setProcessing] = useState(false);

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorByIdAdmin(id);
      setDoctor(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Doctor not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const handleConfirm = async (reason) => {
    setProcessing(true);
    try {
      if (dialog === 'VERIFY') {
        await verifyDoctor(id);
      } else {
        await rejectDoctor(id, reason);
      }
      setDialog(null);
      await loadDoctor();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
      setDialog(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleAvailability = async () => {
    try {
      await updateDoctorAvailability(id, !doctor.isAvailable);
      await loadDoctor();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <DashboardLayout
      title="Doctor Review"
      actions={
        <Link
          to="/admin/doctors"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Doctors</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading doctor details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctor} />}

      {!loading && !error && doctor && (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">Dr. {doctor.user?.name}</h2>
                <StatusBadge status={doctor.verificationStatus} />
                <StatusBadge status={doctor.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
              </div>
              <p className="text-sm text-slate-600 mt-1">{doctor.user?.email}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {doctor.verificationStatus === 'PENDING' && (
                <>
                  <button
                    type="button"
                    onClick={() => setDialog('VERIFY')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDialog('REJECT')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={handleToggleAvailability}
                className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {doctor.isAvailable ? 'Set Unavailable' : 'Set Available'}
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Specialization</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.specialization}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Qualification</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.qualification}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Registration Number</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">{doctor.registrationNumber}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Experience</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.experienceYears} years</dd>
            </div>
            <div>
              <dt className="text-slate-500">Consultation Fee</dt>
              <dd className="mt-1 font-medium text-slate-900">₹{doctor.consultationFee}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="mt-1 font-medium text-slate-900">{doctor.user?.phone || '—'}</dd>
            </div>
            {doctor.rejectionReason && (
              <div className="sm:col-span-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <dt className="text-xs font-medium text-red-700">Rejection Reason</dt>
                <dd className="mt-1 text-sm text-red-900">{doctor.rejectionReason}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(dialog)}
        title={dialog === 'VERIFY' ? 'Approve Doctor' : 'Reject Doctor'}
        message={`Confirm ${dialog === 'VERIFY' ? 'approval' : 'rejection'} for Dr. ${doctor?.user?.name}?`}
        confirmLabel={dialog === 'VERIFY' ? 'Approve' : 'Reject'}
        confirmTone={dialog === 'REJECT' ? 'danger' : 'primary'}
        requireReason={dialog === 'REJECT'}
        reasonLabel="Rejection Reason"
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Doctors.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Stethoscope, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAllDoctorsAdmin, updateDoctorAvailability } from '../../services/adminService';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (statusFilter) params.verificationStatus = statusFilter;
      if (search.trim()) params.search = search.trim();
      const res = await getAllDoctorsAdmin(params);
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadDoctors, 250);
    return () => clearTimeout(t);
  }, [loadDoctors]);

  const toggleAvailability = async (doc) => {
    try {
      await updateDoctorAvailability(doc.id, !doc.isAvailable);
      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <DashboardLayout
      title="All Doctors"
      subtitle="Monitor doctor verification status and booking availability."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, specialization, or reg number..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Verification Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading && <LoadingState message="Loading doctors..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadDoctors} />}
      {!loading && !error && doctors.length === 0 && (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Try adjusting your filters." />
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {doctors.map((doc) => (
            <div key={doc.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">Dr. {doc.user?.name}</h2>
                  <StatusBadge status={doc.verificationStatus} />
                  <StatusBadge status={doc.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} />
                </div>
                <p className="text-xs text-slate-600">
                  {doc.specialization} • Reg: {doc.registrationNumber} • {doc.user?.email}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/admin/doctors/${doc.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Details</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleAvailability(doc)}
                  className="px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  {doc.isAvailable ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Users.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { getUsers, updateUserStatus } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();
      const res = await getUsers(params);
      setUsers(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 250);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggleConfirm = async () => {
    if (!toggleTarget) return;
    setProcessing(true);
    try {
      await updateUserStatus(toggleTarget.id, !toggleTarget.isActive);
      setToggleTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update user status.');
      setToggleTarget(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="View registered users and manage account activation status."
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="PATIENT">Patients</option>
          <option value="DOCTOR">Doctors</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      {loading && <LoadingState message="Loading users..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadUsers} />}
      {!loading && !error && users.length === 0 && (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search or role filter." />
      )}

      {!loading && !error && users.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {users.map((u) => {
            const isSelf = u.id === currentUser?.id;
            return (
              <div key={u.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-base font-semibold text-slate-900 truncate">{u.name}</p>
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {u.role}
                    </span>
                    <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </div>
                  <p className="text-xs text-slate-600 truncate">
                    {u.email} {u.phone ? `• ${u.phone}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/admin/users/${u.id}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </Link>
                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => setToggleTarget(u)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                        u.isActive
                          ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? 'Deactivate User Account' : 'Activate User Account'}
        message={`Are you sure you want to ${toggleTarget?.isActive ? 'deactivate' : 'activate'} ${toggleTarget?.name}?`}
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        confirmTone={toggleTarget?.isActive ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleToggleConfirm}
        onCancel={() => setToggleTarget(null)}
      />
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/UserDetail.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import { getUserByIdAdmin } from '../../services/adminService';

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUser = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getUserByIdAdmin(id);
      setUser(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'User not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <DashboardLayout
      title="User Details"
      actions={
        <Link
          to="/admin/users"
          className="inline-flex items-center space-x-1.5 px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Users</span>
        </Link>
      }
    >
      {loading && <LoadingState message="Loading user details..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadUser} />}

      {!loading && !error && user && (
        <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-600">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {user.role}
              </span>
              <StatusBadge status={user.isActive ? 'ACTIVE' : 'INACTIVE'} />
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Phone</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.phone || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Auth Provider</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.authProvider || '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Profile Complete</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.isProfileComplete ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Gender</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {(user.gender || 'PREFER_NOT_TO_SAY').replace(/_/g, ' ')}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Address</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {[user.address?.village, user.address?.district, user.address?.state, user.address?.pincode]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/Appointments.jsx`

```jsx
import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAdminAppointments } from '../../services/adminService';

const STATUSES = ['', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (status) params.status = status;
      const res = await getAdminAppointments(params);
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  return (
    <DashboardLayout
      title="Appointment Monitoring"
      subtitle="Platform-level appointment oversight (clinical notes and medical records remain private)."
    >
      <div className="mb-6 max-w-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by appointment status"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUSES.map((s) => (
            <option key={s || 'ALL'} value={s}>
              {s || 'All Statuses'}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState message="Loading appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}
      {!loading && !error && appointments.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description="No appointments match the selected status filter."
        />
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm overflow-hidden">
          {appointments.map((appt) => (
            <div key={appt.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <p className="text-sm font-semibold text-slate-900">
                    {appt.patient?.name || 'Patient'} → Dr. {appt.doctor?.name || 'Doctor'}
                  </p>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode} •{' '}
                  {appt.doctor?.specialization}
                </p>
              </div>
              <span className="text-xs text-slate-500 shrink-0">
                Created {new Date(appt.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
```

## `client/src/pages/admin/AdminLogin.jsx`

```jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login, logout, isAuthenticated, user, isProfileComplete } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (!isProfileComplete) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(getDashboardPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, isProfileComplete, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Admin email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (res.user?.role !== 'ADMIN') {
        logout();
        setError('Access denied. Administrator credentials are required.');
        return;
      }
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Administrator Sign In</h1>
              <p className="text-xs text-slate-500">NabhaCare Governance & Verification Portal</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="testadmin@nabhacare.local"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Patient or doctor?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">
              Use the standard sign-in page
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```
