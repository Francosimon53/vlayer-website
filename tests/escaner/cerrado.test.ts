import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import config from '@/next.config';

/** What an earlier link or a search result can still lead to. */
const OLD_PAGES = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth',
  '/dashboard',
  '/projects',
  '/scans',
  '/reports',
  '/settings',
  '/team',
  '/templates',
  '/pricing',
  '/agencies',
];

function files(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

describe('Las cuentas y los planes del escáner están cerrados', () => {
  it('cada dirección vieja lleva a la página del escáner, y ninguna página queda detrás', async () => {
    const redirects = (await config.redirects?.()) ?? [];
    for (const page of OLD_PAGES) {
      const rule = redirects.find(({ source }) => source.replace('/:path*', '') === page);
      expect(rule?.destination, page).toBe('/scanner');
      expect(existsSync(join('app', page)), page).toBe(false);
    }
    for (const { destination } of redirects) expect(existsSync(join('app', destination, 'page.tsx')), destination).toBe(true);
  });

  it('ninguna página lleva a la app, a su documentación ni a un plan de pago', () => {
    const sold = /(app|docs)\.vlayer\.app|\$\d+\s*(\/|a |per )?\s*mo(nth)?\b|free trial|14-day/i;
    const pages = ['app', 'components', 'lib', 'content/blog'].flatMap(files).filter((file) => /\.(tsx?|md)$/.test(file));
    expect(pages.length).toBeGreaterThan(50);
    expect(pages.filter((file) => sold.test(readFileSync(file, 'utf8')))).toEqual([]);
  });
});
