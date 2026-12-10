'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { byId, disciplines, sectionById, moduleById } from '@/src/data/program';
import type { Discipline, Problem, Theory, TheoryBlock } from '@/src/data/types';
import { Icon } from '@/src/components/icons';
import { Quiz } from '@/src/components/Quiz';
import { Reveal, StatusBadge } from '@/src/components/ui';
import { useProgress } from '@/src/lib/progress';
import { go } from '@/src/lib/router';
import { BASE_PATH } from '@/src/lib/base';

/* ═══ Разметка индексов: σ_{т} → σ<sub>т</sub>, 10^{5} → 10<sup>5</sup> ═══ */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\^\{[^}]*\}|_\{[^}]*\})/g);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('^{') ? (
          <sup key={i}>{p.slice(2, -1)}</sup>
        ) : p.startsWith('_{') ? (
          <sub key={i}>{p.slice(2, -1)}</sub>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

/* ═══ Блок теории: абзац / список / формула / врезка / таблица ═══ */
function BlockView({ b }: { b: TheoryBlock }) {
  switch (b.k) {
    case 'p':
      return (
        <p className="th-p">
          <RichText text={b.text} />
        </p>
      );
    case 'ul':
    case 'ol':
      return b.k === 'ul' ? (
        <ul className="th-list">
          {b.items.map((li, i) => (
            <li key={i}>
              <RichText text={li} />
            </li>
          ))}
        </ul>
      ) : (
        <ol className="th-list th-list--ol">
          {b.items.map((li, i) => (
            <li key={i}>
              <RichText text={li} />
            </li>
          ))}
        </ol>
      );
    case 'formula':
      return (
        <div className="th-formula">
          <code>
            <RichText text={b.f} />
          </code>
          {b.note && (
            <p className="th-formula__note">
              <span>где</span> <RichText text={b.note} />
            </p>
          )}
        </div>
      );
    case 'note':
      return (
        <aside className="th-note">
          <span className="th-note__tag">{b.title}</span>
          <p>
            <RichText text={b.text} />
          </p>
        </aside>
      );
    case 'table':
      return (
        <div className="th-table-wrap">
          <table className="th-table">
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i}>
                    <RichText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((c, j) => (
                    <td key={j}>
                      <RichText text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/* ═══ Задача с решением: условие + сворачиваемое пошаговое решение ═══ */
function ProblemView({ p }: { p: Problem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`th-pr${open ? ' is-open' : ''}`}>
      <span className="th-pr__tag">
        <Icon name="bulb" className="th-pr__ico" />
        Задача с решением
      </span>
      <p className="th-pr__task">
        <RichText text={p.task} />
      </p>
      {open ? (
        <div className="th-pr__sol">
          <p className="th-pr__sh">Решение</p>
          <ol className="th-list th-list--ol">
            {p.solution.map((s, i) => (
              <li key={i}>
                <RichText text={s} />
              </li>
            ))}
          </ol>
          <p className="th-pr__answer">
            <span>Ответ:</span> <RichText text={p.answer} />
          </p>
          <button type="button" className="th-pr__toggle" onClick={() => setOpen(false)}>
            Скрыть решение
          </button>
        </div>
      ) : (
        <button type="button" className="th-pr__toggle th-pr__toggle--main" onClick={() => setOpen(true)}>
          <Icon name="play" className="th-pr__togo" />
          Сначала подумайте — потом откройте решение
        </button>
      )}
    </div>
  );
}

/* ═══ Раздел «Теория»: оглавление + главы ═══ */
function TheorySection({ theory, discId }: { theory: Theory; discId: string }) {
  const [active, setActive] = useState(0);

  const minutes = useMemo(() => {
    const words = theory.chapters.reduce(
      (n, ch) =>
        n +
        ch.blocks.reduce((m, b) => {
          if (b.k === 'p' || b.k === 'note') return m + b.text.split(/\s+/).length;
          if (b.k === 'formula') return m + 8 + (b.note ? b.note.split(/\s+/).length : 0);
          if (b.k === 'ul' || b.k === 'ol') return m + b.items.join(' ').split(/\s+/).length;
          return m + b.rows.flat().concat(b.head).join(' ').split(/\s+/).length;
        }, 0),
      0
    );
    return Math.max(2, Math.round(words / 130));
  }, [theory]);

  /* подсветка текущей главы при прокрутке */
  useEffect(() => {
    const els = theory.chapters
      .map((_, i) => document.getElementById(`th-ch-${i}`))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(Number((vis[0].target as HTMLElement).dataset.idx));
      },
      { rootMargin: '-84px 0px -60% 0px', threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [theory]);

  const jump = (i: number) => {
    setActive(i);
    document.getElementById(`th-ch-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="theory">
      <div className="theory__head">
        <h2 className="pd-h">Теория</h2>
        <p className="theory__meta">
          {theory.chapters.length} глав · ≈ {minutes} мин чтения
        </p>
        <a className="th-pdf" href={`${BASE_PATH}/conspects/${discId}.pdf`} download>
          <Icon name="download" />
          Конспект · PDF
        </a>
      </div>
      <nav className="th-toc" aria-label="Главы теории">
        {theory.chapters.map((ch, i) => (
          <button type="button" key={i} className={active === i ? 'is-active' : ''} onClick={() => jump(i)}>
            {i + 1}. {ch.title}
          </button>
        ))}
      </nav>
      <div className="th">
        {theory.chapters.map((ch, i) => (
          <article className="th-ch" id={`th-ch-${i}`} data-idx={i} key={i}>
            <h3 className="th-ch__title">
              <span className="th-ch__n">{String(i + 1).padStart(2, '0')}</span>
              {ch.title}
            </h3>
            {ch.blocks.map((b, j) => (
              <BlockView b={b} key={j} />
            ))}
            {ch.problem && <ProblemView p={ch.problem} />}
          </article>
        ))}
      </div>
    </div>
  );
}

/* ═══ Тесты по темам: вкладка темы → мини-тест из 3 вопросов ═══ */
function TopicQuizzes({ d, accent }: { d: Discipline; accent: string }) {
  const { saveQuizTopic, topicRec, topicsPassed, pushToast } = useProgress();
  const bank = d.content.quizTopics!;
  const [topic, setTopic] = useState(0);
  const st = topicsPassed(d.id);

  const chapterTitle = (i: number) => d.content.theory?.chapters[i]?.title ?? d.content.topics[i];

  return (
    <div className="qz">
      <p className="qz__meta">
        {bank.length} тем × 3 вопроса = {bank.length * 3} вопросов. Дисциплина зачтена, когда каждая
        тема сдана на 2 из 3 и лучше. Итог каждой темы сохраняется отдельно.
      </p>
      <div className="qz__tabs" role="tablist" aria-label="Темы теста">
        {bank.map((_, i) => {
          const rec = topicRec(d.id, i);
          const ok = !!rec && rec.score / rec.total >= 0.7;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={topic === i}
              key={i}
              className={`qz__tab${topic === i ? ' is-active' : ''}${ok ? ' is-done' : ''}`}
              onClick={() => setTopic(i)}
            >
              {ok && <Icon name="check" className="qz__tab-check" />}
              Тема {i + 1}
            </button>
          );
        })}
        <span className="qz__count" aria-live="polite">
          Сдано: {st.passed} из {st.total}
        </span>
      </div>
      <p className="qz__topic">
        <b>Тема {topic + 1}.</b> {chapterTitle(topic)}
      </p>
      <Quiz
        key={`${d.id}-${topic}`}
        questions={bank[topic]}
        accent={accent}
        onFinish={(score, total) => {
          saveQuizTopic(d.id, topic, score, total);
          pushToast({
            tone: score / total >= 0.7 ? 'amber' : 'orange',
            icon: score / total >= 0.7 ? 'star' : 'info',
            text:
              score / total >= 0.7
                ? `Тема ${topic + 1} по «${d.title}» сдана: ${score} из ${total}.`
                : `Тема ${topic + 1} по «${d.title}»: ${score} из ${total}. Для зачёта нужно минимум 2 из 3.`
          });
        }}
        label="Результат темы сохраняется в прогрессе"
      />
    </div>
  );
}

/* ═══ Страница дисциплины: конспект + теория + термины + тест ═══ */

export function DisciplineView({ id }: { id: string }) {
  const d = byId.get(id);
  const { statusOf, toggleStudied, isStudied, bestQuiz, topicsPassed, saveQuiz, saveQuizTopic, pushToast } = useProgress();

  useEffect(() => {
    if (!d) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [id]);

  if (!d) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty">
            <Icon name="search" />
            <h3>Дисциплина не найдена</h3>
            <p>Возможно, ссылка устарела. Откройте программу и выберите дисциплину из списка.</p>
            <a className="btn btn--ghost" href="#/program" style={{ marginTop: 18 }}>
              К программе
            </a>
          </div>
        </div>
      </section>
    );
  }

  const sec = sectionById.get(d.sectionId)!;
  const mod = moduleById.get(d.moduleId)!;
  const status = statusOf(d.id);
  const best = bestQuiz(d.id);
  const topics = topicsPassed(d.id);
  const studied = isStudied(d.id);

  /* соседние дисциплины по порядку программы */
  const next = nextDiscipline(d.id);
  const prev = prevDiscipline(d.id);

  return (
    <>
      <div className="pd-top">
        <div className="glow glow--sec" aria-hidden="true" />
        <div className="container">
          <div data-stage style={{ '--d': '.05s' } as CSSProperties}>
            <nav className="crumbs" aria-label="Путь к дисциплине">
              <a href="#/program">Программа</a>
              <Icon name="chev-r" className="sep" />
              <a href={`#/program/${sec.id}`}>{sec.short}</a>
              <Icon name="chev-r" className="sep" />
              <b>{d.moduleId}</b>
            </nav>
          </div>

          <div className="pd-badges" data-stage style={{ '--d': '.12s' } as CSSProperties}>
            <span className="pd-badge pd-badge--cat" style={{ '--cat': sec.accent } as CSSProperties}>
              <i />
              Раздел {sec.num} · {sec.short}
            </span>
            <span className="pd-badge">{d.id}</span>
            <span className="pd-badge">№ {d.num} из 75</span>
            <span className="pd-badge pd-badge--status" data-status={status}>
              {status === 'new' ? 'Не начата' : status === 'studied' ? 'Изучена' : status === 'passed' ? 'Тест сдан' : 'Освоена'}
            </span>
          </div>

          <h1 className="pd-title" data-stage style={{ '--d': '.2s' } as CSSProperties}>
            {d.title}
          </h1>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 26 }}>
        <div className="container">
          <div className="pd-grid">
            <div className="pd-main">
              <Reveal className="pd-text">
                <h2 className="pd-h">О дисциплине</h2>
                <p>{d.content.about}</p>
              </Reveal>

              <Reveal>
                <h2 className="pd-h">Что изучаем</h2>
                {d.content.theory && (
                  <p className="topics-hint">Нажмите на тему — она откроется в теории ниже</p>
                )}
                <ol className="topics">
                  {d.content.topics.map((t, i) => {
                    const hasTh = !!d.content.theory?.chapters[i];
                    return (
                      <li
                        className={`topic${hasTh ? ' is-link' : ''}`}
                        key={i}
                        role={hasTh ? 'button' : undefined}
                        tabIndex={hasTh ? 0 : undefined}
                        onClick={
                          hasTh
                            ? () =>
                                document
                                  .getElementById(`th-ch-${i}`)
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            : undefined
                        }
                        onKeyDown={
                          hasTh
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ')
                                  document
                                    .getElementById(`th-ch-${i}`)
                                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }
                            : undefined
                        }
                      >
                        <span className="topic__n">{String(i + 1).padStart(2, '0')}</span>
                        <span className="topic__t">{t}</span>
                      </li>
                    );
                  })}
                </ol>
              </Reveal>

              {d.content.theory && (
                <Reveal>
                  <TheorySection theory={d.content.theory} discId={d.id} />
                </Reveal>
              )}

              <Reveal>
                <h2 className="pd-h">Ключевые термины</h2>
                <dl className="terms">
                  {d.content.terms.map((term) => (
                    <div className="term" key={term.t}>
                      <dt>{term.t}</dt>
                      <dd>{term.d}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>

              <Reveal>
                <h2 className="pd-h">Результаты обучения</h2>
                <div className="outcomes">
                  {d.content.outcomes.map((o) => (
                    <div className="outcome" key={o}>
                      <Icon name="check" />
                      <span>{o}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal>
                <h2 className="pd-h">Проверь себя</h2>
                {d.content.quizTopics ? (
                  <TopicQuizzes d={d} accent={sec.accent} />
                ) : (
                  <Quiz
                    questions={d.content.quiz}
                    accent={sec.accent}
                    onFinish={(score, total) => {
                      saveQuiz(d.id, score, total);
                      pushToast({
                        tone: score / total >= 0.7 ? 'amber' : 'orange',
                        icon: score / total >= 0.7 ? 'star' : 'info',
                        text:
                          score / total >= 0.7
                            ? `Тест по «${d.title}» сдан: ${score} из ${total}.`
                            : `Тест по «${d.title}»: ${score} из ${total}. Для зачёта нужно минимум 2 из 3.`
                      });
                    }}
                  />
                )}
              </Reveal>

              <Reveal>
                <div className="exam-timer" style={{ gap: 12 }}>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => prev && go.disc(prev.id)} disabled={!prev}>
                    <Icon name="back" />
                    {prev ? prev.title.slice(0, 38) + (prev.title.length > 38 ? '…' : '') : 'Это первая дисциплина'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => next && go.disc(next.id)}
                    disabled={!next}
                  >
                    {next ? (next.title.slice(0, 38) + (next.title.length > 38 ? '…' : '')) : 'Дальше — экзамены'}
                    <Icon name="arrow-ur" />
                  </button>
                </div>
              </Reveal>
            </div>

            <aside className="pd-side">
              <div className="pd-panel">
                <p className="pd-panel__title">Карточка дисциплины</p>
                <dl className="pd-spec">
                  <div>
                    <dt>Раздел</dt>
                    <dd>
                      <a href={`#/program/${sec.id}`} style={{ color: sec.accent }}>
                        {sec.short}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt>Модуль</dt>
                    <dd>{mod.id}</dd>
                  </div>
                  <div>
                    <dt>Курс</dt>
                    <dd>{mod.title}</dd>
                  </div>
                  <div>
                    <dt>Направление</dt>
                    <dd>{sec.direction}</dd>
                  </div>
                  <div>
                    <dt>Тест</dt>
                    <dd>
                      {d.content.quizTopics
                        ? topics.total
                          ? `темы: ${topics.passed} из ${topics.total} сдано`
                          : 'ещё не сдавался'
                        : best
                          ? `${best.score} из ${best.total} · лучшая попытка`
                          : 'ещё не сдавался'}
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                className={`btn ${studied ? 'is-on' : 'btn--primary'}`}
                onClick={() => {
                  toggleStudied(d.id);
                  pushToast({
                    tone: studied ? 'orange' : 'amber',
                    icon: studied ? 'info' : 'check',
                    text: studied ? `«${d.title}» снова в работе.` : `Дисциплина «${d.title}» отмечена изученной.`
                  });
                }}
              >
                <Icon name={studied ? 'close' : 'check'} />
                {studied ? 'Снять отметку' : 'Отметить изученной'}
              </button>

              <a className="btn btn--ghost" href={`#/exam/${sec.id}`}>
                <Icon name="target" />
                Экзамен: {sec.short}
              </a>

              <a className="btn btn--ghost" href={`${BASE_PATH}/conspects/${d.id}.pdf`} download>
                <Icon name="download" />
                Конспект · PDF
              </a>

              <div className="pd-panel">
                <p className="pd-panel__title">Статус</p>
                <StatusBadge status={status} />
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 10, lineHeight: 1.55 }}>
                  «Освоена» — дисциплина отмечена изученной, а тест сдан на 70 % и выше.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

/* следующая/предыдущая дисциплина программы по порядку */
function nextDiscipline(id: string) {
  const i = disciplines.findIndex((d) => d.id === id);
  return i >= 0 && i < disciplines.length - 1 ? disciplines[i + 1] : null;
}
function prevDiscipline(id: string) {
  const i = disciplines.findIndex((d) => d.id === id);
  return i > 0 ? disciplines[i - 1] : null;
}
