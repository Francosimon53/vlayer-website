import type { Metadata } from 'next';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { ASK_ADDRESS } from '@/lib/crash-test-request';
import { longDate } from '@/lib/crash-tests';
import { atkinson } from '@/lib/fonts';
import { ASK_US, handlings, SHORT, UPDATED } from '@/lib/privacy';
import { H2, LINK, WRAP } from '@/lib/ui';

const TITLE = 'Privacy';
const DESCRIPTION = 'What vlayer knows about you, who else handles it and for how long.';
const URL_HERE = 'https://vlayer.app/privacy';
const EARLIER = 'https://github.com/Francosimon53/vlayer-website/commits/main/lib/privacy.ts';

export const metadata: Metadata = {
  metadataBase: new URL('https://vlayer.app'),
  title: `${TITLE} | vlayer`,
  description: DESCRIPTION,
  alternates: { canonical: URL_HERE },
  openGraph: { title: `${TITLE} | vlayer`, description: DESCRIPTION, type: 'website', url: URL_HERE, siteName: 'vlayer' },
};

const link = `${LINK} text-black`;

export default function PrivacyPage() {
  const [before, after] = ASK_US.split(ASK_ADDRESS);

  return (
    <div className={`${atkinson.className} bg-white text-body`}>
      <Navbar product="crash-test" />
      <main className={`${WRAP} pt-28 pb-20 sm:pt-32`}>
        <header className="max-w-3xl">
          <h1 className="text-5xl leading-none font-extrabold text-black sm:text-6xl">{TITLE}</h1>
          <p className="mt-6 text-xl leading-relaxed text-pretty">
            vlayer tests what an AI gives away about people. Here is what we know about you.
          </p>
          <p className="mt-2 text-quiet">Last updated {longDate(UPDATED)}</p>
          <ul className="mt-8 space-y-2.5 bg-glass px-5 py-5 text-lg leading-relaxed font-bold text-black sm:px-6">
            {SHORT.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </header>

        {handlings(Boolean(process.env.RESEND_API_KEY)).map(({ when, get, who, howLong }) => (
          <section key={when} className="mt-16 max-w-4xl">
            <h2 className={H2}>{when}</h2>
            <dl className="mt-5 border-t-2 border-black">
              {[
                ['What we get', get],
                ['Who else handles it', who],
                ['For how long', howLong],
              ].map(([name, value]) => (
                <div key={name} className="grid gap-x-8 gap-y-1 border-b border-line py-4 text-lg leading-relaxed sm:grid-cols-[11rem_1fr]">
                  <dt className="text-quiet">{name}</dt>
                  <dd className="text-pretty text-black">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <section className="mt-16 max-w-3xl">
          <h2 className={H2}>What you can ask for</h2>
          <p className="mt-4 text-lg leading-relaxed text-pretty">
            {before}
            <a href={`mailto:${ASK_ADDRESS}`} className={link}>
              {ASK_ADDRESS}
            </a>
            {after}
          </p>
        </section>

        <section className="mt-16 max-w-3xl">
          <h2 className={H2}>About this page</h2>
          <p className="mt-4 text-lg leading-relaxed text-pretty">
            It covers vlayer.app, our crash tests and the HIPAA scanner, all run by FPI Enterprises, Inc., in Ave Maria,
            Florida. They are made for companies, not for children. When this page changes, so does the date at the top, and{' '}
            <a href={EARLIER} className={link}>
              every earlier version
            </a>{' '}
            stays public.
          </p>
        </section>
      </main>
      <Footer product="crash-test" />
    </div>
  );
}
