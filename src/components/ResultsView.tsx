import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  FileText,
  Home,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { historyContextById } from '../data';
import type {
  HistoryQuestion,
  MathQuestion,
  OptionKey,
  SubjectKey,
} from '../types/ent';
import { HISTORY_PASS_SCORE, MATH_PASS_SCORE } from '../utils/storage';
import { FormulaBox, MathText } from './MathText';
import { MathTableView } from './MathTableView';
import { ProgressBar } from './ProgressBar';

type AnyQuestion = HistoryQuestion | MathQuestion;

interface ResultsViewProps {
  subject: SubjectKey;
  title: string;
  questions: AnyQuestion[];
  answers: Record<string, OptionKey>;
  score: number;
  onRetry: () => void;
  onBackToChapters: () => void;
}

function getEncouragementMessage(
  score: number,
  total: number,
  passed: boolean
): { heading: string; message: string } {
  const ratio = total > 0 ? score / total : 0;

  if (ratio === 1) {
    return {
      heading: 'Абсолютный максимум, Лёля! ✨',
      message:
        'Безупречный результат! Ты знаешь этот материал уверенно и спокойно — умничка, так держать!',
    };
  }
  if (ratio >= 0.8) {
    return {
      heading: 'Отличный результат, Лёля!',
      message:
        'Очень сильная работа! Осталось заглянуть в пару мелких деталей, и результат станет идеальным.',
    };
  }
  if (passed) {
    return {
      heading: 'Порог пройден, Лёля — молодец!',
      message:
        'Хорошая база уже есть! Посмотри разбор ошибок ниже — это самый быстрый способ набрать ещё больше баллов.',
    };
  }
  return {
    heading: 'Всё получится шаг за шагом, Лёля',
    message:
      'Не расстраивайся — каждая ошибка сейчас превращается в верный балл на реальном ЕНТ. Загляни в разбор ниже и попробуй ещё раз!',
  };
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  subject,
  title,
  questions,
  answers,
  score,
  onRetry,
  onBackToChapters,
}) => {
  const total = questions.length;
  const threshold = subject === 'history' ? HISTORY_PASS_SCORE : MATH_PASS_SCORE;
  const passed = score >= threshold;
  const wrongCount = total - score;

  const [filter, setFilter] = useState<'wrong' | 'all'>(
    wrongCount > 0 ? 'wrong' : 'all'
  );
  const [expandedContexts, setExpandedContexts] = useState<Record<string, boolean>>({});
  const [expandedMathExplanations, setExpandedMathExplanations] = useState<
    Record<string, boolean>
  >({});

  const { heading, message } = getEncouragementMessage(score, total, passed);
  const isHistory = subject === 'history';

  const displayedQuestions =
    filter === 'wrong'
      ? questions.filter((q) => answers[q.id] !== q.correct)
      : questions;

  return (
    <div className="space-y-5 pb-16 animate-fade-up">
      {/* Result Hero Card */}
      <section className="rounded-3xl bg-white p-6 shadow-card border border-border-warm/80 text-center">
        <div
          className={`mx-auto flex size-14 items-center justify-center rounded-2xl ${
            passed
              ? 'bg-sage-soft text-sage-deep'
              : 'bg-peach-tint text-peach-deep'
          }`}
        >
          {passed ? <Award className="size-7" /> : <Sparkles className="size-7" />}
        </div>

        <div className="mt-3 text-xs font-bold uppercase tracking-wider text-cocoa-light">
          {isHistory ? 'История Казахстана' : 'Математическая грамотность'} •{' '}
          {title}
        </div>

        <div className="mt-2 font-display text-4xl font-extrabold text-espresso">
          {score} <span className="text-2xl text-cocoa">/ {total}</span>
        </div>

        <div className="mt-2.5 flex justify-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
              passed
                ? 'bg-sage-soft text-sage-deep'
                : 'bg-coral-soft text-coral-deep'
            }`}
          >
            {passed ? (
              <>
                <CheckCircle2 className="size-3.5" />
                <span>Порог ЕНТ пройден (от {threshold} баллов)</span>
              </>
            ) : (
              <>
                <XCircle className="size-3.5" />
                <span>До порога ЕНТ не хватило {threshold - score} б. (нужно {threshold})</span>
              </>
            )}
          </span>
        </div>

        <div className="mt-4">
          <ProgressBar
            value={score}
            max={total}
            tone={passed ? 'sage' : 'peach'}
          />
        </div>

        <h2 className="mt-4 text-lg font-extrabold text-espresso">{heading}</h2>
        <p className="mt-1 text-sm leading-relaxed text-cocoa">{message}</p>

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center justify-center gap-2 rounded-2xl bg-peach-tint py-3 px-4 text-sm font-bold text-espresso transition hover:bg-peach-soft active:scale-[0.98]"
          >
            <RotateCcw className="size-4" />
            <span>Пройти ещё раз</span>
          </button>
          <button
            type="button"
            onClick={onBackToChapters}
            className="flex items-center justify-center gap-2 rounded-2xl bg-espresso py-3 px-4 text-sm font-bold text-cream transition hover:opacity-95 active:scale-[0.98]"
          >
            <Home className="size-4" />
            <span>К списку глав</span>
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-2 px-1">
        <h3 className="text-base font-extrabold text-espresso">
          Разбор заданий
        </h3>
        <div className="flex rounded-2xl bg-cream-warm/80 p-1 border border-border-warm">
          <button
            type="button"
            onClick={() => setFilter('wrong')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === 'wrong'
                ? 'bg-white text-espresso shadow-soft'
                : 'text-cocoa hover:text-espresso'
            }`}
          >
            Ошибки ({wrongCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === 'all'
                ? 'bg-white text-espresso shadow-soft'
                : 'text-cocoa hover:text-espresso'
            }`}
          >
            Все ({total})
          </button>
        </div>
      </div>

      {/* Empty Wrong Filter State */}
      {displayedQuestions.length === 0 && (
        <div className="rounded-3xl bg-sage-soft/70 border border-sage/30 p-6 text-center">
          <CheckCircle2 className="mx-auto size-8 text-sage-deep" />
          <p className="mt-2 text-sm font-bold text-espresso">
            Ошибок нет — все {total} ответов верны!
          </p>
        </div>
      )}

      {/* Question Review Cards */}
      <div className="space-y-3">
        {displayedQuestions.map((q) => {
          const idxInTest = questions.findIndex((item) => item.id === q.id);
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correct;

          const contextObj =
            isHistory && 'contextId' in q && q.contextId
              ? historyContextById[q.contextId]
              : undefined;

          const mathQuestion = !isHistory ? (q as MathQuestion) : null;
          const showMathBreakdown =
            Boolean(mathQuestion) &&
            (!isCorrect || Boolean(expandedMathExplanations[q.id]));

          return (
            <div
              key={q.id}
              className={`rounded-3xl bg-white p-4.5 shadow-card border ${
                isCorrect ? 'border-sage/40' : 'border-coral/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-cream-soft px-2.5 py-0.5 text-xs font-bold text-cocoa">
                  Вопрос {idxInTest + 1}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isCorrect
                      ? 'bg-sage-soft text-sage-deep'
                      : 'bg-coral-soft text-coral-deep'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="size-3.5" />
                      <span>Верно</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="size-3.5" />
                      <span>{chosen ? 'Ошибка' : 'Не выбрано'}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="mt-2.5 text-sm sm:text-base font-bold leading-snug text-espresso">
                {isHistory ? q.text : <MathText text={q.text} />}
              </div>

              {mathQuestion?.table && <MathTableView table={mathQuestion.table} />}

              {/* Expandable Context Text in History Review */}
              {contextObj && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedContexts((prev) => ({
                        ...prev,
                        [q.id]: !prev[q.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-peach-deep hover:underline"
                  >
                    <FileText className="size-3.5" />
                    <span>
                      {expandedContexts[q.id]
                        ? 'Скрыть текст контекста'
                        : `Показать контекст: «${contextObj.title}»`}
                    </span>
                  </button>
                  {expandedContexts[q.id] && (
                    <div className="mt-2 rounded-2xl bg-cream-soft p-3 text-xs leading-relaxed text-espresso border border-border-warm">
                      {contextObj.text}
                    </div>
                  )}
                </div>
              )}

              {/* Chosen vs Correct Comparison */}
              <div className="mt-3 space-y-2 text-xs sm:text-sm">
                {!isCorrect && (
                  <div className="rounded-2xl bg-coral-soft/85 border border-coral/30 px-3.5 py-2.5 text-coral-deep">
                    <span className="font-bold">Твой ответ: </span>
                    {chosen ? (
                      <>
                        {chosen}){' '}
                        {isHistory ? (
                          q.options[chosen]
                        ) : (
                          <MathText text={q.options[chosen]} />
                        )}
                      </>
                    ) : (
                      'ответ не был выбран'
                    )}
                  </div>
                )}

                <div className="rounded-2xl bg-sage-soft/90 border border-sage/35 px-3.5 py-2.5 text-sage-deep">
                  <span className="font-bold">Правильный ответ: </span>
                  {q.correct}){' '}
                  {isHistory ? (
                    q.options[q.correct]
                  ) : (
                    <MathText text={q.options[q.correct]} />
                  )}
                </div>
              </div>

              {/* Math Step-by-Step Breakdown (Immediate for errors, toggleable for correct) */}
              {mathQuestion && (
                <div className="mt-3 pt-3 border-t border-border-warm/70">
                  {isCorrect && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMathExplanations((prev) => ({
                          ...prev,
                          [q.id]: !prev[q.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sage-deep hover:underline"
                    >
                      <ChevronDown
                        className={`size-3.5 transition-transform ${
                          expandedMathExplanations[q.id] ? 'rotate-180' : ''
                        }`}
                      />
                      <span>
                        {expandedMathExplanations[q.id]
                          ? 'Скрыть разбор решения'
                          : 'Показать разбор решения'}
                      </span>
                    </button>
                  )}

                  {showMathBreakdown && (
                    <div className="mt-2 space-y-2.5 rounded-2xl bg-cream-soft/80 p-3.5 border border-border-warm/80">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-cocoa-light">
                        Краткий разбор: {mathQuestion.explanation.topic}
                      </div>

                      {mathQuestion.explanation.formula && (
                        <FormulaBox formula={mathQuestion.explanation.formula} />
                      )}

                      <ol className="space-y-1.5">
                        {mathQuestion.explanation.steps.map((step, sIdx) => (
                          <li
                            key={sIdx}
                            className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-espresso"
                          >
                            <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-peach-tint text-[10px] font-extrabold text-peach-deep">
                              {sIdx + 1}
                            </span>
                            <span>
                              <MathText text={step} />
                            </span>
                          </li>
                        ))}
                      </ol>

                      <div className="flex items-start gap-2 text-xs text-cocoa pt-1">
                        <Lightbulb className="size-3.5 shrink-0 text-peach-deep mt-0.5" />
                        <span>
                          <MathText text={mathQuestion.explanation.logic} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
