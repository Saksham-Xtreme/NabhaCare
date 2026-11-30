import React from 'react';
import { Link } from 'react-router-dom';

export default function StatCard({ title, value, subtitle, icon: Icon, to, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-700',
    red: 'bg-red-50 text-red-700',
  };

  const content = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex items-start justify-between gap-4 h-full">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600 truncate">{title}</p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${tones[tone] || tones.blue}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}
