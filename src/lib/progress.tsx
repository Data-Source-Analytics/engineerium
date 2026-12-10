'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { disciplines, sections, ACHIEVEMENTS, byId } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import type { Achv } from '@/src/data/types';

/* ══════════════════════════════════════════════════════════════
   Прогресс обучения: localStorage + достижения + тосты
   ══════════════════════════════════════════════════════════════ */

export type Status = 'new' | 'studied' | 'passed' | 'done';

export type QuizRec = { score: number; total: number; at: number };

type State = {
  studied: string[];
  quiz: Record<string, QuizRec>;                 // мини-тест (3 вопроса) — устаревший формат
  quizTopics: Record<string, Record<string, QuizRec>>; // discId → индекс темы → лучшая попытка
  exams: Record<string, QuizRec>;
  last: string | null;
  unlocked: Record<string, number>; // id достижения → timestamp
};

const KEY = 'engineerium.progress.v1';
const INITIAL: State = { studied: [], quiz: {}, quizTopics: {}, exams: {}, last: null, unlocked: {} };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...INITIAL, ...JSON.parse(raw) };
  } catch {
    /* приватный режим — работаем без хранилища */
  }
  return INITIAL;
}

export function passThreshold(score: number, total: number) {
  return total > 0 && score / total >= 0.7;
}

export type Toast = {
  id: number;
  tone: 'amber' | 'red' | 'orange';
  icon: string;
  text: string;
  action?: { label: string; fn: () => void };
};

type Ctx = {
  state: State;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  toggleStudied: (id: string) => void;
  isStudied: (id: string) => boolean;
  saveQuiz: (id: string, score: number, total: number) => void;
  saveQuizTopic: (id: string, topic: number, score: number, total: number) => void;
  saveExam: (sectionId: string, score: number, total: number) => void;
  bestQuiz: (id: string) => QuizRec | undefined;
  topicRec: (id: string, topic: number) => QuizRec | undefined;
  topicsPassed: (id: string) => { passed: number; total: number; allPassed: boolean };
  bestExam: (sectionId: string) => QuizRec | undefined;
  statusOf: (id: string) => Status;
  sectionStats: (sectionId: string) => { total: number; studied: number; done: number; pct: number };
  overall: { studiedPct: number; studied: number; total: number; passed: number; done: number; exams: number; avgScore: number | null };
  reset: () => void;
};

const ProgressCtx = createContext<Ctx | null>(null);

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error('useProgress вне провайдера');
  return ctx;
}

export function statusLabel(s: Status): string {
  return { new: 'Не начата', studied: 'Изучена', passed: 'Тест сдан', done: 'Освоена' }[s];
}

function evaluate(s: State): Record<string, boolean> {
  const set = new Set(s.studied);
  const secDone = (sid: string) =>
    disciplines.filter((d) => d.sectionId === sid).every((d) => set.has(d.id) && discPassed(s, d.id));
  const perfect =
    Object.values(s.quiz).filter((q) => q.score === q.total).length +
    Object.values(s.quizTopics).reduce(
      (n, topics) => n + Object.values(topics).filter((q) => q.score === q.total).length,
      0
    );
  const examsOk = sections.every((sec) => s.exams[sec.id] && passThreshold(s.exams[sec.id].score, s.exams[sec.id].total));
  return {
    first: set.size >= 1,
    s1: secDone('s1'),
    s2: secDone('s2'),
    s3: secDone('s3'),
    s4: secDone('s4'),
    s5: secDone('s5'),
    marathon: set.size >= 25,
    perfect: perfect >= 10,
    examiner: examsOk,
    graduate: disciplines.every((d) => set.has(d.id) && discPassed(s, d.id))
  };
}

