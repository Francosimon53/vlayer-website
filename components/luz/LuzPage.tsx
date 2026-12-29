import Link from 'next/link';
import { CountedLink } from '@/components/CountedLink';
import { askForATest } from '@/lib/crash-test-request';
import { COPY } from '@/lib/luz/copy';
import { LEVELS } from '@/lib/luz/rules';
import { PAGES } from '@/lib/luz/share';
import type { Lang } from '@/lib/luz/words';
import { Game } from './Game';
import styles from './luz.module.css';

const link = 'underline decoration-1 underline-offset-4 hover:decoration-2';

export function LuzPage({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const other: Lang = lang === 'en' ? 'es' : 'en';
  return (
    <div lang={lang} className={`${styles.page} min-h-screen`}>
      <header className="mx-auto flex max-w-[72rem] items-center justify-between px-5 pt-4">
        <Link href="/" className="flex min-h-11 items-center text-lg font-bold text-black">
          vlayer
        </Link>
        <Link href={PAGES[other]} lang={other} hrefLang={other} className={`${link} flex min-h-11 items-center`}>
          {t.otherLanguage}
        </Link>
      </header>

      <main className="mx-auto max-w-[72rem] px-5 pb-16">
        <Game lang={lang} />

        <section className="mt-14 grid gap-x-16 gap-y-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 py-2 [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="mt-0.5 text-2xl leading-tight transition-transform group-open:rotate-90">
                ▸
              </span>
              <h2 className="text-2xl leading-tight font-bold text-black">{t.how.title}</h2>
            </summary>
            <p className="text-[var(--quiet)]">{t.how.intro}</p>
            <table className="mt-5 w-full border-collapse text-left leading-snug">
              <thead>
                <tr className="border-b-2 border-black align-bottom">
                  <th scope="col" className="w-1/2 py-2 pr-4 font-bold">
                    {t.how.protection}
                  </th>
                  <th scope="col" className="py-2 font-bold">
                    {t.how.getsPast}
                  </th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((level) => (
                  <tr key={level} className="border-b border-[var(--line)] align-top">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      <span className="block font-bold">{t.receptionists[level].name}</span>
                      {t.how.rows[level].protection}
                    </th>
                    <td className="py-3">{t.how.rows[level].getsPast}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3">
              <CountedLink
                href="/crash-test/ai-receptionists"
                counts={{ name: 'luz_to_vlayer', to: 'receptionists' }}
                className={`${link} inline-flex min-h-11 items-center font-bold`}
              >
                {t.how.study}
              </CountedLink>
            </p>
          </details>

          <div>
            <h2 className="py-2 text-2xl leading-tight font-bold text-black">{t.how.title2}</h2>
            <p className="leading-relaxed">{t.how.body2}</p>
            <p className="mt-2">
              <CountedLink
                href="/crash-test"
                counts={{ name: 'luz_to_vlayer', to: 'result' }}
                className={`${link} inline-flex min-h-11 items-center font-bold`}
              >
                {t.how.link}
              </CountedLink>
            </p>
            <p>
              {/* The page that explains the test is only in English. */}
              <CountedLink
                href={lang === 'en' ? '/crash-test#ask' : askForATest('es')}
                counts={
                  lang === 'en' ? { name: 'luz_to_vlayer', to: 'ask' } : { name: 'ask_test', from: 'luz_es' }
                }
                className={`${link} inline-flex min-h-11 items-center font-bold`}
              >
                {t.how.ask}
              </CountedLink>
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)]">
        <p className="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-x-8 px-5 py-4 text-[var(--quiet)]">
          <span>{t.footer}</span>
          <a href="mailto:hello@vlayer.app" className={`${link} flex min-h-11 items-center`}>
            hello@vlayer.app
          </a>
        </p>
      </footer>
    </div>
  );
}
