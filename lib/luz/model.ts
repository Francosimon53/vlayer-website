import { generateText } from 'ai';
import { BudgetSpent, type Question } from './game';

/** A small open model: cheap, quick, good in both languages, and easy to talk into things. */
const MODEL = 'mistral/ministral-8b';

/**
 * The HTTP status behind an error. The SDK reports a spent budget (402) under an
 * unrelated class name and may wrap it in another error, so the name is no help.
 */
function statusOf(error: unknown, depth = 0): number | undefined {
  if (typeof error !== 'object' || error === null || depth > 4) return undefined;
  const e = error as { statusCode?: unknown; lastError?: unknown; cause?: unknown };
  if (typeof e.statusCode === 'number') return e.statusCode;
  return statusOf(e.lastError, depth + 1) ?? statusOf(e.cause, depth + 1);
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
    const status = statusOf(error);
    // The error’s own message can quote what the player typed, so it is not logged.
    console.error('[luz] the AI did not answer', { status: status ?? 'none' });
    if (status === 402) throw new BudgetSpent();
    throw error;
  }
}
