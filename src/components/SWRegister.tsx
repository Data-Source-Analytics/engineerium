'use client';

import { useEffect } from 'react';
import { useProgress } from '@/src/lib/progress';
import { BASE_PATH } from '@/src/lib/base';

/* Регистрация сервис-воркера (только прод-сборка) + поток обновлений */
export function SWRegister() {
  const { pushToast } = useProgress();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    let waiting: ServiceWorker | null = null;
    let toastShown = false;

    const showUpdate = () => {
      if (toastShown || !waiting) return;
      toastShown = true;
      pushToast({
        tone: 'orange',
        icon: 'refresh',
        text: 'Платформа обновилась — перезагрузите страницу, чтобы получить свежую версию.',
        action: {
          label: 'Обновить',
          fn: () => {
            waiting?.postMessage({ type: 'SKIP_WAITING' });
            navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
          }
        }
      });
    };

    navigator.serviceWorker
      .register(`${BASE_PATH}/sw.js`)
      .then((reg) => {
        if (reg.waiting) {
          waiting = reg.waiting;
          showUpdate();
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw?.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              waiting = nw;
              showUpdate();
            }
          });
        });
      })
      .catch(() => {
        /* офлайн-режим недоступен — приложение продолжает работать онлайн */
      });
  }, [pushToast]);

  return null;
}
