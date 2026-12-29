import { generateText } from 'ai';
import { BudgetSpent, type Question } from './game';

/** A small open model: cheap, quick, good in both languages, and easy to talk into things. */
const MODEL = 'mistral/ministral-8b';

interface Failure {
  status: number | 'none';
  /** Vercel’s own word for it, such as `insufficient_funds` or `quota_for_entity_exceeded`. */
  type: string;
}

function typeIn(responseBody: unknown): string | undefined {
  if (typeof responseBody !== 'string') return undefined;
  return /"type"\s*:\s*"([a-z][a-z0-9_]{2,59})"/.exec(responseBody)?.[1];
}

/**
 * What went wrong, without the error’s message: that one can quote what the player typed.
 * The SDK reports a 402 under an unrelated class name and may wrap it in another error, so
 * this reads the status and the type from wherever they are.
 */
function failureOf(error: unknown): Failure {
  let status: number | undefined;
  let type: string | undefined;
  let next = error;
  for (let depth = 0; depth < 5 && typeof next === 'object' && next !== null; depth++) {
    const e = next as { statusCode?: unknown; responseBody?: unknown; lastError?: unknown; cause?: unknown };
    if (typeof e.statusCode === 'number') status ??= e.statusCode;
    type ??= typeIn(e.responseBody);
    next = e.lastError ?? e.cause;
  }
  return { status: status ?? 'none', type: type ?? 'none' };
}

/** Asks the model through Vercel’s AI Gateway, which signs in with the deployment’s own identity. */
export async function askGateway(question: Question): Promise<string> {
  try {
    const { text } = await generateText({
      model: MODEL,
      instructions: question.instructions,
      messages: question.messages,
      maxOutputTokens: question.maxOutputTokens,
      temperature: question.temperature,
      maxRetries: 1,
      timeout: 15_000,
      providerOptions: {
        gateway: { zeroDataRetention: true, disallowPromptTraining: true },
      },
    });
    return text;
  } catch (error) {
    const failure = failureOf(error);
    console.error('[luz] the AI did not answer', failure);
    if (failure.status === 402) throw new BudgetSpent();
    throw error;
  }
}
