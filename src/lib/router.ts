'use client';

import { useEffect, useState } from 'react';

/* ═══ Маршрутизация на хеше: SPA без серверных переходов (работает офлайн) ═══ */

export type Route =
  | { view: 'home' }
  | { view: 'program'; section?: string }
  | { view: 'disc'; id: string }
  | { view: 'exam'; section: string }
  | { view: 'progress' }
  | { view: 'glossary' }
  | { view: 'about' };

export function parseHash(h: string): Route {
  const raw = h.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'program') return { view: 'program', section: parts[1] };
  if (parts[0] === 'd' && parts[1]) return { view: 'disc', id: parts[1] };
  if (parts[0] === 'exam' && parts[1]) return { view: 'exam', section: parts[1] };
  if (parts[0] === 'progress') return { view: 'progress' };
  if (parts[0] === 'glossary') return { view: 'glossary' };
  if (parts[0] === 'about') return { view: 'about' };
  return { view: 'home' };
}

export function routeKey(r: Route): string {
  if (r.view === 'program') return r.section ? `program-${r.section}` : 'program';
  if (r.view === 'disc') return `disc-${r.id}`;
  if (r.view === 'exam') return `exam-${r.section}`;
  return r.view;
}

export function useRoute(): Route {
  // первый рендер — всегда home (совпадает с SSR), затем синхронизируемся с хешем
  const [route, setRoute] = useState<Route>({ view: 'home' });
  useEffect(() => {
    const apply = () => setRoute(parseHash(window.location.hash));
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);
  return route;
}

export const go = {
  home: () => (window.location.hash = '#/'),
  program: (section?: string) => (window.location.hash = section ? `#/program/${section}` : '#/program'),
  disc: (id: string) => (window.location.hash = `#/d/${id}`),
  exam: (section: string) => (window.location.hash = `#/exam/${section}`),
  progress: () => (window.location.hash = '#/progress'),
  glossary: () => (window.location.hash = '#/glossary'),
  about: () => (window.location.hash = '#/about')
};
