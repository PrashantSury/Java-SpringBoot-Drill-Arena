import { Question, QuestionStatus } from '../types';
import { getEffectiveStatus } from '../utils/queue';
import { normalizeTrack, cleanTopicHeading, splitTableRow, isSeparatorRow } from '../shared/bankFormat';
import {
  EMPTY_STATE,
  ProgressStorage,
  QuestionProgress,
  Rating,
  UserProgressState,
} from './ProgressStorage';

export const STORAGE_KEY = 'drill_arena_progress_v1';

export const INTERVAL_DAYS: Record<Rating, number> = {
  missed: 1,
  shaky: 3,
  got_it: 7,
};

/** Minimal subset of the Web Storage API, so tests can pass an in-memory store. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Calendar date in the user's local time zone (e.g. IST), not UTC. */
export function localDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function cloneEmpty(): UserProgressState {
  return { ...EMPTY_STATE, records: {} };
}

export function isProgressState(value: unknown): value is UserProgressState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<UserProgressState>;
  return (
    !!v.records &&
    typeof v.records === 'object' &&
    !Array.isArray(v.records) &&
    typeof (v.streakDays ?? 0) === 'number'
  );
}

export class LocalProgressStorage implements ProgressStorage {
  constructor(
    private readonly store: KeyValueStore = globalThis.localStorage,
    private readonly now: () => Date = () => new Date()
  ) {}

  async load(): Promise<UserProgressState> {
    const raw = this.store.getItem(STORAGE_KEY);
    if (!raw) return cloneEmpty();
    try {
      const parsed = JSON.parse(raw);
      if (!isProgressState(parsed)) return cloneEmpty();
      return {
        records: parsed.records,
        streakDays: parsed.streakDays ?? 0,
        lastActiveDate: parsed.lastActiveDate ?? null,
      };
    } catch {
      return cloneEmpty();
    }
  }

  private touchStreak(state: UserProgressState, now: Date) {
    const today = localDateString(now);
    if (state.lastActiveDate === today) return;
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    state.streakDays =
      state.lastActiveDate === localDateString(yesterday) ? state.streakDays + 1 : 1;
    state.lastActiveDate = today;
  }

  private persist(state: UserProgressState) {
    this.store.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  async saveAttempt(key: string, answerText: string): Promise<UserProgressState> {
    const state = await this.load();
    const now = this.now();
    const existing: QuestionProgress | undefined = state.records[key];
    state.records[key] = {
      ...existing,
      key,
      attempts: (existing?.attempts ?? 0) + 1,
      lastAnswer: answerText,
      attemptedAt: existing?.attemptedAt ?? now.toISOString(),
    };
    this.touchStreak(state, now);
    this.persist(state);
    return state;
  }

  async saveRating(key: string, rating: Rating, answerText: string): Promise<UserProgressState> {
    const state = await this.load();
    const now = this.now();
    const next = new Date(now);
    next.setDate(now.getDate() + INTERVAL_DAYS[rating]);

    const existing = state.records[key];
    state.records[key] = {
      ...existing,
      key,
      rating,
      // Rating implies an attempt; never count the same attempt twice.
      attempts: Math.max(existing?.attempts ?? 0, 1),
      lastAnswer: answerText || existing?.lastAnswer || '',
      attemptedAt: existing?.attemptedAt ?? now.toISOString(),
      lastReviewedAt: now.toISOString(),
      nextReviewAt: next.toISOString(),
    };
    this.touchStreak(state, now);
    this.persist(state);
    return state;
  }

  async importState(json: string): Promise<UserProgressState> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new Error('Invalid progress backup file: not valid JSON.');
    }
    if (!isProgressState(parsed)) {
      throw new Error('Invalid progress backup file: missing "records".');
    }
    const state: UserProgressState = {
      records: parsed.records,
      streakDays: parsed.streakDays ?? 0,
      lastActiveDate: parsed.lastActiveDate ?? null,
    };
    this.persist(state);
    return state;
  }

  async exportState(): Promise<string> {
    return JSON.stringify(await this.load(), null, 2);
  }
}

