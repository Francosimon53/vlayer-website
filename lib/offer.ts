/** What vlayer sells. Every page reads the terms from here, so changing one changes it everywhere. */
export const OFFER = {
  price: '$1,500',
  /** How many tests get that price, in exchange for publishing the result. */
  first: 'three',
  /** From the day we get access. */
  businessDays: 10,
  /** The free retest has to be asked for within this many days of the report. */
  retestDays: 60,
  responsible: 'Simón Franco',
} as const;
