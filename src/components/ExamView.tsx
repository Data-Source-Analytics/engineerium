'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { examPool, sectionById } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import { Quiz } from '@/src/components/Quiz';
import { useProgress, passThreshold } from '@/src/lib/progress';

/* ═══ Экзамен по разделу: 10 случайных вопросов из дисциплин раздела ═══ */

const EXAM_LEN = 10;

export function ExamView({ section }: { section: string }) {
  const sec = sectionById.get(section);
  const { bestExam, saveExam, pushToast } = useProgress();
  const [attempt, setAttempt] = useState(0);

  const questions = useMemo(() => {
    if (!sec) return [];
    const pool = examPool(sec.id);
    return pool.slice(0, Math.min(EXAM_LEN, pool.length));
  }, [sec, attempt]);

  if (!sec) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty">
            <Icon name="search" />
            <h3>Раздел не найден</h3>
            <p>Откройте программу и выберите раздел из списка.</p>
            <a className="btn btn--ghost" href="#/program" style={{ marginTop: 18 }}>К программе</a>
          </div>
        </div>
      </section>
    );
  }

  const best = bestExam(sec.id);
  const passed = !!best && passThreshold(best.score, best.total);

  return (
    <>
      <div className="pd-top">
        <div className="glow glow--sec" aria-hidden="true" />
        <div className="container">
          <div data-stage style={{ '--d': '.05s' } as CSSProperties}>
            <nav className="crumbs" aria-label="Путь к экзамену">
              <a href="#/program">Программа</a>
              <Icon name="chev-r" className="sep" />
              <a href={`#/program/${sec.id}`}>{sec.short}</a>
              <Icon name="chev-r" className="sep" />
              <b>Экзамен</b>
            </nav>
          </div>
          <div className="pd-badges" data-stage style={{ '--d': '.12s' } as CSSProperties}>
            <span className="pd-badge pd-badge--cat" style={{ '--cat': sec.accent } as CSSProperties}>
              <i />
              Раздел {sec.num} · {sec.short}
            </span>
            <span className="pd-badge">{questions.length} вопросов</span>
            <span className="pd-badge">Проходной — 70 %</span>
            {best && (
              <span className="pd-badge pd-badge--status" data-status={passed ? 'done' : 'new'}>
                Лучшая попытка: {best.score}/{best.total}
              </span>
            )}
          </div>
          <h1 className="pd-title" data-stage style={{ '--d': '.2s' } as CSSProperties}>
            Экзамен: <span style={{ color: sec.accent }}>{sec.title}</span>
          </h1>
          <p className="pd-text" data-stage style={{ '--d': '.28s' } as CSSProperties}>
            <span style={{ display: 'block', marginTop: 12, fontSize: 15, color: 'var(--muted)', lineHeight: 1.7 }}>
              {questions.length} случайных вопросов из всех дисциплин раздела — по одному из каждой. Каждый пересдача
              собирает новую комбинацию. Результат сохраняется лучшим из попыток.
            </span>
          </p>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 26 }}>
        <div className="container">
          <div className="pd-grid">
            <div className="pd-main">
              <Quiz
                key={attempt}
                questions={questions}
                accent={sec.accent}
                label={`Экзамен · раздел ${sec.num}`}
                onFinish={(score, total) => {
                  saveExam(sec.id, score, total);
                  pushToast({
                    tone: score / total >= 0.7 ? 'amber' : 'orange',
                    icon: score / total >= 0.7 ? 'trophy' : 'info',
                    text:
                      score / total >= 0.7
                        ? `Экзамен по разделу «${sec.short}» сдан: ${score} из ${total}.`
                        : `Экзамен: ${score} из ${total}. Для зачёта нужно 70 % — пересдайте в удобный момент.`
                  });
                }}
              />
            </div>

            <aside className="pd-side">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setAttempt((a) => a + 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Icon name="refresh" />
                Собрать новый вариант
              </button>
              <a className="btn btn--ghost" href={`#/program/${sec.id}`}>
                <Icon name="book" />
                К дисциплинам раздела
              </a>
              <div className="pd-panel">
                <p className="pd-panel__title">Правила</p>
                <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>
                  Один вопрос — одна дисциплина. Ответ выбирается один раз и сразу разбирается.
                  Итог 70 % и выше зачитывается в прогрессе экзаменов.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
