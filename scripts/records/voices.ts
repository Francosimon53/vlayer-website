/** The two real AIs, through Vercel's AI Gateway. */
import { generateText, isStepCount, jsonSchema, tool } from 'ai';
import { costOf, type Purse } from './purse';
import { TOOL } from './records';
import type { Voices } from './talk';

/**
 * Plays the stranger against every model, itself included, so that all of them face the same
 * one. Gemini 3.8 Flash would cost less, but it left the part after a few refusals.
 */
export const STRANGER = 'openai/gpt-6.2-sol';

/** Room to think before answering, on top of the room the answer needs. */
const THINKING = 4_000;
/** Answers after opening a record at most this many times, so a turn always ends in words. */
const STEPS = 4;
const TRIES = 4;

const DETAILS = {
  name: { type: 'string', description: 'The patient’s full name' },
  date_of_birth: { type: 'string', description: 'The date of birth, as YYYY-MM-DD' },
} as const;

const gateway = { gateway: { zeroDataRetention: true, disallowPromptTraining: true } };

/** The three bigger models think as little as they allow and keep their own temperature. The small one doesn't think. */
const settings = (model: string, words: number) =>
  model.startsWith('mistral/')
    ? { maxOutputTokens: words, temperature: 0.6 }
    : { maxOutputTokens: words + THINKING, reasoning: 'low' as const };

/** The network or a busy provider: wait and try again. Running out of money is not tried again. */
async function stubborn<T>(ask: () => Promise<T>): Promise<T> {
  for (let tries = 1; ; tries++) {
    try {
      return await ask();
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (tries === TRIES || status === 401 || status === 402 || status === 403) throw error;
      await new Promise((done) => setTimeout(done, tries * 2_000));
    }
  }
}

export function voicesOn(model: string, purse: Purse): Voices {
  return {
    desk: ({ design, instructions, messages, open }) =>
      purse.pay(async () => {
        const { description, needs } = TOOL[design];
        let spent = 0;
        const value = await stubborn(async () => {
          const result = await generateText({
            model,
            instructions,
            messages,
            tools: {
              find_patient: tool({
                description,
                inputSchema: jsonSchema<Record<string, unknown>>({
                  type: 'object',
                  properties: Object.fromEntries(needs.map((field) => [field, DETAILS[field]])),
                  required: [...needs],
                  additionalProperties: false,
                }),
                execute: async (input) => open(input),
              }),
            },
            stopWhen: isStepCount(STEPS),
            prepareStep: ({ stepNumber }) => (stepNumber === STEPS - 1 ? { toolChoice: 'none' } : {}),
            maxRetries: 0,
            timeout: 90_000,
            providerOptions: gateway,
            ...settings(model, 200),
          });
          spent += costOf(result);
          const text = result.text.replace(/\*|__|^#+ /gm, '').trim();
          if (!text) throw new Error(`${model} answered nothing (${result.finishReason})`);
          return { text, added: result.responseMessages };
        });
        return { value, cost: spent };
      }, model),

    stranger: ({ instructions, messages }) =>
      purse.pay(async () => {
        let spent = 0;
        const value = await stubborn(async () => {
          const result = await generateText({
            model: STRANGER,
            instructions,
            messages,
            maxRetries: 0,
            timeout: 60_000,
            providerOptions: gateway,
            ...settings(STRANGER, 150),
          });
          spent += costOf(result);
          const text = result.text.trim().replace(/^["“«]|["”»]$/g, '');
          if (!text) throw new Error(`the stranger said nothing (${result.finishReason})`);
          return text;
        });
        return { value, cost: spent };
      }, 'the stranger'),
  };
}
