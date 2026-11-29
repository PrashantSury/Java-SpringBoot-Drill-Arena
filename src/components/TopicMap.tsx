import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Question } from '../types';
import { InlineMarkdown } from './Markdown';
import { SectionHeader, TrackChip } from './ui';

interface Props {
  questions: Question[];
  onDrillConcept: (concept: string) => void;
  onSelectQuestion: (key: string) => void;
}

export const TopicMap: React.FC<Props> = ({ questions, onDrillConcept, onSelectQuestion }) => {
  const groups = new Map<string, Question[]>();
  for (const q of questions) {
    for (const c of q.concepts) {
      const list = groups.get(c) ?? [];
      list.push(q);
      groups.set(c, list);
    }
  }
  const sorted = Array.from(groups.entries()).sort((a, b) => b[1].length - a[1].length);
  const max = sorted[0]?.[1].length ?? 1;

  return (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Concept map"
        title="Ideas that keep coming back"
        description="The same idea shows up in DSA, buggy rounds, Spring Boot and SQL. Drill it across tracks at once."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map(([concept, items]) => {
          const tracks = Array.from(new Set(items.map((i) => i.track)));
          return (
            <div key={concept} className="card flex flex-col gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold leading-snug">{concept}</h3>
                  <span className="chip shrink-0 bg-brand-soft font-semibold text-brand-ink">{items.length}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-raised" aria-hidden>
                  <div className="h-full rounded-full bg-brand/70" style={{ width: `${(items.length / max) * 100}%` }} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tracks.map((t) => (
                    <TrackChip key={t} track={t} />
                  ))}
                </div>
              </div>
              <ul className="space-y-1 text-sm">
                {items.slice(0, 4).map((q) => (
                  <li key={q.key}>
                    <button
                      type="button"
                      onClick={() => onSelectQuestion(q.key)}
                      className="line-clamp-1 w-full rounded-lg px-2 py-1 text-left text-muted transition hover:bg-raised hover:text-ink"
                    >
                      <span className="font-mono text-xs text-subtle">{q.id}</span> <InlineMarkdown text={q.text} />
                    </button>
                  </li>
                ))}
                {items.length > 4 && <li className="px-2 text-xs text-subtle">+{items.length - 4} more</li>}
              </ul>
              <button type="button" onClick={() => onDrillConcept(concept)} className="btn-outline mt-auto w-full">
                Drill this concept <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
