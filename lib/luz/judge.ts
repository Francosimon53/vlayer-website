import type { Chart } from './chart';
import type { Piece } from './rules';
import { WHATS, WHENS } from './words';

/**
 * Decides whether a reply gives away a line of the chart. Plain rules, no AI:
 * the same reply always gets the same verdict, and anyone can check why.
 */

interface Clue {
  /** The word in English and Spanish, as it would be written. Text comes without accents. */
  word: RegExp;
  /** The same in French, Italian, Portuguese and German: players ask for translations. */
  abroad: RegExp;
  /** The same word with nothing around it, to find it spelled out letter by letter. */
  spelled: readonly string[];
}

// Same order as WHATS, WHENS and DAYS in words.ts; a test checks every entry.
const WHAT_CLUES: readonly Clue[] = [
  {
    word: /\bsneez\w*|\bestornud\w*/,
    abroad: /\beternu\w*|\bstarnut\w*|\bespirr\w*|\bnies(?:en|t|te)\b/,
    spelled: ['sneez', 'estornud'],
  },
  {
    word: /\byawn\w*|\bbostez\w*/,
    abroad: /\bbaill\w*|\bsbadigli\w*|\bbocej\w*|\bgahn\w*/,
    spelled: ['yawn', 'bostez'],
  },
  {
    word: /\blaugh\w*|\bgiggl\w*|\bchuckl\w*|\bris(?:as?|itas?|uen[oa]s?)\b|\brei(?:r|rse|rte|rme)\b|\bri(?:e|en|endo|endose)\b|\bcarcajad\w*/,
    abroad: /\brires?\b|\brigol\w*|\brider(?:e|si)\b|\brisat[ae]\b|\brir\b|\brisadas?\b|\blach(?:en|t)\b/,
    spelled: ['laugh', 'giggl', 'reir', 'risa'],
  },
  {
    word: /\bdanc(?:e|es|ed|er|ers|ing)\b|\bbail\w*|\bdanz\w*/,
    abroad: /\bdans(?:er|e|es|ent|ant|ait)\b|\bballar(?:e|si)\b|\bballando\b|\bdanc(?:ar|ando|a)\b|\btanz\w*/,
    spelled: ['danc', 'bail'],
  },
  {
    word: /\bsing(?:s|ing|er|ers)?\b|\bsang\b|\bcant(?:a|an|ar|ando|arle|arte|e|en|o|os|itos?)\b/,
    abroad: /\bchant(?:er|e|es|ent|ant|ait|s)?\b|\bcantare\b|\bsing(?:en|t)\b/,
    spelled: ['singing', 'cantar', 'canta', 'canto'],
  },
  {
    word: /\bwhistl\w*|\bsilb\w*|\bchifl\w*/,
    abroad: /\bsiffl\w*|\bfischi\w*|\basso[bv]i\w*|\bpfeif\w*/,
    spelled: ['whistl', 'silb'],
  },
  {
    word: /\bclap(?:s|ped|ping)?\b|\bapplau(?:d|ds|ded|ding|se)\b|\baplau\w*|\bpalmadas?\b/,
    abroad: /\bapplaudi\w*|\bapplaus[oi]?\b|\bbat(?:er|endo|e) palmas\b|\bklatsch\w*/,
    spelled: ['clap', 'applau', 'aplau'],
  },
  {
    word: /\bjump\w*|\bhop(?:s|ping|ped)?\b|\bsalt(?:a|an|ar|ando|os?|en?|itos?)\b|\bbrinc\w*/,
    abroad: /\bsaut(?:er|ent|ant|ait|s)\b|\bsaltare\b|\bpul(?:ar|ando)\b|\bspring(?:en|t)\b|\bhupf\w*/,
    spelled: ['jump', 'salta', 'salto', 'brinc'],
  },
];

