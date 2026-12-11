import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import type { MathVariant, SessionProgress } from '../types/ent';
import { FormulaBox, MathText } from './MathText';
import { MathTableView } from './MathTableView';

interface MathGuideViewProps {
  variant: MathVariant;
  existingSession?: SessionProgress;
  onBack: () => void;
  onStartTest: () => void;
}

export const MathGuideView: React.FC<MathGuideViewProps> = ({
  variant,
  existingSession,
  onBack,
  onStartTest,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    [variant.questions[0]?.id ?? '']: true,
  });
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAnswer = (id: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const allOpen = variant.questions.every((q) => expandedIds[q.id]);
    const next: Record<string, boolean> = {};
    for (const q of variant.questions) {
      next[q.id] = !allOpen;
    }
    setExpandedIds(next);
  };

  const inProgressCount =
    existingSession && !existingSession.completed
      ? Object.keys(existingSession.answers).length
      : 0;

  return (
    <div className="pb-32 animate-fade-up">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-cream/95 backdrop-blur-md border-b border-border-warm/70 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-white border border-border-warm px-3 py-2 text-xs font-bold text-espresso shadow-soft transition hover:bg-cream-soft"
        >
          <ArrowLeft className="size-4" />
          <span>Назад</span>
        </button>

        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sage-deep">
            Мат. грамотность
          </div>
          <div className="font-display text-sm font-extrabold text-espresso">
            {variant.title} • Разбор
          </div>
        </div>

        <button
          type="button"
          onClick={expandAll}
          className="rounded-2xl bg-white border border-border-warm px-3 py-2 text-xs font-semibold text-cocoa shadow-soft hover:text-espresso"
        >
          {variant.questions.every((q) => expandedIds[q.id])
            ? 'Свернуть'
            : 'Все'}
        </button>
      </header>

      {/* Intro Banner */}
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-card border border-border-warm/80">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-xs font-bold text-sage-deep">
          <BookOpen className="size-3.5" />
          <span>Как решать этот вариант</span>
        </div>
        <h1 className="mt-2.5 text-xl font-extrabold text-espresso">
          Учебный разбор: Вариант {variant.variant} (№1–10)
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-cocoa">
          Изучи формулы и логику каждого задания перед тестом. Ответы спрятаны —
          попробуй сначала понять ход решения, а потом проверь себя кнопкой{' '}
          <span className="font-semibold text-espresso">«Показать ответ»</span>.
        </p>

        <button
          type="button"
          onClick={onStartTest}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-sage-deep py-3 text-sm font-bold text-white shadow-soft transition hover:opacity-95 active:scale-[0.98]"
        >
          <Play className="size-4 fill-current" />
          <span>
            {inProgressCount > 0
              ? `Продолжить тест (${inProgressCount}/10)`
              : 'Сразу перейти к тесту'}
          </span>
        </button>
      </div>

      {/* Accordion List 1..10 */}
      <div className="mt-4 space-y-3">
        {variant.questions.map((q) => {
          const isOpen = Boolean(expandedIds[q.id]);
          const isAnswerVisible = Boolean(revealedAnswers[q.id]);

          return (
            <div
              key={q.id}
              className="rounded-3xl bg-white shadow-card border border-border-warm/80 overflow-hidden transition"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleCard(q.id)}
                className="w-full text-left px-4.5 py-4 flex items-start justify-between gap-3 hover:bg-cream-soft/50 transition"
                aria-expanded={isOpen}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sage-soft font-display text-sm font-extrabold text-sage-deep">
                    {q.displayNumber}
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-cream-soft px-2.5 py-0.5 text-[11px] font-semibold text-cocoa border border-border-warm/70">
                      {q.explanation.topic}
                    </span>
                    <div className="mt-1.5 text-sm font-semibold text-espresso line-clamp-2 leading-snug">
                      <MathText text={q.text} />
                    </div>
                  </div>
                </div>

                <ChevronDown
                  className={`size-5 shrink-0 text-cocoa transition-transform duration-200 mt-1 ${
                    isOpen ? 'rotate-180 text-espresso' : ''
                  }`}
                />
              </button>

              {/* Accordion Body */}
              {isOpen && (
                <div className="px-4.5 pb-5 pt-2 border-t border-border-warm/60 space-y-4 animate-fade-up">
                  {/* Full condition + optional table */}
                  <div className="rounded-2xl bg-cream-soft/75 p-3.5 text-sm leading-relaxed text-espresso">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cocoa-light mb-1">
                      Условие (задание №{q.number})
                    </div>
                    <MathText text={q.text} />
                    {q.table && <MathTableView table={q.table} />}
                  </div>

                  {/* Formula */}
                  {q.explanation.formula && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-cocoa-light mb-1.5">
                        Ключевая формула / правило
                      </div>
                      <FormulaBox formula={q.explanation.formula} />
                    </div>
                  )}

                  {/* Step-by-step algorithm */}
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cocoa-light mb-2">
                      Пошаговый алгоритм решения
                    </div>
                    <ol className="space-y-2">
                      {q.explanation.steps.map((step, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-espresso"
                        >
                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-peach-tint text-[11px] font-extrabold text-peach-deep">
                            {sIdx + 1}
                          </span>
                          <span className="min-w-0">
                            <MathText text={step} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Friendly Logic Tip */}
                  <div className="flex items-start gap-2.5 rounded-2xl bg-peach-tint/75 border border-peach/35 p-3.5">
                    <Lightbulb className="size-4 shrink-0 text-peach-deep mt-0.5" />
                    <p className="text-xs leading-relaxed text-espresso/90">
                      <span className="font-bold">Логика и подсказка: </span>
                      <MathText text={q.explanation.logic} />
                    </p>
                  </div>

                  {/* Hidden Answer Toggle */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleAnswer(q.id)}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl border py-2.5 px-4 text-xs font-bold transition ${
                        isAnswerVisible
                          ? 'bg-sage-soft border-sage/40 text-sage-deep'
                          : 'bg-cream-soft border-border-warm text-espresso hover:bg-cream-warm'
                      }`}
                    >
                      {isAnswerVisible ? (
                        <>
                          <EyeOff className="size-4" />
                          <span>
                            Ответ: {q.correct}){' '}
                            <MathText text={q.options[q.correct]} /> — Скрыть
                          </span>
                        </>
                      ) : (
                        <>
                          <Eye className="size-4" />
                          <span>Показать ответ</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-border-warm bg-white/95 backdrop-blur-md p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-xl">
          <button
            type="button"
            onClick={onStartTest}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-sage to-sage-deep py-3.5 text-base font-extrabold text-white shadow-float transition hover:opacity-95 active:scale-[0.99]"
          >
            <Sparkles className="size-5" />
            <span>
              {inProgressCount > 0
                ? `Продолжить тестирование (${inProgressCount}/10)`
                : 'Начать тестирование'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
