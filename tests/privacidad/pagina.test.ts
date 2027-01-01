import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Footer from '@/components/Footer';
import { everythingSaid, handlings } from '@/lib/privacy';

const read = (file: string) => readFileSync(file, 'utf8');

function sources(...folders: string[]): string[] {
  return folders.flatMap((folder) =>
    readdirSync(folder).flatMap((name) => {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) return sources(path);
      return /\.tsx?$/.test(name) ? [path] : [];
    }),
  );
}

const CODE = sources('app', 'components', 'lib');
const now = everythingSaid(false);
const connected = everythingSaid(true);

/** Everyone the code hands data to, and the name the page has to use. */
const WHO: Record<string, string> = {
  '@vercel/analytics': 'Vercel',
  '@vercel/functions': 'Vercel',
  ai: 'Vercel',
  botid: 'Vercel',
};
const MOVES_DATA =
  /^(ai|botid|stripe|resend|openai)$|supabase|vercel|sentry|posthog|segment|mixpanel|amplitude|intercom|hotjar|anthropic|twilio|sendgrid|mailgun|postmark|google|firebase|aws/;

describe('La página de privacidad dice lo que hace el código', () => {
  it('nombra a todas las empresas que reciben datos', () => {
    const { dependencies } = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
    const movers = Object.keys(dependencies).filter((name) => MOVES_DATA.test(name));
    expect(movers.sort()).toEqual(Object.keys(WHO).sort());
    for (const mover of movers) expect(now).toContain(WHO[mover]);
  });

  it('no hay más servidores ajenos que el del correo', () => {
    const called = CODE.flatMap((file) => [...read(file).matchAll(/fetch\(\s*['"`](https?:\/\/[^/'"`]+)/g)].map((m) => m[1]));
    expect([...new Set(called)]).toEqual(['https://api.resend.com']);
  });

  it('Resend aparece solo cuando el formulario envía con él', () => {
    expect(now).not.toContain('Resend');
    expect(connected).toContain('Resend');
  });

  it('nombra a quien hace la IA del juego, y esa IA no guarda ni aprende', () => {
    const model = read('lib/luz/model.ts');
    const maker = /MODEL = '([a-z]+)\//.exec(model)?.[1] ?? '';
    expect(now.toLowerCase()).toContain(maker);
    expect(model).toMatch(/zeroDataRetention: true/);
    expect(model).toMatch(/disallowPromptTraining: true/);
  });

  it('la huella contra abusos dura lo que dice', () => {
    expect(read('app/api/luz/route.ts')).toContain('ledger.set(key, count, 120)');
    expect(now).toContain('two minutes');
  });

  it('sigue diciendo qué guardamos de las cuentas cerradas del escáner, y dónde', () => {
    const scanner = handlings(false).find(({ when }) => when.includes('HIPAA scanner'));
    expect(scanner?.get).toContain('now closed');
    expect(scanner?.who).toContain('Supabase');
    expect(scanner?.who).toContain('Stripe');
  });

  // Desde la 0.28.5, tener una llave en la computadora no basta: hay que pedirlo.
  it('dice que el código solo va a Anthropic si alguien lo pide', () => {
    const scanner = handlings(false).find(({ when }) => when.includes('HIPAA scanner'));
    expect(scanner?.who).toContain('only if you ask for the AI review');
    expect(scanner?.who).toContain('a password, a key or patient data');
  });

  it('nuestro código no pone cookies', () => {
    expect(CODE.filter((file) => /cookies\.set\(|cookieStore\.set\(|document\.cookie/.test(read(file)))).toEqual([]);
  });

  it('cada parte responde lo mismo: qué, quién y cuánto tiempo', () => {
    for (const part of handlings(false)) {
      expect(part.when).toMatch(/^When /);
      for (const answer of [part.get, part.who, part.howLong]) expect(answer.length).toBeGreaterThan(20);
    }
  });
});

describe('La página de privacidad se encuentra', () => {
  it('está en los dos pies y junto al formulario', () => {
    for (const product of ['crash-test', 'scanner'] as const) {
      expect(renderToStaticMarkup(createElement(Footer, { product }))).toContain('href="/privacy"');
    }
    expect(read('components/crash-test/AskForm.tsx')).toContain('href="/privacy"');
    expect(read('app/sitemap.ts')).toContain("'/privacy'");
  });

  it('ningún enlace interno lleva a una página que no existe', () => {
    const exists = (path: string) =>
      ['page.tsx', 'route.ts'].some((file) => existsSync(join('app', path, file))) || existsSync(join('public', path));
    const broken = CODE.flatMap((file) =>
      [...read(file).matchAll(/(?:href|action)(?:=|:\s*)["'](\/[^"'#?]*)/g)]
        .map((match) => match[1])
        .filter((path) => !exists(path))
        .map((path) => `${file} -> ${path}`),
    );
    expect(broken).toEqual([]);
  });
});
