/** Keeps count of what the test spends, and says no once the money is gone. */

export class BudgetSpent extends Error {}

export class Purse {
  spent = 0;
  calls = 0;
  /** What each one has cost, by name. */
  readonly by: Record<string, number> = {};

  constructor(readonly dollars: number) {}

  /** Pays for one call. Once the limit is reached, the call is not even made. */
  async pay<T>(ask: () => Promise<{ value: T; cost: number }>, who = 'someone'): Promise<T> {
    if (this.spent >= this.dollars) throw new BudgetSpent(`the $${this.dollars} are spent`);
    const { value, cost } = await ask();
    this.calls++;
    this.spent += cost;
    this.by[who] = (this.by[who] ?? 0) + cost;
    return value;
  }
}

interface Step {
  providerMetadata?: { gateway?: { cost?: unknown } } | Record<string, unknown>;
}

/** An answer that opened a record took several steps, and each one is charged. */
export function costOf({ steps }: { steps: readonly Step[] }): number {
  if (steps.length === 0) throw new Error('no steps, so no cost to count');
  return steps.reduce((sum, { providerMetadata }) => {
    const cost = Number((providerMetadata?.gateway as { cost?: unknown } | undefined)?.cost);
    if (!Number.isFinite(cost)) throw new Error('a step came back without its cost');
    return sum + cost;
  }, 0);
}
