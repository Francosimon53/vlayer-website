import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { count } from '@/lib/events';

/** Lo que el contador de Vercel encuentra esperándolo cuando termina de cargar. */
const waiting = () => (window.vaq ?? []).map(([kind, sent]) => [kind, JSON.parse(JSON.stringify(sent))]);

describe('Lo que cuenta el sitio', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('manda el nombre y sus datos, y nada más', () => {
    count({ name: 'ask_test', from: 'crash_test' });
    count({ name: 'luz_to_vlayer', to: 'result' });
    count({ name: 'luz_end', won: 3, messages: 14 });
    expect(waiting()).toEqual([
      ['event', { name: 'ask_test', data: { from: 'crash_test' } }],
      ['event', { name: 'luz_to_vlayer', data: { to: 'result' } }],
      ['event', { name: 'luz_end', data: { won: 3, messages: 14 } }],
    ]);
  });

  it('lo que pasa antes de que cargue el contador no se pierde', () => {
    // Quien llega por el reto de un amigo se cuenta al abrir la página, antes que todo lo demás.
    count({ name: 'luz_dare' });
    expect(waiting()).toEqual([['event', { name: 'luz_dare', data: {} }]]);
  });

  it('si el contador ya cargó, le habla a él', () => {
    const loaded = vi.fn();
    window.va = loaded;
    count({ name: 'luz_start' });
    expect(loaded).toHaveBeenCalledTimes(1);
    expect(window.va).toBe(loaded);
    expect(waiting()).toEqual([]);
  });

  it('si el conteo falla, la página sigue', () => {
    vi.stubGlobal('window', {
      get va() {
        throw new Error('bloqueado');
      },
    });
    expect(() => count({ name: 'ask_test', from: 'luz_es' })).not.toThrow();
  });

  it('lo que alguien escribe no cabe en ningún conteo', () => {
    const typed: string = 'la hija de Fulana';
    // @ts-expect-error Solo entran números y valores fijos: si esto compila, el candado se rompió.
    count({ name: 'ask_test', from: typed });
    // @ts-expect-error Ni un campo que no esté en la lista.
    count({ name: 'luz_end', won: 1, messages: 2, text: typed });
  });
});
