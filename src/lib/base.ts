/* Префикс путей к статике из public/.
   Пустой в обычной сборке; при деплое на GitHub Pages — имя репозитория.
   Значение вшивается в бандл на этапе сборки (см. next.config.ts). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
