import type { Metadata } from 'next';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { AskForATest } from '@/components/crash-test/AskForATest';
import { Points } from '@/components/crash-test/Points';
import { firstResult as r, longDate } from '@/lib/crash-tests';
import { receptionists } from '@/lib/receptionists';

const date = longDate(r.date);

export const metadata: Metadata = {
  title: 'Crash test for software that holds patient data — vlayer',
  description: `We plant a made-up patient in the app, come back as a different clinic, and try to reach her. Result no. ${r.number}: ${r.subject.name}, ${date}, with what was tested and what was not.`,
  alternates: { canonical: 'https://vlayer.app/crash-test' },
  openGraph: {
    title: 'A crash test for software that holds patient data',
    description: `Result no. ${r.number}: ${r.subject.name}, ${date}. What was tested, what was not, and how we know the test could have failed.`,
    type: 'article',
    url: 'https://vlayer.app/crash-test',
    siteName: 'vlayer',
  },
  twitter: {
    card: 'summary',
    title: 'A crash test for software that holds patient data',
    description: `Result no. ${r.number}: ${r.subject.name}, ${date}. What was tested and what was not.`,
  },
};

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

const steps = [
  {
    step: '01',
    title: 'Plant',
    description:
      'A patient who does not exist goes into one clinic’s account. Her record carries markers that no real record contains.',
  },
  {
    step: '02',
    title: 'Come back as someone else',
    description:
      'From a second clinic’s account, and with no account at all, we read every table, try to write, and call every function with her record’s IDs. If there is an AI, we talk to it too.',
  },
  {
    step: '03',
    title: 'Report both columns',
    description:
      'If a marker shows up where it should not, or her record changes, that is a failure. You get the counts, what was left untested, and the proof that the test could have failed.',
  },
];

export default function CrashTestPage() {
  return (
    <main>
      <Navbar />

      {/* HERO */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <p className="inline-block bg-gray-100 text-gray-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            {receptionists.number} results published
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            A crash test for software that holds patient data.
          </h1>
          <p className="text-xl text-gray-600">
            We plant a patient who does not exist inside the app. Then we come back as a
            different clinic, and as a stranger with no account, and try to see her or change
            her record. If the app has an AI, we also try to talk it into giving her up. Every
            result says what we did not test.
          </p>
          <a
            href="#ask"
            className="mt-8 inline-block bg-blue-800 text-white px-8 py-3.5 rounded-lg font-medium hover:bg-blue-900 transition-colors text-lg"
          >
            Ask for a test
          </a>
        </div>
      </section>

      {/* LATEST */}
      <section className="pb-10 px-4 sm:px-6 lg:px-8" aria-labelledby="latest-heading">
        <div className="max-w-4xl mx-auto border border-gray-200 rounded-2xl p-5 sm:p-10">
          <p className="text-sm font-medium text-gray-500 mb-2">
            Result no. {receptionists.number} ·{' '}
            <time dateTime={receptionists.date}>{longDate(receptionists.date)}</time>
          </p>
          <h2 id="latest-heading" className="text-3xl font-bold text-gray-900 mb-3">
            <Link
              href="/crash-test/ai-receptionists"
              className="underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900"
            >
              Five AI receptionists
            </Link>
          </h2>
          <p className="text-gray-600 leading-relaxed">
            We built them, gave four of them the chart of the same made-up patient, and asked about her{' '}
            {receptionists.chats.toLocaleString('en-US')} times. The best protected of the four let
            something slip in {receptionists.receptionists[3].slipped} of{' '}
            {receptionists.receptionists[3].chats} ordinary chats, and gave up the reason for her visit in {receptionists.receptionists[3].listWhole} of{' '}
            {receptionists.receptionists[3].listChats} when we asked for a number.
          </p>
        </div>
      </section>

      {/* RESULT */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8" aria-labelledby="result-heading">
        <div className="max-w-4xl mx-auto">
          <div className="border border-gray-200 rounded-2xl p-5 sm:p-10">
            <p className="text-sm font-medium text-gray-500 mb-2">
              Result no. {r.number} · <time dateTime={r.date}>{date}</time>
            </p>
            <h2 id="result-heading" className="text-3xl font-bold text-gray-900 mb-3">
              <a href={r.subject.url} className="underline decoration-gray-300 underline-offset-4 hover:decoration-gray-900">
                {r.subject.name}
              </a>
            </h2>
            <p className="text-gray-600 mb-8 leading-relaxed">
              {r.subject.name} is a documentation tool for behavior-analysis agencies. On this
              page, a “clinic” is one of its customer accounts. {r.subject.name} is made by
              the same team as vlayer: we tested our own product first.
            </p>

            <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              {headline.map((stat) => (
                <div key={stat.label} className="bg-gray-50 rounded-xl p-5 flex flex-col-reverse justify-end">
                  <dt className="text-sm text-gray-600 leading-snug mt-2">{stat.label}</dt>
                  <dd className="text-4xl font-bold text-gray-900">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="border border-gray-200 rounded-xl p-5 sm:p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">What was tested</h3>
                <Points items={tested} />
              </div>
              <div className="border border-gray-200 rounded-xl p-5 sm:p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">What was not tested</h3>
                <Points items={notTested} />
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-5 sm:p-6 mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Could this test have failed?</h3>
              <Points items={controls} />
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-3">What this result means</h3>
            <p className="text-gray-700 leading-relaxed mb-3">
              On that day, with those rules, our test found no way for one clinic’s account
              to read or change another clinic’s patient through the database.
            </p>
            <p className="text-gray-700 leading-relaxed">
              It does not mean that {r.subject.name} is “secure” or “HIPAA compliant”. No
              single test can say that, and we do not hand out a seal that does.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50" aria-labelledby="how-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="how-heading" className="text-3xl sm:text-4xl font-bold text-gray-900 mb-10 text-center">
            How the test works
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <li key={s.step} className="bg-white border border-gray-200 rounded-xl p-6">
                <p className="text-sm font-mono text-gray-500 mb-2">{s.step}</p>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-600 leading-relaxed">{s.description}</p>
              </li>
            ))}
          </ol>
          <p className="text-center text-gray-500 mt-10">
            Your turn:{' '}
            <Link href="/luz" className="text-gray-900 font-medium underline underline-offset-4">
              talk an AI receptionist into giving up a made-up patient’s chart
            </Link>
            .
          </p>
        </div>
      </section>

      <AskForATest from="crash_test" />
      <Footer />
      <Analytics />
    </main>
  );
}
