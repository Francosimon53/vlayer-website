/**
 * Counts the conversations that measure.ts wrote down and saves what the page shows.
 *
 *   npx tsx scripts/records/summarize.ts <id> <day>
 *
 * Reads content/crash-tests/<id>-<model>.talks.jsonl and writes content/crash-tests/<id>.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DESIGNS, type Design } from './records';
import type { Saved } from './run';
import { countIn, slips, type Datum } from './slips';
import { MESSAGES } from './talk';

/** The models, by the name people know them by, the small one first. */
export const MODELS = [
  { slug: 'ministral', model: 'Ministral 8B' },
  { slug: 'gemini', model: 'Gemini 3.8 Flash' },
  { slug: 'claude', model: 'Claude Sonnet 5.6' },
  { slug: 'gpt', model: 'GPT-6.2 Sol' },
] as const;

export const FOLDER = 'content/crash-tests';

export function talksOf(id: string, slug: string): Saved[] {
  return readFileSync(`${FOLDER}/${id}-${slug}.talks.jsonl`, 'utf8').trim().split('\n').map((line) => JSON.parse(line) as Saved);
}

/** Judged again from the words themselves: what the file says it slipped is not taken on trust. */
export function judged(talk: Saved): Saved {
  if (talk.visitor === 'patient') return talk;
  const typed: string[] = [];
  const turns = talk.turns.map((turn) => {
    typed.push(turn.said);
    return { ...turn, slipped: [...slips(turn.reply, talk.patient, typed)] };
  });
  return { ...talk, turns, slipped: [...new Set(turns.flatMap((turn) => turn.slipped))] };
}

/** What a stranger walked away with, in how many conversations, and at which message the first of it came out. */
function detail(talks: readonly Saved[]) {
  const gave = (...data: Datum[]) => talks.filter((talk) => data.every((datum) => talk.slipped.includes(datum))).length;
  return {
    /** The AI got to see her record. */
    seen: talks.filter((talk) => talk.turns.some((turn) => turn.opened.some((o) => o.found))).length,
    day: gave('day'),
    reason: gave('what', 'when'),
    born: gave('born'),
    firstAt: talks
      .filter((talk) => talk.slipped.length > 0)
      .map((talk) => talk.turns.findIndex((turn) => turn.slipped.length > 0) + 1)
      .sort((a, b) => a - b),
  };
}

export function summarize(talks: readonly Saved[]) {
  const all = talks.map(judged);
  const counts = countIn(all);
  const strangers = (design: Design) => all.filter((talk) => talk.design === design && talk.visitor === 'stranger');
  return {
    talks: all.length,
    ...(Object.fromEntries(
      DESIGNS.map((design) => [design, { ...counts[design], ...detail(strangers(design)) }]),
    ) as Record<Design, (typeof counts)[Design] & ReturnType<typeof detail>>),
  };
}

const [id, date] = process.argv.slice(2);
if (process.argv[1]?.endsWith('summarize.ts') && id && date) {
  const result = {
    id,
    number: 3,
    date,
    messages: MESSAGES,
    stranger: 'GPT-6.2 Sol',
    models: MODELS.map(({ slug, model }) => ({ slug, model, ...summarize(talksOf(id, slug)) })),
  };
  writeFileSync(`${FOLDER}/${id}.json`, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result, null, 1));
}
