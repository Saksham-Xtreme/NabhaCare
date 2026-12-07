import React from 'react';

export default function LoadingState({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-6 animate-pulse">
            <div className="mb-3 h-4 w-1/3 rounded-full bg-sage" />
            <div className="mb-2 h-7 w-1/2 rounded-full bg-sage" />
            <div className="h-3 w-2/3 rounded-full bg-sage/70" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-10 text-center" aria-busy="true">
      <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-forest border-t-transparent" />
      <p className="text-sm text-forest/75">{message}</p>
    </div>
  );
}
