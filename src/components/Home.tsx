'use client';

import { useMemo, type CSSProperties } from 'react';
import { sections, TOTAL, TOTAL_MODULES, DIRECTIONS, byId, PROGRAM_TITLE } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import { ProgressBar, Reveal, SectionIcon } from '@/src/components/ui';
import { useProgress } from '@/src/lib/progress';
import { useInstall } from '@/src/lib/pwa';
import { go } from '@/src/lib/router';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

const PRINCIPLES = [
  { c: '#F03A2E', t: 'Материал под рукой', d: 'У каждой дисциплины — конспект: о курсе, темы, термины и результаты обучения.' },
  { c: '#FF7A1C', t: 'Проверяй себя', d: 'Тест из трёх вопросов после каждой дисциплины и экзамен по каждому разделу.' },
  { c: '#FFB020', t: 'Следи за прогрессом', d: 'Статусы, прогресс-бары разделов, достижения и лучшая оценка по тестам.' },
  { c: '#FFD84D', t: 'Работай офлайн', d: 'Установи PWA — и вся программа доступна без сети: в цехе, в дороге, в лаборатории.' }
];

export function Home() {
  const { overall, state, sectionStats } = useProgress();
  const { canInstall, promptInstall } = useInstall();
  const last = state.last ? byId.get(state.last) : undefined;
  const lastSection = last ? sections.find((s) => s.id === last.sectionId) : undefined;

  /* текущая ступень — первый неоконченный раздел */
  const currentStep = useMemo(() => {
    const first = sections.find((s) => sectionStats(s.id).pct < 100);
    return first?.id ?? 's5';
  }, [sectionStats]);

  return (
    <>
      <section className="hero" id="top">
        <div className="glow glow--hero" aria-hidden="true">
          <div className="glow__core" />
        </div>
        <div className="hero__grid" aria-hidden="true" />
        <div className="container">
          <p className="hero-caption" data-stage style={{ '--d': '.05s' } as CSSProperties}>
            Платформа инженерного обучения · УрФУ
          </p>
          <h1 className="hero__title" data-stage style={{ '--d': '.15s' } as CSSProperties}>
            Инженерные решения <span className="grad">для современного производства</span>
          </h1>
          <p className="hero__sub" data-stage style={{ '--d': '.25s' } as CSSProperties}>
            Полная программа из {TOTAL} дисциплин: от черчения и механики — через прокат, оборудование и электропривод —
            к мехатронике, роботам и предиктивной аналитике. Конспекты, глоссарий, тесты и экзамены. Строго, содержательно, офлайн.
          </p>
          <div className="hero__cta" data-stage style={{ '--d': '.35s' } as CSSProperties}>
            {last ? (
              <button type="button" className="btn btn--primary" onClick={() => go.disc(last.id)}>
                <Icon name="play" />
                Продолжить обучение
              </button>
            ) : (
              <a className="btn btn--primary" href="#/program">
                <Icon name="play" />
                Начать обучение
              </a>
            )}
            <a className="btn btn--ghost" href="#/about">
              <Icon name="info" />
              Как устроена платформа
            </a>
            {canInstall && (
              <button type="button" className="btn btn--ghost" onClick={promptInstall}>
                <Icon name="download" />
                Установить приложение
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="stats">
        <div className="container">
          <div className="sec-head reveal">
            <div>
              <p className="sec-kicker">Программа</p>
              <h2 className="sec-title">Одна витрина — весь инжиниринг</h2>
            </div>
            <div className="sec-stats">
              <div className="stat-card"><span className="stat-num">{TOTAL}</span><span className="stat-label">дисциплин</span></div>
              <div className="stat-card"><span className="stat-num">{TOTAL_MODULES}</span><span className="stat-label">модулей</span></div>
              <div className="stat-card"><span className="stat-num">05</span><span className="stat-label">разделов</span></div>
              <div className="stat-card"><span className="stat-num">04</span><span className="stat-label">направления</span></div>
            </div>
          </div>

          {last && (
            <div className="continue reveal" style={{ marginBottom: 24 }}>
              <div className="continue__ico"><Icon name="play" /></div>
              <div className="continue__body">
                <span className="continue__label">Продолжить · {last.num} из {TOTAL}</span>
                <div className="continue__title">{last.title}</div>
                <span className="continue__path">
                  {lastSection ? `${lastSection.short} · ${lastSection.title}` : ''} · {last.moduleId}
                </span>
              </div>
              <button type="button" className="btn btn--primary" onClick={() => go.disc(last.id)}>
                Открыть
                <Icon name="arrow-ur" />
              </button>
            </div>
          )}

          <div className="about-grid">
            <div className="about-text reveal">
              <p>
                «Инженериум» собран вокруг программы <b>«{PROGRAM_TITLE}»</b>: пять разделов ведут от общеинженерной базы к
                цифровому производству. Каждый раздел закреплён за своим направлением подготовки — но все вместе они
                образуют единый путь современного инженера.
              </p>
              <p>
                Внутри каждой дисциплины: <b>о чём курс</b>, <b>что изучаем</b> — шесть ключевых тем, <b>глоссарий</b> из
                пяти терминов, <b>результаты обучения</b> и тест для самопроверки. Изученное отмечается вручную,
                результаты тестов сохраняются автоматически.
              </p>
              <p>
                Завершаете раздел — сдайте <b>экзамен</b>: десять случайных вопросов по всем его дисциплинам.
                Прогресс, достижения и статистика — на одноимённой странице. Глоссарий программы собирает все
                термины в один справочник.
              </p>
            </div>
            <div className="principles reveal">
              {PRINCIPLES.map((p) => (
                <div className="principle" key={p.t} style={{ '--pc': p.c } as CSSProperties}>
                  <i aria-hidden="true" />
                  <div>
                    <b>{p.t}</b>
                    <span>{p.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="sections">
        <div className="glow glow--sec" aria-hidden="true" />
        <div className="container">
          <div className="sec-head reveal">
            <div>
              <p className="sec-kicker">Каталог</p>
              <h2 className="sec-title">Разделы программы</h2>
            </div>
            <div className="sec-stats">
              <div className="stat-card"><span className="stat-num">{overall.studied}</span><span className="stat-label">изучено</span></div>
              <div className="stat-card"><span className="stat-num">{overall.studiedPct}%</span><span className="stat-label">прогресс</span></div>
            </div>
          </div>

          <div className="lib-grid">
            {sections.map((s, i) => {
              const st = sectionStats(s.id);
              return (
                <Reveal
                  className="lib-card"
                  key={s.id}
                  delay={i * 60}
                  as="article"
                  style={{ '--hc': s.accent } as CSSProperties}
                >
                  <div className="lib-card__top">
                    <div className="lib-icon"><SectionIcon id={s.id} /></div>
                    <span className="lib-type">Раздел {s.num}</span>
                  </div>
                  <h3 className="lib-card__title">{s.title}</h3>
                  <p className="lib-card__desc">{s.desc}</p>
                  <ProgressBar pct={st.pct} label={`${st.studied} из ${st.total} изучено`} num={`${st.pct}%`} thin />
                  <a className="lib-card__link" href={`#/program/${s.id}`}>
                    Открыть раздел
                    <Icon name="arrow-ur" />
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="path">
        <div className="container">
          <div className="sec-head reveal">
            <div>
              <p className="sec-kicker">Маршрут</p>
              <h2 className="sec-title">Путь инженера: пять ступеней</h2>
              <p className="sec-sub">
                Программа выстроена как подъём: каждая ступень опирается на предыдущую. Подсвечен ваш текущий раздел —
                {sections.find((s) => s.id === currentStep)?.title.toLowerCase()}.
              </p>
            </div>
          </div>

          <Reveal>
            <div className="stairs-wrap">
              <div className="stairs-scroll">
                <div className="stairs-fade" aria-hidden="true" />
                <ol className="stairs">
                  {sections.map((s, i) => (
                    <li
                      key={s.id}
                      className={`stair${s.id === currentStep ? ' stair--now' : ''}`}
                      style={{ '--i': i, '--yc': s.accent } as CSSProperties}
                    >
                      <div className="stair__tread">
                        <span className="stair__year">{ROMAN[i]}</span>
                        <span className="stair__phase">{s.short}</span>
                      </div>
                      <ul className="stair__list">
                        {s.modules.slice(0, 3).map((m) => (
                          <li key={m.id}>{m.title}</li>
                        ))}
                        {s.modules.length > 3 && <li>+{s.modules.length - 3} модулей</li>}
                      </ul>
                      <a className="stair__go" href={`#/program/${s.id}`}>
                        Раздел {s.num}
                        <Icon name="arrow-ur" />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" id="directions">
        <div className="container">
          <div className="sec-head reveal">
            <div>
              <p className="sec-kicker">Кто учится</p>
              <h2 className="sec-title">Направления подготовки</h2>
            </div>
          </div>
          <div className="dirs reveal">
            {DIRECTIONS.map((d) => (
              <div className="dir" key={d.code}>
                <span className="dir__code">{d.code}</span>
                <span className="dir__name">{d.name}</span>
                <span className="dir__hint">{d.hint}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
