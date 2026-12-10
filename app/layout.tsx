import type { Metadata, Viewport } from 'next';
import { Unbounded, Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import './learn.css';
import { BASE_PATH } from '@/src/lib/base';

const display = Unbounded({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  variable: '--font-unbounded',
  display: 'swap'
});

const body = Manrope({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap'
});

const mono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '700'],
  variable: '--font-jbmono',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Инженериум — платформа инженерного обучения',
  description:
    'Образовательная программа «Инженерные решения для современного производства»: 5 разделов, 28 модулей, 75 дисциплин. Полный курс теории — 450 глав, задача с решением к каждой главе, тесты по темам (3 вопроса на тему), PDF-конспекты для скачивания, глоссарий и экзамены. PWA работает офлайн.',
  applicationName: 'Инженериум',
  manifest: `${BASE_PATH}/manifest.webmanifest`,
  icons: {
    icon: [{ url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' }],
    apple: `${BASE_PATH}/icons/apple-touch-icon.png`
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Инженериум'
  },
  formatDetection: { telephone: false }
};

export const viewport: Viewport = {
  themeColor: '#100C0A',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
