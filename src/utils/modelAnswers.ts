import { useEffect, useState } from 'react';
import type { Question } from '../types';

export interface ModelAnswer {
  answer?: string;
  explanation?: string;
}
type AnswerMap = Record<string, ModelAnswer>;

let pending: Promise<AnswerMap> | null = null;
let loaded: AnswerMap | null = null;

/** Loads src/data/answers.json once, as a separate chunk, so answers aren't in the main bundle. */
export function loadModelAnswers(): Promise<AnswerMap> {
  if (!pending) {
    pending = import('../data/answers.json')
      .then((m) => {
        loaded = m.default as AnswerMap;
        return loaded;
      })
      .catch((err) => {
        pending = null; // allow a retry on the next question
        throw err;
      });
  }
  return pending;
}

/**
 * The model answer for a question. Questions parsed in tests still carry their answer inline;
 * in the app it comes from the lazily loaded answers file.
 */
export function useModelAnswer(q: Question): { model: ModelAnswer | null; loading: boolean } {
  const hasInline = q.answer !== undefined;
  const [map, setMap] = useState<AnswerMap | null>(loaded);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (hasInline || map) return;
    let live = true;
    loadModelAnswers()
      .then((m) => live && setMap(m))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [hasInline, map]);

  if (hasInline) return { model: { answer: q.answer, explanation: q.explanation }, loading: false };
  if (map) return { model: map[q.key] ?? {}, loading: false };
  return { model: null, loading: !failed };
}
