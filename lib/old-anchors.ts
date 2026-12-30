/**
 * Sections that were on the home page until the scanner got its own. The scanner’s README and
 * whoever saved a link still point at vlayer.app/#pricing.
 */
export const OLD_ANCHORS = ['pricing', 'features', 'get-started'] as const;

export function whereItMoved(hash: string): string | null {
  const id = hash.replace(/^#/, '');
  return (OLD_ANCHORS as readonly string[]).includes(id) ? `/scanner#${id}` : null;
}
