export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type SubjectKey = 'history' | 'math';

export interface QuestionOptions {
  A: string;
  B: string;
  C: string;
  D: string;
}

export interface HistoryContext {
  id: string;
  variant: number;
  index: 1 | 2;
  title: string;
  text: string;
  questionRange: [number, number];
}

export interface HistoryQuestion {
  id: string;
  variant: number;
  number: number;
  text: string;
  options: QuestionOptions;
  correct: OptionKey;
  contextId?: string;
}

export interface HistoryVariant {
  variant: number;
  title: string;
  contexts: [HistoryContext, HistoryContext];
  questions: HistoryQuestion[];
}

export interface MathTable {
  headers: string[];
  rows: string[][];
}

export interface MathExplanation {
  topic: string;
  formula?: string;
  steps: string[];
  logic: string;
}

export interface MathQuestion {
  id: string;
  variant: number;
  number: number;
  displayNumber: number;
  text: string;
  table?: MathTable;
  options: QuestionOptions;
  correct: OptionKey;
  explanation: MathExplanation;
}

export interface MathVariant {
  variant: number;
  title: string;
  questions: MathQuestion[];
}

export interface CarouselMix {
  id: string;
  name: string;
  createdAt: number;
  singleQuestionIds: string[];
  contextIds: string[];
  questionIds: string[];
}

export interface SessionProgress {
  sessionId: string;
  subject: SubjectKey;
  mode: 'chapter' | 'carousel';
  variantOrMixId: string;
  answers: Record<string, OptionKey>;
  currentIndex: number;
  completed: boolean;
  lastScore?: number;
  totalQuestions: number;
  updatedAt: number;
}

export interface AttemptRecord {
  id: string;
  sessionId: string;
  subject: SubjectKey;
  mode: 'chapter' | 'carousel';
  title: string;
  score: number;
  total: number;
  passed: boolean;
  completedAt: number;
  wrongQuestionIds: string[];
}

export interface AppStorageState {
  sessions: Record<string, SessionProgress>;
  bestScores: Record<string, number>;
  correctQuestionIds: Record<SubjectKey, string[]>;
  attempts: AttemptRecord[];
  carouselMixes: CarouselMix[];
  unlockedMathVariants: Record<number, boolean>;
}
