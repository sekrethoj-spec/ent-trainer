import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AppStorageState, SessionProgress } from '../types/ent';
import { getOverallStats } from '../utils/storage';
import { ProgressBar } from './ProgressBar';

interface HomeViewProps {
  state: AppStorageState;
  onOpenHistory: () => void;
  onOpenMath: () => void;
  onResumeSession: (session: SessionProgress) => void;
  onRequestReset: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onOpenHistory,
  onOpenMath,
  onResumeSession,
  onRequestReset,
}) => {
  const stats = getOverallStats(state);

  const formatSessionLabel = (s: SessionProgress) => {
    const subj = s.subject === 'history' ? 'История Казахстана' : 'Мат. грамотность';
    if (s.mode === 'carousel') {
      const mix = state.carouselMixes.find((m) => m.id === s.variantOrMixId);
      return `${subj} • ${mix?.name ?? 'Микс'}`;
    }
    return `${subj} • Вариант ${s.variantOrMixId}`;
  };

  return (
    <div className="space-y-5 pb-28 animate-fade-up">
      {/* Cozy Header */}
      <header className="flex items-start justify-between gap-3 pt-2">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-peach-tint px-3 py-1 text-xs font-semibold text-peach-deep">
            <Sparkles className="size-3.5" />
            <span>Тёплая подготовка к ЕНТ • Для Лёли</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-espresso sm:text-3xl">
            Привет, Лёля! Занимайся в своём ритме
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            9 полных вариантов • 270 заданий с ключами и разборами специально для тебя
          </p>
        </div>

        <button
          type="button"
          onClick={onRequestReset}
          title="Сбросить прогресс"
          className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl border border-border-warm bg-white px-3 py-2 text-xs font-semibold text-cocoa shadow-soft transition hover:text-coral-deep hover:border-coral/40"
        >
          <RotateCcw className="size-3.5" />
          <span className="hidden sm:inline">Сбросить</span>
        </button>
      </header>

      {/* Unified Overall Progress Card */}
      <section className="rounded-3xl bg-white p-5 shadow-card border border-border-warm/80">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-light">
              Общий прогресс подготовки
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-espresso">
                {stats.overallPercent}%
              </span>
              <span className="text-sm text-cocoa">
                {stats.totalUniqueCorrect} из {stats.totalQuestions} верных
              </span>
            </div>
          </div>
          <div className="flex size-12 items-center justify-center rounded-2xl bg-peach-tint text-peach-deep">
            <Award className="size-6" />
          </div>
        </div>

        <ProgressBar
          value={stats.totalUniqueCorrect}
          max={stats.totalQuestions}
          tone="peach"
          className="mt-4"
        />

        <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-border-warm/60 text-center">
          <div className="rounded-2xl bg-cream-soft/80 px-2 py-2.5">
            <div className="font-display text-base font-extrabold text-espresso">
              {stats.totalChaptersCompleted}/18
            </div>
            <div className="text-[11px] text-cocoa">глав пройдено</div>
          </div>
          <div className="rounded-2xl bg-cream-soft/80 px-2 py-2.5">
            <div className="font-display text-base font-extrabold text-espresso">
              {stats.avgPercent !== null ? `${stats.avgPercent}%` : '—'}
            </div>
            <div className="text-[11px] text-cocoa">средний балл</div>
          </div>
          <div className="rounded-2xl bg-cream-soft/80 px-2 py-2.5">
            <div className="font-display text-base font-extrabold text-espresso">
              {state.attempts.length}
            </div>
            <div className="text-[11px] text-cocoa">попыток</div>
          </div>
        </div>
      </section>

      {/* Resume Unfinished Test Banner */}
      {stats.latestInProgress && (
        <button
          type="button"
          onClick={() => onResumeSession(stats.latestInProgress!)}
          className="w-full text-left rounded-3xl bg-peach-tint/90 border border-peach/45 p-4 shadow-soft transition hover:bg-peach-soft/70 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-peach-deep">
                Продолжить с места остановки
              </div>
              <div className="mt-0.5 truncate font-display text-base font-bold text-espresso">
                {formatSessionLabel(stats.latestInProgress)}
              </div>
              <div className="mt-0.5 text-xs text-cocoa">
                Отвечено: {Object.keys(stats.latestInProgress.answers).length} из{' '}
                {stats.latestInProgress.totalQuestions}
              </div>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-peach-deep text-white shadow-soft">
              <Play className="size-4 fill-current ml-0.5" />
            </div>
          </div>
        </button>
      )}

      {/* Subject Cards */}
      <section className="space-y-3.5">
        <h2 className="text-base font-bold text-espresso px-1">
          Выбери предмет
        </h2>

        {/* History Card */}
        <button
          type="button"
          onClick={onOpenHistory}
          className="group w-full text-left rounded-3xl bg-white p-5 shadow-card border border-border-warm/80 transition duration-200 hover:border-peach hover:shadow-float active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-peach-tint text-peach-deep">
                <BookOpen className="size-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-espresso">
                  История Казахстана
                </h3>
                <p className="mt-0.5 text-xs text-cocoa">
                  9 вариантов по главам • 18 контекстов • рандом-карусель
                </p>
              </div>
            </div>
            <span className="rounded-full bg-cream-soft p-2 text-cocoa transition group-hover:bg-peach-tint group-hover:text-peach-deep">
              <ArrowRight className="size-4" />
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-cocoa">
                Изучено {stats.historyUniqueCorrect} из 180 вопросов
              </span>
              <span className="font-bold text-espresso">
                {stats.historyChaptersCompleted}/9 глав
              </span>
            </div>
            <ProgressBar
              value={stats.historyUniqueCorrect}
              max={180}
              tone="peach"
              height="sm"
            />
          </div>
        </button>

        {/* Math Literacy Card */}
        <button
          type="button"
          onClick={onOpenMath}
          className="group w-full text-left rounded-3xl bg-white p-5 shadow-card border border-border-warm/80 transition duration-200 hover:border-sage hover:shadow-float active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
                <Calculator className="size-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-espresso">
                  Математическая грамотность
                </h3>
                <p className="mt-0.5 text-xs text-cocoa">
                  9 вариантов по 10 задач • пошаговый разбор перед тестом
                </p>
              </div>
            </div>
            <span className="rounded-full bg-cream-soft p-2 text-cocoa transition group-hover:bg-sage-soft group-hover:text-sage-deep">
              <ArrowRight className="size-4" />
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-cocoa">
                Решено верно {stats.mathUniqueCorrect} из 90 задач
              </span>
              <span className="font-bold text-espresso">
                {stats.mathChaptersCompleted}/9 глав
              </span>
            </div>
            <ProgressBar
              value={stats.mathUniqueCorrect}
              max={90}
              tone="sage"
              height="sm"
            />
          </div>
        </button>
      </section>

      {/* Recent Attempts */}
      {state.attempts.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-espresso px-1">
            Недавние попытки
          </h2>
          <div className="space-y-2">
            {state.attempts.slice(0, 4).map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 border border-border-warm/70 shadow-soft"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-espresso">
                    {att.title}
                  </div>
                  <div className="text-[11px] text-cocoa">
                    {att.subject === 'history'
                      ? 'История Казахстана'
                      : 'Математическая грамотность'}{' '}
                    •{' '}
                    {new Date(att.completedAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                    att.passed
                      ? 'bg-sage-soft text-sage-deep'
                      : 'bg-coral-soft text-coral-deep'
                  }`}
                >
                  {att.score}/{att.total}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
