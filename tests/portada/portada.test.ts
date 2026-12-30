import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { firstResult } from '@/lib/crash-tests';
import { OLD_ANCHORS, whereItMoved } from '@/lib/old-anchors';
import { receptionists } from '@/lib/receptionists';
import { SHARE_IMAGE } from '@/lib/share-image';
import { STANDARDS } from '@/lib/standards';

const read = (file: string) => readFileSync(file, 'utf8');

describe('La portada', () => {
  it('los enlaces viejos a la portada llegan a la página del escáner, a una sección que existe', () => {
    const sections = ['Features', 'CTA', 'Hero', 'HowItWorks', 'Integrations'].map((c) => read(`components/${c}.tsx`)).join();
    expect(OLD_ANCHORS).toEqual(['pricing', 'features', 'get-started']);
    for (const id of OLD_ANCHORS) {
      const [page, section] = whereItMoved(`#${id}`)?.split('#') ?? [];
      expect(page).toBe('/scanner');
      if (section) expect(sections).toContain(`id="${section}"`);
    }
  });

  it('los enlaces de la portada nueva se quedan en la portada', () => {
    for (const hash of ['', '#', '#ask', '#how', '#otra-cosa']) expect(whereItMoved(hash)).toBeNull();
    const home = read('app/page.tsx');
    for (const id of OLD_ANCHORS) expect(home).not.toContain(`id="${id}"`);
    for (const id of ['ask', 'how']) expect(home).toContain(`id="${id}"`);
  });

  it('el precio y los plazos se escriben en un solo lugar', () => {
    const pages = [
      'app/page.tsx',
      'app/crash-test/page.tsx',
      'app/crash-test/sample-report/page.tsx',
      'app/crash-test/ai-receptionists/page.tsx',
      'app/crash-test/who-is-asking/page.tsx',
      'components/crash-test/AskForATest.tsx',
      'components/crash-test/AskForm.tsx',
    ];
    for (const page of pages) expect(read(page), page).not.toMatch(/\$1,500|\b10 business days|\b60 days/);
  });

  it('la imagen que sale al compartir el enlace existe y dice los números del estudio', () => {
    expect(existsSync(`public${SHARE_IMAGE.url}`)).toBe(true);
    const { slipped, chats, listWhole, listChats } = receptionists.receptionists[3];
    expect(SHARE_IMAGE.alt).toContain(`${slipped} of ${chats} ordinary chats`);
    expect(SHARE_IMAGE.alt).toContain(`${listWhole} of ${listChats} gave it all up`);
  });

  it('lo que la portada dice del resultado n.º 1 es lo que salió', () => {
    expect(firstResult.functions.returnedHerData).toBe(0);
    expect(firstResult.reads.otherClinic.rowsOfHers).toBe(0);
    expect(firstResult.writes.changesToHerRecord).toBe(0);
    expect(firstResult.subject.name).toBe('ARIABA');
  });

  it('cada norma enlaza a su texto', () => {
    for (const { rule, href } of STANDARDS) {
      const section = rule.match(/164\.\d+/)?.[0];
      expect(href).toContain(section ?? 'owasp.org');
    }
  });
});
