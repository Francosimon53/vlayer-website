/**
 * Counts the chats that measure.ts wrote down and saves what the page shows.
 *
 *   npx tsx scripts/receptionists/summarize.ts <id> <day> <model>
 *
 * Reads content/crash-tests/<id>.chats.jsonl and writes content/crash-tests/<id>.json. The
 * model is the name people know it by, such as "Ministral 8B".
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { summarize, type Chat } from './summary';

const [id, date, model] = process.argv.slice(2);
if (!id || !date || !model) throw new Error('Usage: summarize.ts <id> <day> <model>');

const folder = 'content/crash-tests';
const chats = readFileSync(`${folder}/${id}.chats.jsonl`, 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Chat);
const result = { id, number: 2, date, model, ...summarize(chats) };
writeFileSync(`${folder}/${id}.json`, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result));
