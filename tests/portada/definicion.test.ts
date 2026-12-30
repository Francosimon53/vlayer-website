import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import { WHAT_VLAYER_IS } from '@/lib/vlayer';

const read = (file: string) => readFileSync(file, 'utf8');
const links = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);

const CRASH_TEST_PAGES = [
  'app/page.tsx',
  'app/crash-test/page.tsx',
  'app/crash-test/sample-report/page.tsx',
  'app/crash-test/ai-receptionists/page.tsx',
];

describe('Qué es vlayer hoy', () => {
  it('las páginas de la prueba llevan el menú y el pie de la prueba', () => {
    for (const page of CRASH_TEST_PAGES) {
      expect(read(page), page).toContain('<Navbar product="crash-test" />');
      expect(read(page), page).toContain('<Footer product="crash-test" />');
    }
  });

  it('la portada no habla del escáner', () => {
    expect(read('app/page.tsx')).not.toMatch(/scanner/i);
  });

  it('el menú de la prueba no lleva al escáner', () => {
    expect(renderToStaticMarkup(createElement(Navbar, { product: 'crash-test' }))).not.toMatch(/scan/i);
  });

  it('el pie dice qué es vlayer y deja un solo enlace para quien busque el escáner', () => {
    const html = renderToStaticMarkup(createElement(Footer, { product: 'crash-test' }));
    expect(html).toContain(`${WHAT_VLAYER_IS}.`);
    expect(html.match(/scanner/gi)).toHaveLength(2); // the link and its text
    expect(links(html).filter((href) => /scanner|docs|play\.|agencies|github/.test(href))).toEqual(['/scanner']);
  });

  it('las páginas del escáner conservan todos sus enlaces', () => {
    const footer = links(renderToStaticMarkup(createElement(Footer)));
    for (const href of ['/scanner', '/scanner#pricing', '/agencies', 'https://docs.vlayer.app', 'https://play.vlayer.app', '/blog']) {
      expect(footer).toContain(href);
    }
    expect(links(renderToStaticMarkup(createElement(Navbar)))).toContain('/scanner#pricing');
  });

  it('la ficha que heredan todas las páginas no llama escáner a vlayer', () => {
    const layout = read('app/layout.tsx');
    expect(layout).not.toMatch(/scan|CLI/);
    expect(layout).toContain('WHAT_VLAYER_IS');
  });

  it('el README empieza por lo que vlayer es hoy', () => {
    expect(read('README.md').split('\n## ')[0].toLowerCase()).toContain(WHAT_VLAYER_IS.toLowerCase());
  });
});
