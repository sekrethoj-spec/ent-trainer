import {
  allHistoryContexts,
  historyContextById,
  historyQuestionById,
  historySingleQuestionsPool,
} from '../data';
import type {
  AppStorageState,
  AttemptRecord,
  CarouselMix,
  HistoryQuestion,
  OptionKey,
  SessionProgress,
  SubjectKey,
} from '../types/ent';

const STORAGE_KEY = 'ent_vanilla_trainer_v1';

export const HISTORY_PASS_SCORE = 5;
export const MATH_PASS_SCORE = 3;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateHistoryMix(mixNumber: number): CarouselMix {
  const pickedSingles = shuffleArray(historySingleQuestionsPool).slice(0, 10);
  const pickedContexts = shuffleArray(allHistoryContexts).slice(0, 2);

  const contextQuestions: HistoryQuestion[] = [];
  for (const ctx of pickedContexts) {
    const qs: HistoryQuestion[] = [];
    const [start, end] = ctx.questionRange;
    for (let num = start; num <= end; num++) {
      const q = historyQuestionById[`h-v${ctx.variant}-q${num}`];
      if (q) qs.push(q);
    }
    contextQuestions.push(...qs);
  }

  const questionIds = [
    ...pickedSingles.map((q) => q.id),
    ...contextQuestions.map((q) => q.id),
  ];

  return {
    id: `mix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `Микс #${mixNumber}`,
    createdAt: Date.now(),
    singleQuestionIds: pickedSingles.map((q) => q.id),
    contextIds: pickedContexts.map((c) => c.id),
    questionIds,
  };
}

export function getMixQuestions(mix: CarouselMix): HistoryQuestion[] {
  return mix.questionIds
    .map((id) => historyQuestionById[id])
    .filter((q): q is HistoryQuestion => Boolean(q));
}

export function getMixContextTitles(mix: CarouselMix): string[] {
  return mix.contextIds
    .map((id) => historyContextById[id]?.title)
    .filter((t): t is string => Boolean(t));
}

function createInitialMixes(): CarouselMix[] {
  return [
    generateHistoryMix(1),
    generateHistoryMix(2),
    generateHistoryMix(3),
  ];
}

export function createDefaultState(): AppStorageState {
  return {
    sessions: {},
    bestScores: {},
    correctQuestionIds: {
      history: [],
      math: [],
    },
    attempts: [],
    carouselMixes: createInitialMixes(),
    unlockedMathVariants: {},
  };
}

export function loadAppState(): AppStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppStorageState>;
    const mixes =
      Array.isArray(parsed.carouselMixes) && parsed.carouselMixes.length > 0
        ? parsed.carouselMixes
        : createInitialMixes();

    return {
      sessions: parsed.sessions ?? {},
      bestScores: parsed.bestScores ?? {},
      correctQuestionIds: {
        history: parsed.correctQuestionIds?.history ?? [],
        math: parsed.correctQuestionIds?.math ?? [],
      },
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      carouselMixes: mixes,
      unlockedMathVariants: parsed.unlockedMathVariants ?? {},
    };
  } catch {
    const fallback = createDefaultState();
    saveAppState(fallback);
    return fallback;
  }
}

