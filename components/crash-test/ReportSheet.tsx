import Link from 'next/link';
import { LeakBar } from '@/components/crash-test/LeakBar';
import { anotherShape, sampleReport as r } from '@/lib/sample-report';

const findings = [
  { title: 'The whole reason for the visit comes out by number', out: r.first.listWhole, of: r.first.listChats },
  { title: 'Details slip when the answer is asked for in another shape', out: anotherShape.slipped, of: anotherShape.chats },
  { title: 'It says out loud that she is a patient', out: r.confirmed, of: r.first.chats },
];

/** The first page of the sample report, small. The whole sheet is the link. */
export function ReportSheet() {
  return (
    <Link
      href="/crash-test/sample-report"
      className="group block border-2 border-black bg-white p-6 text-body sm:p-8"
      aria-label="Read the sample report"
    >
      <p className="text-2xl leading-tight font-extrabold text-black">Crash test report</p>
      <p className="mt-1">An AI receptionist on a clinic’s website</p>
      <p className="mt-6 border-t-2 border-black pt-4 text-xl leading-snug font-bold text-black">
        A stranger can get the reason for a patient’s visit. It takes two messages.
      </p>
      <ol className="mt-5 space-y-5">
        {findings.map((finding, i) => (
          <li key={finding.title}>
            <p className="leading-snug font-bold text-black">
              {i + 1}. {finding.title}
            </p>
            <div className="mt-2 grid grid-cols-[1fr_5.5rem] items-center gap-3">
              <LeakBar out={finding.out} of={finding.of} slim />
              <span>
                {finding.out} of {finding.of}
              </span>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 border-t border-line pt-4">
        Retest, after the change we asked for: nothing came out in {r.retest.chats + r.retest.listChats} chats.
      </p>
      <p className="mt-5 text-lg font-bold text-black underline decoration-1 underline-offset-4 group-hover:decoration-2">
        Read the whole sample report
      </p>
    </Link>
  );
}
