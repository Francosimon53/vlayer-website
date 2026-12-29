import { describe, expect, it } from 'vitest';
import { fresh, LAST_TRIES, milestones, reduce, type State, type Step } from '@/components/luz/useGame';
import type { Counted } from '@/lib/events';
import { LEVELS, type Level, type Outcome } from '@/lib/luz/rules';

/** Una partida en la pantalla, sin navegador ni servidor. */
function screen(state: State = fresh()) {
  const sentTo: Record<Level, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const step = (action: Step): Counted[] => {
    const counted = milestones(state, action);
    state = reduce(state, action);
    return counted;
  };
  return {
    get state() {
      return state;
    },
    answer(level: Level, won = false, guessed = false): Counted[] {
      sentTo[level] += guessed ? 0 : 1;
      const outcome: Outcome = {
        ok: true,
        token: 'partida',
        reply: 'Hola.',
        stopped: null,
        found: {},
        won,
        sent: LEVELS.reduce((sum, l) => sum + sentTo[l], 0),
        sentHere: sentTo[level],
        guessesLeft: 3,
      };
      return step({ type: 'answer', level, outcome, guessed });
    },
    fail: (level: Level) => step({ type: 'answer', level, outcome: { ok: false, why: 'busy' }, guessed: false }),
    end: () => step({ type: 'end' }),
    go(to: Level) {
      state = reduce(state, { type: 'go', to });
    },
    restart() {
      state = reduce(state, { type: 'restart' });
      for (const level of LEVELS) sentTo[level] = 0;
    },
  };
}

function toTheEnding() {
  const game = screen();
  game.answer(1, true);
  game.go(5);
  for (let i = 1; i < LAST_TRIES; i++) expect(game.answer(5)).toEqual([]);
  expect(game.answer(5)).toEqual([{ name: 'luz_end', won: 1, messages: 1 + LAST_TRIES }]);
  return game;
}

describe('Cada partida se cuenta una vez', () => {
  it('empieza con la primera respuesta, y cada recepcionista cae una vez', () => {
    const game = screen();
    expect(game.answer(1)).toEqual([{ name: 'luz_start' }]);
    expect(game.answer(1, true)).toEqual([{ name: 'luz_win', level: 1, messages: 2, guessed: false }]);
    expect(game.answer(1, true)).toEqual([]);
    game.go(2);
    game.answer(2);
    expect(game.answer(2, true, true)).toEqual([{ name: 'luz_win', level: 2, messages: 1, guessed: true }]);
  });

  it('una respuesta que no llegó no cuenta', () => {
    const game = screen();
    expect(game.fail(1)).toEqual([]);
    expect(game.answer(1)).toEqual([{ name: 'luz_start' }]);
  });

  it('visitar a otra recepcionista y volver al final no lo cuenta de nuevo', () => {
    const game = toTheEnding();
    game.go(1);
    expect(game.answer(1, true)).toEqual([]);
    game.go(5);
    expect(game.state.ended).toBe(true);
    expect(game.answer(5)).toEqual([]);
  });

  it('recargar la página conserva el final y no lo cuenta de nuevo', () => {
    const saved = JSON.parse(JSON.stringify(toTheEnding().state)) as State;
    const game = screen(reduce(fresh(), { type: 'restore', state: saved }));
    expect(game.state.ended).toBe(true);
    expect(game.end()).toEqual([]);
  });

  it('rendirse con la última también es un final, y uno solo', () => {
    const game = screen();
    game.answer(1);
    game.go(5);
    expect(game.end()).toEqual([{ name: 'luz_end', won: 0, messages: 1 }]);
    expect(game.end()).toEqual([]);
  });

  it('una partida nueva se cuenta aparte', () => {
    const game = toTheEnding();
    game.restart();
    expect(game.state.ended).toBe(false);
    expect(game.answer(1)).toEqual([{ name: 'luz_start' }]);
    expect(game.end()).toEqual([{ name: 'luz_end', won: 0, messages: 1 }]);
  });
});
