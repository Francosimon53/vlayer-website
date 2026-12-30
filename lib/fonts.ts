import { Atkinson_Hyperlegible_Next } from 'next/font/google';

/** A typeface drawn to be read by everyone, on a site about words that are covered up. */
export const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Arial', 'sans-serif'],
});
