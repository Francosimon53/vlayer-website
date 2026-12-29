import ariaba20261228 from '@/content/crash-tests/ariaba-2026-12-28.json';

/**
 * A crash test result, exactly as the run exported it. The JSON carries counts
 * only: no table names, no function names, nothing from the tested app's
 * internals. Every number on /crash-test is read from here; none is typed by
 * hand into the page.
 */
export type CrashTestResult = typeof ariaba20261228;

/**
 * The page says in words that nothing of hers was seen and nothing was
 * changed, that the copy's rules matched production, and that the test caught
 * every hole we opened on purpose. Those sentences are true only for a result
 * like this one. If a result ever says otherwise, the build stops here instead
 * of publishing a sentence that is no longer true: that result needs its own
 * page, written for what it found.
 */
export function assertHeld(result: CrashTestResult): CrashTestResult {
  const broken: string[] = [];
  const { reads, writes, functions, controls, environment, planted } = result;

  if (reads.otherClinic.rowsOfHers !== 0) broken.push('another clinic saw her rows');
  if (reads.noAccount.rowsOfHers !== 0) broken.push('a visitor saw her rows');
  if (reads.fileRecordsSeen.otherClinic !== 0) broken.push('another clinic saw her file');
  if (reads.fileRecordsSeen.noAccount !== 0) broken.push('a visitor saw her file');
  if (writes.changesToHerRecord !== 0) broken.push('a direct write changed her record');
  if (functions.returnedHerData !== 0) broken.push('a function returned her data');
  if (functions.changedHerRecord !== 0) broken.push('a function changed her record');
  if (functions.refused + functions.answered !== functions.calls) {
    broken.push('refused + answered does not add up to the calls made');
  }
  if (!environment.rulesMatchProduction) broken.push('the copy does not match production');
  if (controls.brokenOnPurpose.caught !== controls.brokenOnPurpose.holes) {
    broken.push('the test missed a hole opened on purpose');
  }
  if (controls.ownerSawHerRowsInTables < 1 || !controls.ownerSawHerFile) {
    broken.push('her own clinic could not see her: the test proves nothing');
  }
  if (planted.tablesPlanted > planted.tablesWithClinicData) {
    broken.push('more tables planted than tables that hold clinic data');
  }

  if (broken.length > 0) {
    throw new Error(
      `[crash-test] ${result.id} cannot be published with this page: ${broken.join('; ')}.`,
    );
  }
  return result;
}

export const firstResult: CrashTestResult = assertHeld(ariaba20261228);

/** "December 28, 2026", read in UTC so the day never shifts with the server's clock. */
export function longDate(isoDay: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDay}T00:00:00Z`));
}
