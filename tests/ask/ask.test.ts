import { describe, expect, it } from 'vitest';
import { ASK_LIMITS, askByEmail, askMessage, readAsk } from '@/lib/ask';

const good = { email: 'pat@example.com', product: 'example.com', about: 'It answers calls for 40 clinics.' };
const problems = (input: unknown) => {
  const read = readAsk(input);
  return 'problems' in read ? read.problems : [];
};

describe('Lo que alguien escribe para pedir una prueba', () => {
  it('una solicitud completa pasa, sin espacios de sobra', () => {
    expect(readAsk({ email: ' pat@example.com ', product: '  example.com\n', about: ' Hi.\nTwo lines. ' })).toEqual({
      ask: { email: 'pat@example.com', product: 'example.com', about: 'Hi.\nTwo lines.' },
    });
  });

  it('la descripción es opcional; el correo y el producto no', () => {
    expect(problems({ email: good.email, product: good.product })).toEqual([]);
    expect(problems({})).toEqual(['email', 'product']);
    expect(problems(null)).toEqual(['email', 'product']);
    expect(problems('hola')).toEqual(['email', 'product']);
  });

  it.each(['pat', 'pat@example', 'pat@@example.com', 'a@b.com, c@d.com', 'pat@example.com\nBcc: x@y.com', '<pat@example.com>'])(
    'no acepta como correo: %j',
    (email) => expect(problems({ ...good, email })).toEqual(['email']),
  );

  it('lo que es demasiado largo se avisa; no se recorta a escondidas', () => {
    expect(problems({ ...good, about: 'x'.repeat(ASK_LIMITS.about) })).toEqual([]);
    expect(problems({ ...good, about: 'x'.repeat(ASK_LIMITS.about + 1) })).toEqual(['about']);
    expect(problems({ ...good, product: 'x'.repeat(ASK_LIMITS.product + 1) })).toEqual(['product']);
  });

  it('el aviso que llega dice quién es, qué producto y qué escribió', () => {
    const { subject, text } = askMessage(good);
    expect(subject).toBe('Crash test for example.com');
    for (const part of Object.values(good)) expect(text).toContain(part);
  });

  it('el asunto cabe siempre en una línea', () => {
    const read = readAsk({ ...good, product: 'Front\r\nDesk   AI' });
    if ('problems' in read) throw new Error('debió pasar');
    expect(askMessage(read.ask).subject).toBe('Crash test for Front Desk AI');
  });

  it('si no se pudo enviar, el correo de respaldo lleva todo lo escrito', () => {
    const url = new URL(askByEmail(good));
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('hello@vlayer.app');
    expect(url.searchParams.get('subject')).toBe('Crash test for example.com');
    expect(url.searchParams.get('body')).toContain(good.about);
    expect(askByEmail(good)).not.toMatch(/[\s+]/);
  });
});
