import React from 'react';
import {
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { mathVariants } from '../data';
import type { AppStorageState } from '../types/ent';
import { getSessionId, getVariantStatus } from '../utils/storage';
import { ProgressBar } from './ProgressBar';

interface MathHubViewProps {
  state: AppStorageState;
  onOpenVariantGuide: (variantNumber: number) => void;
}

export const MathHubView: React.FC<MathHubViewProps> = ({
  state,
  onOpenVariantGuide,
}) => {
  const statusStyles = {
    not_started: 'bg-cream-soft text-cocoa border-border-warm',
    in_progress: 'bg-peach-tint text-peach-deep border-peach/40',
    completed: 'bg-sage-soft text-sage-deep border-sage/30',
  };

  return (
    <div className="space-y-5 pb-28 animate-fade-up">
      {/* Header */}
      <header className="pt-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage-deep">
          <Calculator className="size-3.5" />
          <span>10 задач в варианте • порог 3 балла</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-espresso">
          Математическая грамотность
        </h1>
        <p className="mt-0.5 text-sm text-cocoa">
          Перед каждым вариантом — понятный разбор формул и алгоритмов
        </p>
      </header>

      {/* Helpful Note */}
      <div className="flex items-start gap-3 rounded-3xl bg-sage-soft/65 border border-sage/30 p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-white text-sage-deep shadow-soft">
          <Sparkles className="size-4" />
        </div>
        <p className="text-xs leading-relaxed text-espresso/90">
          Выбирай любой вариант, Лёля — сначала откроется шпаргалка{' '}
          <span className="font-bold">«Как решать этот вариант»</span> со всеми
          10 задачами и скрытыми ответами, а затем можно сразу перейти к тесту.
        </p>
      </div>

      {/* Chapters 1-9 */}
      <div className="space-y-3">
        {mathVariants.map((variant) => {
          const sessionId = getSessionId('math', 'chapter', variant.variant);
          const info = getVariantStatus(state, sessionId);
          const progressVal =
            info.status === 'in_progress'
              ? info.answeredCount
              : info.bestScore ?? 0;

          const topicsPreview = Array.from(
            new Set(
              variant.questions.slice(0, 3).map((q) => q.explanation.topic.split(':')[0])
            )
          ).join(' • ');

          return (
            <div
              key={variant.variant}
              className="rounded-3xl bg-white p-4.5 shadow-card border border-border-warm/80 transition hover:border-sage/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-espresso">
                      {variant.title}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        statusStyles[info.status]
                      }`}
                    >
                      {info.status === 'completed' && (
                        <CheckCircle2 className="size-3" />
                      )}
                      {info.status === 'in_progress' && (
                        <Clock className="size-3" />
                      )}
                      {info.statusLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-cocoa line-clamp-1">
                    Темы: {topicsPreview} и др.
                  </p>
                </div>

                {info.bestScore !== undefined && (
                  <div className="shrink-0 rounded-2xl bg-sage-soft px-3 py-1.5 text-center">
                    <div className="font-display text-sm font-extrabold text-sage-deep">
                      {info.bestScore}/10
                    </div>
                    <div className="text-[10px] font-medium text-sage-deep/80">
                      лучший
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-cocoa">
                  <span>
                    {info.status === 'in_progress'
                      ? `В процессе: ${info.answeredCount} из 10`
                      : info.bestScore !== undefined
                      ? `Лучший результат: ${info.bestScore} из 10`
                      : '10 задач с пошаговым разбором'}
                  </span>
                  <span className="font-semibold text-espresso">
                    {Math.round((progressVal / 10) * 100)}%
                  </span>
                </div>
                <ProgressBar
                  value={progressVal}
                  max={10}
                  tone={info.status === 'completed' ? 'sage' : 'peach'}
                  height="sm"
                />
              </div>

              <button
                type="button"
                onClick={() => onOpenVariantGuide(variant.variant)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition active:scale-[0.98] ${
                  info.status === 'in_progress'
                    ? 'bg-sage text-white shadow-soft hover:bg-sage-deep'
                    : 'bg-sage-soft text-sage-deep hover:bg-sage/25'
                }`}
              >
                <BookOpenCheck className="size-4" />
                <span>
                  {info.status === 'in_progress'
                    ? 'Разбор и продолжение теста'
                    : 'Открыть разбор и тест'}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
