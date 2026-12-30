# The scanner’s accounts are closed

vlayer began as a HIPAA scanner with accounts, a $49 plan and a $449 plan for agencies. Its database has been paused since October 2026, so nobody could sign up or sign in, but the site went on offering it. Now it doesn’t. The scanner stays, free, as a command: `/scanner`.

## What leads where

| Address | Leads to |
|---|---|
| `/login`, `/signup`, `/dashboard` and the other pages of the accounts, `/pricing`, `/agencies` | `/scanner` |
| `/sample-report`, a report by the scanner | `/crash-test/sample-report` |

The list is in `next.config.ts`. `tests/escaner/cerrado.test.ts` fails if a page offers an account or a paid plan again.

app.vlayer.app and docs.vlayer.app are other projects: the `dashboard` folder of `verification-layer`, and `vlayer-docs`.

## What we still hold

What the accounts held is in the Supabase project `vlayer-dashboard`, paused. It can be resumed until November 28, 2027. After that, only its backup can be downloaded.

## If someone asks for their data

We promise to answer within 30 days.

1. Resume the project in Supabase. The free plan allows two active projects, so another one may have to be paused first.
2. Look for the person’s email address in Authentication and in `profiles`. Their projects, scans and findings hang from that user.
3. Send them a copy, or delete the user and what hangs from it.
4. Look for them in Stripe too.
5. Pause the project again.

## To bring the accounts back

The code is in commit `3fa5754`, with the tables in `supabase/migrations`. It needs the database active and the Supabase and Stripe settings, which are still in Vercel.

## To undo this

Revert the commit. The addresses are temporary redirects (307), so no browser remembers them.
