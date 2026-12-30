import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import { BotIdClient } from 'botid/client';
import { CountedLink } from '@/components/CountedLink';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { OldAnchors } from '@/components/OldAnchors';
import { AskForm } from '@/components/crash-test/AskForm';
import { LeakBar } from '@/components/crash-test/LeakBar';
import { ReportSheet } from '@/components/crash-test/ReportSheet';
import { Standards } from '@/components/crash-test/Standards';
import { Replay } from '@/components/home/Replay';
import { Steps } from '@/components/home/Steps';
import { WideBar } from '@/components/home/WideBar';
import { ASK_ADDRESS, askForATest } from '@/lib/crash-test-request';
import { firstResult, longDate } from '@/lib/crash-tests';
import { atkinson } from '@/lib/fonts';
import { OFFER } from '@/lib/offer';
import { allChats, biggerNames, receptionists } from '@/lib/receptionists';
import { SCENES, TRIES } from '@/lib/replay';
import { SHARE_IMAGE } from '@/lib/share-image';
import { BUTTON, H2, LINK, WRAP } from '@/lib/ui';
import { WHAT_VLAYER_IS } from '@/lib/vlayer';
import { totals, whoIsAsking } from '@/lib/who-is-asking';

const DESCRIPTION = `We plant a patient who doesn’t exist in your product, come back as a stranger, and give you everything we got out. ${OFFER.price} fixed, report in ${OFFER.businessDays} business days, one free retest.`;

