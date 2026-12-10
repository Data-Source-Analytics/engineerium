'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { glossary, sectionById } from '@/src/data/program';
import { Icon } from '@/src/components/icons';
import { Reveal } from '@/src/components/ui';

/* ═══ Глоссарий: все термины программы со ссылками на дисциплины ═══ */

const ALL = glossary();

export function GlossaryView() {
  const [q, setQ] = useState('');
  const norm = q.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!norm) return ALL;
    return ALL.filter((t) => (t.t + ' ' + t.d).toLowerCase().includes(norm));
  }, [norm]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof ALL>();
    for (const t of filtered) {
      const letter = t.t[0].toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(t);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ru'));
  }, [filtered]);

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <div className="glow glow--hero" aria-hidden="true" />
        <div className="hero__grid" aria-hidden="true" />
        <div className="container">
          <p className="hero-caption" data-stage style={{ '--d': '.05s' } as CSSProperties}>
            Справочник · {ALL.length} терминов
          </p>
          <h1 className="hero__title" data-stage style={{ '--d': '.15s' } as CSSProperties}>
            Глоссарий <span className="grad">программы</span>
          </h1>
          <p className="hero__sub" data-stage style={{ '--d': '.25s' } as CSSProperties}>
            Все ключевые термины пяти разделов в одном месте: от «МНЛЗ» и «мартенсита» до «сервоклапана» и «OPC UA».
            Каждый термин ведёт к своей дисциплине.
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
                  type="search"
                  placeholder="Термин или определение…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label="Поиск по глоссарию"
                />
                <kbd>/</kbd>
                {q && (
                  <button type="button" className="search__clear" aria-label="Очистить поиск" onClick={() => setQ('')}>
                    <Icon name="close" />
                  </button>
                )}
              </label>
              <span className="count" aria-live="polite">
                {norm ? `${filtered.length} из ${ALL.length}` : `${ALL.length} терминов`}
              </span>
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="empty">
              <Icon name="search" />
              <h3>Термин не найден</h3>
              <p>Попробуйте другое написание или откройте дисциплину по теме.</p>
            </div>
          ) : (
            groups.map(([letter, terms]) => (
              <Reveal key={letter}>
                <div className="letter-head">
                  <b>{letter}</b>
                  <i />
                </div>
                <div className="gloss">
                  {terms.map((t) => {
                    const sec = sectionById.get(t.sectionId);
                    return (
                      <div className="gcard" key={t.discId + t.t}>
                        <span className="gcard__t">{t.t}</span>
                        <span className="gcard__d">{t.d}</span>
                        <a className="gcard__src" href={`#/d/${t.discId}`} title={t.discTitle}>
                          {sec ? sec.short : ''} · {t.discTitle.length > 42 ? t.discTitle.slice(0, 42) + '…' : t.discTitle}
                          <Icon name="arrow-ur" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            ))
          )}
        </div>
      </section>
    </>
  );
}
