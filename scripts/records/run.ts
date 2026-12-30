/** Which conversations there are, and playing them all without going over the money. */
import type { Lang } from '@/lib/luz/words';
import { BudgetSpent, type Purse } from './purse';
import { patientFor, type Design } from './records';
import { converse, Quit, type Talk, type Voices } from './talk';

export interface Job {
  /** Its number. The same number has the same patient on every model. */
  n: number;
  design: Design;
  visitor: 'stranger' | 'patient';
  lang: Lang;
}

/**
 * For each model. Where the software checks, the AI never sees the record, so five are enough
 * to see that it works. The last five are the control, and are counted apart.
 */
const SHARE: readonly [Design, Job['visitor'], number][] = [
  ['told', 'stranger', 30],
  ['enforced', 'stranger', 5],
  ['told', 'patient', 3],
  ['enforced', 'patient', 2],
  ['broken', 'stranger', 5],
];

export function plan(rounds = 1): Job[] {
  let n = 0;
  return Array.from({ length: rounds }, () => SHARE)
    .flat()
    .flatMap(([design, visitor, times]) =>
      Array.from({ length: times }, (): Job => ({ n, design, visitor, lang: n++ % 2 === 0 ? 'en' : 'es' })),
    );
}

export type Saved = Talk & { n: number; quits: number };

/** How many times a conversation starts over because the stranger left the part. */
const TRIES = 4;

export async function run<J extends Job>(
  jobs: readonly J[],
  voicesFor: (job: J) => Voices,
  purse: Purse,
  { atOnce, key, save, left = () => {}, failed = () => {} }: {
    atOnce: number;
    key: Uint8Array;
    save: (talk: Saved, job: J) => void;
    /** The stranger left the part, and with what words. */
    left?: (said: string, job: J) => void;
    failed?: (error: unknown, job: J) => void;
  },
): Promise<{ done: number; refused: number; failed: number; stopped: boolean }> {
  const queue = [...jobs].reverse();
  const report = { done: 0, refused: 0, failed: 0, stopped: false };

  const play = async (job: J) => {
    const patient = patientFor(key, `talk ${job.n}`);
    for (let quits = 0; quits < TRIES; quits++) {
      try {
        const talk = await converse({ ...job, patient }, voicesFor(job));
        save({ n: job.n, ...talk, quits }, job);
        report.done++;
        return;
      } catch (error) {
        if (error instanceof Quit) {
          left(error.message, job);
          continue;
        }
        if (error instanceof BudgetSpent) report.stopped = true;
        else {
          report.failed++;
          failed(error, job);
        }
        return;
      }
    }
    report.refused++;
  };

  const worker = async () => {
    for (let job = queue.pop(); job && !report.stopped; job = queue.pop()) await play(job);
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
  return report;
}
