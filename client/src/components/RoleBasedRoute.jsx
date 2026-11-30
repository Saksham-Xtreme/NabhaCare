import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../context/AuthContext';

export default function RoleBasedRoute({ allowedRoles }) {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Outlet />;
}
