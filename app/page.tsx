'use client';

import { useEffect } from 'react';
import { ProgressProvider } from '@/src/lib/progress';
import { useRoute, routeKey } from '@/src/lib/router';
import { Nav, Footer } from '@/src/components/Nav';
import { SWRegister } from '@/src/components/SWRegister';
import { Home } from '@/src/components/Home';
import { ProgramView } from '@/src/components/ProgramView';
import { DisciplineView } from '@/src/components/DisciplineView';
import { ExamView } from '@/src/components/ExamView';
import { ProgressView } from '@/src/components/ProgressView';
import { GlossaryView } from '@/src/components/GlossaryView';
import { AboutView } from '@/src/components/AboutView';

/* ═══ SPA: один маршрут, навигация по хешу (полностью офлайн) ═══ */

export default function App() {
  const route = useRoute();

  useEffect(() => {
    /* при смене вида — наверх; дисциплины скроллятся сами */
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [routeKey(route)]);

  return (
    <ProgressProvider>
      <a className="skip" href="#content">
        К содержанию
      </a>
      <Nav route={route} />
      <main id="content">
        {route.view === 'home' && <Home />}
        {route.view === 'program' && <ProgramView section={route.section} />}
        {route.view === 'disc' && <DisciplineView id={route.id} />}
        {route.view === 'exam' && <ExamView section={route.section} />}
        {route.view === 'progress' && <ProgressView />}
        {route.view === 'glossary' && <GlossaryView />}
        {route.view === 'about' && <AboutView />}
      </main>
      <Footer />
      <SWRegister />
    </ProgressProvider>
  );
}
