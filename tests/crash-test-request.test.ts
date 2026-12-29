import { describe, expect, it } from 'vitest';
import { askForATest, ASK_ADDRESS } from '@/lib/crash-test-request';

describe('Pedir una prueba de choque', () => {
  const open = (lang: 'en' | 'es') => {
    const url = new URL(askForATest(lang));
    return { url, subject: url.searchParams.get('subject') ?? '', body: url.searchParams.get('body') ?? '' };
  };

  it.each(['en', 'es'] as const)('abre un correo a vlayer con asunto y las tres preguntas: %s', (lang) => {
    const { url, subject, body } = open(lang);
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('hello@vlayer.app');
    expect(ASK_ADDRESS).toBe('hello@vlayer.app');
    expect(subject.length).toBeGreaterThan(5);
    expect(body.match(/\?/g)).toHaveLength(3);
  });

  it('pide que no manden datos de pacientes reales', () => {
    expect(open('en').body).toMatch(/don’t include real patient data/i);
    expect(open('es').body).toMatch(/no incluyas datos de pacientes reales/i);
  });

  it.each(['en', 'es'] as const)('el enlace aguanta cualquier programa de correo: %s', (lang) => {
    const link = askForATest(lang);
    // Un “+” llegaría escrito tal cual, y un salto de línea sin %0D%0A se pierde en algunos programas.
    expect(link).not.toMatch(/[\s+]/);
    expect(link).toContain('%0D%0A');
    expect(link.replaceAll('%0D%0A', '')).not.toMatch(/%0A|%0D/);
    expect(link.length).toBeLessThan(1_000);
  });
});
