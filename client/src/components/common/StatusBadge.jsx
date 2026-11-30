import React from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-blue-50 text-blue-800 border-blue-200',
  VERIFIED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-800 border-red-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border-slate-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  INACTIVE: 'bg-red-50 text-red-800 border-red-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  UNAVAILABLE: 'bg-slate-100 text-slate-700 border-slate-200',
  PATIENT_ATTACHMENT: 'bg-blue-50 text-blue-700 border-blue-200',
  PRESCRIPTION: 'bg-teal-50 text-teal-700 border-teal-200',
  LAB_REPORT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  OTHER: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const display = label || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {display}
    </span>
  );
}
