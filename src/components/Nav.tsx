'use client';

import { useEffect, useState } from 'react';
import { Emblem, Icon } from '@/src/components/icons';
import { useInstall, useOnline } from '@/src/lib/pwa';
import { useProgress } from '@/src/lib/progress';
import { go, type Route } from '@/src/lib/router';

const LINKS: { label: string; hash: string; match: (r: Route) => boolean }[] = [
  { label: 'Обзор', hash: '#/', match: (r) => r.view === 'home' },
  { label: 'Программа', hash: '#/program', match: (r) => r.view === 'program' || r.view === 'disc' || r.view === 'exam' },
  { label: 'Прогресс', hash: '#/progress', match: (r) => r.view === 'progress' },
  { label: 'Глоссарий', hash: '#/glossary', match: (r) => r.view === 'glossary' },
  { label: 'О платформе', hash: '#/about', match: (r) => r.view === 'about' }
];

export function Nav({ route }: { route: Route }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { canInstall, promptInstall } = useInstall();
  const online = useOnline();
  const { pushToast } = useProgress();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [route]);

  useEffect(() => {
    if (!online) {
      pushToast({
        tone: 'orange',
        icon: 'cloud-off',
        text: 'Нет сети — не беда: платформа работает офлайн, весь материал доступен.'
      });
    }
  }, [online, pushToast]);

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}`} id="siteNav">
        <div className="container nav__in">
          <a className="brand" href="#/" aria-label="Инженериум — на главную">
            <Emblem />
            <span className="brand__name">Инженериум</span>
          </a>

          <nav className="nav__links" aria-label="Разделы платформы">
            {LINKS.map((l) => (
              <a key={l.hash} href={l.hash} className={l.match(route) ? 'is-active' : ''} aria-current={l.match(route) ? 'page' : undefined}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="nav__tools">
            {!online && (
              <span className="offline-pill is-on" title="Нет сети: платформа работает офлайн">
                <i className="dot" />
                Офлайн
              </span>
            )}
            {canInstall && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={promptInstall} title="Установить приложение">
                <Icon name="download" />
                Установить
              </button>
            )}
            <button
              type="button"
              className="burger"
              id="burger"
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={open}
              aria-controls="navMenu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="burger__box" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <nav className={`nav__menu${open ? ' open' : ''}`} id="navMenu" aria-label="Разделы платформы (мобильное меню)">
        {LINKS.map((l) => (
          <a key={l.hash} href={l.hash} className={l.match(route) ? 'is-active' : ''} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        {canInstall && (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              promptInstall();
            }}
          >
            Установить приложение
          </a>
        )}
      </nav>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__in">
        <div className="footer__brand">
          <Emblem />
          <span className="brand__name">Инженериум</span>
        </div>
        <p className="footer__copy">
          Образовательная программа «Инженерные решения для современного производства» · УрФУ
          <br />
          Платформа работает офлайн · Прогресс хранится в вашем браузере
        </p>
        <div className="footer__links">
          <a href="#/program">Программа</a>
          <a href="#/progress">Прогресс</a>
          <a href="#/glossary">Глоссарий</a>
          <a href="#/about">О платформе</a>
        </div>
      </div>
    </footer>
  );
}
