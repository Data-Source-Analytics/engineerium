'use client';

import { useState, type CSSProperties } from 'react';
import { sections, ACHIEVEMENTS, TOTAL } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import { ProgressBar, Reveal } from '@/src/components/ui';
import { useProgress } from '@/src/lib/progress';
import { go } from '@/src/lib/router';

/* ═══ Прогресс: сводка, разделы, достижения ═══ */

export function ProgressView() {
  const { overall, sectionStats, state, reset, pushToast, bestExam } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedCount = Object.keys(state.unlocked).length;

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <div className="glow glow--hero" aria-hidden="true" />
        <div className="hero__grid" aria-hidden="true" />
        <div className="container">
          <p className="hero-caption" data-stage style={{ '--d': '.05s' } as CSSProperties}>
            Личный кабинет
          </p>
          <h1 className="hero__title" data-stage style={{ '--d': '.15s' } as CSSProperties}>
            Ваш <span className="grad">прогресс</span>
          </h1>
          <p className="hero__sub" data-stage style={{ '--d': '.25s' } as CSSProperties}>
            Отмечайте дисциплины изученными, сдавайте тесты и экзамены — всё сохраняется локально, в вашем браузере.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 18 }}>
        <div className="container">
          <Reveal>
            <ProgressBar pct={overall.studiedPct} label="Общий прогресс программы" num={`${overall.studiedPct}%`} large />
          </Reveal>

          <div className="sec-stats" style={{ marginTop: 18 }}>
            <div className="stat-card"><span className="stat-num">{overall.studied}</span><span className="stat-label">изучено из {TOTAL}</span></div>
            <div className="stat-card"><span className="stat-num">{overall.done}</span><span className="stat-label">освоено</span></div>
            <div className="stat-card"><span className="stat-num">{overall.passed}</span><span className="stat-label">тестов сдано</span></div>
            <div className="stat-card"><span className="stat-num">{overall.exams}<span style={{ opacity: 0.5 }}>/5</span></span><span className="stat-label">экзаменов</span></div>
            <div className="stat-card"><span className="stat-num">{overall.avgScore ?? '—'}{overall.avgScore !== null ? '%' : ''}</span><span className="stat-label">средний балл</span></div>
            <div className="stat-card"><span className="stat-num">{unlockedCount}<span style={{ opacity: 0.5 }}>/{ACHIEVEMENTS.length}</span></span><span className="stat-label">достижений</span></div>
          </div>

          <div style={{ height: 34 }} />

          <Reveal>
            <div className="sec-head">
              <div>
                <p className="sec-kicker">По разделам</p>
                <h2 className="sec-title">Раздел за разделом</h2>
              </div>
            </div>
            <div className="tree">
              {sections.map((s) => {
                const st = sectionStats(s.id);
                const best = bestExam(s.id);
                return (
                  <article className="branch" key={s.id} style={{ '--bc': s.accent } as CSSProperties}>
                    <div className="branch__head">
                      <span className="branch__num">Раздел {s.num}</span>
                      <div className="branch__body">
                        <h3 className="branch__title">{s.title}</h3>
                        <p className="branch__desc">
                          {s.direction} · освоено полностью: {st.done} из {st.total}
                        </p>
                      </div>
                      <div className="branch__meta">
                        <div style={{ minWidth: 170 }}>
                          <ProgressBar pct={st.pct} label={`${st.studied}/${st.total} изучено`} num={`${st.pct}%`} thin />
                        </div>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => go.exam(s.id)}>
                          <Icon name="target" />
                          Экзамен
                          {best ? <span className="year-count">{best.score}/{best.total}</span> : null}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </Reveal>

          <div style={{ height: 34 }} />

          <Reveal>
            <div className="sec-head">
              <div>
                <p className="sec-kicker">Награды</p>
                <h2 className="sec-title">Достижения</h2>
              </div>
              <div className="sec-stats">
                <div className="stat-card"><span className="stat-num">{unlockedCount}</span><span className="stat-label">открыто</span></div>
              </div>
            </div>
            <div className="achvs">
              {ACHIEVEMENTS.map((a) => {
                const at = state.unlocked[a.id];
                const open = !!at;
                return (
                  <div key={a.id} className={`achv${open ? ' is-open' : ' is-locked'}`} style={{ '--ac': open ? a.id === 's5' ? '#F5EDE4' : undefined : undefined } as CSSProperties}>
                    <div className="achv__icon">
                      <Icon name={a.icon} />
                    </div>
                    <div>
                      <b>{a.title}</b>
                      <span>{a.desc}</span>
                      {open && (
                        <span className="achv__date">
                          {new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <div style={{ height: 30 }} />

          <Reveal>
            {confirmReset ? (
              <div className="continue" style={{ background: 'rgba(240,58,46,.08)', borderColor: 'rgba(240,58,46,.4)' }}>
                <div className="continue__ico" style={{ color: 'var(--red)', background: 'rgba(240,58,46,.1)', borderColor: 'rgba(240,58,46,.4)' }}>
                  <Icon name="info" />
                </div>
                <div className="continue__body">
                  <span className="continue__label">Подтверждение</span>
                  <div className="continue__title">Сбросить весь прогресс, оценки и достижения?</div>
                  <span className="continue__path">Действие необратимо — данные хранятся только в этом браузере.</span>
                </div>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => {
                    reset();
                    setConfirmReset(false);
                    pushToast({ tone: 'red', icon: 'refresh', text: 'Прогресс сброшен. Начинаем с чистого листа!' });
                  }}
                >
                  Да, сбросить
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setConfirmReset(false)}>
                  Отмена
                </button>
              </div>
            ) : (
              <div className="continue">
                <div className="continue__ico">
                  <Icon name="chart" />
                </div>
                <div className="continue__body">
                  <span className="continue__label">Управление</span>
                  <div className="continue__title">Прогресс хранится локально — начать заново?</div>
                  <span className="continue__path">Сброс удалит отметки, результаты тестов и экзаменов, достижения.</span>
                </div>
                <button type="button" className="btn btn--danger" onClick={() => setConfirmReset(true)}>
                  <Icon name="refresh" />
                  Сбросить прогресс
                </button>
              </div>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
