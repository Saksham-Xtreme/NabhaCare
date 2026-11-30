import React from 'react';

export default function LoadingState({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
            <div className="h-4 w-1/3 bg-slate-200 rounded mb-3" />
            <div className="h-7 w-1/2 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-2/3 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-10 flex flex-col items-center justify-center text-center" aria-busy="true">
      <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm text-slate-600">{message}</p>
    </div>
  );
}
