import React from 'react';
import { BookOpen, X } from 'lucide-react';
import type { CardIndexEntry } from '../content/types';
import type { Rating } from '../storage/ProgressStorage';

/** A light "read the idea" offer after a Missed or Shaky rating. */
export const IdeaOffer: React.FC<{ card: CardIndexEntry; rating: Rating; onRead: () => void; onDismiss?: () => void }> = ({
  card,
  rating,
  onRead,
  onDismiss,
}) => (
  <div className="flex items-center gap-3 rounded-2xl border border-brand/40 bg-brand-soft/40 p-3" role="note">
    <BookOpen className="h-5 w-5 shrink-0 text-brand" aria-hidden />
    <p className="min-w-0 flex-1 text-sm">
      {rating === 'missed' ? 'Missed' : 'Shaky'} on that one? Two minutes on the idea:{' '}
      <span className="font-semibold">{card.title}</span>
    </p>
    <button type="button" onClick={onRead} className="btn-outline min-h-[40px] shrink-0 px-3 text-xs">
      Read the idea
    </button>
    {onDismiss && (
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="btn-ghost h-10 w-10 shrink-0 px-0">
        <X className="h-4 w-4" />
      </button>
    )}
  </div>
);
