import { checkBotId } from 'botid/server';
import { askMessage, readAsk } from '@/lib/ask';
import { ASK_ADDRESS } from '@/lib/crash-test-request';

/** Longer than any request that fits the form. */
const LONGEST_BODY = 10_000;

/** The domain has to be verified in Resend. */
const FROM = 'vlayer <requests@vlayer.app>';

/** A person’s request matters more than the check: if it is down, let them through. */
async function looksLikeABot(): Promise<boolean> {
  try {
    return (await checkBotId()).isBot;
  } catch {
    console.error('[ask] the bot check did not answer');
    return false;
  }
}

/**
 * Sends a request for a crash test to our inbox. Nothing is stored here, and what the
 * person wrote never reaches the logs.
 */
export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  let body: unknown = null;
  try {
    if (raw.length <= LONGEST_BODY) body = JSON.parse(raw);
  } catch {
    // Read below as an empty request.
  }
  const read = readAsk(body);
  if ('problems' in read) return Response.json({ problems: read.problems }, { status: 400 });

  // Previews are already behind Vercel’s login.
  if (process.env.VERCEL_ENV !== 'preview' && (await looksLikeABot())) {
    return Response.json({ error: 'bot' }, { status: 403 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[ask] RESEND_API_KEY is missing: a request could not be sent');
    return Response.json({ error: 'not_connected' }, { status: 503 });
  }

  const { subject, text } = askMessage(read.ask);
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [ASK_ADDRESS], reply_to: read.ask.email, subject, text }),
    signal: AbortSignal.timeout(8_000),
  }).catch(() => null);

  if (!sent?.ok) {
    console.error(`[ask] the email service answered ${sent?.status ?? 'nothing'}: a request could not be sent`);
    return Response.json({ error: 'not_sent' }, { status: 502 });
  }
  return Response.json({ sent: true });
}
