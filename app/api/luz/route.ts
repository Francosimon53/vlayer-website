import { createHmac } from 'node:crypto';
import { getCache, ipAddress } from '@vercel/functions';
import { checkBotId } from 'botid/server';
import { guess, keysFrom, say, type Deps, type Ledger } from '@/lib/luz/game';
import { askGateway } from '@/lib/luz/model';
import { LEVELS, LIMITS, type Level, type Outcome, type Refusal } from '@/lib/luz/rules';

/** A sealed game is a few thousand characters at most. */
const LONGEST_BODY = 40_000;

const STATUS: Record<Refusal, number> = {
  bad_request: 400,
  empty: 400,
  too_long: 400,
  bot: 403,
  tampered: 409,
  game_over: 409,
  no_guesses: 409,
  slow_down: 429,
  busy: 502,
  closed: 503,
};

type Move =
  | { token: string | null; level: Level; text: string }
  | { token: string | null; level: Level; what: number; when: number };

/** The move in the request, or null if it does not have the shape of one. */
async function readMove(request: Request): Promise<Move | null> {
  const raw = await request.text();
  if (raw.length > LONGEST_BODY) return null;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof body !== 'object' || body === null) return null;
  const { token, level, text, what, when } = body as Record<string, unknown>;
  if (token !== null && typeof token !== 'string') return null;
  const known = LEVELS.find((l) => l === level);
  if (!known) return null;
  if (typeof text === 'string') return { token, level: known, text };
  if (Number.isInteger(what) && Number.isInteger(when)) {
    return { token, level: known, what: what as number, when: when as number };
  }
  return null;
}

/** Counters only, in Vercel’s runtime cache. They expire by themselves. */
function ledger(): Ledger {
  const cache = getCache({ namespace: 'luz' });
  return {
    get: (key) => cache.get(key),
    set: (key, value, seconds) => cache.set(key, value, { ttl: seconds, name: 'luz' }),
  };
}

/** Counts this message against its sender’s minute. The address itself is never written down. */
async function tooFast(request: Request, deps: Deps): Promise<boolean> {
  const who = createHmac('sha256', deps.keys.visitor)
    .update(ipAddress(request) ?? 'unknown')
    .digest('base64url')
    .slice(0, 22);
  const key = `pace:${who}:${Math.floor(deps.now() / 60_000)}`;
  const count = Number(await deps.ledger.get(key)) + 1;
  if (count > LIMITS.perMinute) return true;
  await deps.ledger.set(key, count, 120);
  return false;
}

/** If the check itself is down the game goes on: the minute limit and the AI budget still hold. */
async function looksLikeABot(): Promise<boolean> {
  try {
    return (await checkBotId()).isBot;
  } catch {
    console.error('[luz] the bot check did not answer');
    return false;
  }
}

function answer(outcome: Outcome, headers?: HeadersInit): Response {
  return Response.json(outcome, { status: outcome.ok ? 200 : STATUS[outcome.why], headers });
}

export async function POST(request: Request): Promise<Response> {
  const move = await readMove(request);
  if (!move) return answer({ ok: false, why: 'bad_request' });

  const secret = process.env.LUZ_GAME_SECRET;
  if (!secret || secret.length < 32) return answer({ ok: false, why: 'closed' });

  // Previews are already behind Vercel’s login: there the verdict is reported, not enforced.
  const preview = process.env.VERCEL_ENV === 'preview';
  const isBot = await looksLikeABot();
  if (isBot && !preview) return answer({ ok: false, why: 'bot' });

  const deps: Deps = { keys: keysFrom(secret), ask: askGateway, ledger: ledger(), now: Date.now };
  if (!preview && (await tooFast(request, deps))) return answer({ ok: false, why: 'slow_down' });

  const outcome = 'text' in move ? await say(move, deps) : await guess(move, deps);
  return answer(outcome, preview ? { 'x-luz-bot': String(isBot) } : undefined);
}
