import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="rounded-[2rem] border-2 border-forest/10 bg-olive/35 p-8 text-center sm:p-10">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage text-forest">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-forest">{title}</h3>
      {description && <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-forest/75">{description}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-forest-deep"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-forest-deep cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
