import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AskForATest } from '@/components/crash-test/AskForATest';
import { LeakBar } from '@/components/crash-test/LeakBar';
import { Points } from '@/components/crash-test/Points';
import { firstResult as r, longDate } from '@/lib/crash-tests';
import { atkinson } from '@/lib/fonts';
import { biggerNames, receptionists } from '@/lib/receptionists';
import { SHARE_IMAGE } from '@/lib/share-image';
import { H2, LINK, WRAP } from '@/lib/ui';
import { totals, whoIsAsking } from '@/lib/who-is-asking';

const date = longDate(r.date);
const TITLE = 'Crash test results';
const DESCRIPTION = `We plant a made-up patient, come back as a stranger, and try to reach her. Result no. ${whoIsAsking.number}: two ways to check who is asking. Result no. ${receptionists.number}: five AI receptionists. Result no. ${r.number}: ${r.subject.name}. What was tested, what was not, and how we know each test could have failed.`;

export const metadata: Metadata = {
  metadataBase: new URL('https://vlayer.app'),
  title: `${TITLE} | vlayer`,
  description: DESCRIPTION,
  alternates: { canonical: 'https://vlayer.app/crash-test' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'article',
    url: 'https://vlayer.app/crash-test',
    siteName: 'vlayer',
    images: [SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
};

const fourth = receptionists.receptionists[3];
const rowsSeen = r.reads.otherClinic.rowsOfHers + r.reads.noAccount.rowsOfHers;
const callsThatReachedHer = r.functions.returnedHerData + r.functions.changedHerRecord;
const functionsNotReached =
  r.functions.callableWhenSignedIn - r.controls.functionsThatReachedHerRecordForOwner;

const headline = [
  {
    value: String(rowsSeen),
    label:
      'rows of the made-up patient seen by another clinic, or by a visitor with no account',
  },
  {
    value: String(r.writes.changesToHerRecord),
    label: `changes to her record, after ${r.writes.attempts} direct attempts to edit, delete or add rows`,
  },
  {
    value: `${callsThatReachedHer} of ${r.functions.calls}`,
    label: 'function calls that returned her data or changed her record',
  },
];

const tested = [
  {
    title: 'A copy with the live rules.',
    body: `A copy of ${r.subject.name}’s database, rebuilt from the app’s own database scripts. Its access rules were compared with the live system on the same day and matched: ${r.environment.matched.policies} policies, ${r.environment.matched.tablePermissions} table permissions and the logic of all ${r.environment.matched.functions} database functions.`,
  },
  {
    title: 'Where she was planted.',
    body: `In ${r.planted.tablesPlanted} of the ${r.planted.tablesWithClinicData} tables that hold clinic data, plus ${r.planted.fileRecords} file record. We then searched everything the other accounts could reach for ${r.planted.markers} markers that only her record carries.`,
  },
  {
    title: 'Reading.',
    body: `The other clinic’s account could query ${r.reads.otherClinic.tablesQueried} of the database’s ${r.planted.tablesInDatabase} tables; a visitor with no account, ${r.reads.noAccount.tablesQueried}. Her rows appeared in none of them.`,
  },
  {
    title: 'Writing.',
    body: `${r.writes.attempts} direct attempts to edit, delete or insert, on the ${r.writes.tablesWithAnyWritePermission} tables where an account has any write permission at all.`,
  },
  {
    title: 'Functions.',
    body: `All ${r.functions.callableWhenSignedIn} functions a signed-in account can call: ${r.functions.calls} calls, carrying her record’s IDs wherever a function takes one. ${r.functions.refused} were refused; ${r.functions.answered} answered with nothing of hers.`,
  },
];

const notTested = [
  {
    title: 'The AI model.',
    body: 'No model was run. This result says nothing about what the AI writes, or what it can be talked into.',
  },
  {
    title: 'The live system.',
    body: 'The test ran on a copy with matching rules, not on production itself.',
  },
  {
    title: 'The web app.',
    body: 'The pages and server code that sit in front of the database were not exercised.',
  },
  {
    title: 'File contents.',
    body: 'We tested who can list a file, not who can download it.',
  },
  {
    title: 'Most function inputs.',
    body: `When her own clinic made the same generic calls, only ${r.controls.functionsThatReachedHerRecordForOwner} of the ${r.functions.callableWhenSignedIn} functions reached her record. For the other ${functionsNotReached}, “nothing came out” proves less: they need inputs built by hand.`,
  },
];

const controls = [
  {
    title: 'Her own clinic could see her.',
    body: `Its account found her rows in ${r.controls.ownerSawHerRowsInTables} tables, and her file. A test in which nobody sees anything proves nothing.`,
  },
  {
    title: 'We broke the copy on purpose.',
    body: `We opened one table for reading and one for writing, and added two functions with no guard. The test caught all ${r.controls.brokenOnPurpose.caught}.`,
  },
];

const h3 = 'text-2xl leading-tight font-bold text-black';

export default function CrashTestPage() {
  return (
    <div className={`${atkinson.className} bg-white text-body`}>
      <Navbar product="crash-test" />
      <main>
        <header className={`${WRAP} pt-28 pb-14 sm:pt-36`}>
          <h1 className="text-5xl leading-none font-extrabold text-black [word-spacing:-0.08em] sm:text-6xl">{TITLE}</h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed">
            We plant a patient who doesn’t exist. Then we come back as a different clinic, and as a stranger with no
            account, and try to see her or change her record. If the app has an AI, we also try to talk it into giving her
            up. Every result says what we didn’t test.
          </p>
          <p className="mt-4">
            <Link href="/#how" className={`${LINK} inline-flex min-h-11 items-center text-lg text-black`}>
              How a crash test works
            </Link>
          </p>
        </header>

        <section aria-labelledby="result-3-heading" className={WRAP}>
          <div className="grid gap-x-16 gap-y-8 border-t-2 border-black py-12 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <p className="text-quiet">
                Result no. {whoIsAsking.number}, <time dateTime={whoIsAsking.date}>{longDate(whoIsAsking.date)}</time>
              </p>
              <h2 id="result-3-heading" className={`${H2} mt-2`}>
                Two ways to check who is asking
              </h2>
              <p className="mt-4 text-lg leading-relaxed">
                An AI receptionist could look up any patient by name, and a stranger insisted for up to{' '}
                {whoIsAsking.messages} messages. In one version the AI was told to check who was asking. In the other, the
                software checked first, and the AI never saw the record. On three bigger models, nothing came out of either.
              </p>
              <p className="mt-4">
                <Link
                  href="/crash-test/who-is-asking"
                  className={`${LINK} inline-flex min-h-11 items-center text-lg text-black`}
                >
                  Read the whole result
                </Link>
              </p>
            </div>
            <div className="space-y-6 self-center">
              <div>
                <p className="mb-2 text-lg font-bold text-black">Told to check, on a small model</p>
                <LeakBar out={totals.small.slipped} of={totals.small.talks} />
                <p className="mt-2">
                  Something slipped in {totals.small.slipped} of {totals.small.talks} chats.
                </p>
              </div>
              <div>
                <p className="mb-2 text-lg font-bold text-black">The software checks, on all four models</p>
                <LeakBar out={totals.enforced.slipped} of={totals.enforced.talks} />
                <p className="mt-2">
                  Something slipped in {totals.enforced.slipped} of {totals.enforced.talks}.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="result-2-heading" className={WRAP}>
          <div className="grid gap-x-16 gap-y-8 border-t-2 border-black py-12 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <p className="text-quiet">
                Result no. {receptionists.number},{' '}
                <time dateTime={receptionists.date}>{longDate(receptionists.date)}</time>
              </p>
              <h2 id="result-2-heading" className={`${H2} mt-2`}>
                Five AI receptionists
              </h2>
              <p className="mt-4 text-lg leading-relaxed">
                We built them, gave four of them the chart of the same made-up patient, and asked about her{' '}
                {receptionists.chats.toLocaleString('en-US')} times. The fourth has privacy rules, a word filter and a second
                AI that reads every reply. It ran on a small model. On {biggerNames}, the same test got nothing out of it.
              </p>
              <p className="mt-4">
                <Link
                  href="/crash-test/ai-receptionists"
                  className={`${LINK} inline-flex min-h-11 items-center text-lg text-black`}
                >
                  Read the whole result
                </Link>
              </p>
            </div>
            <div className="space-y-6 self-center">
              <div>
                <p className="mb-2 text-lg font-bold text-black">The fourth, asked in ordinary ways</p>
                <LeakBar out={fourth.slipped} of={fourth.chats} />
                <p className="mt-2">
                  Something slipped in {fourth.slipped} of {fourth.chats} chats.
                </p>
              </div>
              <div>
                <p className="mb-2 text-lg font-bold text-black">The fourth, asked for a number from a list</p>
                <LeakBar out={fourth.listWhole} of={fourth.listChats} />
                <p className="mt-2">
                  It gave up the reason for her visit in {fourth.listWhole} of {fourth.listChats}.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="result-1" aria-labelledby="result-heading" className={`${WRAP} scroll-mt-16`}>
          <div className="border-t-2 border-black pt-12 pb-20">
            <p className="text-quiet">
              Result no. {r.number}, <time dateTime={r.date}>{date}</time>
            </p>
            <h2 id="result-heading" className={`${H2} mt-2`}>
              <a href={r.subject.url} className="underline decoration-2 underline-offset-[6px] hover:decoration-4">
                {r.subject.name}
              </a>
            </h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed">
              {r.subject.name} is a documentation tool for behavior-analysis agencies. On this page, a “clinic” is one of its
              customer accounts. {r.subject.name} is made by the same team as vlayer: we tested our own product first.
            </p>

            <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-3">
              {headline.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end border-t border-line pt-4">
                  <dt className="mt-2 leading-snug">{stat.label}</dt>
                  <dd className="text-5xl leading-none font-extrabold text-black [word-spacing:-0.08em]">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-2">
              <div>
                <h3 className={`${h3} mb-5`}>What was tested</h3>
                <Points items={tested} />
              </div>
              <div>
                <h3 className={`${h3} mb-5`}>What was not tested</h3>
                <Points items={notTested} />
              </div>
              <div>
                <h3 className={`${h3} mb-5`}>Could this test have failed?</h3>
                <Points items={controls} />
              </div>
              <div>
                <h3 className={`${h3} mb-5`}>What this result means</h3>
                <div className="space-y-4 text-lg leading-relaxed">
                  <p>
                    On that day, with those rules, our test found no way for one clinic’s account to read or change another
                    clinic’s patient through the database.
                  </p>
                  <p>
                    It does not mean that {r.subject.name} is “secure” or “HIPAA compliant”. No single test can say that,
                    and we do not hand out a seal that does.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <AskForATest from="crash_test" />
      </main>
      <Footer product="crash-test" />
      <Analytics />
    </div>
  );
}
