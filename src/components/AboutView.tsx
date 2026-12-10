'use client';

import { type CSSProperties } from 'react';
import { PROGRAM_TITLE, DIRECTIONS, TOTAL, TOTAL_MODULES } from '@/src/data/program';
import { Icon, Emblem } from '@/src/components/icons';
import { Reveal } from '@/src/components/ui';
import { useInstall } from '@/src/lib/pwa';

/* ═══ О платформе: как учиться, программа, установка PWA ═══ */

const HOWTO = [
  {
    n: '01',
    t: 'Изучайте дисциплины',
    d: 'Каждая из 75 дисциплин — это конспект: о чём курс, шесть тем, пять терминов и результаты обучения. Отмечайте изученное кнопкой на странице дисциплины.'
  },
  {
    n: '02',
    t: 'Проверяйте себя',
    d: 'Тест из трёх вопросов после каждой дисциплины с разбором каждого ответа. Итог 70 % и выше зачитывается как «тест сдан».'
  },
  {
    n: '03',
    t: 'Сдавайте экзамены',
    d: 'В конце каждого раздела — экзамен: десять случайных вопросов по всем его дисциплинам. Пересдача собирает новый вариант.'
  },
  {
    n: '04',
    t: 'Следите за ростом',
    d: 'Страница «Прогресс» показывает общую готовность, готовность по разделам и десять достижений — от «Первого шага» до «Инженера полного цикла».'
  }
];

export function AboutView() {
  const { canInstall, promptInstall } = useInstall();

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <div className="glow glow--hero" aria-hidden="true">
          <div className="glow__core" />
        </div>
        <div className="hero__grid" aria-hidden="true" />
        <div className="container">
          <p className="hero-caption" data-stage style={{ '--d': '.05s' } as CSSProperties}>
            О платформе
          </p>
          <h1 className="hero__title" data-stage style={{ '--d': '.15s' } as CSSProperties}>
            Строгая система, <span className="grad">живой огонь</span>
          </h1>
          <p className="hero__sub" data-stage style={{ '--d': '.25s' } as CSSProperties}>
            «Инженериум» — цифровая оболочка образовательной программы «{PROGRAM_TITLE}». Платформа бережно переносит
            университетский курс в карман: конспекты, глоссарий, тесты, экзамены и прогресс — со строгим дизайном и без
            привязки к сети.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 18 }}>
        <div className="container">
          <div className="about-grid">
            <div className="about-text">
              <Reveal>
                <h2 className="pd-h" style={{ marginTop: 8 }}>Содержание без воды</h2>
                <p>
                  В основе — программа из <b>{TOTAL} дисциплин</b>, собранных в <b>{TOTAL_MODULES} модулей</b> и пять
                  разделов. Разделы ведут от общеинженерной базы через прокатное производство и оборудование к
                  электротехническим системам и мехатронике.
                </p>
                <p>
                  Материал каждой дисциплины написан конспективно и по делу: что за курс, что именно изучают, какими
                  терминами говорит инженер и что вы должны уметь в результате. Тесты проверяют главное, а не мелочи.
                </p>
                <p>
                  Прогресс, достижения и оценки хранятся <b>локально в вашем браузере</b>: ни регистрация, ни персональные
                  данные платформе не нужны.
                </p>
              </Reveal>

              <Reveal>
                <h2 className="pd-h" style={{ marginTop: 34 }}>Направления подготовки</h2>
                <div className="dirs" style={{ marginTop: 4 }}>
                  {DIRECTIONS.map((d) => (
                    <div className="dir" key={d.code}>
                      <span className="dir__code">{d.code}</span>
                      <span className="dir__name">{d.name}</span>
                      <span className="dir__hint">{d.hint}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="principles">
              {HOWTO.map((h) => (
                <Reveal className="principle" key={h.n}>
                  <i aria-hidden="true" style={{ background: 'linear-gradient(180deg,var(--red),var(--yellow))' }} />
                  <div>
                    <b>
                      <span style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>{h.n}</span> · {h.t}
                    </b>
                    <span>{h.d}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal>
            <div className="sec-head" style={{ marginTop: 46 }}>
              <div>
                <p className="sec-kicker">PWA</p>
                <h2 className="sec-title">Установите — и работайте офлайн</h2>
              </div>
            </div>
            <div className="pwa-grid">
              <div className="pwa-card">
                <Icon name="download" />
                <b>Установка за минуту</b>
                <p>
                  {canInstall
                    ? 'Ваш браузер поддерживает установку — нажмите кнопку ниже, и «Инженериум» появится как отдельное приложение.'
                    : 'На компьютере: значок установки в адресной строке Chrome или Edge. На Android: «Установить приложение» в меню браузера. На iPhone: Safari → «Поделиться» → «На экран “Домой”».'}
                </p>
                {canInstall && (
                  <button
                    type="button"
                    className="btn btn--primary"
                    style={{ marginTop: 4, alignSelf: 'flex-start' }}
                    onClick={promptInstall}
                  >
                    <Icon name="download" />
                    Установить приложение
                  </button>
                )}
              </div>
              <div className="pwa-card">
                <Icon name="cloud-off" />
                <b>Полностью офлайн</b>
                <p>
                  После первой загрузки весь материал — все 75 дисциплин, глоссарий и тесты — доступен без сети. Программа
                  всегда с вами: в цехе, в электричке, в лаборатории.
                </p>
              </div>
              <div className="pwa-card">
                <Icon name="refresh" />
                <b>Молчаливые обновления</b>
                <p>
                  Когда выходит новая версия, платформа тихо обновится в фоне и однажды предложит перезагрузку одной
                  кнопкой. Ваш прогресс при этом сохраняется.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="continue" style={{ marginTop: 40 }}>
              <div className="continue__ico"><Emblem className="ic" /></div>
              <div className="continue__body">
                <span className="continue__label">Начать сейчас</span>
                <div className="continue__title">С первой дисциплины — «Инженерная и компьютерная графика»</div>
                <span className="continue__path">Раздел 1 · База · М.1.11</span>
              </div>
              <a className="btn btn--primary" href="#/d/1.11.1">
                Открыть дисциплину
                <Icon name="arrow-ur" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
