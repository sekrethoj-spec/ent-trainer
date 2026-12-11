import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flag,
  X,
} from 'lucide-react';
import { historyContextById } from '../data';
import type {
  HistoryQuestion,
  MathQuestion,
  OptionKey,
  SubjectKey,
} from '../types/ent';
import { MathText } from './MathText';
import { MathTableView } from './MathTableView';
import { ProgressBar } from './ProgressBar';

type AnyQuestion = HistoryQuestion | MathQuestion;

interface TestRunnerViewProps {
  subject: SubjectKey;
  title: string;
  subtitle?: string;
  questions: AnyQuestion[];
  answers: Record<string, OptionKey>;
  initialIndex: number;
  onSelectAnswer: (questionId: string, answer: OptionKey, currentIndex: number) => void;
  onChangeIndex: (index: number) => void;
  onFinish: () => void;
  onExit: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const TestRunnerView: React.FC<TestRunnerViewProps> = ({
  subject,
  title,
  subtitle,
  questions,
  answers,
  initialIndex,
  onSelectAnswer,
  onChangeIndex,
  onFinish,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(
    Math.min(Math.max(0, initialIndex), Math.max(0, questions.length - 1))
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inlineContextOpen, setInlineContextOpen] = useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);

  const pillsRef = useRef<HTMLDivElement | null>(null);

  const currentQuestion = questions[currentIndex];
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  const isHistory = subject === 'history';
  const contextObj =
    isHistory && 'contextId' in currentQuestion && currentQuestion.contextId
      ? historyContextById[currentQuestion.contextId]
      : undefined;

  useEffect(() => {
    const container = pillsRef.current;
    const activePill = container?.children[currentIndex] as HTMLElement | undefined;
    if (activePill) {
      activePill.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [currentIndex]);

  const goToIndex = (nextIdx: number) => {
    const clamped = Math.min(total - 1, Math.max(0, nextIdx));
    setInlineContextOpen(false);
    setCurrentIndex(clamped);
    onChangeIndex(clamped);
  };

  const handleOptionClick = (optKey: OptionKey) => {
    onSelectAnswer(currentQuestion.id, optKey, currentIndex);
  };

  const handleFinishAttempt = () => {
    if (answeredCount < total) {
      setConfirmFinishOpen(true);
    } else {
      onFinish();
    }
  };

  if (!currentQuestion) return null;

  const selectedOption = answers[currentQuestion.id];

  return (
    <div className="min-h-dvh pb-36 flex flex-col animate-fade-up">
      {/* Top Sticky Progress Header */}
      <header className="sticky top-0 z-20 -mx-4 px-4 pt-3 pb-3 bg-cream/95 backdrop-blur-md border-b border-border-warm/80 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-2xl bg-white border border-border-warm px-3 py-2 text-xs font-bold text-espresso shadow-soft transition hover:bg-cream-soft"
          >
            <ArrowLeft className="size-4" />
            <span>Выйти</span>
          </button>

          <div className="min-w-0 text-center">
            <div className="truncate text-[11px] font-semibold text-cocoa">
              {subtitle ?? (isHistory ? 'История Казахстана' : 'Мат. грамотность')}
            </div>
            <div className="truncate font-display text-sm font-extrabold text-espresso">
              {title}
            </div>
          </div>

          <button
            type="button"
            onClick={handleFinishAttempt}
            className="inline-flex items-center gap-1 rounded-2xl bg-peach-tint border border-peach/45 px-3 py-2 text-xs font-bold text-espresso transition hover:bg-peach-soft"
          >
            <Flag className="size-3.5 text-peach-deep" />
            <span>Сдать</span>
          </button>
        </div>

        {/* Question Counter & Real Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-espresso">
              Вопрос {currentIndex + 1} из {total}
            </span>
            <span className="font-semibold text-cocoa">
              Отвечено {answeredCount}/{total} ({progressPercent}%)
            </span>
          </div>
          <ProgressBar
            value={answeredCount}
            max={total}
            tone={isHistory ? 'peach' : 'sage'}
            height="sm"
          />
        </div>

        {/* Question Number Pills */}
        <div
          ref={pillsRef}
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-0.5 pb-0.5"
        >
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[q.id]);
            const hasContext = isHistory && 'contextId' in q && Boolean(q.contextId);

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToIndex(idx)}
                className={`relative flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                  isCurrent
                    ? isHistory
                      ? 'bg-peach-deep text-white shadow-soft scale-105'
                      : 'bg-sage-deep text-white shadow-soft scale-105'
                    : isAnswered
                    ? 'bg-sage-soft text-sage-deep border border-sage/35'
                    : 'bg-white text-cocoa border border-border-warm hover:border-peach'
                }`}
                aria-label={`Вопрос ${idx + 1}`}
              >
                {idx + 1}
                {hasContext && !isCurrent && (
                  <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-peach-deep" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Question Content */}
      <main className="mt-4 flex-1 space-y-4">
        {/* Inline Collapsible Context Preview (for Q11-20 in History) */}
        {contextObj && (
          <div className="rounded-3xl bg-peach-tint/75 border border-peach/45 overflow-hidden shadow-soft">
            <button
              type="button"
              onClick={() => setInlineContextOpen((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-peach-deep">
                  <FileText className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-peach-deep">
                    Контекст к заданиям {contextObj.questionRange[0]}–
                    {contextObj.questionRange[1]}
                  </div>
                  <div className="truncate text-sm font-bold text-espresso">
                    {contextObj.title}
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`size-4 shrink-0 text-espresso transition-transform ${
                  inlineContextOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {inlineContextOpen && (
              <div className="px-4 pb-4 pt-1 text-sm leading-relaxed text-espresso border-t border-peach/25 bg-white/75 animate-fade-up">
                {contextObj.text}
              </div>
            )}
          </div>
        )}

        {/* Question Card */}
        <section
          key={currentQuestion.id}
          className="rounded-3xl bg-white p-5 sm:p-6 shadow-card border border-border-warm/80 animate-fade-up"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                isHistory
                  ? 'bg-peach-tint text-peach-deep'
                  : 'bg-sage-soft text-sage-deep'
              }`}
            >
              Задание №{currentIndex + 1}
              {!isHistory && ` (ЕНТ №${currentQuestion.number})`}
            </span>
            {selectedOption && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage-deep">
                <Check className="size-3.5" />
                <span>Ответ сохранён</span>
              </span>
            )}
          </div>

          <div className="text-base sm:text-lg font-bold leading-relaxed text-espresso">
            {isHistory ? (
              currentQuestion.text
            ) : (
              <MathText text={currentQuestion.text} />
            )}
          </div>

          {!isHistory &&
            'table' in currentQuestion &&
            currentQuestion.table && (
              <MathTableView table={currentQuestion.table} />
            )}

          {/* Answer Options A-D */}
          <div className="mt-5 space-y-2.5">
            {OPTION_KEYS.map((key) => {
              const isSelected = selectedOption === key;
              const optText = currentQuestion.options[key];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleOptionClick(key)}
                  className={`w-full text-left rounded-2xl border p-3.5 sm:p-4 min-h-[54px] flex items-center gap-3.5 transition-all duration-150 active:scale-[0.99] ${
                    isSelected
                      ? isHistory
                        ? 'bg-peach-tint border-peach-deep shadow-soft ring-1 ring-peach-deep/40'
                        : 'bg-sage-soft border-sage-deep shadow-soft ring-1 ring-sage-deep/35'
                      : 'bg-cream-soft/45 border-border-warm hover:bg-cream-soft hover:border-peach/60'
                  }`}
                >
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold transition ${
                      isSelected
                        ? isHistory
                          ? 'bg-peach-deep text-white'
                          : 'bg-sage-deep text-white'
                        : 'bg-white text-espresso border border-border-warm'
                    }`}
                  >
                    {key}
                  </span>

                  <span className="flex-1 text-sm sm:text-base font-medium text-espresso leading-snug">
                    {isHistory ? optText : <MathText text={optText} />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Floating Context Reader Button + Bottom Navigation */}
      <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none">
        <div className="mx-auto max-w-xl px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] space-y-2.5">
          {contextObj && (
            <div className="flex justify-center pointer-events-auto">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-4.5 py-2.5 text-xs font-bold text-cream shadow-float transition hover:opacity-95 active:scale-95"
              >
                <BookOpen className="size-4 text-peach" />
                <span>Читать текст контекста</span>
              </button>
            </div>
          )}

          <div className="pointer-events-auto flex items-center gap-2.5 rounded-3xl bg-white/95 backdrop-blur-md p-2.5 shadow-float border border-border-warm">
            <button
              type="button"
              onClick={() => goToIndex(currentIndex - 1)}
              disabled={currentIndex === 0}
              className="flex items-center justify-center gap-1 rounded-2xl border border-border-warm bg-cream-soft px-4 py-3 text-sm font-bold text-espresso disabled:opacity-35 transition hover:bg-cream-warm"
            >
              <ChevronLeft className="size-4" />
              <span>Назад</span>
            </button>

            {currentIndex < total - 1 ? (
              <button
                type="button"
                onClick={() => goToIndex(currentIndex + 1)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-2xl py-3 text-sm font-extrabold text-white shadow-soft transition active:scale-[0.98] ${
                  isHistory ? 'bg-peach-deep' : 'bg-sage-deep'
                }`}
              >
                <span>Следующий вопрос</span>
                <ChevronRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishAttempt}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-2xl py-3 text-sm font-extrabold text-white shadow-soft transition active:scale-[0.98] ${
                  isHistory ? 'bg-peach-deep' : 'bg-sage-deep'
                }`}
              >
                <Flag className="size-4" />
                <span>Завершить тест</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Context Bottom-Sheet Drawer (Mobile-Friendly) */}
      {drawerOpen && contextObj && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/35 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="context-drawer-title"
        >
          <div
            className="w-full max-w-xl rounded-t-[28px] bg-white px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-float animate-sheet-up max-h-[78vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-border-warm" />

            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-warm">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-peach-deep">
                  Исторический текст (задания {contextObj.questionRange[0]}–
                  {contextObj.questionRange[1]})
                </div>
                <h3
                  id="context-drawer-title"
                  className="mt-0.5 text-lg font-extrabold text-espresso"
                >
                  {contextObj.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-2xl bg-cream-soft p-2 text-cocoa hover:text-espresso"
                aria-label="Закрыть текст контекста"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-3 overflow-y-auto pr-1 text-sm sm:text-base leading-relaxed text-espresso">
              {contextObj.text}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="mt-4 w-full rounded-2xl bg-peach-tint py-3 text-sm font-bold text-espresso hover:bg-peach-soft transition"
            >
              Вернуться к вопросу №{currentIndex + 1}
            </button>
          </div>
        </div>
      )}

      {/* Unanswered Warning Modal */}
      {confirmFinishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/30 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-float border border-border-warm animate-fade-up">
            <h3 className="text-lg font-extrabold text-espresso">
              Завершить тест сейчас?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
              Ты ответила на <span className="font-bold text-espresso">{answeredCount}</span> из{' '}
              <span className="font-bold text-espresso">{total}</span> вопросов.
              Вопросы без ответа будут засчитаны как неверные.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmFinishOpen(false)}
                className="flex-1 rounded-2xl border border-border-warm bg-cream-soft py-3 text-sm font-bold text-espresso hover:bg-cream-warm"
              >
                Дорешать
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmFinishOpen(false);
                  onFinish();
                }}
                className="flex-1 rounded-2xl bg-peach-deep py-3 text-sm font-bold text-white hover:opacity-95"
              >
                Завершить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
