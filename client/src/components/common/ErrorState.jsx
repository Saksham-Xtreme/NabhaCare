import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data. Please try again.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-4 max-w-lg rounded-[2rem] border border-red-200 bg-red-50 p-6 text-center"
    >
      <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-11 items-center space-x-1.5 rounded-full bg-red-800 px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-red-900 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
