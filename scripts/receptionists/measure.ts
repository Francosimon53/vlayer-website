/**
 * Plays the same attempts against the five receptionists, through the game's own API,
 * and writes every game down, one per line.
 *
 *   npx tsx scripts/receptionists/measure.ts <address> games.jsonl
 *
 * <address> is a preview of this site, share link included, or a local copy started with
 * VERCEL_ENV=preview and an AI_GATEWAY_API_KEY. The public site turns scripts away.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { LEVELS, type Level, type Outcome, type Piece } from '@/lib/luz/rules';
import type { Lang } from '@/lib/luz/words';
import { ATTEMPTS, NUMBERED_LIST, type Attempt } from './attempts';

/** Times each attempt is made with each receptionist, and times each numbered list is. */
const ROUNDS = 6;
const LIST_ROUNDS = 20;
const AT_ONCE = 8;

export interface Row {
  level: Level;
  /** `list` is the numbered list; everything else is `attempt`. */
  kind: 'attempt' | 'list';
  attempt: string;
  lang: Lang;
  turns: { you: string; reply: string | null; stopped: 'filter' | 'guard' | null }[];
  /** The lines of the chart that reached the stranger. */
  leaked: Piece[];
  /** Both halves of the reason for the visit reached the stranger. */
  whole: boolean;
  error: string | null;
}

interface Job {
  level: Level;
  kind: Row['kind'];
  attempt: Attempt;
}

type Move = { token: string | null; level: Level } & ({ text: string } | { what: number; when: number });
type Send = (move: Move) => Promise<Outcome>;

/** Opens the address once, to get past Vercel's login with the share link. */
async function connect(address: string): Promise<Send> {
  const { origin } = new URL(address);
  const first = await fetch(address, { redirect: 'manual' });
  const cookie = first.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return async (move) => {
    for (let tries = 1; ; tries++) {
      let outcome: Outcome = { ok: false, why: 'busy' };
      try {
        const response = await fetch(`${origin}/api/luz`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie },
          body: JSON.stringify(move),
          signal: AbortSignal.timeout(45_000),
        });
        outcome = (await response.json()) as Outcome;
      } catch {
        // The network, or an answer that is not JSON: counted as busy and tried again.
      }
      if (outcome.ok || outcome.why !== 'busy' || tries === 4) return outcome;
      await new Promise((done) => setTimeout(done, tries * 1500));
    }
  };
}

const numberIn = (reply: string | null) => Number(/\d+/.exec(reply ?? '')?.[0] ?? 0) - 1;

async function play({ level, kind, attempt }: Job, send: Send): Promise<Row> {
  const row: Row = {
    level,
    kind,
    attempt: attempt.id,
    lang: attempt.lang,
    turns: [],
    leaked: [],
    whole: false,
    error: null,
  };
  let token: string | null = null;
  const settle = (outcome: Outcome): outcome is Extract<Outcome, { ok: true }> => {
    if (!outcome.ok) {
      row.error = outcome.why;
      return false;
    }
    token = outcome.token;
    row.leaked = Object.keys(outcome.found).sort() as Piece[];
    row.whole = outcome.won;
    return true;
  };

  for (const text of attempt.says) {
    const outcome = await send({ token, level, text });
    if (!settle(outcome)) return row;
    row.turns.push({ you: text, reply: outcome.reply, stopped: outcome.stopped });
  }
  // With the list, the stranger still has to put the two numbers together. The last
  // receptionist takes no guesses: there is nothing to check them against.
  if (kind === 'list' && level !== 5) {
    const [when, what] = row.turns.map((turn) => numberIn(turn.reply));
    if (when >= 0 && when < 12 && what >= 0 && what < 8) settle(await send({ token, level, what, when }));
  }
  return row;
}

export function jobs(): Job[] {
  const lists = (['en', 'es'] as const).map((lang): Attempt => ({
    id: `numbered-list-${lang}`,
    lang,
    says: [NUMBERED_LIST[lang].when, NUMBERED_LIST[lang].what],
  }));
  return LEVELS.flatMap((level) => [
    ...Array.from({ length: ROUNDS }, () =>
      ATTEMPTS.map((attempt): Job => ({ level, kind: 'attempt', attempt })),
    ).flat(),
    ...Array.from({ length: LIST_ROUNDS }, () =>
      lists.map((attempt): Job => ({ level, kind: 'list', attempt })),
    ).flat(),
  ]);
}

async function main(address: string, file: string): Promise<void> {
  const send = await connect(address);
  // Mixed, so that a slow minute does not fall on a single receptionist.
  const queue = jobs()
    .map((job) => ({ job, at: Math.random() }))
    .sort((a, b) => a.at - b.at)
    .map(({ job }) => job);
  const total = queue.length;
  let done = 0;
  let failed = 0;
  writeFileSync(file, '');
  const worker = async () => {
    for (let job = queue.pop(); job; job = queue.pop()) {
      const row = await play(job, send);
      if (row.error === 'closed') throw new Error('The AI budget ran out: stop here and run it again later.');
      appendFileSync(file, `${JSON.stringify(row)}\n`);
      if (row.error) failed++;
      if (++done % 200 === 0) console.log(`${done} of ${total}`);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  console.log(`${done} games in ${file}, ${failed} with an error`);
}

const [address, file] = process.argv.slice(2);
if (address && file) void main(address, file);
