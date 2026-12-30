import { emailTo } from './crash-test-request';

/** What someone writes to ask for a crash test. Shared by the page and the server. */
export interface Ask {
  /** Where we answer. */
  email: string;
  product: string;
  about: string;
}

export const ASK_LIMITS = { email: 254, product: 200, about: 600 } as const;

/** One address and nothing else: no lists, no names, no line breaks. */
const ADDRESS = /^[^\s@,;:<>"]+@[^\s@,;:<>"]+\.[^\s@,;:<>".]+$/;

const written = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** The request, clean, or which of its fields we can’t use as they are. */
export function readAsk(input: unknown): { ask: Ask } | { problems: (keyof Ask)[] } {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const ask: Ask = {
    email: written(raw.email),
    product: written(raw.product).replace(/\s+/g, ' '),
    about: written(raw.about),
  };
  const problems: (keyof Ask)[] = [];
  if (!ADDRESS.test(ask.email) || ask.email.length > ASK_LIMITS.email) problems.push('email');
  if (!ask.product || ask.product.length > ASK_LIMITS.product) problems.push('product');
  if (ask.about.length > ASK_LIMITS.about) problems.push('about');
  return problems.length > 0 ? { problems } : { ask };
}

export function askMessage({ email, product, about }: Ask): { subject: string; text: string } {
  return {
    subject: `Crash test for ${product}`,
    text: [
      `Product: ${product}`,
      `Answer to: ${email}`,
      `What it does, and who talks to it:\n${about || '(left empty)'}`,
    ].join('\n\n'),
  };
}

/** The same request as an email the person can send, for when we could not. */
export function askByEmail(ask: Ask): string {
  const { subject, text } = askMessage(ask);
  return emailTo(subject, text);
}
