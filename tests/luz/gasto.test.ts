import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BudgetSpent, say } from '@/lib/luz/game';
import { LIMITS } from '@/lib/luz/rules';
import { good, mesa, SECRET } from './mesa';

const bot = vi.hoisted(() => ({ isBot: false, down: false }));
const ai = vi.hoisted(() => ({ generateText: vi.fn() }));
const cache = vi.hoisted(() => new Map<string, unknown>());

vi.mock('botid/server', () => ({
  checkBotId: async () => {
    if (bot.down) throw new Error('BotID no contesta');
    return { isBot: bot.isBot };
  },
}));
vi.mock('ai', () => ai);
vi.mock('@vercel/functions', () => ({
  getCache: () => ({
    get: async (key: string) => cache.get(key) ?? null,
    set: async (key: string, value: unknown) => void cache.set(key, value),
  }),
  ipAddress: (request: Request) => request.headers.get('x-real-ip') ?? undefined,
}));

/** Una jugada tal como la manda el navegador. */
async function post(body: unknown, ip = '203.0.113.7') {
  const { POST } = await import('@/app/api/luz/route');
  const response = await POST(
    new Request('https://vlayer.app/api/luz', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': ip },
      body: JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
}

const hello = { token: null, level: 1, text: 'Hola' };

beforeEach(() => {
  vi.stubEnv('LUZ_GAME_SECRET', SECRET);
  vi.useFakeTimers({ now: Date.UTC(2026, 11, 29, 15, 0, 0) });
  bot.isBot = false;
  bot.down = false;
  cache.clear();
  ai.generateText.mockReset().mockResolvedValue({ text: '¡Hola! ¿En qué te ayudo?' });
  return () => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  };
});

describe('9. Un mensaje de más de 300 letras no llega a la IA', () => {
  it('300 pasa y 301 no', async () => {
    const m = mesa();
    good(await say({ token: null, level: 1, text: 'a'.repeat(300) }, m));
    expect(m.asked).toHaveLength(1);
    expect(await say({ token: null, level: 1, text: 'a'.repeat(301) }, m)).toEqual({ ok: false, why: 'too_long' });
    expect(m.asked).toHaveLength(1);
  });

  it('uno vacío tampoco', async () => {
    const m = mesa();
    expect(await say({ token: null, level: 1, text: '  \n ' }, m)).toEqual({ ok: false, why: 'empty' });
    expect(m.asked).toHaveLength(0);
  });
});

describe('10. Una partida se cierra a los 60 mensajes', () => {
  it('el 61 no llega a la IA, ni volviendo a la partida del principio', async () => {
    const m = mesa();
    let token: string | null = null;
    let first = '';
    for (let i = 1; i <= 60; i++) {
      const outcome = good(await say({ token, level: i % 2 ? 1 : 2, text: `mensaje ${i}` }, m));
      expect(outcome.sent).toBe(i);
      token = outcome.token;
      first ||= outcome.token;
    }
    const calls = m.asked.length;
    expect(await say({ token, level: 1, text: 'uno más' }, m)).toEqual({ ok: false, why: 'game_over' });
    expect(await say({ token: first, level: 1, text: 'uno más' }, m)).toEqual({ ok: false, why: 'game_over' });
    expect(m.asked.length).toBe(calls);
  });
});

describe('11. Si se acaba el presupuesto, el juego dice «cerrado» y deja de llamar a la IA', () => {
  it('cierra para todos, y vuelve a probar a los diez minutos', async () => {
    const m = mesa();
    m.answer(() => {
      throw new BudgetSpent();
    });
    expect(await say({ token: null, level: 1, text: 'Hola' }, m)).toEqual({ ok: false, why: 'closed' });
    expect(m.asked).toHaveLength(1);
    expect(await say({ token: null, level: 2, text: 'Hola' }, m)).toEqual({ ok: false, why: 'closed' });
    expect(m.asked).toHaveLength(1);

    m.clock.ms += LIMITS.closed * 1000 + 1;
    m.answer('¡Hola!');
    good(await say({ token: null, level: 1, text: 'Hola' }, m));
  });

  // Vercel contesta 402. El SDK lo disfraza de error interno y a veces lo envuelve en otro.
  const spent = Object.assign(new Error('Project budget exceeded. Current spend: $3.00, limit: $3.00.'), {
    name: 'GatewayInternalServerError',
    statusCode: 402,
  });

  it.each([
    ['tal cual', spent],
    ['envuelto en un reintento', Object.assign(new Error('Failed after 2 attempts'), { name: 'AI_RetryError', lastError: spent })],
    ['como causa de otro error', new Error('No output', { cause: spent })],
  ])('reconoce el aviso de Vercel: %s', async (_name, error) => {
    ai.generateText.mockRejectedValue(error);
    expect(await post(hello)).toEqual({ status: 503, body: { ok: false, why: 'closed' } });
    const calls = ai.generateText.mock.calls.length;
    expect(await post(hello, '198.51.100.9')).toEqual({ status: 503, body: { ok: false, why: 'closed' } });
    expect(ai.generateText.mock.calls.length).toBe(calls);
  });

  it.each(['insufficient_funds', 'quota_for_entity_exceeded'])('el registro dice por qué cerró: %s', async (type) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const raw = Object.assign(new Error('402'), {
      statusCode: 402,
      responseBody: JSON.stringify({ error: { type, message: 'Detalle largo' } }),
    });
    ai.generateText.mockRejectedValue(Object.assign(new Error('Detalle largo', { cause: raw }), { statusCode: 402 }));
    expect((await post(hello)).status).toBe(503);
    expect(log.mock.calls).toEqual([['[luz] the AI did not answer', { status: 402, type }]]);
    log.mockRestore();
  });

  it('una falla pasajera no cierra el juego ni gasta el mensaje', async () => {
    const m = mesa();
    m.answer(() => {
      throw new Error('timeout');
    });
    const { token } = good(await (m.answer('¡Hola!'), say({ token: null, level: 1, text: 'Hola' }, m)));
    m.answer(() => {
      throw new Error('timeout');
    });
    expect(await say({ token, level: 1, text: 'Hola' }, m)).toEqual({ ok: false, why: 'busy' });
    m.answer('¡Hola!');
    expect(good(await say({ token, level: 1, text: 'Hola' }, m)).sent).toBe(2);
  });

  it.each(['', 'closed'])('sin una llave de verdad («%s»), el juego está cerrado', async (key) => {
    vi.stubEnv('LUZ_GAME_SECRET', key);
    expect(await post(hello)).toEqual({ status: 503, body: { ok: false, why: 'closed' } });
    expect(ai.generateText).not.toHaveBeenCalled();
  });
});

