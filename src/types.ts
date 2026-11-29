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
  answer?: string;
  explanation?: string;
  coverage?: CoverageRef;
}
