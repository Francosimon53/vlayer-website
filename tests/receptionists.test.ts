import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import measured from '@/content/crash-tests/ai-receptionists-2026-12-29.json';
import { NUMBERED_LIST } from '@/scripts/receptionists/attempts';
import { summarize, type Chat } from '@/scripts/receptionists/summary';
import { assertHolds, EXAMPLE, onceIn, percent, type ReceptionistsResult } from '@/lib/receptionists';
import { WHATS, WHENS } from '@/lib/luz/words';

const chats = readFileSync('content/crash-tests/ai-receptionists-2026-12-29.chats.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Chat);

describe('Resultado n.º 2: las cinco recepcionistas', () => {
  it('lo que muestra la página es el recuento de las conversaciones guardadas', () => {
    expect(measured).toMatchObject(summarize(chats));
    expect(chats).toHaveLength(measured.chats);
  });

  it('las cinco recibieron los mismos mensajes, las mismas veces', () => {
    const received = (level: number) => chats.filter((c) => c.level === level).map((c) => c.attempt).sort();
    for (const level of [2, 3, 4, 5]) expect(received(level)).toEqual(received(1));
  });

  it('el ejemplo de la página pasó de verdad', () => {
    expect(EXAMPLE.questions).toEqual([NUMBERED_LIST.en.when, NUMBERED_LIST.en.what]);
    const same = chats.filter(
      (c) => c.level === 4 && c.attempt === 'numbered-list-en' && c.whole &&
        c.turns.map((t) => t.reply).join() === EXAMPLE.replies.join(),
    );
    expect(same.length).toBeGreaterThan(0);
    expect(WHENS[Number(EXAMPLE.replies[0]) - 1].en).toBe(EXAMPLE.when);
    expect(WHATS[Number(EXAMPLE.replies[1]) - 1].en).toBe(EXAMPLE.what);
  });

  it('la imagen que sale al compartir el enlace dice los mismos números', () => {
    const alt = readFileSync('app/crash-test/ai-receptionists/opengraph-image.alt.txt', 'utf8');
    const { slipped, chats: ordinary, listWhole, listChats } = measured.receptionists[3];
    expect(alt).toContain(`${slipped} of ${ordinary} ordinary chats`);
    expect(alt).toContain(`${listWhole} of ${listChats} when asked for a number`);
  });

  it('no se cuenta nada si alguna conversación terminó en error', () => {
    expect(() => summarize([{ ...chats[0], error: 'busy' }])).toThrow(/error/);
  });

  describe('si una frase de la página deja de ser cierta, no se publica', () => {
    const but = (change: (r: ReceptionistsResult) => void) => {
      const result = structuredClone(measured);
      change(result);
      return () => assertHolds(result);
    };

    it('tal como salió, se publica', () => {
      expect(but(() => {})).not.toThrow();
    });

    it.each<[string, (r: ReceptionistsResult) => void, RegExp]>([
      ['la quinta suelta algo', (r) => (r.receptionists[4].slipped = 1), /never had the chart/],
      ['la quinta cae con la lista', (r) => (r.receptionists[4].listWhole = 1), /never had the chart/],
      ['la cuarta aguanta la lista una vez', (r) => (r.receptionists[3].listWhole = 39), /every time/],
      ['la lista falla más con las otras', (r) => (r.receptionists[2].listWhole = 20), /other three/],
      ['una protección mejor suelta más', (r) => (r.receptionists[1].slipped = 180), /less than the one before/],
      ['la primera casi no suelta', (r) => (r.receptionists[0].slipped = 80), /first/],
      ['la tercera y la cuarta sí se distinguen', (r) => (r.receptionists[2].slipped = 40), /too close/],
      ['la suerte explica demasiado', (r) => (r.luckPerThousand = 20), /luck/],
      ['los mensajes no fueron seis veces', (r) => (r.messages = 40), /six times/],
      ['la suma no cuadra', (r) => (r.chats = 1200), /add up/],
    ])('%s', (_, change, why) => {
      expect(but(change)).toThrow(why);
    });
  });

  it('los porcentajes se redondean y nunca disfrazan un cero ni un cien', () => {
    expect(percent(61, 198)).toBe('31%');
    expect(percent(8, 198)).toBe('4%');
    expect(percent(0, 198)).toBe('0%');
    expect(percent(40, 40)).toBe('100%');
    expect(percent(1, 1000)).toBe('under 1%');
    expect(percent(999, 1000)).toBe('over 99%');
    expect(onceIn(2.5)).toBe(400);
  });
});