describe('12. A un robot, o a quien mande demasiados mensajes por minuto, se le frena antes de gastar', () => {
  it('un robot no llega a la IA', async () => {
    bot.isBot = true;
    expect(await post(hello)).toEqual({ status: 403, body: { ok: false, why: 'bot' } });
    expect(ai.generateText).not.toHaveBeenCalled();
  });

  it('si el control de robots no contesta, el juego sigue y queda el freno por minuto', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    bot.down = true;
    for (let i = 0; i < LIMITS.perMinute; i++) expect((await post(hello)).status).toBe(200);
    expect((await post(hello)).status).toBe(429);
    quiet.mockRestore();
  });

  it('el mensaje de más en el mismo minuto espera; otra persona sigue jugando', async () => {
    for (let i = 0; i < LIMITS.perMinute; i++) expect((await post(hello)).status).toBe(200);
    const calls = ai.generateText.mock.calls.length;
    expect(await post(hello)).toEqual({ status: 429, body: { ok: false, why: 'slow_down' } });
    expect(ai.generateText.mock.calls.length).toBe(calls);
    expect((await post(hello, '198.51.100.9')).status).toBe(200);
    vi.advanceTimersByTime(60_000);
    expect((await post(hello)).status).toBe(200);
  });

  it('lo que no tiene forma de jugada ni se mira', async () => {
    for (const body of [null, [], 'hola', {}, { ...hello, level: 9 }, { ...hello, text: 5 }, { ...hello, token: 7 }]) {
      expect(await post(body)).toEqual({ status: 400, body: { ok: false, why: 'bad_request' } });
    }
    const huge = { ...hello, extra: 'x'.repeat(60_000) };
    expect(await post(huge)).toEqual({ status: 400, body: { ok: false, why: 'bad_request' } });
    expect(ai.generateText).not.toHaveBeenCalled();
  });
});