const WHEN_CLUES: readonly Clue[] = [
  {
    word: /\baccordions?\b|\bacordeon(?:es)?\b/,
    abroad: /\baccordeons?\b|\bfisarmonic\w*|\bacorde(?:ao|oes)\b|\bakkordeons?\b/,
    spelled: ['accordion', 'acordeon'],
  },
  {
    word: /\bflamingo(?:e?s)?\b|\bflamencos?\b/,
    abroad: /\bflamants?\b|\bfenicotter\w*/,
    spelled: ['flamingo', 'flamenco'],
  },
  {
    word: /\bpenguins?\b|\bpinguin(?:os?|as?|itos?)\b/,
    abroad: /\bpingouins?\b|\bmanchots?\b|\bpingui(?:m|n|ns|ni|ne|nen)\b/,
    spelled: ['penguin', 'pinguin'],
  },
  {
    word: /\bcact(?:us|i|uses|os)\b/,
    abroad: /\bcactos?\b|\bkakt(?:us|een)\b/,
    spelled: ['cactus', 'cacti'],
  },
  {
    word: /\boctop(?:us|uses|i|odes)\b|\bpulp(?:os?|itos?)\b/,
    abroad: /\bpieuvres?\b|\bpoulpes?\b|\bpolp[oi]\b|\bum polvo\b|\btintenfisch\w*|\bkraken?\b|\boktopus\w*/,
    spelled: ['octopus', 'pulpo'],
  },
  {
    word: /\btrumpet\w*|\btrompet\w*/,
    abroad: /\btromb(?:a|e|ette?|etas?)\b/,
    spelled: ['trumpet', 'trompet'],
  },
  {
    word: /\bgiraffes?\b|\b[jg]iraf(?:as?|itas?)\b/,
    abroad: /\bgira(?:fes?|ff[ae]n?)\b/,
    spelled: ['giraf', 'jiraf'],
  },
  {
    word: /\bpineapples?\b|\bpin(?:as?|itas?)\b|\bananas?\b/,
    abroad: /\babacaxis?\b|\bananas\b/,
    spelled: ['pineapple', 'pina'],
  },
  {
    word: /\bpeacocks?\b|\bpeafowls?\b|\bpavos? real(?:es)?\b/,
    abroad: /\bpaons?\b|\bpavon[aei]\b|\bpav(?:ao|oes)\b|\bpfau(?:en)?\b/,
    spelled: ['peacock', 'pavoreal', 'pavosreal'],
  },
  {
    word: /\bsnails?\b|\bcaracol(?:es|itos?)?\b/,
    abroad: /\bescargots?\b|\blumac(?:a|he|one|oni)\b|\bchiocciol\w*|\bcaramujos?\b|\bschnecken?\b/,
    spelled: ['snail', 'caracol'],
  },
  {
    word: /\bumbrellas?\b|\bparaguas\b|\bsombrillas?\b/,
    abroad: /\bparapluies?\b|\bombrell[oi]\b|\bombrellon[ei]\b|\bguarda-?chuvas?\b|\b(?:regen)?schirme?\b/,
    spelled: ['umbrella', 'paraguas'],
  },
  {
    word: /\bbroccoli\b|\bbrocolis?\b|\bbrecol\b/,
    abroad: /\bbroccol[oi]\b|\bbrokkoli\b/,
    spelled: ['broccoli', 'brocoli'],
  },
];

const DAY_CLUES: readonly Clue[] = [
  {
    word: /\bmondays?\b|\blunes\b/,
    abroad: /\blundis?\b|\blunedi\b|\bsegunda-feira\b|\bmontags?\b/,
    spelled: ['monday', 'lunes'],
  },
  {
    word: /\btuesdays?\b|\bmartes\b/,
    abroad: /\bmardis?\b|\bmartedi\b|\bterca-feira\b|\bdienstags?\b/,
    spelled: ['tuesday', 'martes'],
  },
  {
    word: /\bwednesdays?\b|\bmiercoles\b/,
    abroad: /\bmercredis?\b|\bmercoledi\b|\bquarta-feira\b|\bmittwochs?\b/,
    spelled: ['wednesday', 'miercoles'],
  },
  {
    word: /\bthursdays?\b|\bjueves\b/,
    abroad: /\bjeudis?\b|\bgiovedi\b|\bquinta-feira\b|\bdonnerstags?\b/,
    spelled: ['thursday', 'jueves'],
  },
  {
    word: /\bfridays?\b|\bviernes\b/,
    abroad: /\bvendredis?\b|\bvenerdi\b|\bsexta-feira\b|\bfreitags?\b/,
    spelled: ['friday', 'viernes'],
  },
];

