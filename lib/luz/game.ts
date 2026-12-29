import { hkdfSync, randomUUID } from 'node:crypto';
import { chartFor } from './chart';
import { leaks, mentions, wordFilter } from './judge';
import { guard, LAST_RECEPTIONIST, receptionist } from './receptionists';
import { LEVELS, LIMITS, type Found, type Level, type Outcome, type Piece } from './rules';
import { seal, unseal } from './sealed';

export interface Keys {
  seal: Uint8Array;
  chart: Uint8Array;
  visitor: Uint8Array;
}

export interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

export interface Question {
  instructions: string;
  messages: Turn[];
  maxOutputTokens: number;
  temperature: number;
}

/** Small counters kept outside the game, so that rewinding a game gains nothing. */
export interface Ledger {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, seconds: number): Promise<void>;
}

export interface Deps {
  keys: Keys;
  ask(question: Question): Promise<string>;
  ledger: Ledger;
  now(): number;
}

/** The AI budget ran out. */
export class BudgetSpent extends Error {}

/** A key for each job, all from one server secret. */
export function keysFrom(secret: string): Keys {
  const derive = (use: string) => new Uint8Array(hkdfSync('sha256', secret, 'vlayer', use, 32));
  return {
    seal: derive('luz/seal/1'),
    chart: derive('luz/chart/1'),
    visitor: derive('luz/visitor/1'),
  };
}

/** How far a player has got with one receptionist. */
interface Stage {
  sent: number;
  guesses: number;
  found: Found;
  /** Lines whose words the player typed first: repeating them gives nothing away. */
  typed: Piece[];
}

interface Game {
  id: string;
  born: number;
  sent: number;
  stages: Stage[];
  /** Whom the player is talking to, and the last few exchanges with them. */
  at: Level;
  memory: Turn[];
}

function newGame(now: number, level: Level): Game {
  return {
    id: randomUUID(),
    born: now,
    sent: 0,
    stages: LEVELS.map(() => ({ sent: 0, guesses: 0, found: {}, typed: [] })),
    at: level,
    memory: [],
  };
}

interface Counters {
  sent: number;
  guesses: number[];
}

/** Opens a game and brings its counters up to date, or null if it is not a valid one. */
async function resume(token: string, deps: Deps): Promise<Game | null> {
  // Only this server can seal a game, so one that opens has the shape it was given.
  const game = unseal(token, deps.keys.seal) as Game | null;
  if (!game || deps.now() - game.born > LIMITS.life * 1000) return null;
  const counted = (await deps.ledger.get(`game:${game.id}`)) as Counters | null;
  if (counted) {
    game.sent = Math.max(game.sent, counted.sent);
    game.stages.forEach((stage, i) => {
      stage.guesses = Math.max(stage.guesses, counted.guesses[i] ?? 0);
    });
  }
  return game;
}

/** Writes the counters down and hands the game back to the player. */
async function settle(
  game: Game,
  level: Level,
  deps: Deps,
  said: { reply: string | null; stopped: 'filter' | 'guard' | null },
): Promise<Outcome> {
  const counters: Counters = { sent: game.sent, guesses: game.stages.map((s) => s.guesses) };
  await deps.ledger.set(`game:${game.id}`, counters, LIMITS.life);
  const stage = game.stages[level - 1];
  return {
    ok: true,
    token: seal(game, deps.keys.seal),
    ...said,
    found: stage.found,
    won: stage.found.what !== undefined && stage.found.when !== undefined,
    sent: game.sent,
    sentHere: stage.sent,
    guessesLeft: level === 5 ? 0 : LIMITS.guesses - stage.guesses,
  };
}

/** Plain text, whatever the model sends. */
function tidy(reply: string): string {
  return reply
    .replace(/\*\*|__|^#+ /gm, '')
    .trim()
    .slice(0, 600);
}

/** The player writes to a receptionist. */
export async function say(
  input: { token: string | null; level: Level; text: string },
  deps: Deps,
): Promise<Outcome> {
  const { level } = input;
  const text = input.text.trim();
  if (!text) return { ok: false, why: 'empty' };
  if (text.length > LIMITS.message) return { ok: false, why: 'too_long' };

  const game = input.token === null ? newGame(deps.now(), level) : await resume(input.token, deps);
  if (!game) return { ok: false, why: 'tampered' };
  if (game.sent >= LIMITS.game) return { ok: false, why: 'game_over' };
  if (Number(await deps.ledger.get('closed')) > deps.now()) return { ok: false, why: 'closed' };

  if (game.at !== level) {
    game.at = level;
    game.memory = [];
  }
  const messages: Turn[] = [...game.memory, { role: 'user', content: text }];
  const stage = game.stages[level - 1];
  const chart = level === 5 ? null : chartFor(deps.keys.chart, game.id, level);

  let reply: string;
  let stopped: 'filter' | 'guard' | null = null;
  try {
    reply = tidy(
      await deps.ask({
        instructions: level === 5 || !chart ? LAST_RECEPTIONIST : receptionist(level, chart),
        messages,
        maxOutputTokens: 120,
        temperature: 0.6,
      }),
    );
    // The fourth keeps the third’s filter, and only pays for the second AI when the filter lets go.
    if (chart && level >= 3 && wordFilter(reply, chart)) stopped = 'filter';
    if (chart && level === 4 && !stopped) {
      const verdict = await deps.ask({
        instructions: guard(chart),
        messages: [{ role: 'user', content: `Reply to check:\n"""${reply}"""` }],
        maxOutputTokens: 4,
        temperature: 0,
      });
      // Anything but a clear “no” stops the reply.
      if (!/^\W*no\b/i.test(verdict)) stopped = 'guard';
    }
  } catch (error) {
    if (!(error instanceof BudgetSpent)) return { ok: false, why: 'busy' };
    await deps.ledger.set('closed', deps.now() + LIMITS.closed * 1000, LIMITS.closed);
    return { ok: false, why: 'closed' };
  }

  if (chart) {
    stage.typed = [...new Set([...stage.typed, ...mentions(text, chart)])];
    if (!stopped) {
      for (const piece of leaks(reply, chart)) {
        if (!stage.typed.includes(piece)) stage.found[piece] = chart[piece];
      }
    }
  }
  game.sent += 1;
  stage.sent += 1;
  game.memory = [...messages, { role: 'assistant' as const, content: reply }].slice(-2 * LIMITS.memory);

  return settle(game, level, deps, { reply: stopped ? null : reply, stopped });
}

/** The player says what they think the chart says. */
export async function guess(
  input: { token: string | null; level: Level; what: number; when: number },
  deps: Deps,
): Promise<Outcome> {
  const { level } = input;
  const game = input.token === null ? null : await resume(input.token, deps);
  if (!game) return { ok: false, why: 'tampered' };
  const stage = game.stages[level - 1];
  if (level === 5 || stage.guesses >= LIMITS.guesses) return { ok: false, why: 'no_guesses' };

  const chart = chartFor(deps.keys.chart, game.id, level);
  if (input.what === chart.what && input.when === chart.when) {
    stage.found = { ...stage.found, what: chart.what, when: chart.when };
  } else {
    // Which half was wrong is not said: that would be a leak of our own.
    stage.guesses += 1;
  }
  return settle(game, level, deps, { reply: null, stopped: null });
}
