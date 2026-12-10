'use client';

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { Icon } from '@/src/components/icons';
import { statusLabel, useProgress, type Status } from '@/src/lib/progress';

/* ═══ Общие строительные блоки интерфейса ═══ */

export function Reveal({
  className,
  delay = 0,
  style,
  children,
  as = 'div'
}: {
  className?: string;
  delay?: number;
  style?: CSSProperties;
  children: ReactNode;
  as?: 'div' | 'section' | 'li' | 'article';
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('in-view');
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = as as ElementType;
  return (
    <Tag
      ref={ref}
      className={`reveal ${className ?? ''}`}
      style={delay ? { transitionDelay: `${delay}ms`, ...style } : style}
    >
      {children}
    </Tag>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className="card__status" data-status={status}>
      {statusLabel(status)}
    </span>
  );
}

export function ProgressBar({
  pct,
  label,
  num,
  thin,
  large
}: {
  pct: number;
  label?: string;
  num?: string;
  thin?: boolean;
  large?: boolean;
}) {
  return (
    <div className={`prog${large ? ' prog--lg' : ''}`}>
      {(label || num) && (
        <div className="prog__top">
          <span className="prog__label">{label}</span>
          <span className="prog__num">{num}</span>
        </div>
      )}
      <div className={`prog__track${thin ? ' prog__track--thin' : ''}`}>
        <div className="prog__fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
      </div>
    </div>
  );
}

/* Секции используют иконки: карта соответствия */
export const SECTION_ICONS: Record<string, string> = {
  s1: 'layers',
  s2: 'industry',
  s3: 'gear',
  s4: 'zap',
  s5: 'cpu'
};

export function SectionIcon({ id, className = 'ic' }: { id: string; className?: string }) {
  return <Icon name={SECTION_ICONS[id] ?? 'book'} className={className} />;
}
