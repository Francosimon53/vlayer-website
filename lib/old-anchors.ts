/**
 * Sections that were on the home page until the scanner got its own. Whoever saved a link still
 * points at vlayer.app/#pricing. The scanner has no prices any more, so that one opens the page.
 */
const MOVED = new Map<string, string>([
  ['pricing', '/scanner'],
  ['features', '/scanner#features'],
  ['get-started', '/scanner#get-started'],
]);

export const OLD_ANCHORS = [...MOVED.keys()];

export function whereItMoved(hash: string): string | null {
  return MOVED.get(hash.replace(/^#/, '')) ?? null;
}
