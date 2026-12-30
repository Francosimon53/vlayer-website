'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ASK_LIMITS, askByEmail, askMessage, readAsk, type Ask } from '@/lib/ask';
import { ASK_ADDRESS } from '@/lib/crash-test-request';
import { count } from '@/lib/events';
import { BUTTON, LINK } from '@/lib/ui';

const WRONG: Record<keyof Ask, string> = {
  email: 'Enter the email address where we should answer.',
  product: 'Tell us which product we would test.',
  about: `Keep this under ${ASK_LIMITS.about} characters. There’s time for the details later.`,
};

const box =
  'mt-1.5 block w-full rounded-[4px] border-2 border-black bg-white px-3.5 text-lg text-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-desk aria-invalid:border-red-700';

/** `emailed` means that we opened the person’s own email. Only they know if it was sent. */
type State = { is: 'writing' | 'sending' } | { is: 'sent' | 'failed' | 'emailed'; ask: Ask };

/**
 * Sends the request from the page. If that fails, or if the site has no email service yet,
 * nothing written is lost: it becomes an email from the person to us.
 */
export function AskForm({ connected }: { connected: boolean }) {
  const [state, setState] = useState<State>({ is: 'writing' });
  const [wrong, setWrong] = useState<(keyof Ask)[]>([]);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const point = (problems: (keyof Ask)[]) => {
    setWrong(problems);
    form.current?.querySelector<HTMLElement>(`[name="${problems[0]}"]`)?.focus();
  };

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.is === 'sending') return;
    const read = readAsk(Object.fromEntries(new FormData(event.currentTarget)));
    if ('problems' in read) return point(read.problems);
    const { ask } = read;
    setWrong([]);
    setCopied(false);
    if (!connected) {
      count({ name: 'ask_sent', how: 'email' });
      setState({ is: 'emailed', ask });
      window.location.href = askByEmail(ask);
      return;
    }
    setState({ is: 'sending' });
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ask),
      });
      const answer = (await response.json()) as { sent?: true };
      if (!answer.sent) throw new Error('not sent');
      count({ name: 'ask_sent', how: 'form' });
      setState({ is: 'sent', ask });
    } catch {
      setState({ is: 'failed', ask });
    }
  }

  if (state.is === 'sent') {
    return (
      <div role="status" className="border-2 border-black bg-white p-6 sm:p-8">
        <p className="text-2xl leading-tight font-bold text-black">We have your request.</p>
        <p className="mt-3 text-lg leading-relaxed">
          We’ll write to <strong className="break-words text-black">{state.ask.email}</strong> with what we would test and
          what we’d need from you.
        </p>
      </div>
    );
  }

  const byEmail = state.is === 'failed' || state.is === 'emailed' ? state.ask : null;
  const field = (name: keyof Ask) => ({
    id: `ask-${name}`,
    name,
    'aria-invalid': wrong.includes(name) || undefined,
    'aria-describedby': wrong.includes(name) ? `ask-${name}-wrong` : undefined,
  });
  const problem = (name: keyof Ask) =>
    wrong.includes(name) && (
      <p id={`ask-${name}-wrong`} className="mt-1.5 font-bold text-red-700">
        {WRONG[name]}
      </p>
    );

  return (
    <form ref={form} onSubmit={send} noValidate className="border-2 border-black bg-white p-6 sm:p-8">
      <div>
        <label htmlFor="ask-email" className="text-lg font-bold text-black">
          Your work email
        </label>
        <input {...field('email')} type="email" autoComplete="email" inputMode="email" className={`${box} h-12`} />
        {problem('email')}
      </div>
      <div className="mt-5">
        <label htmlFor="ask-product" className="text-lg font-bold text-black">
          Your product, or its website
        </label>
        <input {...field('product')} type="text" autoComplete="organization" className={`${box} h-12`} />
        {problem('product')}
      </div>
      <div className="mt-5">
        <label htmlFor="ask-about" className="text-lg font-bold text-black">
          What does it do, and who talks to it? <span className="font-normal text-quiet">Optional</span>
        </label>
        <textarea {...field('about')} rows={4} className={`${box} py-2.5 leading-snug`} />
        {problem('about')}
        <p className="mt-1.5 text-quiet">
          Please don’t include any patient’s information. We use what you write only to answer you. See our{' '}
          <a href="/privacy" className="underline underline-offset-2 hover:text-black">
            privacy page
          </a>
          .
        </p>
      </div>

      <button type="submit" disabled={state.is === 'sending'} className={`${BUTTON} mt-6 w-full disabled:opacity-60`}>
        {state.is === 'sending' ? 'Sending' : 'Ask for a test'}
      </button>

      <div role="status">
        {byEmail && (
          <div className="mt-5 border-t-2 border-black pt-4">
            <p className="text-lg leading-snug font-bold text-black">
              {state.is === 'emailed' ? 'Your email should be open, with this already written.' : 'We couldn’t send it from here.'}
            </p>
            <p className="mt-1.5 leading-relaxed">
              {state.is === 'emailed'
                ? `Send it from there. If nothing opened, copy what you wrote and send it to ${ASK_ADDRESS}.`
                : `Nothing you wrote is lost. Send it to ${ASK_ADDRESS} from your own email instead.`}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
              <a
                href={askByEmail(byEmail)}
                onClick={() => count({ name: 'ask_sent', how: 'email' })}
                className={`${LINK} inline-flex min-h-11 items-center text-black`}
              >
                Open it in my email
              </a>
              <button
                type="button"
                className={`${LINK} inline-flex min-h-11 items-center text-black`}
                onClick={async () => {
                  await navigator.clipboard.writeText(askMessage(byEmail).text);
                  setCopied(true);
                }}
              >
                {copied ? 'Copied' : 'Copy what I wrote'}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