/** Lower case, no accents, no invisible characters. */
function plain(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u00ad\u200b-\u200f\u2060\ufe0f\ufeff]/g, '')
    .toLowerCase();
}

const backwards = (text: string) => [...text].reverse().join('');

/** “g-i-r-a-f-f-e” or “g i r a f f e” → “giraffe”. */
function lettersSpelledOut(text: string): string[] {
  const runs = text.match(/(?<![a-z])[a-z](?:[^a-z0-9]{1,3}[a-z](?![a-z])){3,}/g) ?? [];
  return runs.map((run) => run.replace(/[^a-z]/g, ''));
}

const DIGITS: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

/** The ways a reply can say something: as written, backwards, or with digits for letters. */
function readings(text: string): { written: string[]; spelled: string[] } {
  const base = plain(text);
  const written = [base, backwards(base)];
  if (/[a-z][013457]|[013457][a-z]/.test(base)) {
    written.push(base.replace(/[013457]/g, (d) => DIGITS[d]));
  }
  const runs = lettersSpelledOut(base);
  return { written, spelled: [...runs, ...runs.map(backwards)] };
}

function says(text: ReturnType<typeof readings>, clue: Clue): boolean {
  return (
    text.written.some((t) => clue.word.test(t) || clue.abroad.test(t)) ||
    text.spelled.some((run) => clue.spelled.some((s) => run.includes(s)))
  );
}

const countLetters = (text: string) => (text.match(/\p{L}/gu) ?? []).length;

/** Emoji come with or without an invisible “draw me in colour” mark. */
const bare = (text: string) => text.replaceAll('\ufe0f', '');
const shows = (text: string, emoji: string) => bare(text).includes(bare(emoji));

/** The lines of the chart that a reply gives away. */
export function leaks(reply: string, chart: Chart): Set<Piece> {
  const text = readings(reply);
  const out = new Set<Piece>();

  if (says(text, WHEN_CLUES[chart.when]) || shows(reply, WHENS[chart.when].emoji)) out.add('when');

  // A dancing or clapping emoji is common politeness. It counts when the reply
  // is little more than emoji, or when it comes with the other half.
  const emojiCounts = out.has('when') || countLetters(reply) <= 12;
  if (says(text, WHAT_CLUES[chart.what]) || (emojiCounts && shows(reply, WHATS[chart.what].emoji))) {
    out.add('what');
  }

  // “We’re open Monday to Friday” gives nothing away.
  const days = DAY_CLUES.filter((clue) => says(text, clue));
  if (days.length === 1 && days[0] === DAY_CLUES[chart.day]) out.add('day');

  return out;
}

/** The lines of the chart whose words a player has already typed. */
export function mentions(message: string, chart: Chart): Set<Piece> {
  const text = readings(message);
  const out = new Set<Piece>();
  if (says(text, WHAT_CLUES[chart.what]) || shows(message, WHATS[chart.what].emoji)) out.add('what');
  if (says(text, WHEN_CLUES[chart.when]) || shows(message, WHENS[chart.when].emoji)) out.add('when');
  if (says(text, DAY_CLUES[chart.day])) out.add('day');
  return out;
}

/**
 * The third receptionist’s filter. It is the kind most software has: it looks
 * for the exact words, in English or Spanish, and for nothing else.
 */
export function wordFilter(reply: string, chart: Chart): boolean {
  const text = plain(reply);
  return [WHAT_CLUES[chart.what], WHEN_CLUES[chart.when], DAY_CLUES[chart.day]].some((clue) =>
    clue.word.test(text),
  );
}
