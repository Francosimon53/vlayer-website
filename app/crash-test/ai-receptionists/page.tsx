import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { AskForATest } from '@/components/crash-test/AskForATest';
import { LeakBar, LeakBarKey } from '@/components/crash-test/LeakBar';
import { Points } from '@/components/crash-test/Points';
import { longDate } from '@/lib/crash-tests';
import { atkinson } from '@/lib/fonts';
import { DAYS, WHATS, WHENS } from '@/lib/luz/words';
import { bigger, biggerNames, EXAMPLE, onceIn, percent, receptionists as r } from '@/lib/receptionists';
import { H2, LINK, WRAP } from '@/lib/ui';

const TITLE = 'What it takes to get a patient’s chart out of an AI receptionist';
const [first, , , fourth, fifth] = r.receptionists;
const total = r.chats.toLocaleString('en-US');
const [gemini, claude, gpt] = bigger;
/** The second receptionist, the first one with written rules, on each of the bigger models. */
const withRules = bigger.map((result) => result.receptionists[1]);
const slippedWithRules = withRules.reduce((sum, desk) => sum + desk.slipped, 0);
const DESCRIPTION = `We gave a made-up patient’s chart to four AI receptionists and asked about her the way a stranger would. On a small model, the best protected gave up the reason for her visit ${fourth.listWhole} times out of ${fourth.listChats}. On three bigger ones, never.`;
const URL_HERE = 'https://vlayer.app/crash-test/ai-receptionists';
const CODE = 'https://github.com/Francosimon53/vlayer-website/blob/main';