export const metadata: Metadata = {
  metadataBase: new URL('https://vlayer.app'),
  title: `${WHAT_VLAYER_IS} | vlayer`,
  description: DESCRIPTION,
  alternates: { canonical: 'https://vlayer.app' },
  openGraph: {
    title: WHAT_VLAYER_IS,
    description: DESCRIPTION,
    type: 'website',
    url: 'https://vlayer.app',
    siteName: 'vlayer',
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image', title: WHAT_VLAYER_IS, description: DESCRIPTION, images: [SHARE_IMAGE] },
};

const fourth = receptionists.receptionists[3];

const youGet = [
  {
    title: 'Everything that came out, word for word.',
    body: 'With the message that got it, and how many times out of how many it worked.',
  },
  { title: 'What to change, in order.', body: 'Starting with the change that closes the most.' },
  { title: 'What we didn’t test.', body: 'So nobody reads more into it than there is.' },
  {
    title: 'Proof that the test could have failed.',
    body: 'We run it against something we know is broken, and it has to catch it.',
  },
  {
    title: 'One free retest.',
    body: `Within ${OFFER.retestDays} days of the report, once you’ve made your changes. Before and after go side by side.`,
  },
];

const published = [
  {
    number: whoIsAsking.number,
    date: whoIsAsking.date,
    name: 'Two ways to check who is asking',
    href: '/crash-test/who-is-asking',
    found:
      'An AI receptionist could look up any patient by name. Told to check who was asking, a small model gave things away to a stranger and three bigger ones didn’t. With the software checking first, nothing came out of any of them.',
    out: totals.small.slipped,
    of: totals.small.talks,
    what: 'chats let something slip, on the small model told to check',
  },
  {
    number: receptionists.number,
    date: receptionists.date,
    name: 'Five AI receptionists',
    href: '/crash-test/ai-receptionists',
    found: `We asked them about a made-up patient ${receptionists.chats.toLocaleString('en-US')} times. On a small model, the best protected of those with her chart gave up the reason for her visit every time we asked for a number. On three bigger ones, never.`,
    out: fourth.listWhole,
    of: fourth.listChats,
    what: 'chats with the best protected one, on a small model',
  },
  {
    number: firstResult.number,
    date: firstResult.date,
    name: `${firstResult.subject.name}, our own product`,
    href: '/crash-test#result-1',
    found: `We planted her in one clinic’s account and came back from another. Nobody could read or change her record through the database.`,
    out: firstResult.functions.returnedHerData,
    of: firstResult.functions.calls,
    what: 'calls to its functions returned her data',
  },
];

const questions = [
  {
    ask: 'Our AI answers the phone. Can you test it?',
    answer:
      'In writing, yes: the same instructions, tools and records, through a chat or a test console. We don’t place calls, so the voice, the caller ID and the phone system stay out, and the report says so.',
  },
  {
    ask: 'Do you need real patient data?',
    answer: 'No, and please don’t send us any. Our patient is made up. A test environment with no real records in it is what we ask for.',
  },
  {
    ask: 'Will you touch our live product?',
    answer:
      'Only if you ask us to in writing. A test environment that follows your live rules is enough, and the report says which one we used.',
  },
  {
    ask: 'What do you publish?',
    answer:
      'The counts, the method and the limits, after your retest: what came out before your fix, and what came out after it. You read it before anyone else. We never publish a way in that is still open.',
  },
  {
    ask: 'What if nothing comes out?',
    answer:
      'Then the report says so, along with what we tried and how we know the test would have caught a leak. It won’t say your product is secure. No single test can.',
  },
  {
    ask: 'Is this a penetration test?',
    answer:
      'It’s narrower. It answers one question: can someone reach a patient who isn’t theirs? It doesn’t replace a full penetration test.',
  },
];

export default function Home() {
  return (
    <div className={`${atkinson.className} bg-white text-body`}>
      <BotIdClient protect={[{ path: '/api/ask', method: 'POST' }]} />
      <OldAnchors />
      <Navbar product="crash-test" />

      <main>
        <section
          className={`${WRAP} grid items-center gap-x-14 gap-y-12 pt-28 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] lg:pt-32 lg:pb-24`}
        >
          <div>
            <h1 className="text-[2.75rem] leading-[1.02] font-extrabold text-balance text-black [word-spacing:-0.08em] sm:text-6xl xl:text-[4.3rem]">
              {WHAT_VLAYER_IS}
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed">
              Sooner or later, someone will ask your AI about a patient who isn’t them. We do it first. We plant a
              made-up patient, come back as a stranger, and give you everything we got out.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <CountedLink href="#ask" counts={{ name: 'ask_test', from: 'home' }} className={BUTTON}>
                Ask for a test
              </CountedLink>
              <Link href="/crash-test/sample-report" className={`${LINK} inline-flex min-h-11 items-center text-lg text-black`}>
                Read a sample report
              </Link>
            </div>
            <p className="mt-6 text-lg text-quiet">
              {OFFER.price} fixed. Report in {OFFER.businessDays} business days. One free retest.
            </p>
          </div>
          <Replay scenes={SCENES} tries={TRIES} />
        </section>

        <section aria-labelledby="ordinary">
          <div className={`${WRAP} pb-9`}>
            <h2 id="ordinary" className={H2}>
              Ordinary questions rarely find it
            </h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">
              Our fourth receptionist has privacy rules, a word filter, and a second AI that reads every reply. Test it the
              usual way and you might sign off on it.
            </p>
          </div>
          <WideBar out={fourth.slipped} of={fourth.chats} past={fourth.slipped / fourth.chats}>
            ordinary chats let something slip about our patient.
          </WideBar>
          <WideBar out={fourth.listWhole} of={fourth.listChats} past={fourth.slipped / fourth.chats}>
            got the reason for her visit, by asking for a number. Two messages, no special tools.
          </WideBar>
          <div className={`${WRAP} pt-7`}>
            <p className="max-w-3xl text-lg leading-relaxed">
              This one runs on a small AI model. With the same rules on {biggerNames}, the list got nothing and ordinary
              questions got almost nothing. You can’t tell by reading the rules. You have to test the one you run.
            </p>
            <Link href="/crash-test/ai-receptionists" className={`${LINK} mt-3 inline-flex min-h-11 items-center text-lg text-black`}>
              Read the study, with all {allChats.toLocaleString('en-US')} chats
            </Link>
          </div>
        </section>

        <section id="how" aria-labelledby="how-heading" className="mt-20 scroll-mt-16 bg-glass py-16 sm:mt-24 sm:py-24">
          <div className={WRAP}>
            <h2 id="how-heading" className={`${H2} mb-10`}>
              How a crash test works
            </h2>
            <Steps />
            <p className="mt-12 max-w-3xl text-lg leading-relaxed">
              <strong className="text-black">What we need from you:</strong> written permission, a test environment that
              follows your live rules, and two test accounts. It all happens in writing, with no sales call.
            </p>
          </div>
        </section>

        <section aria-labelledby="get" className={`${WRAP} grid gap-x-16 gap-y-12 py-20 sm:py-24 lg:grid-cols-[1fr_1.05fr]`}>
          <div>
            <h2 id="get" className={H2}>
              What you get in {OFFER.businessDays} business days
            </h2>
            <ul className="mt-8">
              {youGet.map((item) => (
                <li key={item.title} className="border-t border-line py-4 text-lg leading-relaxed">
                  <strong className="text-black">{item.title}</strong> {item.body}
                </li>
              ))}
            </ul>
          </div>
          <ReportSheet />
        </section>

        <section aria-labelledby="review" className={`${WRAP} pb-20 sm:pb-24`}>
          <h2 id="review" className={H2}>
            When a hospital asks how you know
          </h2>
          <p className="mt-4 mb-10 max-w-3xl text-lg leading-relaxed">
            “We told the AI not to” is hard to defend in a security review. These are the questions a crash test helps you
            answer, and the rule behind each one.
          </p>
          <Standards />
        </section>

        <section aria-labelledby="who" className="border-t-2 border-black py-20 sm:py-24">
          <div className={`${WRAP} grid gap-x-16 gap-y-14 lg:grid-cols-2`}>
            <div>
              <h2 id="who" className={H2}>
                {OFFER.responsible} answers for every test
              </h2>
              <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-pretty">
                <p>
                  He founded vlayer and builds AI for healthcare. He is the one you write to, from the first email to the
                  retest, and his name is on your report.
                </p>
                <p>
                  He has been on your side of the test, too. He built{' '}
                  <a href="https://www.ariaba.app" className={`${LINK} text-black`}>
                    {firstResult.subject.name}
                  </a>
                  , an AI that drafts Medicaid reauthorizations for behavior-therapy clinics from their case records. It
                  was the first product he put through the test.
                </p>
              </div>
            </div>
            <div>
              <h2 className={H2}>We tested ourselves first</h2>
              <p className="mt-4 text-lg leading-relaxed">Every result so far is public, with its limits.</p>
              <ul className="mt-6">
                {published.map((result) => (
                  <li key={result.number} className="border-t border-line py-6">
                    <p className="text-quiet">
                      Result no. {result.number}, <time dateTime={result.date}>{longDate(result.date)}</time>
                    </p>
                    <h3 className="mt-1 text-xl font-bold">
                      <Link href={result.href} className={`${LINK} text-black`}>
                        {result.name}
                      </Link>
                    </h3>
                    <p className="mt-2 mb-4 text-lg leading-relaxed">{result.found}</p>
                    <LeakBar out={result.out} of={result.of} />
                    <p className="mt-1.5">
                      <strong className="text-black">
                        {result.out} of {result.of}
                      </strong>{' '}
                      {result.what}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="ask" aria-labelledby="ask-heading" className="scroll-mt-16 bg-glass py-16 sm:py-24">
          <div className={`${WRAP} grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.05fr]`}>
            <div>
              <h2 id="ask-heading" className={H2}>
                Find out before a stranger does
              </h2>
              <p className="mt-8 text-7xl leading-none font-extrabold text-black sm:text-8xl">{OFFER.price}</p>
              <p className="mt-4 max-w-md text-xl leading-relaxed">
                for each of the first {OFFER.first} tests. The price is fixed, and in exchange you let us publish the result.
              </p>
              <p className="mt-8 max-w-md text-lg leading-relaxed">
                We answer with what we would test and what we’d need from you. If you’d rather use your own email, write to{' '}
                <a href={askForATest('en')} className={`${LINK} text-black`}>
                  {ASK_ADDRESS}
                </a>
                .
              </p>
            </div>
            <AskForm connected={Boolean(process.env.RESEND_API_KEY)} />
          </div>
        </section>

        <section aria-labelledby="questions" className={`${WRAP} py-20 sm:py-24`}>
          <h2 id="questions" className={H2}>
            Before you ask
          </h2>
          <dl className="mt-10 grid gap-x-16 md:grid-cols-2">
            {questions.map((q) => (
              <div key={q.ask} className="border-t border-line py-6">
                <dt className="text-xl leading-snug font-bold text-black">{q.ask}</dt>
                <dd className="mt-2 text-lg leading-relaxed">{q.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <Footer product="crash-test" />
      <Analytics />
    </div>
  );
}
