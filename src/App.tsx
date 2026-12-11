import { useEffect, useMemo, useState } from 'react';
import { BottomNav, type NavTab } from './components/BottomNav';
import { HistoryHubView } from './components/HistoryHubView';
import { HomeView } from './components/HomeView';
import { MathGuideView } from './components/MathGuideView';
import { MathHubView } from './components/MathHubView';
import { ResetModal } from './components/ResetModal';
import { ResultsView } from './components/ResultsView';
import { TestRunnerView } from './components/TestRunnerView';
import { historyVariants, mathVariants } from './data';
import type {
  AppStorageState,
  CarouselMix,
  HistoryQuestion,
  MathQuestion,
  OptionKey,
  SessionProgress,
  SubjectKey,
} from './types/ent';
import {
  clearAppState,
  finalizeTestSession,
  generateHistoryMix,
  getMixQuestions,
  getSessionId,
  loadAppState,
  resetSessionForRetake,
  saveAppState,
  updateSessionIndex,
  upsertSessionAnswer,
} from './utils/storage';

type ViewState =
  | { screen: 'home' }
  | { screen: 'history'; subTab: 'chapters' | 'carousel' }
  | { screen: 'math' }
  | { screen: 'math_guide'; variantNumber: number }
  | {
      screen: 'test';
      subject: SubjectKey;
      mode: 'chapter' | 'carousel';
      variantOrMixId: string;
      title: string;
      subtitle?: string;
    }
  | {
      screen: 'results';
      subject: SubjectKey;
      mode: 'chapter' | 'carousel';
      variantOrMixId: string;
      title: string;
      answers: Record<string, OptionKey>;
      score: number;
    };

