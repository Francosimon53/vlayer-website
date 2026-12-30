import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const bot = vi.hoisted(() => ({ check: vi.fn() }));
vi.mock('botid/server', () => ({ checkBotId: bot.check }));

import { POST } from '@/app/api/ask/route';

const good = { email: 'pat@example.com', product: 'example.com', about: 'It answers calls for 40 clinics.' };
const ask = (body: unknown) =>
  POST(new Request('https://vlayer.app/api/ask', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }));

describe('Enviar una solicitud de prueba', () => {
  const mail = vi.fn();
  const written: string[] = [];

  beforeEach(() => {
    bot.check.mockResolvedValue({ isBot: false });
    mail.mockResolvedValue(Response.json({ id: '1' }));
    vi.stubGlobal('fetch', mail);
    vi.stubEnv('RESEND_API_KEY', 'llave-de-prueba');
    vi.stubEnv('VERCEL_ENV', 'production');
    for (const how of ['log', 'info', 'warn', 'error'] as const) {
      vi.spyOn(console, how).mockImplementation((...args) => void written.push(args.join(' ')));
    }
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    mail.mockReset();
    bot.check.mockReset();
    written.length = 0;
  });

  it('llega a hello@vlayer.app y basta con pulsar «responder» para contestarle a quien la pidió', async () => {
    const res = await ask(good);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ sent: true });
    expect(mail).toHaveBeenCalledTimes(1);
    const [where, how] = mail.mock.calls[0];
    expect(where).toBe('https://api.resend.com/emails');
    expect(how.headers.Authorization).toBe('Bearer llave-de-prueba');
    const sent = JSON.parse(how.body);
    expect(sent).toMatchObject({
      to: ['hello@vlayer.app'],
      reply_to: 'pat@example.com',
      subject: 'Crash test for example.com',
    });
    expect(sent.text).toContain(good.about);
  });

  it('si falta algo, dice qué falta y no envía nada', async () => {
    const res = await ask({ ...good, email: 'pat' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ problems: ['email'] });
    expect(mail).not.toHaveBeenCalled();
  });

  it.each(['no es json', '', '[1,2]', 'x'.repeat(20_000)])('un cuerpo raro no pasa (%#)', async (body) => {
    expect((await ask(body)).status).toBe(400);
    expect(mail).not.toHaveBeenCalled();
  });

  it('un robot no puede enviar', async () => {
    bot.check.mockResolvedValue({ isBot: true });
    expect((await ask(good)).status).toBe(403);
    expect(mail).not.toHaveBeenCalled();
  });

  it('en una vista previa, que ya está detrás del login, el robot solo se ignora', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    bot.check.mockResolvedValue({ isBot: true });
    expect((await ask(good)).status).toBe(200);
  });

  it('si la revisión de robots se cae, la solicitud de una persona no se pierde', async () => {
    bot.check.mockRejectedValue(new Error('caída'));
    expect((await ask(good)).status).toBe(200);
  });

  it('sin el servicio de correo conectado lo dice, para que la página ofrezca otra salida', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    const res = await ask(good);
    expect(res.status).toBe(503);
    expect(mail).not.toHaveBeenCalled();
  });

  it.each([
    ['responde con error', () => mail.mockResolvedValue(new Response('no', { status: 422 }))],
    ['no responde', () => mail.mockRejectedValue(new Error('timeout'))],
  ])('si el servicio de correo %s, nunca dice que se envió', async (_, fail) => {
    fail();
    const res = await ask(good);
    expect(res.status).toBe(502);
    expect(await res.json()).not.toHaveProperty('sent');
  });

  it('en los registros no queda nada de lo que alguien escribió', async () => {
    mail.mockResolvedValue(new Response('no', { status: 422 }));
    await ask(good);
    expect(written.length).toBeGreaterThan(0);
    for (const part of [...Object.values(good), 'pat', 'llave-de-prueba']) expect(written.join('\n')).not.toContain(part);
  });
});
