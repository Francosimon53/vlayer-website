import { CountedLink } from '@/components/CountedLink';
import { OFFER } from '@/lib/offer';
import { BUTTON, H2, WRAP } from '@/lib/ui';

/** Closes every page about the crash test. The form itself is on the home page. */
export function AskForATest({ from }: { from: 'crash_test' | 'receptionists' | 'who_is_asking' | 'sample_report' }) {
  return (
    <section id="ask" className="scroll-mt-16 bg-glass py-16 sm:py-20 print:hidden" aria-labelledby="ask-heading">
      <div className={WRAP}>
        <h2 id="ask-heading" className={H2}>
          Want to know how yours holds up?
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-body">
          The first {OFFER.first} tests are <strong className="text-black">{OFFER.price}</strong> each: one fixed price, in
          exchange for publishing the result. You get the report in {OFFER.businessDays} business days, and a free retest
          after your fix.
        </p>
        <CountedLink href="/#ask" counts={{ name: 'ask_test', from }} className={`${BUTTON} mt-7`}>
          Ask for a test
        </CountedLink>
      </div>
    </section>
  );
}
