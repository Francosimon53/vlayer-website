import { CountedLink } from '@/components/CountedLink';
import { ASK_ADDRESS, askForATest } from '@/lib/crash-test-request';

export function AskForATest({ from }: { from: 'crash_test' | 'receptionists' }) {
  return (
    <section id="ask" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="ask-heading">
      <div className="max-w-2xl mx-auto text-center">
        <h2 id="ask-heading" className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          Want to know how yours holds up?
        </h2>
        <p className="text-lg text-gray-600 leading-relaxed">
          Tell us what your software does and where it keeps patient data. We answer with what we
          would test and what we would need from you.
        </p>
        <p className="mt-4 mb-8 text-lg text-gray-900 leading-relaxed">
          The first three tests are <strong>$1,500</strong> each: one fixed price, in exchange for
          publishing the result.
        </p>
        <CountedLink
          href={askForATest('en')}
          counts={{ name: 'ask_test', from }}
          className="inline-block bg-blue-800 text-white px-8 py-3.5 rounded-lg font-medium hover:bg-blue-900 transition-colors text-lg"
        >
          Ask for a test
        </CountedLink>
        <p className="text-gray-600 mt-6 leading-relaxed">
          This opens an email to <span className="select-all font-medium text-gray-900">{ASK_ADDRESS}</span>.
          If nothing opens, write to that address.
        </p>
      </div>
    </section>
  );
}
