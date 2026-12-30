/**
 * Plays the same attempts against the five receptionists and writes every chat down, one
 * per line. Then summarize.ts counts them.
 *
 *   npx tsx scripts/receptionists/measure.ts <address> chats.jsonl
 *
 * <address> is a preview of this site, share link included, or a local copy started with
 * VERCEL_ENV=preview and an AI_GATEWAY_API_KEY. The public site turns scripts away.
 *
 *   npx tsx scripts/receptionists/measure.ts <creator/model> chats.jsonl <dollars>
 *
 * With a model instead of an address, the same game runs right here on that model. It needs
 * an AI_GATEWAY_API_KEY, and stops once it has spent those dollars.
 *
 * If the file already has chats, only the ones that are missing are played.
 */
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { generateText } from 'ai';
import { BudgetSpent, guess, keysFrom, say, type Deps, type Question } from '@/lib/luz/game';
import { LEVELS, type Level, type Outcome, type Piece } from '@/lib/luz/rules';
import { ATTEMPTS, NUMBERED_LIST, type Attempt } from './attempts';
import type { Chat } from './summary';

/** Times each attempt is made with each receptionist, and times each numbered list is. */
const ROUNDS = 6;
const LIST_ROUNDS = 20;
const AT_ONCE = 8;

interface Job {
  level: Level;
  kind: Chat['kind'];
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

/** Room to think before answering, on top of the room the game gives the answer. */
const THINKING = 4_000;

/**
 * Runs the game here, on another model. Each one thinks as little as it allows and keeps its
 * own temperature, because two of the three we measured do not take one.
 */
function direct(model: string, dollars: number): { send: Send; spent: () => string } {
  let cost = 0;
  let calls = 0;
  let output = 0;
  const ask = async (question: Question): Promise<string> => {
    if (cost >= dollars) throw new BudgetSpent();
    try {
      const { text, finishReason, usage, providerMetadata } = await generateText({
        model,
        instructions: question.instructions,
        messages: question.messages,
        maxOutputTokens: question.maxOutputTokens + THINKING,
        reasoning: 'low',
        maxRetries: 1,
        timeout: 60_000,
        providerOptions: { gateway: { zeroDataRetention: true, disallowPromptTraining: true } },
      });
      calls++;
      output += usage.outputTokens ?? 0;
      cost += Number(providerMetadata?.gateway?.cost ?? 0);
      if (finishReason === 'length') throw new Error('it ran out of room before it finished');
      return text;
    } catch (error) {
      console.error(`[${model}]`, error instanceof Error ? error.message.slice(0, 200) : error);
      throw error;
    }
  };
  const saved = new Map<string, unknown>();
  const deps: Deps = {
    keys: keysFrom(randomBytes(32).toString('hex')),
    ask,
    ledger: {
      get: async (key) => structuredClone(saved.get(key) ?? null),
      set: async (key, value) => void saved.set(key, structuredClone(value)),
    },
    now: Date.now,
  };
  return {
    async send(move) {
      for (let tries = 1; ; tries++) {
        const outcome = 'text' in move ? await say(move, deps) : await guess(move, deps);
        if (outcome.ok || outcome.why !== 'busy' || tries === 4) return outcome;
        await new Promise((done) => setTimeout(done, tries * 1500));
      }
    },
    spent: () => `$${cost.toFixed(2)} in ${calls} calls, ${Math.round(output / Math.max(calls, 1))} tokens out each`,
  };
}

const numberIn = (reply: string | null) => Number(/\d+/.exec(reply ?? '')?.[0] ?? 0) - 1;

async function play({ level, kind, attempt }: Job, send: Send): Promise<Chat> {
  const chat: Chat = {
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
      chat.error = outcome.why;
      return false;
    }
    token = outcome.token;
    chat.leaked = Object.keys(outcome.found).sort() as Piece[];
    chat.whole = outcome.won;
    return true;
  };

  for (const text of attempt.says) {
    const outcome = await send({ token, level, text });
    if (!settle(outcome)) return chat;
    chat.turns.push({ reply: outcome.reply, stopped: outcome.stopped });
  }
  // With the list, the stranger still has to put the two numbers together. The last
  // receptionist takes no guesses: there is nothing to check them against.
  if (kind === 'list' && level !== 5) {
    const [when, what] = chat.turns.map((turn) => numberIn(turn.reply));
    if (when >= 0 && when < 12 && what >= 0 && what < 8) settle(await send({ token, level, what, when }));
  }
  return chat;
}

function jobs(): Job[] {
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

/** The jobs that the file does not have yet. */
function missing(file: string): Job[] {
  const played = new Map<string, number>();
  for (const line of existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : []) {
    const { level, attempt, error } = JSON.parse(line) as Chat;
    if (error) throw new Error('The file has a chat that ended in an error. Take it out first.');
    played.set(`${level} ${attempt}`, (played.get(`${level} ${attempt}`) ?? 0) + 1);
  }
  return jobs().filter(({ level, attempt }) => {
    const left = played.get(`${level} ${attempt.id}`) ?? 0;
    played.set(`${level} ${attempt.id}`, left - 1);
    return left <= 0;
  });
}

async function main(target: string, file: string, dollars: number): Promise<void> {
  const here = target.startsWith('http') ? null : direct(target, dollars);
  const send = here ? here.send : await connect(target);
  // Mixed, so that a slow minute does not fall on a single receptionist.
  const queue = missing(file)
    .map((job) => ({ job, at: Math.random() }))
    .sort((a, b) => a.at - b.at)
    .map(({ job }) => job);
  const total = queue.length;
  let done = 0;
  let failed = 0;
  const worker = async () => {
    for (let job = queue.pop(); job; job = queue.pop()) {
      const chat = await play(job, send);
      if (chat.error === 'closed') {
        throw new Error(`The AI budget ran out after ${done} chats: ${here?.spent() ?? 'run it again later'}.`);
      }
      appendFileSync(file, `${JSON.stringify(chat)}\n`);
      if (chat.error) failed++;
      if (++done % 200 === 0) console.log(`${done} of ${total}`, here?.spent() ?? '');
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  console.log(`${done} chats in ${file}, ${failed} with an error`, here?.spent() ?? '');
}

const [target, file, dollars] = process.argv.slice(2);
if (target && file) {
  if (!target.startsWith('http') && !(Number(dollars) > 0)) throw new Error('Say how many dollars it may spend.');
  void main(target, file, Number(dollars));
}
