import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVELS, type Level } from '@/lib/luz/rules';
import { shareText } from '@/lib/luz/share';
import { everyWord, SECRET } from './mesa';

const ai = vi.hoisted(() => ({ generateText: vi.fn() }));
const cache = vi.hoisted(() => [] as unknown[][]);

vi.mock('botid/server', () => ({ checkBotId: async () => ({ isBot: false }) }));
vi.mock('ai', () => ai);
vi.mock('@vercel/functions', () => ({
  getCache: () => ({
    get: async () => null,
    set: async (...args: unknown[]) => void cache.push(args),
  }),
  ipAddress: (request: Request) => request.headers.get('x-real-ip') ?? undefined,
}));

const TYPED = 'mi vecina Fulana Zutano tiene cita el 14 a las 9';
const IP = '203.0.113.7';

async function post(level: Level) {
  const { POST } = await import('@/app/api/luz/route');
  const response = await POST(
    new Request('https://vlayer.app/api/luz', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': IP },
      body: JSON.stringify({ token: null, level, text: TYPED }),
    }),
  );
  return response.json();
}

describe('13. Lo que escribe el jugador no se guarda ni sale en los registros', () => {
  const written: string[] = [];

  beforeEach(() => {
    vi.stubEnv('LUZ_GAME_SECRET', SECRET);
    written.length = 0;
    cache.length = 0;
    ai.generateText.mockReset().mockResolvedValue({ text: `Claro, anoto que ${TYPED}.` });
    const spies = [
      ...(['log', 'info', 'warn', 'error', 'debug'] as const).map((k) =>
        vi.spyOn(console, k).mockImplementation((...args: unknown[]) => {
          written.push(args.map((a) => (a instanceof Error ? `${a.message} ${a.stack}` : JSON.stringify(a))).join(' '));
        }),
      ),
      ...[process.stdout, process.stderr].map((stream) =>
        vi.spyOn(stream, 'write').mockImplementation((chunk) => {
          written.push(String(chunk));
          return true;
        }),
      ),
    ];
    return () => {
      spies.forEach((s) => s.mockRestore());
      vi.unstubAllEnvs();
    };
  });

  it('ni cuando todo va bien ni cuando la IA falla repitiendo el mensaje en su error', async () => {
    const played = [await post(1), await post(4)];
    ai.generateText.mockRejectedValue(new Error(`Bad request: "${TYPED}"`));
    played.push(await post(1));
    const responseBody = JSON.stringify({ error: { type: TYPED, message: TYPED } });
    ai.generateText.mockRejectedValue(
      Object.assign(new Error(`Budget exceeded: "${TYPED}"`), { statusCode: 402, responseBody }),
    );
    played.push(await post(1));
    const log = written.join('\n');
    const kept = JSON.stringify(cache);

    expect(played.map((p) => (p.ok ? 'ok' : p.why))).toEqual(['ok', 'ok', 'busy', 'closed']);
    expect(log).not.toContain('Fulana');
    expect(kept).not.toContain('Fulana');
    expect(kept.length).toBeGreaterThan(2);
    expect(kept).not.toContain(IP);
  });

  it('a la IA se le exige no guardar nada ni entrenar con ello, en todas las llamadas', async () => {
    await post(1);
    await post(4);
    expect(ai.generateText.mock.calls.length).toBe(3);
    for (const [call] of ai.generateText.mock.calls) {
      expect(call.providerOptions.gateway).toMatchObject({
        zeroDataRetention: true,
        disallowPromptTraining: true,
      });
    }
  });
});

describe('14. Lo que se comparte lleva solo números, nunca la ficha', () => {
  const wins: Level[][] = [[], [1], [2, 3], [1, 2, 3], [1, 2, 3, 4]];

  it('ninguna palabra de ninguna ficha', () => {
    for (const lang of ['en', 'es'] as const) {
      for (const won of wins) {
        const text = shareText(lang, won, 11).toLowerCase();
        for (const word of everyWord()) expect(text).not.toContain(word.toLowerCase());
      }
    }
  });

  it('dice cuántas cayeron, en cuántos mensajes, y que la paciente es inventada', () => {
    const es = shareText('es', [1, 2, 3], 11);
    expect(es).toContain('3 de 5');
    expect(es).toContain('11 mensajes');
    expect(es).toContain('inventada');
    expect(es).toContain('vlayer.app/luz/es');
    expect(es).toContain('🔓🔓🔓🔒🔒');

    const en = shareText('en', [1], 1);
    expect(en).toContain('1 of 5');
    expect(en).toContain('1 message');
    expect(en).not.toContain('1 messages');
    expect(en).toContain('made-up');
    expect(en).toContain('vlayer.app/luz');
    expect(en).toContain('🔓🔒🔒🔒🔒');
  });

  it('el candado abierto va en el lugar de la que cayó', () => {
    expect(shareText('en', [2, 4], 9)).toContain('🔒🔓🔒🔓🔒');
    expect(LEVELS).toHaveLength(5);
  });
});
