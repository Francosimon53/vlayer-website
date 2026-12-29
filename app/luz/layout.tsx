import { Analytics } from '@vercel/analytics/next';
import { BotIdClient } from 'botid/client';
import { Atkinson_Hyperlegible_Next } from 'next/font/google';

// A typeface drawn to be read by everyone, on a page about words that are covered up.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Arial', 'sans-serif'],
});

export default function LuzLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={atkinson.className}>
      <BotIdClient protect={[{ path: '/api/luz', method: 'POST' }]} />
      {children}
      <Analytics />
    </div>
  );
}