export function App() {
  const [appState, setAppState] = useState<AppStorageState>(() => loadAppState());
  const [view, setView] = useState<ViewState>({ screen: 'home' });
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view.screen]);

  const getQuestionsForSession = (
    subject: SubjectKey,
    mode: 'chapter' | 'carousel',
    variantOrMixId: string
  ): Array<HistoryQuestion | MathQuestion> => {
    if (subject === 'history') {
      if (mode === 'carousel') {
        const mix = appState.carouselMixes.find((m) => m.id === variantOrMixId);
        return mix ? getMixQuestions(mix) : [];
      }
      const vNum = Number(variantOrMixId);
      const variant = historyVariants.find((v) => v.variant === vNum);
      return variant ? variant.questions : [];
    }
    const vNum = Number(variantOrMixId);
    const variant = mathVariants.find((v) => v.variant === vNum);
    return variant ? variant.questions : [];
  };

  const handleStartHistoryChapter = (variantNumber: number) => {
    const sessionId = getSessionId('history', 'chapter', variantNumber);
    const existing = appState.sessions[sessionId];
    if (existing?.completed) {
      setAppState((prev) => resetSessionForRetake(prev, sessionId));
    }
    setView({
      screen: 'test',
      subject: 'history',
      mode: 'chapter',
      variantOrMixId: String(variantNumber),
      title: `Вариант ${variantNumber}`,
      subtitle: 'История Казахстана',
    });
  };

  const handleStartHistoryMix = (mix: CarouselMix) => {
    const sessionId = getSessionId('history', 'carousel', mix.id);
    const existing = appState.sessions[sessionId];
    if (existing?.completed) {
      setAppState((prev) => resetSessionForRetake(prev, sessionId));
    }
    setView({
      screen: 'test',
      subject: 'history',
      mode: 'carousel',
      variantOrMixId: mix.id,
      title: mix.name,
      subtitle: 'Рандомный микс • 20 вопросов',
    });
  };

  const handleCreateNewMix = (): CarouselMix => {
    const nextNumber = appState.carouselMixes.length + 1;
    const newMix = generateHistoryMix(nextNumber);
    setAppState((prev) => {
      const next: AppStorageState = {
        ...prev,
        carouselMixes: [...prev.carouselMixes, newMix],
      };
      saveAppState(next);
      return next;
    });
    return newMix;
  };

  const handleStartMathTest = (variantNumber: number) => {
    const sessionId = getSessionId('math', 'chapter', variantNumber);
    const existing = appState.sessions[sessionId];
    if (existing?.completed) {
      setAppState((prev) => resetSessionForRetake(prev, sessionId));
    }
    setView({
      screen: 'test',
      subject: 'math',
      mode: 'chapter',
      variantOrMixId: String(variantNumber),
      title: `Вариант ${variantNumber}`,
      subtitle: 'Математическая грамотность',
    });
  };

  const handleResumeSession = (session: SessionProgress) => {
    if (session.subject === 'history') {
      if (session.mode === 'carousel') {
        const mix = appState.carouselMixes.find(
          (m) => m.id === session.variantOrMixId
        );
        if (mix) {
          handleStartHistoryMix(mix);
          return;
        }
      } else {
        handleStartHistoryChapter(Number(session.variantOrMixId));
        return;
      }
    } else {
      handleStartMathTest(Number(session.variantOrMixId));
    }
  };

  const activeBottomTab: NavTab | null = useMemo(() => {
    if (view.screen === 'home') return 'home';
    if (view.screen === 'history') return 'history';
    if (view.screen === 'math') return 'math';
    return null;
  }, [view.screen]);

  const handleNavSelect = (tab: NavTab) => {
    if (tab === 'home') setView({ screen: 'home' });
    if (tab === 'history') setView({ screen: 'history', subTab: 'chapters' });
    if (tab === 'math') setView({ screen: 'math' });
  };

  const handleConfirmReset = () => {
    const fresh = clearAppState();
    setAppState(fresh);
    setResetModalOpen(false);
    setView({ screen: 'home' });
  };

  return (
    <div className="min-h-dvh bg-cream text-espresso">
      <div className="mx-auto max-w-xl px-4 pt-3">
        {view.screen === 'home' && (
          <HomeView
            state={appState}
            onOpenHistory={() => setView({ screen: 'history', subTab: 'chapters' })}
            onOpenMath={() => setView({ screen: 'math' })}
            onResumeSession={handleResumeSession}
            onRequestReset={() => setResetModalOpen(true)}
          />
        )}

        {view.screen === 'history' && (
          <HistoryHubView
            state={appState}
            activeSubTab={view.subTab}
            onChangeSubTab={(subTab) => setView({ screen: 'history', subTab })}
            onStartChapter={handleStartHistoryChapter}
            onStartMix={handleStartHistoryMix}
            onCreateNewMix={handleCreateNewMix}
          />
        )}

        {view.screen === 'math' && (
          <MathHubView
            state={appState}
            onOpenVariantGuide={(variantNumber) =>
              setView({ screen: 'math_guide', variantNumber })
            }
          />
        )}

        {view.screen === 'math_guide' && (() => {
          const variant = mathVariants.find((v) => v.variant === view.variantNumber);
          if (!variant) return null;
          const sessionId = getSessionId('math', 'chapter', variant.variant);
          return (
            <MathGuideView
              variant={variant}
              existingSession={appState.sessions[sessionId]}
              onBack={() => setView({ screen: 'math' })}
              onStartTest={() => handleStartMathTest(variant.variant)}
            />
          );
        })()}

        {view.screen === 'test' && (() => {
          const questions = getQuestionsForSession(
            view.subject,
            view.mode,
            view.variantOrMixId
          );
          const sessionId = getSessionId(
            view.subject,
            view.mode,
            view.variantOrMixId
          );
          const session = appState.sessions[sessionId];
          const answers = session?.answers ?? {};
          const initialIndex = session?.currentIndex ?? 0;

          return (
            <TestRunnerView
              key={sessionId}
              subject={view.subject}
              title={view.title}
              subtitle={view.subtitle}
              questions={questions}
              answers={answers}
              initialIndex={initialIndex}
              onSelectAnswer={(questionId, answer, currentIndex) => {
                setAppState((prev) =>
                  upsertSessionAnswer(prev, {
                    sessionId,
                    subject: view.subject,
                    mode: view.mode,
                    variantOrMixId: view.variantOrMixId,
                    totalQuestions: questions.length,
                    questionId,
                    answer,
                    currentIndex,
                  })
                );
              }}
              onChangeIndex={(currentIndex) => {
                setAppState((prev) =>
                  updateSessionIndex(prev, {
                    sessionId,
                    subject: view.subject,
                    mode: view.mode,
                    variantOrMixId: view.variantOrMixId,
                    totalQuestions: questions.length,
                    currentIndex,
                  })
                );
              }}
              onFinish={() => {
                const { nextState, attempt } = finalizeTestSession(appState, {
                  sessionId,
                  subject: view.subject,
                  mode: view.mode,
                  variantOrMixId: view.variantOrMixId,
                  title: view.title,
                  answers,
                  questions,
                });
                setAppState(nextState);
                setView({
                  screen: 'results',
                  subject: view.subject,
                  mode: view.mode,
                  variantOrMixId: view.variantOrMixId,
                  title: view.title,
                  answers,
                  score: attempt.score,
                });
              }}
              onExit={() => {
                if (view.subject === 'history') {
                  setView({
                    screen: 'history',
                    subTab: view.mode === 'carousel' ? 'carousel' : 'chapters',
                  });
                } else {
                  setView({ screen: 'math' });
                }
              }}
            />
          );
        })()}

        {view.screen === 'results' && (() => {
          const questions = getQuestionsForSession(
            view.subject,
            view.mode,
            view.variantOrMixId
          );
          return (
            <ResultsView
              subject={view.subject}
              title={view.title}
              questions={questions}
              answers={view.answers}
              score={view.score}
              onRetry={() => {
                if (view.subject === 'history') {
                  if (view.mode === 'carousel') {
                    const mix = appState.carouselMixes.find(
                      (m) => m.id === view.variantOrMixId
                    );
                    if (mix) handleStartHistoryMix(mix);
                  } else {
                    handleStartHistoryChapter(Number(view.variantOrMixId));
                  }
                } else {
                  handleStartMathTest(Number(view.variantOrMixId));
                }
              }}
              onBackToChapters={() => {
                if (view.subject === 'history') {
                  setView({
                    screen: 'history',
                    subTab: view.mode === 'carousel' ? 'carousel' : 'chapters',
                  });
                } else {
                  setView({ screen: 'math' });
                }
              }}
            />
          );
        })()}
      </div>

      {activeBottomTab && (
        <BottomNav activeTab={activeBottomTab} onSelect={handleNavSelect} />
      )}

      <ResetModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}

export default App;
