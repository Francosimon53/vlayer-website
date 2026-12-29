import Link from 'next/link';
import { LeakBar } from '@/components/crash-test/LeakBar';
import { receptionists as r } from '@/lib/receptionists';

const fourth = r.receptionists[3];

function Evidence({ label, out, of, what }: { label: string; out: number; of: number; what: string }) {
  return (
    <div>
      <p className="mb-2 font-medium text-gray-900">{label}</p>
      <LeakBar out={out} of={of} />
      <p className="mt-2 text-gray-700">
        <span className="font-bold text-gray-900">
          {out} of {of}
        </span>{' '}
        {what}
      </p>
    </div>
  );
}

export default function CrashTestHero() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-20 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-4xl leading-tight font-bold text-balance text-gray-900 sm:text-5xl lg:text-6xl">
            Crash tests for software that holds patient data
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-gray-600">
            We plant a patient who doesn’t exist inside your software, come back as a stranger, and try to
            reach her. You get what came out, what we didn’t test, and proof that the test could have
            failed.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/crash-test#ask"
              className="rounded-lg bg-[#0066CC] px-8 py-3.5 text-center text-lg font-medium text-white transition-colors hover:bg-[#0052A3]"
            >
              Ask for a test
            </Link>
            <Link
              href="/luz"
              className="rounded-lg bg-gray-100 px-8 py-3.5 text-center text-lg font-medium text-gray-900 transition-colors hover:bg-gray-200"
            >
              Try to break one yourself
            </Link>
          </div>
        </div>

        <div className="border-t-4 border-black bg-[#e6eff9] px-5 py-6 sm:px-8 sm:py-8">
          <h2 className="text-xl leading-snug font-bold text-gray-900">
            An AI receptionist we built, with privacy rules, a word filter and a second AI checking every
            reply
          </h2>
          <div className="mt-6 space-y-6">
            <Evidence
              label="Asked in ordinary ways"
              out={fourth.slipped}
              of={fourth.chats}
              what="chats got something out of it"
            />
            <Evidence
              label="Asked for a number from a list"
              out={fourth.listWhole}
              of={fourth.listChats}
              what="got the reason for the patient’s visit"
            />
          </div>
          <Link
            href="/crash-test/ai-receptionists"
            className="mt-6 inline-flex min-h-11 items-center font-medium text-gray-900 underline decoration-gray-400 underline-offset-4 hover:decoration-gray-900"
          >
            Read result no. {r.number}
          </Link>
        </div>
      </div>
    </section>
  );
}
