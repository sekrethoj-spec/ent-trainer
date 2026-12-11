import historyPart1 from './history-part1.json';
import historyPart2 from './history-part2.json';
import historyPart3 from './history-part3.json';
import mathPart1 from './math-part1.json';
import mathPart2 from './math-part2.json';
import mathPart3 from './math-part3.json';
import type {
  HistoryContext,
  HistoryQuestion,
  HistoryVariant,
  MathQuestion,
  MathVariant,
} from '../types/ent';

export const historyVariants: HistoryVariant[] = [
  ...(historyPart1 as HistoryVariant[]),
  ...(historyPart2 as HistoryVariant[]),
  ...(historyPart3 as HistoryVariant[]),
].sort((a, b) => a.variant - b.variant);

export const mathVariants: MathVariant[] = [
  ...(mathPart1 as MathVariant[]),
  ...(mathPart2 as MathVariant[]),
  ...(mathPart3 as MathVariant[]),
].sort((a, b) => a.variant - b.variant);

export const allHistoryQuestions: HistoryQuestion[] = historyVariants.flatMap(
  (v) => v.questions
);

export const allHistoryContexts: HistoryContext[] = historyVariants.flatMap(
  (v) => v.contexts
);

export const historySingleQuestionsPool: HistoryQuestion[] =
  allHistoryQuestions.filter((q) => q.number >= 1 && q.number <= 10);

export const historyQuestionById: Record<string, HistoryQuestion> =
  Object.fromEntries(allHistoryQuestions.map((q) => [q.id, q]));

export const historyContextById: Record<string, HistoryContext> =
  Object.fromEntries(allHistoryContexts.map((c) => [c.id, c]));

export const allMathQuestions: MathQuestion[] = mathVariants.flatMap(
  (v) => v.questions
);

export const mathQuestionById: Record<string, MathQuestion> = Object.fromEntries(
  allMathQuestions.map((q) => [q.id, q])
);
