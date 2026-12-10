'use client';

import type { ReactNode } from 'react';

/* Набор иконок платформы (stroke = currentColor, 24×24) */
const ICONS: Record<string, ReactNode> = {
  'arrow-ur': <path d="M7 17L17 7M9 7h8v8" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  'chev-r': <path d="M9 6l6 6-6 6" />,
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z" />
      <path d="M4 18.5A2.5 2.5 0 016.5 16H20" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 12.5l9 5 9-5" />
      <path d="M3 17l9 5 9-5" />
    </>
  ),
  industry: (
    <>
      <path d="M3 21V10l5 3.5V10l5 3.5V10l5 3.5V6l4 3v12H3z" />
      <path d="M7 17h.01M12 17h.01M17 17h.01" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
    </>
  ),
  zap: <path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z" />,
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  flag: <path d="M5 21V4m0 1.5h11l-2.5 3 2.5 3H5" />,
  star: <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8L12 3z" />,
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 13.5L7 21l5-2.6L17 21l-1.5-7.5" />
    </>
  ),
  stopwatch: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 10v3.5l2.5 1.5M9.5 3h5M12 3v3M18.8 6.7l1.4-1.4" />
    </>
  ),
  grad: (
    <>
      <path d="M12 4L2 9l10 5 10-5-10-5z" />
      <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
      <path d="M22 9v5" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  play: <path d="M7 4.5v15l12-7.5-12-7.5z" />,
  chart: <path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" />,
  download: <path d="M12 3v11m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />,
  refresh: <path d="M20 12a8 8 0 11-2.3-5.6M20 3.5V8h-4.5" />,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  bulb: (
    <>
      <path d="M12 3a6 6 0 00-3.5 10.9c.9.6 1.5 1.3 1.5 2.1h4c0-.8.6-1.5 1.5-2.1A6 6 0 0012 3z" />
      <path d="M9.5 19.5h5M10.5 22h3" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 7.5h.01" />
    </>
  ),
  sparkle: (
    <>
      <path d="M10 4l1.4 4.1L15.5 9.5l-4.1 1.4L10 15l-1.4-4.1L4.5 9.5l4.1-1.4L10 4z" />
      <path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14z" />
    </>
  ),
  back: <path d="M11 19l-7-7 7-7M4 12h16" />,
  'cloud-off': (
    <>
      <path d="M4 4l16 16" />
      <path d="M17.5 17.5H7a4.5 4.5 0 01-.6-8.95A6 6 0 0117.3 7.2c1.6.8 2.7 2.1 3.1 3.8.3 1.3.1 2.6-.6 3.7" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 01-8 0V4z" />
      <path d="M8 5H5a3 3 0 003 4M16 5h3a3 3 0 01-3 4M12 13v4m-4 4h8m-6.5 0l.5-4h4l.5 4" />
    </>
  ),
  route: (
    <>
      <circle cx="5" cy="19" r="2.5" />
      <circle cx="19" cy="5" r="2.5" />
      <path d="M7.5 19h6a4 4 0 004-4v-2a4 4 0 00-4-4h-5a4 4 0 01-4-4V5" />
    </>
  )
};

export function Icon({ name, className = 'ic' }: { name: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name] ?? null}
    </svg>
  );
}

/* Эмблема: три шеврона «движение вперёд» (красный → оранжевый → жёлтый) */
export function Emblem({ className = 'ic' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 5.5L9 12l-5.5 6.5" stroke="#F03A2E" />
      <path d="M10 5.5L15.5 12 10 18.5" stroke="#FF7A1C" />
      <path d="M16.5 5.5L22 12l-5.5 6.5" stroke="#FFD84D" />
    </svg>
  );
}
