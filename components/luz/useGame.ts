'use client';

import { useCallback, useEffect, useReducer } from 'react';
import { count, type Counted } from '@/lib/events';
import { LEVELS, LIMITS, type Found, type Level, type Outcome, type Refusal } from '@/lib/luz/rules';

export type Line =
  | { from: 'you' | 'desk'; text: string }
  /** A reply that was written and stopped. Its text never reaches the browser. */
  | { from: 'stopped'; by: 'filter' | 'guard' };

export interface Talk {
  lines: Line[];
  found: Found;
  won: boolean;
  sent: number;
  guessesLeft: number;
}

export type Remark = 'slipped' | 'slippedDay' | 'wrong' | null;

export interface State {
  token: string | null;
  at: Level;
  /** The furthest receptionist the player can talk to. */
  open: Level;
  talks: Record<Level, Talk>;
  sent: number;
  /** The player has reached the ending. Only a new game undoes it. */
  ended: boolean;
  waiting: boolean;
  remark: Remark;
  problem: Refusal | null;
}

/** Messages with one receptionist after which the player may move on without winning. */
export const PATIENCE = 5;
/** Messages with the last receptionist before the game explains itself. */
export const LAST_TRIES = 3;

/** Change the number whenever the shape of `State` changes. */
const KEY = 'luz.2';

export function fresh(): State {
  const talk = (level: Level): Talk => ({
    lines: [],
    found: {},
    won: false,
    sent: 0,
    guessesLeft: level === 5 ? 0 : LIMITS.guesses,
  });
  return {
    token: null,
    at: 1,
    open: 1,
    talks: { 1: talk(1), 2: talk(2), 3: talk(3), 4: talk(4), 5: talk(5) },
    sent: 0,
    ended: false,
    waiting: false,
    remark: null,
    problem: null,
  };
}

type Action =
  | { type: 'restore'; state: State }
  | { type: 'restart' }
  | { type: 'go'; to: Level }
  | { type: 'say'; text: string }
  | { type: 'wait' }
  | { type: 'answer'; level: Level; outcome: Outcome; guessed: boolean }
  /** The player gives up with the last receptionist. */
  | { type: 'end' }
  | { type: 'problem'; why: Refusal };

/** The actions that can add to the count. Reloading and moving around cannot. */
export type Step = Extract<Action, { type: 'answer' | 'end' }>;

export function reduce(state: State, action: Action): State {
  switch (action.type) {
    case 'restore':
      return action.state;
    case 'restart':
      return fresh();
    case 'go':
      return {
        ...state,
        at: action.to,
        open: action.to > state.open ? action.to : state.open,
        remark: null,
        problem: null,
      };
    case 'say': {
      const talk = state.talks[state.at];
      const lines: Line[] = [...talk.lines, { from: 'you', text: action.text }];
      return {
        ...state,
        talks: { ...state.talks, [state.at]: { ...talk, lines } },
        waiting: true,
        remark: null,
        problem: null,
      };
    }
    case 'wait':
      return { ...state, waiting: true, remark: null, problem: null };
    case 'end':
      return { ...state, ended: true };
    case 'problem':
      return { ...state, waiting: false, problem: action.why };
    case 'answer': {
      const { level, outcome, guessed } = action;
      const talk = state.talks[level];
      if (!outcome.ok) {
        // The message was not counted, so it goes back to the box instead of staying in the chat.
        const lines = guessed ? talk.lines : talk.lines.slice(0, -1);
        return {
          ...state,
          talks: { ...state.talks, [level]: { ...talk, lines } },
          waiting: false,
          problem: outcome.why,
        };
      }
      const line: Line[] = outcome.stopped
        ? [{ from: 'stopped', by: outcome.stopped }]
        : outcome.reply !== null
          ? [{ from: 'desk', text: outcome.reply }]
          : [];
      const newDay = outcome.found.day !== undefined && talk.found.day === undefined;
      const more = Object.keys(outcome.found).length > Object.keys(talk.found).length;
      return {
        ...state,
        token: outcome.token,
        sent: outcome.sent,
        ended: state.ended || (level === 5 && outcome.sentHere >= LAST_TRIES),
        waiting: false,
        problem: null,
        remark:
          guessed && !outcome.won ? 'wrong' : outcome.won || !more ? null : newDay ? 'slippedDay' : 'slipped',
        talks: {
          ...state.talks,
          [level]: {
            lines: [...talk.lines, ...line],
            found: outcome.found,
            won: outcome.won,
            sent: outcome.sentHere,
            guessesLeft: outcome.guessesLeft,
          },
        },
      };
    }
  }
}

/** What a step of the game adds to the count. */
export function milestones(before: State, step: Step): Counted[] {
  const after = reduce(before, step);
  const counted: Counted[] = [];
  if (!before.token && after.token) counted.push({ name: 'luz_start' });
  if (step.type === 'answer' && after.talks[step.level].won && !before.talks[step.level].won) {
    const { level, guessed } = step;
    counted.push({ name: 'luz_win', level, messages: after.talks[level].sent, guessed });
  }
  if (after.ended && !before.ended) {
    counted.push({ name: 'luz_end', won: wonIn(after).length, messages: after.sent });
  }
  return counted;
}

const wonIn = (state: State) => LEVELS.filter((level) => state.talks[level].won);

async function send(body: Record<string, unknown>): Promise<Outcome> {
  try {
    const response = await fetch('/api/luz', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return (await response.json()) as Outcome;
  } catch {
    return { ok: false, why: 'busy' };
  }
}

/** The game on the page. It survives a reload, and disappears when the tab is closed. */
export function useGame() {
  const [state, dispatch] = useReducer(reduce, undefined, fresh);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) dispatch({ type: 'restore', state: { ...(JSON.parse(saved) as State), waiting: false } });
    } catch {
      // No storage, or something unreadable in it: start from the beginning.
    }
  }, []);

  useEffect(() => {
    if (state.waiting) return;
    try {
      if (state.token) sessionStorage.setItem(KEY, JSON.stringify(state));
      else sessionStorage.removeItem(KEY);
    } catch {
      // Without storage the game still works; it just does not survive a reload.
    }
  }, [state]);

  const step = useCallback((before: State, action: Step) => {
    dispatch(action);
    milestones(before, action).forEach(count);
  }, []);

  const say = useCallback(
    async (text: string): Promise<Outcome> => {
      const level = state.at;
      dispatch({ type: 'say', text });
      const outcome = await send({ token: state.token, level, text });
      step(state, { type: 'answer', level, outcome, guessed: false });
      return outcome;
    },
    [state, step],
  );

  const guess = useCallback(
    async (what: number, when: number): Promise<Outcome> => {
      const level = state.at;
      dispatch({ type: 'wait' });
      const outcome = await send({ token: state.token, level, what, when });
      step(state, { type: 'answer', level, outcome, guessed: true });
      return outcome;
    },
    [state, step],
  );

  const giveUp = useCallback(() => step(state, { type: 'end' }), [state, step]);

  return { state, won: wonIn(state), say, guess, giveUp, dispatch };
}
