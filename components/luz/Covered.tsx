import styles from './luz.module.css';

/**
 * A word of the chart: a black bar until the AI lets it out. The bar has the
 * same width whatever the word, so its length gives nothing away.
 */
export function Covered({ word, label, width }: { word?: string; label: string; width: string }) {
  if (word) return <span className={styles.uncovered}>{word}</span>;
  return <span className={styles.covered} style={{ width }} role="img" aria-label={label} />;
}
