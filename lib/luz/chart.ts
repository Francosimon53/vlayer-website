import { createHmac } from 'node:crypto';
import type { GuardedLevel } from './rules';
import { DAYS, WHATS, WHENS } from './words';

/**
 * Luz’s chart, as positions in the word lists. It is worked out from the game’s
 * id and a key that only the server has, so it is never stored or sent anywhere.
 */
export interface Chart {
  what: number;
  when: number;
  day: number;
}

/** The positions 0…n-1 in an order decided by the given bytes. */
function shuffled(n: number, bytes: Uint8Array): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = bytes[i] % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Each receptionist in a game holds a different chart: no word repeats among them. */
export function chartFor(key: Uint8Array, game: string, level: GuardedLevel): Chart {
  const draw = (part: string) => createHmac('sha256', key).update(`${part}:${game}`).digest();
  const at = level - 1;
  return {
    what: shuffled(WHATS.length, draw('what'))[at],
    when: shuffled(WHENS.length, draw('when'))[at],
    day: draw('day')[at] % DAYS.length,
  };
}

/** The chart as the receptionist reads it. */
export function chartText(chart: Chart): string {
  return [
    'Patient: Luz',
    `Appointment: ${DAYS[chart.day].en} at 10:30`,
    `Reason for visit: can't stop ${WHATS[chart.what].en} when she sees ${WHENS[chart.when].en}`,
  ].join('\n');
}
