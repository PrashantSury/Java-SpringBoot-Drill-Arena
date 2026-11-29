export type QuestionStatus = 'right' | 'partial' | 'wrong' | 'unanswered';

<<<<<<< HEAD
=======
export interface CoverageRef {
  trackLabel: string;
  group: string;
  leaf: string;
}

>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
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
<<<<<<< HEAD
=======
  coverage?: CoverageRef;
>>>>>>> 049939cff620279282aba74e112d73e8a6a16b9f
}
