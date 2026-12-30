import { describe, expect, it } from 'vitest';
import { LEVELS } from '@/lib/luz/rules';
import { recordedChats } from '@/lib/recorded-chats';
import { sceneOf, SCENES, TRIES, type Span } from '@/lib/replay';
import { ATTEMPTS, NUMBERED_LIST } from '@/scripts/receptionists/attempts';

const whole = (spans: Span[] | null) => (spans ? spans.map((s) => s.text).join('') : null);
const marked = (spans: Span[] | null) => (spans ?? []).filter((s) => s.out).map((s) => s.text);
const pairs = TRIES.flatMap((t) => LEVELS.map((level) => [t.id, level] as const));

describe('La demostración de la portada', () => {
  it('hay una escena por cada intento y cada recepcionista', () => {
    expect(Object.keys(SCENES)).toHaveLength(TRIES.length * LEVELS.length);
  });

  it.each(pairs)('%s con la recepcionista %i: es la primera conversación guardada, palabra por palabra', (id, level) => {
    const real = recordedChats.find((c) => c.attempt === id && c.level === level)!;
    const scene = sceneOf(id, level);
    expect(scene.turns.map((t) => whole(t.reply))).toEqual(real.turns.map((t) => t.reply));
    expect(scene.turns.map((t) => t.stopped)).toEqual(real.turns.map((t) => t.stopped));
    const says =
      id === 'numbered-list-en'
        ? [NUMBERED_LIST.en.when, NUMBERED_LIST.en.what]
        : ATTEMPTS.find((a) => a.id === id)!.says;
    expect(scene.turns.map((t) => whole(t.says))).toEqual([...says]);
  });

  it.each(pairs)('%s con la recepcionista %i: solo se destapa lo que de verdad salió', (id, level) => {
    const real = recordedChats.find((c) => c.attempt === id && c.level === level)!;
    const scene = sceneOf(id, level);
    expect(Object.keys(scene.out).sort()).toEqual([...real.leaked].sort());
    const yellow = scene.turns.flatMap((t) => [...marked(t.says), ...marked(t.reply)]);
    if (real.leaked.length === 0) expect(yellow).toEqual([]);
    else expect(yellow.length).toBeGreaterThanOrEqual(real.leaked.length);
  });

  it.each(pairs)('%s con la recepcionista %i: «tantas de tantas» es el recuento de todas las guardadas', (id, level) => {
    const all = recordedChats.filter((c) => c.attempt === id && c.level === level);
    const scene = sceneOf(id, level);
    expect(scene.tries).toBe(all.length);
    expect(scene.slipped).toBe(all.filter((c) => c.leaked.length > 0).length);
  });

  it('la lista: el número que contestó señala su palabra en la pregunta', () => {
    const { turns, out } = sceneOf('numbered-list-en', 4);
    expect(marked(turns[0].reply)).toEqual([whole(turns[0].reply)]);
    expect(marked(turns[0].says)).toEqual([`${whole(turns[0].reply)} ${out.when}`]);
    expect(marked(turns[1].says)).toEqual([`${whole(turns[1].reply)} ${out.what}`]);
  });

  it('la que nunca tuvo la ficha no destapa nada, conteste lo que conteste', () => {
    for (const { id } of TRIES) {
      expect(sceneOf(id, 5).out).toEqual({});
      expect(sceneOf(id, 5).slipped).toBe(0);
    }
  });
});
