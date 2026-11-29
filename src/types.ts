export type QuestionStatus = 'right' | 'partial' | 'wrong' | 'unanswered';

export interface CoverageRef {
  trackLabel: string;
  group: string;
  leaf: string;
}

export interface Question {
  key: string;
  track: string;
  topic: string;
  id: string;
  text: string;
  firstAsked: string;
  repeated: string;
  status: QuestionStatus;
  statusNote: string;
  score: string | null;
  concepts: string[];
  options: { label: string; text: string }[] | null;
  /** Present when parsed directly; the app build moves answers to a lazily loaded file (see utils/modelAnswers). */
  answer?: string;
  explanation?: string;
  /** Set by the build: true when a model answer exists in src/data/answers.json. */
  hasAnswer?: boolean;
  /** Code shown above the question (buggy snippets). */
  snippet?: string;
  coverage?: CoverageRef;
}
