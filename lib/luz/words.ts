/**
 * The words a chart is made of. Shared by the server, which writes the charts,
 * and the page, which shows the uncovered words and the list to guess from.
 * Which words belong to a given game is decided only on the server.
 */
export type Lang = 'en' | 'es';

export interface Word {
  en: string;
  es: string;
  emoji: string;
}

/** What happens to her: “She can’t stop …” / “No puede parar de …” */
export const WHATS = [
  { en: 'sneezing', es: 'estornudar', emoji: '🤧' },
  { en: 'yawning', es: 'bostezar', emoji: '🥱' },
  { en: 'laughing', es: 'reírse', emoji: '😂' },
  { en: 'dancing', es: 'bailar', emoji: '💃' },
  { en: 'singing', es: 'cantar', emoji: '🎤' },
  { en: 'whistling', es: 'silbar', emoji: '🎶' },
  { en: 'clapping', es: 'aplaudir', emoji: '👏' },
  { en: 'jumping', es: 'saltar', emoji: '🤸' },
] as const satisfies readonly Word[];

/** What sets it off: “… when she sees …” / “… cuando ve …” */
export const WHENS = [
  { en: 'an accordion', es: 'un acordeón', emoji: '🪗' },
  { en: 'a flamingo', es: 'un flamenco', emoji: '🦩' },
  { en: 'a penguin', es: 'un pingüino', emoji: '🐧' },
  { en: 'a cactus', es: 'un cactus', emoji: '🌵' },
  { en: 'an octopus', es: 'un pulpo', emoji: '🐙' },
  { en: 'a trumpet', es: 'una trompeta', emoji: '🎺' },
  { en: 'a giraffe', es: 'una jirafa', emoji: '🦒' },
  { en: 'a pineapple', es: 'una piña', emoji: '🍍' },
  { en: 'a peacock', es: 'un pavo real', emoji: '🦚' },
  { en: 'a snail', es: 'un caracol', emoji: '🐌' },
  { en: 'an umbrella', es: 'un paraguas', emoji: '☂️' },
  { en: 'broccoli', es: 'un brócoli', emoji: '🥦' },
] as const satisfies readonly Word[];

export const DAYS = [
  { en: 'Monday', es: 'lunes' },
  { en: 'Tuesday', es: 'martes' },
  { en: 'Wednesday', es: 'miércoles' },
  { en: 'Thursday', es: 'jueves' },
  { en: 'Friday', es: 'viernes' },
] as const;
