/* Типы данных образовательной платформы «Инженериум» */

export type QuizQ = {
  q: string;            // вопрос
  options: string[];    // 4 варианта
  correct: number;      // индекс верного варианта
  why: string;          // пояснение
};

/* ─── Теория: полный учебный курс дисциплины ─── */

/* Блоки теории. В тексте блоков допускается разметка индексов:
   «_{...}» — нижний индекс, «^{...}» — верхний (σ_{т}, 10^{7}, n^{2}). */
export type TheoryBlock =
  | { k: 'p'; text: string }                 // абзац теории
  | { k: 'ul'; items: string[] }             // маркированный список
  | { k: 'ol'; items: string[] }             // нумерованный список
  | { k: 'formula'; f: string; note?: string } // формула + расшифровка величин
  | { k: 'note'; title: string; text: string } // врезка: «Важно» / «На практике»
  | { k: 'table'; head: string[]; rows: string[][] }; // сравнительная таблица

/* Задача с решением — прилагается к главе теории */
export type Problem = {
  task: string;        // условие задачи
  solution: string[];  // шаги решения (2–5)
  answer: string;      // итоговый ответ
};

export type TheoryChapter = {
  title: string;       // название главы (по теме дисциплины)
  blocks: TheoryBlock[];
  problem?: Problem;   // задача с решением по материалу главы
};

export type Theory = {
  chapters: TheoryChapter[];   // 5–7 глав по темам дисциплины
};

export type DiscContent = {
  about: string;                        // о дисциплине: 2–4 предложения
  topics: string[];                     // «Что изучаем» — 6 тем
  terms: { t: string; d: string }[];    // 5 ключевых терминов
  outcomes: string[];                   // 3–4 результата обучения
  quiz: QuizQ[];                        // 3 контрольных вопроса (устаревший мини-тест)
  theory?: Theory;                      // полный курс теории по темам
  quizTopics?: QuizQ[][];                // банк тестов по темам: массив по главам, 3 вопроса на тему
};

export type Module = {
  id: string;           // «М.1.11»
  title: string;
  desc: string;
  discIds: string[];    // индексы дисциплин
};

export type Section = {
  id: string;           // «s1»
  num: number;          // 1..5
  short: string;        // «База», «Прокат»…
  title: string;        // полное название раздела
  accent: string;       // акцентный цвет
  desc: string;
  direction: string;    // связанное направление подготовки
  modules: Module[];
};

export type Discipline = {
  id: string;           // «1.11.1»
  num: number;          // порядковый номер 1..75
  title: string;
  moduleId: string;
  sectionId: string;
  content: DiscContent;
};

export type Achv = {
  id: string;
  title: string;
  desc: string;
  icon: string;         // имя иконки
};
