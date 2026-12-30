import { Analytics } from '@vercel/analytics/next';
import { BotIdClient } from 'botid/client';
import { atkinson } from '@/lib/fonts';

export default function LuzLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={atkinson.className}>
      <BotIdClient protect={[{ path: '/api/luz', method: 'POST' }]} />
      {children}
      <Analytics />
    </div>
  );
}
