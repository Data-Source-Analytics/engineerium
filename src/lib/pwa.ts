'use client';

import { useCallback, useEffect, useState } from 'react';

/* ═══ PWA: кнопка установки и индикатор сети ═══ */

type BIPEvent = Event & { prompt: () => Promise<void> };

let deferred: BIPEvent | null = null;
const subs = new Set<() => void>();
function emit() {
  subs.forEach((f) => f());
}

export function useInstall() {
  const [canInstall, setCanInstall] = useState(false);
  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const onBip = (e: Event) => {
      e.preventDefault();
      deferred = e as BIPEvent;
      emit();
    };
    const onInstalled = () => {
      deferred = null;
      emit();
    };
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('appinstalled', onInstalled);
    const sub = () => setCanInstall(!!deferred && !standalone);
    subs.add(sub);
    sub();
    return () => {
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('appinstalled', onInstalled);
      subs.delete(sub);
    };
  }, []);
  const promptInstall = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    deferred = null;
    emit();
  }, []);
  return { canInstall, promptInstall };
}

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}
