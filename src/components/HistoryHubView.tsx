import React, { useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Play,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { historyVariants } from '../data';
import type { AppStorageState, CarouselMix } from '../types/ent';
import {
  getMixContextTitles,
  getSessionId,
  getVariantStatus,
} from '../utils/storage';
import { ProgressBar } from './ProgressBar';

interface HistoryHubViewProps {
  state: AppStorageState;
  activeSubTab: 'chapters' | 'carousel';
  onChangeSubTab: (tab: 'chapters' | 'carousel') => void;
  onStartChapter: (variantNumber: number) => void;
  onStartMix: (mix: CarouselMix) => void;
  onCreateNewMix: () => CarouselMix;
}

export const HistoryHubView: React.FC<HistoryHubViewProps> = ({
  state,
  activeSubTab,
  onChangeSubTab,
  onStartChapter,
  onStartMix,
  onCreateNewMix,
}) => {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const handleScrollCarousel = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth * 0.86;
    if (cardWidth > 0) {
      const idx = Math.round(el.scrollLeft / cardWidth);
      setActiveSlide(Math.min(state.carouselMixes.length - 1, Math.max(0, idx)));
    }
  };

  const scrollToSlide = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(state.carouselMixes.length - 1, index));
    const cardEl = el.children[clamped] as HTMLElement | undefined;
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setActiveSlide(clamped);
  };

  const handleCreateMixClick = () => {
    onCreateNewMix();
    setTimeout(() => {
      scrollToSlide(state.carouselMixes.length);
    }, 60);
  };

  const statusStyles = {
    not_started: 'bg-cream-soft text-cocoa border-border-warm',
    in_progress: 'bg-peach-tint text-peach-deep border-peach/40',
    completed: 'bg-sage-soft text-sage-deep border-sage/30',
  };

  return (
    <div className="space-y-5 pb-28 animate-fade-up">
      {/* Header */}
      <header className="pt-2">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-peach-tint px-3 py-1 text-xs font-semibold text-peach-deep">
          <BookOpen className="size-3.5" />
          <span>20 вопросов • порог 5 баллов</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-espresso">
          История Казахстана
        </h1>
        <p className="mt-0.5 text-sm text-cocoa">
          10 одиночных заданий и 2 контекстных текста в каждом сете
        </p>
      </header>

      {/* Segmented Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-cream-warm/80 p-1.5 border border-border-warm">
        <button
          type="button"
          onClick={() => onChangeSubTab('chapters')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${
            activeSubTab === 'chapters'
              ? 'bg-white text-espresso shadow-soft'
              : 'text-cocoa hover:text-espresso'
          }`}
        >
          <Layers className="size-4" />
          <span>По главам</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab('carousel')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${
            activeSubTab === 'carousel'
              ? 'bg-white text-espresso shadow-soft'
              : 'text-cocoa hover:text-espresso'
          }`}
        >
          <Shuffle className="size-4" />
          <span>Карусель</span>
        </button>
      </div>

      {/* Tab 1: Chapters 1-9 */}
      {activeSubTab === 'chapters' && (
        <div className="space-y-3">
          {historyVariants.map((variant) => {
            const sessionId = getSessionId('history', 'chapter', variant.variant);
            const info = getVariantStatus(state, sessionId);
            const progressValue =
              info.status === 'in_progress'
                ? info.answeredCount
                : info.bestScore ?? 0;

            return (
              <div
                key={variant.variant}
                className="rounded-3xl bg-white p-4.5 shadow-card border border-border-warm/80 transition hover:border-peach/60"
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
                      Контексты: {variant.contexts[0].title} • {variant.contexts[1].title}
                    </p>
                  </div>

                  {info.bestScore !== undefined && (
                    <div className="shrink-0 rounded-2xl bg-sage-soft px-3 py-1.5 text-center">
                      <div className="font-display text-sm font-extrabold text-sage-deep">
                        {info.bestScore}/20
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
                        ? `В процессе: ${info.answeredCount} из 20`
                        : info.bestScore !== undefined
                        ? `Лучший результат: ${info.bestScore} из 20`
                        : '20 заданий (№1–10 + 2 контекста)'}
                    </span>
                    <span className="font-semibold text-espresso">
                      {Math.round((progressValue / 20) * 100)}%
                    </span>
                  </div>
                  <ProgressBar
                    value={progressValue}
                    max={20}
                    tone={info.status === 'completed' ? 'sage' : 'peach'}
                    height="sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onStartChapter(variant.variant)}
                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition active:scale-[0.98] ${
                    info.status === 'in_progress'
                      ? 'bg-peach-deep text-white shadow-soft hover:bg-peach-deep/90'
                      : 'bg-peach-tint text-espresso hover:bg-peach-soft'
                  }`}
                >
                  <Play className="size-4 fill-current" />
                  <span>
                    {info.status === 'in_progress'
                      ? 'Продолжить тест'
                      : info.status === 'completed'
                      ? 'Пройти ещё раз'
                      : 'Начать главу'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Random Mix Carousel */}
      {activeSubTab === 'carousel' && (
        <div className="space-y-4">
          {/* Info & Generate Button */}
          <div className="rounded-3xl bg-peach-tint/85 border border-peach/45 p-4">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-peach-deep shadow-soft">
                <Sparkles className="size-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-espresso">
                  Умный рандом по формату ЕНТ
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-cocoa">
                  Каждый микс собирает 10 случайных одиночных вопросов и 2
                  полных контекста по 5 вопросов из всей базы 9 вариантов без
                  повторов.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateMixClick}
              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl bg-peach-deep py-3 text-sm font-bold text-white shadow-soft transition hover:opacity-95 active:scale-[0.98]"
            >
              <Shuffle className="size-4" />
              <span>Собрать новый рандом</span>
            </button>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-cocoa">
              Листай карточки свайпом ({state.carouselMixes.length} миксов)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                className="flex size-8 items-center justify-center rounded-xl border border-border-warm bg-white text-espresso disabled:opacity-35 transition hover:bg-cream-soft"
                aria-label="Предыдущий микс"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide >= state.carouselMixes.length - 1}
                className="flex size-8 items-center justify-center rounded-xl border border-border-warm bg-white text-espresso disabled:opacity-35 transition hover:bg-cream-soft"
                aria-label="Следующий микс"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Swipeable Horizontal Carousel */}
          <div
            ref={carouselRef}
            onScroll={handleScrollCarousel}
            className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 px-1"
          >
            {state.carouselMixes.map((mix) => {
              const sessionId = getSessionId('history', 'carousel', mix.id);
              const info = getVariantStatus(state, sessionId);
              const ctxTitles = getMixContextTitles(mix);
              const progressVal =
                info.status === 'in_progress'
                  ? info.answeredCount
                  : info.bestScore ?? 0;

              return (
                <div
                  key={mix.id}
                  className="w-[86%] shrink-0 snap-center rounded-3xl bg-white p-5 shadow-card border border-border-warm/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-peach-tint px-3 py-1 text-xs font-bold text-peach-deep">
                        <Shuffle className="size-3.5" />
                        <span>20 вопросов</span>
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          statusStyles[info.status]
                        }`}
                      >
                        {info.statusLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 className="text-xl font-extrabold text-espresso">
                        {mix.name}
                      </h3>
                      {info.bestScore !== undefined && (
                        <span className="font-display text-base font-extrabold text-sage-deep">
                          {info.bestScore}/20
                        </span>
                      )}
                    </div>

                    <div className="mt-3 space-y-1.5 rounded-2xl bg-cream-soft/90 p-3 border border-border-warm/60">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-cocoa-light">
                        Внутри этого микса:
                      </div>
                      <div className="text-xs text-espresso font-medium">
                        • 10 случайных одиночных вопросов
                      </div>
                      {ctxTitles.map((title, idx) => (
                        <div
                          key={idx}
                          className="text-xs text-cocoa truncate"
                        >
                          • Контекст {idx + 1}: {title}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-cocoa mb-1.5">
                      <span>
                        {info.status === 'in_progress'
                          ? `Отвечено ${info.answeredCount} из 20`
                          : info.bestScore !== undefined
                          ? `Лучший балл: ${info.bestScore}/20`
                          : 'Готов к запуску'}
                      </span>
                      <span className="font-semibold text-espresso">
                        {Math.round((progressVal / 20) * 100)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={progressVal}
                      max={20}
                      tone={info.status === 'completed' ? 'sage' : 'peach'}
                      height="sm"
                    />

                    <button
                      type="button"
                      onClick={() => onStartMix(mix)}
                      className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition active:scale-[0.98] ${
                        info.status === 'in_progress'
                          ? 'bg-peach-deep text-white shadow-soft'
                          : 'bg-peach-tint text-espresso hover:bg-peach-soft'
                      }`}
                    >
                      <Play className="size-4 fill-current" />
                      <span>
                        {info.status === 'in_progress'
                          ? 'Продолжить микс'
                          : info.status === 'completed'
                          ? 'Пройти снова'
                          : 'Запустить микс'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {state.carouselMixes.map((mix, idx) => (
              <button
                key={mix.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Перейти к ${mix.name}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlide
                    ? 'w-6 bg-peach-deep'
                    : 'w-2 bg-peach-soft hover:bg-peach'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
