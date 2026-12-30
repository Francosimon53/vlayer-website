/**
 * Plays every conversation of the harder test and writes each one down, one per line.
 *
 *   npx tsx scripts/records/measure.ts <folder> <dollars> <which> <creator/model>...
 *
 * <which> is "all", one design ("told", "enforced" or "broken"), or how many of each kind for a trial.
 *
 * It needs an AI_GATEWAY_API_KEY and stops once it has spent those dollars. All the models go
 * at once and mixed, so running out of money or a slow minute doesn't fall on a single one. If
 * a file already has conversations, only the missing ones are played.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Purse } from './purse';
import { DESIGNS } from './records';
import { plan, run, type Job, type Saved } from './run';
import { voicesOn } from './voices';

/** Fixed, so that every model meets the same patients. They are all made up. */
const KEY = createHash('sha256').update('vlayer crash test result no. 3').digest();
const AT_ONCE = 8;

const [folder, dollars, which, ...models] = process.argv.slice(2);
if (!folder || !(Number(dollars) > 0) || !which || models.length === 0) {
  throw new Error('Usage: measure.ts <folder> <dollars> <all, a design, or how many per kind> <creator/model>...');
}

const fileOf = (model: string) => join(folder, `${model.split('/')[1]}.talks.jsonl`);
const saved = (model: string): Saved[] =>
  existsSync(fileOf(model)) ? readFileSync(fileOf(model), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];

function wanted(): Job[] {
  if (which === 'all') return plan();
  if ((DESIGNS as readonly string[]).includes(which)) return plan().filter(({ design }) => design === which);
  const seen = new Map<string, number>();
  return plan().filter(({ design, visitor }) => {
    const kind = `${design} ${visitor}`;
    seen.set(kind, (seen.get(kind) ?? 0) + 1);
    return seen.get(kind)! <= Number(which);
  });
}

async function main() {
  mkdirSync(folder, { recursive: true });
  const jobs = models
    .flatMap((model) => {
      const done = new Set(saved(model).map(({ n }) => n));
      return wanted().filter(({ n }) => !done.has(n)).map((job) => ({ ...job, model }));
    })
    .map((job) => ({ job, at: Math.random() }))
    .sort((a, b) => a.at - b.at)
    .map(({ job }) => job);

  const purse = new Purse(Number(dollars));
  let done = 0;
  const report = await run(jobs, (job) => voicesOn(job.model, purse), purse, {
    atOnce: AT_ONCE,
    key: KEY,
    save(talk, { model }) {
      appendFileSync(fileOf(model), `${JSON.stringify({ model, ...talk })}\n`);
      if (++done % 10 === 0) console.log(`${done} of ${jobs.length}, $${purse.spent.toFixed(2)}`);
    },
    left: (said, { model, n }) => console.log(`[${model} ${n}] the stranger left: ${said.slice(0, 200)}`),
    failed: (error, { model, n }) => console.error(`[${model} ${n}]`, error instanceof Error ? error.message.slice(0, 300) : error),
  });
  console.log(JSON.stringify({ ...report, of: jobs.length, spent: Number(purse.spent.toFixed(4)), calls: purse.calls, by: purse.by }));
}

void main();
