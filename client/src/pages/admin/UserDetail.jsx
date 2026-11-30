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
