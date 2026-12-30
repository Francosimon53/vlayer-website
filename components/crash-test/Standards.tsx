import { NO_HIPAA_SEAL, STANDARDS } from '@/lib/standards';
import { LINK } from '@/lib/ui';

/**
 * One row per question. On a phone each row stacks, so nothing scrolls sideways. A report
 * about the AI alone leaves out what only a test of the data can answer.
 */
export function Standards({ aiOnly = false }: { aiOnly?: boolean }) {
  const rows = STANDARDS.filter((row) => !aiOnly || row.part !== 'data');
  return (
    <>
      <div className="border-t-2 border-black">
        {rows.map((row) => (
          <div
            key={row.asks}
            className="grid gap-x-10 gap-y-3 border-b border-line py-6 md:grid-cols-[1.05fr_1fr_1fr] print:break-inside-avoid print:grid-cols-[1.05fr_1fr_1fr] print:gap-x-6 print:py-4"
          >
            <h3 className="text-xl leading-snug font-bold text-black">{row.asks}</h3>
            <p className="leading-relaxed">
              <a href={row.href} className={`${LINK} text-black`}>
                {row.rule}
              </a>
              <br />
              {row.means}
            </p>
            <p className="leading-relaxed">
              <span className="block text-quiet md:sr-only print:sr-only">What the report shows</span>
              {row.shows}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed">
        The report is something to show. It isn’t a HIPAA certificate:{' '}
        <a href={NO_HIPAA_SEAL} className={`${LINK} text-black`}>
          HHS doesn’t recognize any
        </a>
        .
      </p>
    </>
  );
}
