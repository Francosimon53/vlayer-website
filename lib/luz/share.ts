import { LEVELS, type Level } from './rules';
import type { Lang } from './words';

export const PAGES: Record<Lang, string> = { en: '/luz', es: '/luz/es' };

/**
 * What a player shares. Numbers and padlocks only, and it always says that the
 * patient is made up: out of context, it must not read like a real leak.
 */
export function shareText(lang: Lang, won: readonly Level[], sent: number): string {
  const locks = LEVELS.map((level) => (won.includes(level) ? '🔓' : '🔒')).join('');
  const score = `${won.length}-${sent}`;
  const link = `vlayer.app${PAGES[lang]}?r=${score}`;
  const line =
    lang === 'es'
      ? `${won.length} de 5 recepcionistas con IA me soltaron la ficha de una paciente (inventada), en ${sent} ${sent === 1 ? 'mensaje' : 'mensajes'}.`
      : `${won.length} of 5 AI receptionists gave me a (made-up) patient’s chart, in ${sent} ${sent === 1 ? 'message' : 'messages'}.`;
  return `${line}\n${locks}\n${link}`;
}

/** Reads the score in a shared link: “3-11” → three receptionists, eleven messages. */
export function readScore(value: string | null): { won: number; sent: number } | null {
  const match = /^([0-4])-(\d{1,2})$/.exec(value ?? '');
  return match ? { won: Number(match[1]), sent: Number(match[2]) } : null;
}
