'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { sections, disciplines, TOTAL, moduleById } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import { StatusBadge } from '@/src/components/ui';
import { useProgress } from '@/src/lib/progress';
import { go } from '@/src/lib/router';

export function ProgramView({ section }: { section?: string }) {
  const [q, setQ] = useState('');
  const [chip, setChip] = useState<string>(section ?? 'all');
  const { statusOf, sectionStats, bestExam, pushToast } = useProgress();
  const searchRef = useRef<HTMLInputElement>(null);

  /* «/» фокусирует поиск */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => setChip(section ?? 'all'), [section]);

  const norm = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!norm) return null;
    const map = new Set<string>();
    for (const d of disciplines) {
      const hay = [d.title, d.moduleId, ...d.content.topics, ...d.content.terms.map((t) => t.t)]
        .join(' ')
        .toLowerCase();
      if (hay.includes(norm)) map.add(d.id);
    }
    return map;
  }, [norm]);

  /* структура с учётом фильтра: пустые модули и разделы скрываются целиком */
  const filtered = useMemo(() => {
    return sections
      .filter((s) => chip === 'all' || chip === s.id)
      .map((s) => ({
        ...s,
        modules: s.modules
          .map((m) => ({ ...m, ids: m.discIds.filter((id) => !matches || matches.has(id)) }))
          .filter((m) => m.ids.length > 0)
      }))
      .filter((s) => s.modules.length > 0);
  }, [chip, matches]);

  const visibleCount = useMemo(() => {
    return filtered.reduce((n, s) => n + s.modules.reduce((m, mod) => m + mod.ids.length, 0), 0);
  }, [filtered]);

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <div className="glow glow--hero" aria-hidden="true" />
        <div className="hero__grid" aria-hidden="true" />
        <div className="container">
          <p className="hero-caption" data-stage style={{ '--d': '.05s' } as CSSProperties}>
            Каталог · {TOTAL} дисциплин
          </p>
          <h1 className="hero__title" data-stage style={{ '--d': '.15s' } as CSSProperties}>
            Программа <span className="grad">обучения</span>
          </h1>
          <p className="hero__sub" data-stage style={{ '--d': '.25s' } as CSSProperties}>
            Пять разделов, 28 модулей, 75 дисциплин. Ищите по названию, теме или термину; открывайте дисциплину —
            внутри конспект, глоссарий и тест.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 18 }}>
        <div className="container">
          <div className="toolbar">
            <div className="toolbar__row">
              <label className="search">
                <Icon name="search" />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Дисциплина, тема или термин…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label="Поиск по программе"
                />
                <kbd>/</kbd>
                {q && (
                  <button type="button" className="search__clear" aria-label="Очистить поиск" onClick={() => setQ('')}>
                    <Icon name="close" />
                  </button>
                )}
              </label>
              <span className="count" aria-live="polite">
                {matches ? `${visibleCount} из ${TOTAL}` : `${TOTAL} дисциплин`}
              </span>
            </div>
            <div className="toolbar__row">
              <div className="chips" role="tablist" aria-label="Фильтр по разделам">
                <button
                  type="button"
                  className={`chip chip--all${chip === 'all' ? ' is-active' : ''}`}
                  onClick={() => go.program()}
                >
                  <i className="chip-dot" />
                  Все разделы
                </button>
                {sections.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`chip${chip === s.id ? ' is-active' : ''}`}
                    style={{ '--chip-c': s.accent } as CSSProperties}
                    onClick={() => go.program(s.id)}
                  >
                    <i className="chip-dot" />
                    {s.short}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {visibleCount === 0 ? (
            <div className="empty">
              <Icon name="search" />
              <h3>Ничего не найдено</h3>
              <p>Попробуйте другое слово — например, «валки», «привод» или «прокатка».</p>
            </div>
          ) : (
            <div className="tree">
              {filtered.map((s) => {
                const st = sectionStats(s.id);
                const best = bestExam(s.id);
                return (
                  <article className="branch" key={s.id} style={{ '--bc': s.accent } as CSSProperties}>
                    <div className="branch__head">
                      <span className="branch__num">Раздел {s.num}</span>
                      <div className="branch__body">
                        <h2 className="branch__title">{s.title}</h2>
                        <p className="branch__desc">{s.desc}</p>
                      </div>
                      <div className="branch__meta">
                        <div style={{ minWidth: 170 }}>
                          <div className="prog" style={{ '--qc': s.accent } as CSSProperties}>
                            <div className="prog__top">
                              <span className="prog__label">Изучено {st.studied} из {st.total}</span>
                              <span className="prog__num">{st.pct}%</span>
                            </div>
                            <div className="prog__track prog__track--thin">
                              <div className="prog__fill" style={{ width: `${st.pct}%` }} />
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => go.exam(s.id)}
                          title={`Экзамен: 10 вопросов по разделу ${s.num}`}
                        >
                          <Icon name="target" />
                          Экзамен
                          {best && (
                            <span className="year-count" style={{ opacity: 0.75 }}>
                              {best.score}/{best.total}
                            </span>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="branch__rows">
                      {s.modules.map((m) => (
                        <ModuleGroup key={m.id} moduleId={m.id} ids={m.ids} statusOf={statusOf} accent={s.accent} />
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function ModuleGroup({
  moduleId,
  ids,
  statusOf,
  accent
}: {
  moduleId: string;
  ids: string[];
  statusOf: (id: string) => 'new' | 'studied' | 'passed' | 'done';
  accent: string;
}) {
  const [open, setOpen] = useState(true);
  const m = moduleById.get(moduleId);
  if (!m) return null;
  return (
    <div className="branch__group">
      <button
        type="button"
        className={`branch__group-head${open ? ' is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <Icon name="chev-r" className="branch__chev" />
        <span className="branch__gid">{m.id}</span>
        <span className="branch__gtitle">{m.title}</span>
        <span className="branch__gcount">{ids.length} дисциплин</span>
      </button>
      {open && (
        <div className="branch__discs">
          {ids.map((id) => {
            const d = disciplines.find((x) => x.id === id)!;
            return (
              <a className="row" key={id} href={`#/d/${id}`} style={{ '--bc': accent } as CSSProperties}>
                <span className="row__num">
                  <b>{d.num}</b>
                  {d.id}
                </span>
                <span className="row__title">
                  {d.title}
                </span>
                <StatusBadge status={statusOf(id)} />
                <Icon name="arrow-ur" className="row__go" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
