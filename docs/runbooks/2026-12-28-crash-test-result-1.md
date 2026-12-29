# Crash test page, result no. 1 (ARIABA) — runbook

Adds the public page `/crash-test` with the first crash test result. No database change, no new dependency, no environment variable.

## What changed

1. `content/crash-tests/ariaba-2026-12-28.json` — the result, as the run exported it. Counts only: no table names, no function names, nothing from the tested app's internals.
2. `lib/crash-tests.ts` — loads the result and stops the build if the page's sentences would no longer be true for it (`assertHeld`).
3. `app/crash-test/page.tsx` — the page. Every number is read from the JSON; none is typed into the page.
4. `components/Footer.tsx` — one link, "Crash test", under Product.

The home page, the navbar and the pricing are untouched.

## Where the numbers come from

The test ran on December 28, 2026 against a local copy of ARIABA's database (PostgreSQL 17), rebuilt from the app's own migration files. The test script and its raw output live outside this repository: they name the tested app's tables and functions, and this repository is not the place for them.

1. The copy's access rules were compared with production the same day, read-only, by hashing them on both sides. All matched: row-security switches on 68 tables, 159 table permissions, 77 policies, 64 triggers, the logic of 297 functions (comments and whitespace ignored) and the 2 file rules.
2. A made-up patient was planted for one clinic in 49 of the 50 tables that hold clinic data, plus 1 file record. The one table left out validates its content with a function and is not readable by any account.
3. From a second clinic's account and with no account: every table was read, 179 direct writes were attempted, and all 100 functions a signed-in account can call were called 362 times. The output was searched for 44 markers that only her record carries, and her record was fingerprinted after every successful statement.
4. Controls: her own clinic's account found her rows in 40 tables and her file; 25 of the same calls reached her record when her own clinic made them (19 functions). With four holes opened on purpose (one table readable, one table writable, one unguarded read function, one unguarded write function) the test reported all four.
5. Everything ran inside one transaction that was rolled back. Nothing was written to production at any point.

The run was repeated and gave the same counts.

## Verification

1. Red first: with `reads.otherClinic.rowsOfHers` set to 1 in the JSON, `npm run build` fails with `[crash-test] ariaba-2026-12-28 cannot be published with this page: another clinic saw her rows.` The JSON was restored byte for byte from the export.
2. `npx tsc --noEmit`, `npm run lint` and `npm run build` pass; `/crash-test` is prerendered as static content.
3. The built page was opened at 390 px and 1280 px: HTTP 200, no horizontal overflow, no console errors, no text under 12 px, the three headline figures read `0`, `0` and `0 of 362`, and the footer link is present.
4. `scripts/verify.sh` stops at its lint step: it calls `npx next lint`, which Next.js 16 no longer has. This is older than this change and was left as it is; the three checks above are the same ones it runs.

## To add a result later

Export the new run to `content/crash-tests/<id>.json` with the same shape and import it in `lib/crash-tests.ts`. If that result did not hold, `assertHeld` will stop the build: write that result its own page instead of loosening the guard.
