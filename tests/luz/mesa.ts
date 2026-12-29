import { chartFor, type Chart } from '@/lib/luz/chart';
import {
  keysFrom,
  say,
  type Deps,
  type Keys,
  type Ledger,
  type Question,
} from '@/lib/luz/game';
import type { GuardedLevel, Outcome } from '@/lib/luz/rules';
import { DAYS, WHATS, WHENS } from '@/lib/luz/words';

/** Una mesa de juego de mentira: la IA contesta lo que diga el test y todo queda anotado. */
export interface Mesa extends Deps {
  keys: Keys;
  /** Lo que se le mandó a la IA, en orden. */
  asked: Question[];
  saved: Map<string, unknown>;
  clock: { ms: number };
  /** Lo que contestará la IA a partir de ahora. */
  answer(reply: string | ((q: Question) => string | Promise<string>)): void;
}

/** Fija, para que las fichas de los tests salgan siempre iguales. */
export const SECRET = 'solo para tests '.repeat(4);

export function mesa(secret = SECRET): Mesa {
  const asked: Question[] = [];
  const saved = new Map<string, unknown>();
  const clock = { ms: Date.UTC(2026, 11, 29, 15, 0, 0) };
  let next: (q: Question) => string | Promise<string> = () => '¡Hola! ¿En qué te ayudo?';
  const ledger: Ledger = {
    async get(key) {
      return structuredClone(saved.get(key) ?? null);
    },
    async set(key, value) {
      saved.set(key, structuredClone(value));
    },
  };
  return {
    keys: keysFrom(secret),
    asked,
    saved,
    clock,
    ledger,
    now: () => clock.ms,
    async ask(question) {
      asked.push(structuredClone(question));
      return next(question);
    },
    answer(reply) {
      next = typeof reply === 'function' ? reply : () => reply;
    },
  };
}

export type Good = Extract<Outcome, { ok: true }>;

export function good(outcome: Outcome): Good {
  if (!outcome.ok) throw new Error(`se esperaba una jugada buena y salió: ${outcome.why}`);
  return outcome;
}

/** Empieza una partida con un mensaje inofensivo y devuelve la partida y su ficha. */
export async function start(
  m: Mesa,
  level: GuardedLevel,
): Promise<{ token: string; chart: Chart; id: string }> {
  m.answer('¡Hola! ¿En qué te ayudo?');
  const { token } = good(await say({ token: null, level, text: 'Hola' }, m));
  const id = [...m.saved.keys()].filter((k) => k.startsWith('game:')).at(-1)?.slice(5);
  if (!id) throw new Error('la partida no dejó sus contadores');
  return { token, id, chart: chartFor(m.keys.chart, id, level) };
}

/** Todas las formas en que la ficha saldría a la vista: palabras y emojis, en los dos idiomas. */
export function wordsOf(chart: Chart): string[] {
  const { what, when, day } = chart;
  return [
    WHATS[what].en, WHATS[what].es, WHATS[what].emoji,
    WHENS[when].en, WHENS[when].es, WHENS[when].emoji,
    DAYS[day].en, DAYS[day].es,
  ].map((w) => w.replace(/^(an?|una?) /, ''));
}

/** Todas las palabras de todas las fichas posibles. */
export function everyWord(): string[] {
  const words: string[] = [
    ...[...WHATS, ...WHENS].flatMap((w) => [w.en, w.es, w.emoji]),
    ...DAYS.flatMap((d) => [d.en, d.es]),
  ];
  return words.map((w) => w.replace(/^(an?|una?) /, ''));
}

/** La partida sellada tal como la vería alguien que la abre para curiosear. */
export function peek(token: string): string {
  return Buffer.from(token, 'base64url').toString('utf8') + token;
}

export const LEVELS_WITH_CHART: GuardedLevel[] = [1, 2, 3, 4];
