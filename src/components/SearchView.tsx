import React, { useMemo, useState } from 'react';
import { Lock, Search, Unlock } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { getEffectiveStatus } from '../utils/queue';
import { hasAttempted } from '../utils/gating';
import { InlineMarkdown } from './Markdown';
<<<<<<< HEAD
import { EmptyState, StatusBadge, TRACK_EMOJI, TrackChip } from './ui';
=======
import { EmptyState, StatusBadge, TRACK_EMOJI, TrackChip, trackDisplayName } from './ui';
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f

interface Props {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onSelectQuestion: (key: string) => void;
}

export const SearchView: React.FC<Props> = ({ questions, records, onSelectQuestion }) => {
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState('');
  const tracks = useMemo(() => Array.from(new Set(questions.map((q) => q.track))), [questions]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return questions.filter((q) => {
      if (track && q.track !== track) return false;
      if (!term) return true;
      return (
        q.text.toLowerCase().includes(term) ||
        q.topic.toLowerCase().includes(term) ||
        q.track.toLowerCase().includes(term) ||
        q.id.toLowerCase().includes(term) ||
        q.concepts.some((c) => c.toLowerCase().includes(term))
      );
    });
  }, [questions, query, track]);

  return (
    <div className="space-y-4">
      <div className="card space-y-3 p-3 sm:p-4">
        <label className="relative block">
          <span className="sr-only">Search questions</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword, topic or ID (e.g. B2.6, CarFleet, volatile)"
            className="field pl-10"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by track">
          {['', ...tracks].map((t) => (
            <button
              key={t || 'all'}
              type="button"
              onClick={() => setTrack(t)}
              aria-pressed={track === t}
              className={`chip min-h-[32px] border px-3 text-xs transition ${
                track === t ? 'border-brand bg-brand text-white dark:text-canvas' : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
<<<<<<< HEAD
              {t ? `${TRACK_EMOJI[t] ?? ''} ${t}` : 'All tracks'}
=======
              {t ? `${TRACK_EMOJI[t] ?? ''} ${trackDisplayName(t)}` : 'All tracks'}
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
            </button>
          ))}
        </div>
      </div>

      <p className="px-1 text-xs text-muted" aria-live="polite">
        {results.length} of {questions.length} questions
      </p>

      {results.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="Nothing found"
          body="Try a shorter keyword, or search by question ID like K26.2."
        />
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {results.map((q) => {
            const rec = records[q.key];
            const unlocked = hasAttempted(rec);
            return (
              <li key={q.key}>
                <button
                  type="button"
                  onClick={() => onSelectQuestion(q.key)}
                  className="flex w-full flex-col gap-2 p-4 text-left transition hover:bg-raised/60"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <TrackChip track={q.track} />
                    <span className="text-muted">{q.topic}</span>
                    <span className="font-mono text-subtle">{q.id}</span>
                    <span className="ml-auto flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 ${unlocked ? 'text-good-ink' : 'text-subtle'}`}
                        title={unlocked ? 'Answer unlocked' : 'Answer locked until you attempt'}
                      >
                        {unlocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        <span className="sr-only">{unlocked ? 'Answer unlocked' : 'Answer locked'}</span>
                      </span>
                      <StatusBadge status={getEffectiveStatus(q, rec)} />
                    </span>
                  </div>
                  <div className="text-sm font-medium leading-relaxed">
                    <InlineMarkdown text={q.text} />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