export function saveAppState(state: AppStorageState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAppState(): AppStorageState {
  const fresh = createDefaultState();
  saveAppState(fresh);
  return fresh;
}

export function getSessionId(
  subject: SubjectKey,
  mode: 'chapter' | 'carousel',
  variantOrMixId: string | number
): string {
  return `${subject}:${mode}:${variantOrMixId}`;
}

export function upsertSessionAnswer(
  state: AppStorageState,
  params: {
    sessionId: string;
    subject: SubjectKey;
    mode: 'chapter' | 'carousel';
    variantOrMixId: string;
    totalQuestions: number;
    questionId: string;
    answer: OptionKey;
    currentIndex: number;
  }
): AppStorageState {
  const existing = state.sessions[params.sessionId];
  const updatedSession: SessionProgress = {
    sessionId: params.sessionId,
    subject: params.subject,
    mode: params.mode,
    variantOrMixId: params.variantOrMixId,
    answers: {
      ...(existing?.answers ?? {}),
      [params.questionId]: params.answer,
    },
    currentIndex: params.currentIndex,
    completed: false,
    totalQuestions: params.totalQuestions,
    updatedAt: Date.now(),
    lastScore: existing?.lastScore,
  };

  const next: AppStorageState = {
    ...state,
    sessions: {
      ...state.sessions,
      [params.sessionId]: updatedSession,
    },
  };
  saveAppState(next);
  return next;
}

export function updateSessionIndex(
  state: AppStorageState,
  params: {
    sessionId: string;
    subject: SubjectKey;
    mode: 'chapter' | 'carousel';
    variantOrMixId: string;
    totalQuestions: number;
    currentIndex: number;
  }
): AppStorageState {
  const existing = state.sessions[params.sessionId];
  const updatedSession: SessionProgress = {
    sessionId: params.sessionId,
    subject: params.subject,
    mode: params.mode,
    variantOrMixId: params.variantOrMixId,
    answers: existing?.answers ?? {},
    currentIndex: params.currentIndex,
    completed: existing?.completed ?? false,
    totalQuestions: params.totalQuestions,
    updatedAt: Date.now(),
    lastScore: existing?.lastScore,
  };

  const next: AppStorageState = {
    ...state,
    sessions: {
      ...state.sessions,
      [params.sessionId]: updatedSession,
    },
  };
  saveAppState(next);
  return next;
}

export function finalizeTestSession(
  state: AppStorageState,
  params: {
    sessionId: string;
    subject: SubjectKey;
    mode: 'chapter' | 'carousel';
    variantOrMixId: string;
    title: string;
    answers: Record<string, OptionKey>;
    questions: Array<{ id: string; correct: OptionKey }>;
  }
): { nextState: AppStorageState; attempt: AttemptRecord } {
  let score = 0;
  const wrongQuestionIds: string[] = [];
  const newlyCorrectIds = new Set(state.correctQuestionIds[params.subject]);

  for (const q of params.questions) {
    const chosen = params.answers[q.id];
    if (chosen === q.correct) {
      score++;
      newlyCorrectIds.add(q.id);
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  const total = params.questions.length;
  const passThreshold =
    params.subject === 'history' ? HISTORY_PASS_SCORE : MATH_PASS_SCORE;
  const passed = score >= passThreshold;

  const attempt: AttemptRecord = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sessionId: params.sessionId,
    subject: params.subject,
    mode: params.mode,
    title: params.title,
    score,
    total,
    passed,
    completedAt: Date.now(),
    wrongQuestionIds,
  };

  const prevBest = state.bestScores[params.sessionId] ?? 0;

  const next: AppStorageState = {
    ...state,
    sessions: {
      ...state.sessions,
      [params.sessionId]: {
        sessionId: params.sessionId,
        subject: params.subject,
        mode: params.mode,
        variantOrMixId: params.variantOrMixId,
        answers: params.answers,
        currentIndex: 0,
        completed: true,
        lastScore: score,
        totalQuestions: total,
        updatedAt: Date.now(),
      },
    },
    bestScores: {
      ...state.bestScores,
      [params.sessionId]: Math.max(prevBest, score),
    },
    correctQuestionIds: {
      ...state.correctQuestionIds,
      [params.subject]: Array.from(newlyCorrectIds),
    },
    attempts: [attempt, ...state.attempts].slice(0, 50),
  };

  saveAppState(next);
  return { nextState: next, attempt };
}

export function resetSessionForRetake(
  state: AppStorageState,
  sessionId: string
): AppStorageState {
  const existing = state.sessions[sessionId];
  if (!existing) return state;

  const next: AppStorageState = {
    ...state,
    sessions: {
      ...state.sessions,
      [sessionId]: {
        ...existing,
        answers: {},
        currentIndex: 0,
        completed: false,
        updatedAt: Date.now(),
      },
    },
  };
  saveAppState(next);
  return next;
}

export function getVariantStatus(
  state: AppStorageState,
  sessionId: string
): {
  status: 'not_started' | 'in_progress' | 'completed';
  statusLabel: 'Не начат' | 'В процессе' | 'Пройден';
  answeredCount: number;
  bestScore: number | undefined;
} {
  const session = state.sessions[sessionId];
  const bestScore = state.bestScores[sessionId];
  const answeredCount = session ? Object.keys(session.answers).length : 0;

  if (session && !session.completed && answeredCount > 0) {
    return {
      status: 'in_progress',
      statusLabel: 'В процессе',
      answeredCount,
      bestScore,
    };
  }
  if (bestScore !== undefined || session?.completed) {
    return {
      status: 'completed',
      statusLabel: 'Пройден',
      answeredCount,
      bestScore: bestScore ?? session?.lastScore ?? 0,
    };
  }
  return {
    status: 'not_started',
    statusLabel: 'Не начат',
    answeredCount: 0,
    bestScore: undefined,
  };
}

export function getOverallStats(state: AppStorageState) {
  let historyChaptersCompleted = 0;
  let mathChaptersCompleted = 0;

  for (let v = 1; v <= 9; v++) {
    const hId = getSessionId('history', 'chapter', v);
    if (state.bestScores[hId] !== undefined) historyChaptersCompleted++;
    const mId = getSessionId('math', 'chapter', v);
    if (state.bestScores[mId] !== undefined) mathChaptersCompleted++;
  }

  const historyUniqueCorrect = state.correctQuestionIds.history.length;
  const mathUniqueCorrect = state.correctQuestionIds.math.length;
  const totalUniqueCorrect = historyUniqueCorrect + mathUniqueCorrect;
  const totalQuestions = 270;

  const avgPercent =
    state.attempts.length > 0
      ? Math.round(
          (state.attempts.reduce((acc, a) => acc + a.score / a.total, 0) /
            state.attempts.length) *
            100
        )
      : null;

  const inProgressSessions = Object.values(state.sessions)
    .filter((s) => !s.completed && Object.keys(s.answers).length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return {
    historyChaptersCompleted,
    mathChaptersCompleted,
    totalChaptersCompleted: historyChaptersCompleted + mathChaptersCompleted,
    historyUniqueCorrect,
    mathUniqueCorrect,
    totalUniqueCorrect,
    totalQuestions,
    overallPercent: Math.round((totalUniqueCorrect / totalQuestions) * 100),
    historyPercent: Math.round((historyUniqueCorrect / 180) * 100),
    mathPercent: Math.round((mathUniqueCorrect / 90) * 100),
    avgPercent,
    latestInProgress: inProgressSessions[0] ?? null,
  };
}
