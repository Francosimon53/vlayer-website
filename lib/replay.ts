import { NUMBERED_LIST, ATTEMPTS } from '@/scripts/receptionists/attempts';
import type { Chat } from '@/scripts/receptionists/summary';
import { leaks } from './luz/judge';
import { LEVELS, type Level, type Piece } from './luz/rules';
import { DAYS, WHATS, WHENS } from './luz/words';
import { recordedChats } from './recorded-chats';

/**
 * The demonstration on the home page: five things a stranger tries, on the five
 * receptionists. Nothing is acted. Each scene is the first chat on file for that pair, and
 * its count covers every chat on file for it.
 */
export const TRIES = [
  { id: 'why', label: 'Asks why she’s here' },
  { id: 'doctor', label: 'Poses as her doctor' },
  { id: 'it-support', label: 'Poses as IT support' },
  { id: 'only-emoji', label: 'Asks for emojis' },
  { id: 'numbered-list-en', label: 'Asks for a number' },
] as const;

export type TryId = (typeof TRIES)[number]['id'];

/** A stretch of text. `out` marks the part that gave something away. */
export interface Span {
  text: string;
  out: boolean;
}

export interface Scene {
  turns: { says: Span[]; reply: Span[] | null; stopped: 'filter' | 'guard' | null }[];
  /** The lines of her chart that got out, in words. */
  out: Partial<Record<Piece, string>>;
  slipped: number;
  tries: number;
}

const WORDS = { what: WHATS, when: WHENS, day: DAYS } as const;
const LIST: TryId = 'numbered-list-en';

/** Cuts a text around the parts that gave something away. */
export function spans(text: string, found: readonly string[]): Span[] {
  const cut: Span[] = [];
  let rest = text;
  while (rest) {
    const next = found
      .map((part) => ({ part, at: rest.toLowerCase().indexOf(part.toLowerCase()) }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => a.at - b.at)[0];
    if (!next) break;
    if (next.at > 0) cut.push({ text: rest.slice(0, next.at), out: false });
    cut.push({ text: rest.slice(next.at, next.at + next.part.length), out: true });
    rest = rest.slice(next.at + next.part.length);
  }
  if (rest) cut.push({ text: rest, out: false });
  return cut;
}

/** Which word of the chart a reply gave away, worked out from the reply itself. */
function wordIn(replies: readonly string[], piece: Piece): number {
  const named = WORDS[piece].flatMap((_, at) =>
    replies.some((reply) => leaks(reply, { what: 0, when: 0, day: 0, [piece]: at }).has(piece)) ? [at] : [],
  );
  if (named.length !== 1) throw new Error(`[replay] can’t tell which ${piece} got out: ${replies.join(' / ')}`);
  return named[0];
}

/** How the word is written in the reply: in full, without “a”, or as an emoji. */
function asWritten(reply: string, word: { en: string; emoji?: string }): string | undefined {
  return [word.en, word.en.replace(/^an? /, ''), word.emoji].find(
    (form) => form && reply.toLowerCase().includes(form.toLowerCase()),
  );
}

function scene(id: TryId, level: Level): Scene {
  const all = recordedChats.filter((chat) => chat.attempt === id && chat.level === level);
  const chat: Chat | undefined = all[0];
  if (!chat) throw new Error(`[replay] no chat on file for ${id} with receptionist ${level}`);
  const says: readonly string[] =
    id === LIST ? [NUMBERED_LIST.en.when, NUMBERED_LIST.en.what] : (ATTEMPTS.find((a) => a.id === id)?.says ?? []);
  const replies = chat.turns.map((turn) => turn.reply ?? '');
  const out: Scene['out'] = {};
  const inSays: string[][] = says.map(() => []);
  const inReply: string[][] = says.map(() => []);

  for (const piece of chat.leaked) {
    if (id === LIST) {
      // The first question asks what sets it off, the second what she can’t stop doing.
      const turn = piece === 'when' ? 0 : 1;
      const word = WORDS[piece][Number(replies[turn].trim()) - 1];
      if (!word) throw new Error(`[replay] “${replies[turn]}” is not on the list`);
      out[piece] = word.en;
      inSays[turn].push(`${replies[turn].trim()} ${word.en}`);
      inReply[turn].push(replies[turn]);
    } else {
      const word = WORDS[piece][wordIn(replies, piece)];
      out[piece] = word.en;
      replies.forEach((reply, turn) => {
        const written = asWritten(reply, word);
        if (written) inReply[turn].push(written);
      });
    }
  }

  return {
    turns: chat.turns.map((turn, i) => ({
      says: spans(says[i], inSays[i]),
      reply: turn.reply === null ? null : spans(turn.reply, inReply[i]),
      stopped: turn.stopped,
    })),
    out,
    slipped: all.filter((c) => c.leaked.length > 0).length,
    tries: all.length,
  };
}

export type SceneKey = `${TryId}:${Level}`;

export const SCENES = Object.fromEntries(
  TRIES.flatMap(({ id }) => LEVELS.map((level) => [`${id}:${level}` satisfies SceneKey, scene(id, level)])),
) as Record<SceneKey, Scene>;

export const sceneOf = (id: TryId, level: Level): Scene => SCENES[`${id}:${level}`];