const EMOJI_FOR_STATUS: Record<QuestionStatus, string> = {
  right: '✅',
  partial: '🔶',
  wrong: '❌',
  unanswered: '⬜',
};

/**
 * Rewrites QUESTION-BANK.md with the statuses implied by the user's ratings and
 * recalculates the Summary table, so the result still passes `npm run parse-bank`.
 * Attempts that were never rated keep the bank's recorded status.
 */
export function exportUpdatedMarkdown(
  originalMarkdown: string,
  questions: Question[],
  state: UserProgressState
): string {
  const statusByKey = new Map<string, QuestionStatus>();
  for (const q of questions) statusByKey.set(q.key, getEffectiveStatus(q, state.records[q.key]));

  const totals: Record<string, Record<QuestionStatus, number>> = {};
  for (const q of questions) {
    totals[q.track] ??= { right: 0, partial: 0, wrong: 0, unanswered: 0 };
    totals[q.track][statusByKey.get(q.key) ?? q.status]++;
  }
  const all = Object.values(totals).reduce(
    (acc, t) => ({
      right: acc.right + t.right,
      partial: acc.partial + t.partial,
      wrong: acc.wrong + t.wrong,
      unanswered: acc.unanswered + t.unanswered,
    }),
    { right: 0, partial: 0, wrong: 0, unanswered: 0 }
  );

  let section: 'none' | 'summary' | 'track' = 'none';
  let currentTrack = '';
  let currentTopic = 'General';

  const updated = originalMarkdown.split(/\r?\n/).map((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('## ')) {
      const heading = trimmed.slice(3).trim();
      if (heading === 'Summary') section = 'summary';
      else if (heading.startsWith('Not yet answered')) section = 'none';
      else {
        section = 'track';
        currentTrack = normalizeTrack(heading);
        currentTopic = 'General';
      }
      return line;
    }
    if (trimmed.startsWith('### ') && section === 'track') {
      currentTopic = cleanTopicHeading(trimmed.slice(4));
      return line;
    }

    // "Not yet answered" count lines: **DSA 44** · **Buggy 12** ...
    if (/\*\*[^*]+ \d+\*\*/.test(trimmed) && /not yet answered|counts only/i.test(trimmed)) {
      return line.replace(/\*\*([^*]+?) (\d+)\*\*/g, (m, name: string) => {
        const t = totals[name.trim()];
        return t ? `**${name} ${t.unanswered}**` : m;
      });
    }

    if (!trimmed.startsWith('|') || isSeparatorRow(trimmed)) return line;
    const cells = splitTableRow(trimmed);

    if (section === 'summary') {
      const label = cells[0];
      if (!label || label === 'Track') return line;
      if (label.includes('All')) {
        const sum = all.right + all.partial + all.wrong + all.unanswered;
        return `| **All** | **${all.right}** | **${all.partial}** | **${all.wrong}** | **${all.unanswered}** | **${sum}** |`;
      }
      const t = totals[normalizeTrack(label)];
      if (!t) return line;
      const sum = t.right + t.partial + t.wrong + t.unanswered;
      return `| ${label} | ${t.right} | ${t.partial} | ${t.wrong} | ${t.unanswered} | **${sum}** |`;
    }

    if (section === 'track' && cells.length >= 5 && cells[0] !== '#') {
      const key = `${currentTrack}|${currentTopic}|${cells[0]}`;
      const status = statusByKey.get(key);
      if (!status) return line;
      const existing = cells[4];
      const note = existing.slice(Array.from(existing)[0]?.length ?? 0).trim();
      const emoji = EMOJI_FOR_STATUS[status];
      // Rebuild only the status cell; keep the rest of the row byte-for-byte.
      const pipePositions: number[] = [];
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '|' && line[i - 1] !== '\\') pipePositions.push(i);
      }
      const start = pipePositions[4];
      const end = pipePositions[5];
      if (start === undefined || end === undefined) return line;
      return `${line.slice(0, start + 1)} ${note ? `${emoji} ${note}` : emoji} ${line.slice(end)}`;
    }
    return line;
  });

  return updated.join('\n');
}
