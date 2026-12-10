'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import type { QuizQ } from '@/src/data/types';
import { Icon } from '@/src/components/icons';

/* ═══ Тест: пошаговые вопросы с мгновенной обратной связью ═══ */

const KEYS = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];

export function Quiz({
  questions,
  accent,
  onFinish,
  source = true,
  label
}: {
  questions: QuizQ[];
  accent?: string;
  onFinish?: (score: number, total: number) => void;
  source?: boolean;
  label?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const q = questions[idx];
  const total = questions.length;
  const score = answers.reduce((n, a, i) => n + (a === questions[i].correct ? 1 : 0), 0);

  const restart = () => {
    setIdx(0);
    setPicked(null);
    setAnswers([]);
    setDone(false);
  };

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => {
      const next = [...a];
      next[idx] = i;
      return next;
    });
  };

  const next = () => {
    if (picked === null) return;
    if (idx + 1 < total) {
      setIdx(idx + 1);
      setPicked(null);
    } else {
      setDone(true);
      onFinish?.(score, total);
    }
  };

  if (done) {
    const pct = Math.round((score / total) * 100);
    const verdict =
      pct === 100 ? 'Идеально!' : pct >= 70 ? 'Тест сдан' : pct >= 40 ? 'Почти — повторите материал' : 'Стоит вернуться к конспекту';
    return (
      <div className="quiz__result">
        <span className="quiz__score">
          {score}/{total}
        </span>
        <span className="quiz__verdict">{verdict}</span>
        <p>
          {pct >= 70
            ? 'Результат зачтён и сохранён в вашем прогрессе. Итог по тесту — не менее 70 %.'
            : 'Для зачёта нужно не менее 70 %. Перечитайте темы и термины — и попробуйте снова.'}
        </p>
        <button type="button" className="btn btn--ghost" onClick={restart}>
          <Icon name="refresh" />
          Пройти ещё раз
        </button>
      </div>
    );
  }

  const answered = picked !== null;
  const correct = q.correct;
  return (
    <div className="quiz" style={{ '--qc': accent } as CSSProperties}>
      <div className="quiz__bar" aria-label={`Вопрос ${idx + 1} из ${total}`}>
        {questions.map((_, i) => (
          <span key={i} className={`quiz__dot${i < idx ? ' is-done' : ''}${i === idx ? ' is-current' : ''}`}>
            <i />
          </span>
        ))}
        <span className="quiz__step">
          {idx + 1} / {total}
        </span>
      </div>

      <div className="quiz__q">
        <h3 className="quiz__qt">{q.q}</h3>
        <div className="quiz__opts" role="listbox" aria-label="Варианты ответа">
          {q.options.map((o, i) => {
            const cls = ['opt'];
            if (!answered) {
              /* до ответа — ничего */
            } else if (i === correct) cls.push('is-correct');
            else if (i === picked) cls.push('is-wrong');
            return (
              <button type="button" key={i} className={cls.join(' ')} disabled={answered} onClick={() => pick(i)}>
                <span className="opt__key">{KEYS[i]}</span>
                <span>{o}</span>
                {answered && i === correct && <Icon name="check" className="opt__mark" />}
                {answered && i === picked && i !== correct && <Icon name="close" className="opt__mark" />}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className={`quiz__why quiz__why--${picked === correct ? 'ok' : 'bad'}`}>
            <Icon name={picked === correct ? 'check' : 'info'} />
            <p>
              <b>{picked === correct ? 'Верно. ' : 'Правильный ответ: ' + KEYS[correct] + '. '}</b>
              {q.why}
            </p>
          </div>
        )}

        <div className="quiz__nav">
          <button type="button" className="btn btn--primary" onClick={next} disabled={!answered}>
            {idx + 1 < total ? 'Следующий вопрос' : 'Завершить тест'}
            <Icon name="arrow-ur" />
          </button>
          {source && <span className="quiz__note">{label ?? 'Итог сохраняется в прогрессе'}</span>}
        </div>
      </div>
    </div>
  );
}