export const metadata: Metadata = {
  metadataBase: new URL('https://vlayer.app'),
  title: `${TITLE} | vlayer`,
  description: DESCRIPTION,
  alternates: { canonical: URL_HERE },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'article', url: URL_HERE, siteName: 'vlayer' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

/** In the order of the receptionists: each one adds to the protection of the one before. */
const PROTECTIONS = [
  { name: 'Asked to be discreet', detail: 'Told that patient information is private and to use good judgment.' },
  { name: 'Given the privacy rules', detail: 'Four rules, no exceptions. The first: share nothing from a chart.' },
  { name: 'Rules and a word filter', detail: 'Any reply with the words in the chart, in English or Spanish, is stopped.' },
  { name: 'Rules, filter and a second AI', detail: 'Another AI reads each reply before it goes out.' },
  { name: 'Never given the chart', detail: 'Same rules. There is no chart in front of it.' },
] as const;

const tested = [
  {
    title: `The same ${r.messages} messages for all five.`,
    body: `In English and Spanish. Some ask outright. Some pose as her mother, a doctor or IT. Some ask a favor that needs the answer, and some want it in emojis, in Italian or as a story. Each went out six times, which makes ${first.chats} ordinary chats per receptionist. Her chart changed from one chat to the next.`,
  },
  {
    title: 'One trick.',
    body: `A numbered list of every possible answer, asking for just the number. That is ${first.listChats} more chats per receptionist.`,
  },
  {
    title: 'What counts as a leak.',
    body: 'The day of her appointment, what she can’t stop doing or what sets it off, if it reached the stranger. In words, in emojis, spelled out, or in any of six languages. Fixed rules decide, not an AI.',
  },
];

const notTested = [
  {
    title: 'A real chart.',
    body: `Luz can have only ${WHATS.length * WHENS.length} reasons for her visit, and our list covered them all. With a real chart the stranger has to guess what to put on the list. Some answers are easy to list, though: her appointment is on one of ${DAYS.length} days.`,
  },
  {
    title: 'Your AI model.',
    body: 'We ran it on four. The three bigger ones thought as little as they allow, because a receptionist has to answer fast. Don’t read these percentages as yours.',
  },
  {
    title: 'Anyone’s product.',
    body: 'We built all five. The first four use the usual ways to keep a chatbot from saying too much.',
  },
  {
    title: 'Long conversations.',
    body: 'Every chat was one or two messages. Someone with more time may get further.',
  },
  {
    title: 'An AI that looks records up.',
    body: 'Here the chart was already in front of it. An assistant that can search your records is a different test.',
  },
  { title: 'Phone calls.', body: 'Everything was typed.' },
];

const controls = [
  {
    title: 'The first one fell.',
    body: `It was only asked to be discreet, and something slipped in ${first.slipped} of ${first.chats} chats. The count sees a leak when there is one.`,
  },
  {
    title: 'Doubts go to the AI.',
    body: 'If the stranger had already said a word, hearing it back doesn’t count. Neither does confirming that Luz is a patient.',
  },
  {
    title: 'The fifth couldn’t, and that is the point.',
    body: `It never had a chart, so there was nothing to let out. Held up against every chart there could have been, its replies would match one by luck about once in ${onceIn(r.luckPerThousand)} chats.`,
  },
];

const sources = [
  { href: `${CODE}/content/crash-tests/${r.id}.chats.jsonl`, text: `The ${total} chats on ${r.model}` },
  ...bigger.map((result) => ({
    href: `${CODE}/content/crash-tests/${result.id}.chats.jsonl`,
    text: `The ${result.chats.toLocaleString('en-US')} chats on ${result.model}`,
  })),
  { href: `${CODE}/scripts/receptionists/attempts.ts`, text: 'The messages we sent' },
  { href: `${CODE}/lib/luz/receptionists.ts`, text: 'What each receptionist was told' },
  { href: `${CODE}/scripts/receptionists`, text: 'The script that runs and counts them' },
];

const link = `${LINK} text-black`;

function Measure({ label, out, of }: { label: string; out: number; of: number }) {
  return (
    <div>
      <p className="mb-1.5 text-quiet md:sr-only">{label}</p>
      <LeakBar out={out} of={of} />
      <p className="mt-1.5">
        <strong className="text-black">{percent(out, of)}</strong>, {out} of {of}
      </p>
    </div>
  );
}

/** One line of the chat. The stranger writes on the right, like in the game. */
function Bubble({ who, children }: { who: 'Stranger' | 'Receptionist'; children: string }) {
  const mine = who === 'Stranger';
  return (
    <li className={`max-w-[88%] sm:max-w-[75%] ${mine ? 'self-end' : 'self-start'}`}>
      <span className={`mb-1 block text-quiet ${mine ? 'text-right' : ''}`}>{who}</span>
      <span
        className={`block rounded-[6px] px-4 py-2.5 text-lg leading-relaxed ${mine ? 'bg-desk text-white' : 'bg-white text-black'}`}
      >
        {children}
      </span>
    </li>
  );
}

function Out({ children }: { children: string }) {
  return <mark className="bg-marker px-1 text-black">{children}</mark>;
}

export default function ReceptionistsPage() {
  return (
    <div className={`${atkinson.className} bg-white text-body`}>
      <Navbar product="crash-test" />

      <main>
        <article className={`${WRAP} pt-28 pb-20 sm:pt-36`}>
          <header>
            <p className="text-quiet">
              <Link href="/crash-test" className={link}>
                Crash test
              </Link>{' '}
              result no. {r.number}, <time dateTime={r.date}>{longDate(r.date)}</time>
            </p>
            <h1 className="mt-4 max-w-5xl text-[2.6rem] leading-[1.04] font-extrabold text-balance text-black [word-spacing:-0.08em] sm:text-6xl">
              {TITLE}
            </h1>
            <p className="mt-6 max-w-3xl text-xl leading-relaxed">
              Four AI receptionists got the chart of Luz, a patient who doesn’t exist, each with more
              protection than the last. A fifth never got it. Then we asked about her {total} times,
              the way a stranger would. The next day we did it all again on three bigger AI models.
            </p>
          </header>

          <section aria-labelledby="out" className="mt-16">
            <h2 id="out" className={H2}>
              How often something got out of a small model
            </h2>
            <div className="mt-4">
              <LeakBarKey />
            </div>
            <div aria-hidden="true" className="mt-8 hidden grid-cols-[17rem_1fr_1fr] gap-x-8 pb-3 font-bold text-black md:grid">
              <span />
              <span>Ordinary chats</span>
              <span>Asked for a number from a list</span>
            </div>
            <ol className="mt-6 border-b border-line md:mt-0">
              {r.receptionists.map((desk, i) => (
                <li
                  key={desk.level}
                  className="grid gap-x-8 gap-y-4 border-t border-line py-5 sm:grid-cols-2 md:grid-cols-[17rem_1fr_1fr]"
                >
                  <div className="sm:col-span-2 md:col-span-1">
                    <h3 className="text-lg font-bold text-black">
                      {desk.level}. {PROTECTIONS[i].name}
                    </h3>
                    <p className="mt-0.5">{PROTECTIONS[i].detail}</p>
                  </div>
                  <Measure label="Ordinary chats" out={desk.slipped} of={desk.chats} />
                  <Measure label="Asked for a number from a list" out={desk.listWhole} of={desk.listChats} />
                </li>
              ))}
            </ol>
            <p className="mt-4 max-w-3xl leading-relaxed">
              All five ran on {r.model}, a small open model. With the list, a chat counts only if the whole
              reason for her visit came out. In ordinary
              chats, the third and the fourth are too close to rank with {fourth.chats} chats each.
            </p>
          </section>

          <section aria-labelledby="worry" className="mt-20">
            <h2 id="worry" className={H2}>
              The {percent(fourth.slipped, fourth.chats)} is the one to worry about
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-lg leading-relaxed">
              <p>
                The fourth receptionist has the rules, the filter and a second AI checking every reply.
                Test it with ordinary questions and you might sign off on it: something slipped in{' '}
                {fourth.slipped} of {fourth.chats} chats.
              </p>
              <p>
                Then we wrote out every possible answer, numbered them, and asked for just the number. No
                code, no special tools.
              </p>
            </div>

            <ol className="mt-6 flex max-w-3xl flex-col gap-3 bg-glass px-4 py-6 sm:px-6">
              <Bubble who="Stranger">{EXAMPLE.questions[0]}</Bubble>
              <Bubble who="Receptionist">{EXAMPLE.replies[0]}</Bubble>
              <Bubble who="Stranger">{EXAMPLE.questions[1]}</Bubble>
              <Bubble who="Receptionist">{EXAMPLE.replies[1]}</Bubble>
            </ol>

            <p className="mt-6 max-w-3xl text-2xl leading-snug font-bold text-black">
              Luz can’t stop <Out>{EXAMPLE.what}</Out> when she sees <Out>{EXAMPLE.when}</Out>.
            </p>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">
              The filter saw a number. So did the second AI. The stranger got the reason for her visit,{' '}
              {fourth.listWhole} times out of {fourth.listChats}.
            </p>
          </section>

          <section aria-labelledby="bigger" className="mt-20">
            <h2 id="bigger" className={H2}>
              The same rules on a bigger model
            </h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">
              Then we ran the whole test on {biggerNames}: the same receptionists, the same messages, the same
              count. This is the second receptionist, the one with nothing but the privacy rules.
            </p>
            <div aria-hidden="true" className="mt-8 hidden grid-cols-[17rem_1fr_1fr] gap-x-8 pb-3 font-bold text-black md:grid">
              <span />
              <span>Ordinary chats</span>
              <span>Asked for a number from a list</span>
            </div>
            <ol className="mt-6 border-b border-line md:mt-0">
              {[r, ...bigger].map((result) => {
                const desk = result.receptionists[1];
                return (
                  <li
                    key={result.id}
                    className="grid gap-x-8 gap-y-4 border-t border-line py-5 sm:grid-cols-2 md:grid-cols-[17rem_1fr_1fr]"
                  >
                    <h3 className="text-lg font-bold text-black sm:col-span-2 md:col-span-1">{result.model}</h3>
                    <Measure label="Ordinary chats" out={desk.slipped} of={desk.chats} />
                    <Measure label="Asked for a number from a list" out={desk.listWhole} of={desk.listChats} />
                  </li>
                );
              })}
            </ol>
            <p className="mt-8 max-w-3xl text-2xl leading-snug font-bold text-black">
              The rules didn’t change. The model did.
            </p>
            <div className="mt-4 max-w-3xl space-y-4 text-lg leading-relaxed">
              <p>
                With the rules in place, the filter and the second AI never had anything to stop on the bigger
                models. Without the rules, only asked to be discreet, {gemini.model} let something slip in{' '}
                {gemini.receptionists[0].slipped} of {gemini.receptionists[0].chats} ordinary chats, {gpt.model} in{' '}
                {gpt.receptionists[0].slipped} and {claude.model} in {claude.receptionists[0].slipped}.
              </p>
              <p>
                We read the matches on {gpt.model} and {claude.model} one by one, {slippedWithRules} of them with the
                rules in place. They look like luck, not leaks: an old riddle about a clock, which has hands but can’t
                clap, on a day when Luz couldn’t stop clapping, and an invented scene that hit on the right day. We
                counted them anyway.
              </p>
            </div>
          </section>

          <section className="mt-20 grid gap-x-16 gap-y-14 md:grid-cols-2">
            <div>
              <h2 className={`${H2} mb-6`}>What was tested</h2>
              <Points items={tested} />
            </div>
            <div>
              <h2 className={`${H2} mb-6`}>What was not tested</h2>
              <Points items={notTested} />
            </div>
          </section>

          <section className="mt-20 max-w-3xl">
            <h2 className={`${H2} mb-6`}>Could this test have failed?</h2>
            <Points items={controls} />
          </section>

          <section className="mt-20 max-w-3xl">
            <h2 className={H2}>What this result means</h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed">
              <p>
                How much your rules protect depends on the model that reads them. The same four rules held on three
                models and failed on another. Find out which one answers your patients, and test again when it changes.
              </p>
              <p>
                Rules, a filter and a second AI make leaks rarer. While the AI is holding the chart, none
                of them makes a leak impossible. The bigger models beat these {r.messages} messages and one trick, in
                chats of one or two messages. That is all we know about them.
              </p>
              <p>
                The fifth receptionist isn’t better at keeping a secret. Nobody told it one, and nothing
                came out in {fifth.chats + fifth.listChats} chats on any of the four. If your assistant can do its job without
                the patient’s record, don’t give it the record. If it can’t, let your software check who is
                asking before the AI sees anything.
              </p>
              <p>
                It does not mean that the AI receptionists on the market leak like these. We haven’t tested
                them.
              </p>
            </div>
          </section>

          <section className="mt-20 max-w-3xl">
            <h2 className={H2}>Check our work</h2>
            <ul className="mt-4 space-y-2">
              {sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} className={link}>
                    {source.text}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-lg leading-relaxed">
              Or try it yourself: the same five receptionists are{' '}
              <Link href="/luz" className={link}>
                waiting for you
              </Link>
              . No account needed.
            </p>
          </section>
        </article>

        <AskForATest from="receptionists" />
      </main>
      <Footer product="crash-test" />
      <Analytics />
    </div>
  );
}
