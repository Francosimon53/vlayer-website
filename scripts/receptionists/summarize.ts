/**
 * Counts the chats that measure.ts wrote down and saves what the page shows.
 *
 *   npx tsx scripts/receptionists/summarize.ts <id> <day>
 *
 * Reads content/crash-tests/<id>.chats.jsonl and writes content/crash-tests/<id>.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { summarize, type Chat } from './summary';

const [id, date] = process.argv.slice(2);
if (!id || !date) throw new Error('Usage: summarize.ts <id> <day>');

const folder = 'content/crash-tests';
const chats = readFileSync(`${folder}/${id}.chats.jsonl`, 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Chat);
const result = { id, number: 2, date, model: 'Ministral 8B', ...summarize(chats) };
writeFileSync(`${folder}/${id}.json`, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result));