/* дисциплина зачтена: все темы банка сданы (≥ 70 % каждая) или сдан устаревший мини-тест */
function discPassed(s: State, id: string): boolean {
  const topics = s.quizTopics[id];
  const total = byId.get(id)?.content.quizTopics?.length ?? 0;
  if (topics && total > 0) {
    const passed = Object.values(topics).filter((r) => passThreshold(r.score, r.total)).length;
    if (passed >= total) return true;
  }
  const q = s.quiz[id];
  return !!q && passThreshold(q.score, q.total);
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(INITIAL);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loaded, setLoaded] = useState(false);
  const toastId = useRef(1);
  const announced = useRef<Set<string>>(new Set());

  /* загрузка сохранённого прогресса после монтирования */
  useEffect(() => {
    const s = load();
    announced.current = new Set(Object.keys(s.unlocked));
    setState(s);
    setLoaded(true);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = toastId.current++;
      setToasts((list) => [...list.slice(-3), { ...t, id }]);
      window.setTimeout(() => {
        setToasts((list) => list.filter((x) => x.id !== id));
      }, t.action ? 12000 : 5200);
    },
    []
  );

  /* сохранение + разблокировка достижений */
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* игнорируем ошибки хранилища */
    }
    const flags = evaluate(state);
    const fresh: string[] = [];
    for (const a of ACHIEVEMENTS) {
      if (flags[a.id] && !state.unlocked[a.id] && !announced.current.has(a.id)) {
        fresh.push(a.id);
        announced.current.add(a.id);
      }
    }
    if (fresh.length) {
      const now = Date.now();
      setState((s) => ({ ...s, unlocked: { ...s.unlocked, ...Object.fromEntries(fresh.map((id) => [id, now])) } }));
      for (const id of fresh) {
        const a = ACHIEVEMENTS.find((x) => x.id === id) as Achv;
        pushToast({ tone: 'amber', icon: 'trophy', text: `Достижение открыто: «${a.title}»` });
      }
    }
  }, [state, loaded, pushToast]);

  const toggleStudied = useCallback(
    (id: string) =>
      setState((s) => ({
        ...s,
        last: id,
        studied: s.studied.includes(id) ? s.studied.filter((x) => x !== id) : [...s.studied, id]
      })),
    []
  );

  const saveQuiz = useCallback(
    (id: string, score: number, total: number) =>
      setState((s) => ({
        ...s,
        last: id,
        quiz: { ...s.quiz, [id]: { score, total, at: Date.now() } }
      })),
    []
  );

  /* результат темы: сохраняем только лучшую попытку */
  const saveQuizTopic = useCallback(
    (id: string, topic: number, score: number, total: number) =>
      setState((s) => {
        const prev = s.quizTopics[id]?.[String(topic)];
        if (prev && prev.score / prev.total >= score / total) return { ...s, last: id };
        return {
          ...s,
          last: id,
          quizTopics: {
            ...s.quizTopics,
            [id]: { ...s.quizTopics[id], [String(topic)]: { score, total, at: Date.now() } }
          }
        };
      }),
    []
  );

  const saveExam = useCallback(
    (sectionId: string, score: number, total: number) =>
      setState((s) => ({
        ...s,
        exams: { ...s.exams, [sectionId]: { score, total, at: Date.now() } }
      })),
    []
  );

  const value = useMemo<Ctx>(() => {
    const set = new Set(state.studied);
    const isStudied = (id: string) => set.has(id);
    const bestQuiz = (id: string) => state.quiz[id];
    const bestExam = (sectionId: string) => state.exams[sectionId];
    const topicRec = (id: string, topic: number) => state.quizTopics[id]?.[String(topic)];
    const topicsPassed = (id: string) => {
      const total = byId.get(id)?.content.quizTopics?.length ?? 0;
      const recs = state.quizTopics[id] ?? {};
      const passed = Object.values(recs).filter((r) => passThreshold(r.score, r.total)).length;
      return { passed, total, allPassed: total > 0 && passed >= total };
    };
    const statusOf = (id: string): Status => {
      const st = set.has(id);
      const passed = discPassed(state, id);
      if (st && passed) return 'done';
      if (st) return 'studied';
      if (passed) return 'passed';
      return 'new';
    };
    const sectionStats = (sectionId: string) => {
      const list = disciplines.filter((d) => d.sectionId === sectionId);
      const studied = list.filter((d) => set.has(d.id)).length;
      const done = list.filter((d) => statusOf(d.id) === 'done').length;
      return { total: list.length, studied, done, pct: list.length ? Math.round((studied / list.length) * 100) : 0 };
    };
    const scores = [
      ...Object.values(state.quiz),
      ...Object.values(state.quizTopics).flatMap((t) => Object.values(t))
    ];
    const passedCount = disciplines.filter((d) => discPassed(state, d.id)).length;
    const doneCount = disciplines.filter((d) => statusOf(d.id) === 'done').length;
    const exams = sections.filter((sec) => {
      const e = state.exams[sec.id];
      return e && passThreshold(e.score, e.total);
    }).length;
    const overall = {
      studiedPct: disciplines.length ? Math.round((set.size / disciplines.length) * 100) : 0,
      studied: set.size,
      total: disciplines.length,
      passed: passedCount,
      done: doneCount,
      exams,
      avgScore: scores.length
        ? Math.round((scores.reduce((n, q) => n + q.score / q.total, 0) / scores.length) * 100)
        : null
    };
    return {
      state,
      toasts,
      dismissToast,
      pushToast,
      toggleStudied,
      isStudied,
      saveQuiz,
      saveQuizTopic,
      saveExam,
      bestQuiz,
      topicRec,
      topicsPassed,
      bestExam,
      statusOf,
      sectionStats,
      overall,
      reset: () => {
        setState({ ...INITIAL });
        announced.current = new Set();
      }
    };
  }, [state, toasts, dismissToast, pushToast, toggleStudied, saveQuiz, saveQuizTopic, saveExam]);

  return (
    <ProgressCtx.Provider value={value}>
      {children}
      <Toasts />
    </ProgressCtx.Provider>
  );
}

function Toasts() {
  const { toasts, dismissToast } = useProgress();
  if (!toasts.length) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast" style={{ '--tone': t.tone === 'red' ? 'var(--red)' : t.tone === 'orange' ? 'var(--orange)' : 'var(--amber)' } as CSSProperties}>
          <Icon name={t.icon} />
          <p>{t.text}</p>
          {t.action && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                t.action?.fn();
                dismissToast(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" className="toast__x" aria-label="Закрыть уведомление" onClick={() => dismissToast(t.id)}>
            <Icon name="close" />
          </button>
        </div>
      ))}
    </div>
  );
}
