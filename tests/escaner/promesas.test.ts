import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const PAGE = ['app/scanner/page.tsx', ...['Hero', 'Features', 'HowItWorks', 'Integrations', 'CTA'].map((name) => `components/${name}.tsx`)];
const text = PAGE.map((file) => readFileSync(file, 'utf8')).join('\n');

describe('La página del escáner solo promete lo que hace', () => {
  it('no dice que un proyecto cumple, ni que el informe sirve de prueba', () => {
    const promises = /: Compliant|\bensure\b|meets? HIPAA|proof it|security review|from day one|non-compliant|sha-?256|in 30 seconds/i;
    expect(text.match(promises)?.[0]).toBeUndefined();
  });

  it('dice dónde se queda el código, y cuándo sale', () => {
    expect(text.replace(/\s+/g, ' ')).toContain('Your code stays on your computer. It only goes to an AI if you ask for it.');
  });

  it('avisa que un escaneo limpio no prueba que se cumple con HIPAA', () => {
    expect(text.replace(/\s+/g, ' ')).toContain('a clean scan doesn&apos;t prove that you comply with HIPAA');
  });
});
