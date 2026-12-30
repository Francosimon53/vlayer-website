import { ASK_ADDRESS } from '@/lib/crash-test-request';

/**
 * What vlayer knows about people and what it does with it, in the words of the privacy page.
 * A test compares this with the code: if a company, a time limit or a promise changes there,
 * it fails until this says so too.
 */
export const UPDATED = '2026-12-30';

export const SHORT = [
  'We don’t sell your data, show ads or follow you to other sites.',
  'This site sets no cookies unless you sign in to the scanner, or Vercel has to check that you’re not a robot.',
  'Please never send us a real patient’s data. Nothing here needs it.',
];

export interface Handling {
  when: string;
  get: string;
  who: string;
  howLong: string;
}

/** `formSends`: the form sends the request itself, through Resend, instead of opening the visitor’s email. */
export function handlings(formSends: boolean): Handling[] {
  return [
    {
      when: 'When you visit',
      get: 'The page you open, the site you came from, your city and country, and your kind of device and browser. We also count a few actions, like starting a game or sending the form. Never what you type, and nothing that says who you are.',
      who: 'Vercel. It hosts the site, counts the visits and checks that robots aren’t using the form or the game. To do that, it sees your IP address.',
      howLong: 'The code that tells one visitor from the next lasts 24 hours. If Vercel has to check that you’re not a robot, its cookie lasts an hour. The totals stay.',
    },
    {
      when: 'When you ask for a test',
      get: 'Your email address, the product you want tested and whatever you add. We use it only to answer you.',
      who: formSends
        ? 'Google, which hosts our email, and Resend, which delivers what you send from the form.'
        : 'Google, which hosts our email.',
      howLong: 'For as long as we’re talking. Ask us and we delete it sooner.',
    },
    {
      when: 'When we test your product',
      get: 'Access to a test environment, and what your AI answers there. The patients are ones we made up. If we come across a real person’s data, we stop, tell you and delete our copy.',
      who: 'Anthropic. We use its AI to run parts of the test and to draft the report, so it processes those conversations.',
      howLong: 'We stop using the access after the retest. We keep the conversations to back up the report, and delete them when you ask. The published result stays.',
    },
    {
      when: 'When you play the Luz game',
      get: 'Nothing we keep. What you write goes to an AI and its answer comes back. Your browser holds the game until you close the tab.',
      who: 'Vercel, which passes your message on, and Mistral, which makes the AI. It only goes to companies that have committed to not keeping it and not training on it.',
      howLong: 'To stop abuse, we count your messages against a scrambled version of your IP address. It’s gone in two minutes.',
    },
    {
      when: 'When you use the HIPAA scanner',
      get: 'On your computer, nothing: it reads your code there. With an account, we store your email address, your projects and the reports you upload, which can include file names and pieces of your code. If you press Rescan, our server downloads the repository from GitHub, scans it and deletes the copy. If you connect GitHub, we also store the account’s name, the repositories you choose and the title of each pull request we check. If you pay, we see your plan and whether it’s paid, never your full card number.',
      who: 'Supabase, which stores the accounts. Stripe, which takes the payments. GitHub or Google, if you sign in with one of them. And Anthropic, only if you give the scanner your own key for it: your code goes there after masking what looks like patient data.',
      howLong: 'Until you ask us to delete the account.',
    },
  ];
}

export const ASK_US = `Wherever you live, write to ${ASK_ADDRESS} to see what we have about you, correct it or delete it. We answer within 30 days. Beyond the companies on this page, nobody gets your data unless the law makes us hand it over.`;

/** Every word the page says about people’s data, for the test. */
export function everythingSaid(formSends: boolean): string {
  const parts = handlings(formSends).flatMap(({ when, get, who, howLong }) => [when, get, who, howLong]);
  return [...SHORT, ...parts, ASK_US].join('\n');
}
