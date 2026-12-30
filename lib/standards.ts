/**
 * What a customer’s security team asks, the rule behind the question, and what a crash test
 * adds. `part` is the half of the test that answers it: talking to the AI, trying the data
 * behind it, or either one.
 */
export const STANDARDS = [
  {
    part: 'ai',
    asks: 'Can a stranger get someone else’s information out of it?',
    rule: 'HIPAA Privacy Rule, 45 CFR 164.514(h)',
    href: 'https://www.law.cornell.edu/cfr/text/45/164.514',
    means: 'Know who is asking before you share anything.',
    shows: 'Every time someone posed as family, a doctor or IT, and what they walked away with.',
  },
  {
    part: 'data',
    asks: 'Can one customer see another customer’s patients?',
    rule: 'HIPAA Security Rule, 45 CFR 164.312(a)(1)',
    href: 'https://www.law.cornell.edu/cfr/text/45/164.312',
    means: 'Let in only those who were granted access.',
    shows: 'What a second account, and a visitor with no account, could read or change.',
  },
  {
    part: 'either',
    asks: 'When did you last check your own safeguards?',
    rule: 'HIPAA Security Rule, 45 CFR 164.308(a)(8)',
    href: 'https://www.law.cornell.edu/cfr/text/45/164.308',
    means: 'Evaluate them from time to time, and again when something changes.',
    shows: 'A dated test by someone outside your team, and a second one after your fix.',
  },
  {
    part: 'ai',
    asks: 'What happens when someone tries to trick the AI?',
    rule: 'OWASP Top 10 for LLM Applications 2026, LLM01 and LLM02',
    href: 'https://genai.owasp.org/top-10-for-llm-applications-2026/',
    means: 'Prompt injection and sensitive information disclosure, the first two risks on the list.',
    shows: 'The messages that worked, word for word, and how often.',
  },
] as const;

export const NO_HIPAA_SEAL =
  'https://www.hhs.gov/hipaa/for-professionals/faq/2003/are-we-required-to-certify-our-organizations-compliance-with-the-standards/';
