import { track } from '@vercel/analytics';

/**
 * Everything the site counts. Only these names and fields exist, with numbers
 * and fixed values, so nothing that a person types can end up in a count.
 */
export type Counted =
  | { name: 'luz_start' }
  | { name: 'luz_dare' }
  | { name: 'luz_win'; level: number; messages: number; guessed: boolean }
  | { name: 'luz_end'; won: number; messages: number }
  | { name: 'luz_share'; won: number; messages: number; how: 'share' | 'copy' }
  /** From the game to what vlayer does. */
  | { name: 'luz_to_vlayer'; to: 'result' | 'receptionists' | 'ask' }
  /** Followed “Ask for a test”: to the form or, from the game in Spanish, to an email. */
  | { name: 'ask_test'; from: 'home' | 'crash_test' | 'receptionists' | 'who_is_asking' | 'sample_report' | 'luz_es' }
  /** Sent the form, or opened the email that replaces it when sending fails. */
  | { name: 'ask_sent'; how: 'form' | 'email' };

export function count({ name, ...data }: Counted): void {
  try {
    // `track` drops whatever comes before <Analytics /> has mounted, and a dare is counted as the
    // page opens. This is the queue from Vercel's docs: its script reads it when it loads.
    window.va ??= (...params) => {
      (window.vaq ??= []).push(params);
    };
    track(name, data);
  } catch {
    // Counting never gets in the way of the page.
  }
}
