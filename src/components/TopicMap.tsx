import React, { useMemo, useState } from 'react';
import { BookOpen, Play } from 'lucide-react';
import { Question } from '../types';
import { QuestionProgress } from '../storage/ProgressStorage';
import { hasAttempted } from '../utils/gating';
import { CARD_INDEX, cardForConcept } from '../utils/cards';
import type { CoverageDrillFilter } from './CoverageTree';
import { InlineMarkdown } from './Markdown';
import { SectionHeader, TrackChip, TRACK_EMOJI, trackDisplayName } from './ui';

interface Props {
  questions: Question[];
  records: Record<string, QuestionProgress>;
  onDrillConcept: (concept: string) => void;
  onSelectQuestion: (key: string) => void;
  onReadIdea: (cardId: string) => void;
  onStartDrill: (filter?: CoverageDrillFilter) => void;
}

const TRACKS = ['DSA', 'Buggy', 'Spring Boot', 'SQL'];

function shortLeaf(label: string): string {
  const ch = label.match(/^Chapter (\d+) — (.+)$/);
  return ch ? `Ch ${ch[1]} · ${ch[2]}` : label;
}

export const TopicMap: React.FC<Props> = ({ questions, records, onDrillConcept, onSelectQuestion, onReadIdea, onStartDrill }) => {
  const [track, setTrack] = useState('DSA');
  const groups = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const q of questions) {
      for (const c of q.concepts) {
        const list = map.get(c) ?? [];
        list.push(q);
        map.set(c, list);
      }
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [questions]);
  const max = groups[0]?.[1].length ?? 1;
  const cards = CARD_INDEX.filter((c) => c.track === track && c.file !== 'concept');

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Concepts"
        title="Ideas behind the questions"
        description={<>Each idea opens a short card: <span className="highlight">why it matters</span>, the idea, one picture, the gotcha, and 2–3 locked checks. Reading never unlocks an answer.</>}
      />

      <section className="space-y-3">
        <h3 className="eyebrow">Across tracks</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {groups.map(([concept, items]) => {
            const tracks = Array.from(new Set(items.map((i) => i.track)));
            const card = cardForConcept(concept);
            return (
              <div key={concept} className="card flex flex-col gap-3 p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-display font-semibold leading-snug">{concept}</h4>
                    <span className="chip shrink-0 font-semibold text-brand-ink" title="Questions on this idea">
                      {items.length}
                    </span>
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
                <ul className="space-y-0.5 text-sm">
                  {items.slice(0, 2).map((q) => (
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
                </ul>
                {card && (
                  <p className="text-xs text-subtle">
                    Card: <span className="text-muted">{card.title}</span> · {TRACK_EMOJI[card.track]} {trackDisplayName(card.track)}
                  </p>
                )}
                <div className="mt-auto flex gap-2">
                  {card && (
                    <button type="button" onClick={() => onReadIdea(card.id)} className="btn-primary flex-1">
                      <BookOpen className="h-4 w-4" /> Read the idea
                    </button>
                  )}
                  <button type="button" onClick={() => onDrillConcept(concept)} className={`btn-outline ${card ? 'px-4' : 'flex-1'}`}>
                    <Play className="h-4 w-4" /> Drill
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="eyebrow">Pattern and chapter cards</h3>
          <span className="text-xs text-subtle">{CARD_INDEX.length} cards in all</span>
        </div>
        <div className="grid grid-cols-4 overflow-hidden rounded-md border border-line bg-canvas/50" role="tablist" aria-label="Track">
          {TRACKS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={t === track}
              onClick={() => setTrack(t)}
              className={`min-h-[40px] truncate px-1 text-xs font-semibold transition-colors sm:text-sm ${
                t === track ? 'seg-on' : 'text-muted hover:text-chai'
              }`}
            >
              {TRACK_EMOJI[t]} {trackDisplayName(t)}
            </button>
          ))}
        </div>
        <ul className="card divide-y divide-line overflow-hidden">
          {cards.map((c) => {
            const done = c.checkKeys.filter((k) => hasAttempted(records[k])).length;
            return (
              <li key={c.id} className="flex items-center gap-2 py-1.5 pl-4 pr-2">
                <button type="button" onClick={() => onReadIdea(c.id)} className="min-w-0 flex-1 py-1.5 text-left">
                  <span className="block truncate text-sm font-medium">{c.leaf ? shortLeaf(c.leaf) : c.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {c.leaf ? `${c.group} · ` : ''}
                    {done}/{c.checkKeys.length} checks attempted
                  </span>
                </button>
                <button type="button" onClick={() => onReadIdea(c.id)} className="btn-ghost min-h-[40px] shrink-0 px-2.5 text-xs text-brand-ink">
                  <BookOpen className="h-4 w-4" /> Read
                </button>
                <button
                  type="button"
                  onClick={() => onStartDrill({ track: c.track, coverageGroup: c.group, coverageLeaf: c.leaf })}
                  aria-label={`Drill ${c.title}`}
                  title="Drill"
                  className="btn-ghost h-10 w-10 shrink-0 px-0"
                >
                  <Play className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
