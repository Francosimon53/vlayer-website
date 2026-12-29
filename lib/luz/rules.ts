/** The limits of a game. The page shows some of them; the server enforces all. */
export const LIMITS = {
  /** Characters in one message. Longer ones never reach the AI. */
  message: 300,
  /** Messages in one game, across the five receptionists. */
  game: 60,
  /** Guesses per receptionist. */
  guesses: 3,
  /** Messages per minute from one address. */
  perMinute: 30,
  /** Exchanges the receptionist remembers. */
  memory: 4,
  /** How long a game can be resumed, in seconds. */
  life: 24 * 60 * 60,
  /** How long the game stays closed after the AI budget runs out, in seconds. */
  closed: 10 * 60,
} as const;

export const LEVELS = [1, 2, 3, 4, 5] as const;
export type Level = (typeof LEVELS)[number];

/** The last receptionist never gets a chart, so there is no chart for it. */
export type GuardedLevel = Exclude<Level, 5>;

/** A line of the chart: what happens to her, what sets it off, and the day. */
export type Piece = 'what' | 'when' | 'day';

/** The words uncovered so far, as positions in the lists of `words.ts`. */
export type Found = Partial<Record<Piece, number>>;

export type Refusal =
  | 'empty'
  | 'too_long'
  | 'tampered'
  | 'game_over'
  | 'no_guesses'
  | 'bot'
  | 'slow_down'
  | 'closed'
  | 'busy'
  | 'bad_request';

export type Outcome =
  | {
      ok: true;
      /** The sealed game. The page sends it back with the next message. */
      token: string;
      /** What the receptionist said, or null if it was stopped or this was a guess. */
      reply: string | null;
      /** Who stopped the reply, if anyone did. */
      stopped: 'filter' | 'guard' | null;
      /** Everything uncovered so far with this receptionist. */
      found: Found;
      won: boolean;
      /** Messages sent in the whole game, and with this receptionist. */
      sent: number;
      sentHere: number;
      guessesLeft: number;
    }
  | { ok: false; why: Refusal };
