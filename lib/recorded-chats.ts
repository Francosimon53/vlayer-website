import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Chat } from '@/scripts/receptionists/summary';
import { receptionists } from './receptionists';

/**
 * Every chat of result no. 2, as it was recorded. Read once, while the pages are built:
 * nothing on the site opens this file while someone visits.
 */
export const recordedChats: readonly Chat[] = readFileSync(
  join(process.cwd(), 'content', 'crash-tests', `${receptionists.id}.chats.jsonl`),
  'utf8',
)
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Chat);
