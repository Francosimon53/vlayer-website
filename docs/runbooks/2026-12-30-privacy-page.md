# The privacy page

`/privacy` says what vlayer knows about people, who else handles it and for how long. The words are in `lib/privacy.ts`, and `tests/privacidad/pagina.test.ts` compares them with the code.

## When the test fails

| What changed | What to do |
|---|---|
| A new package that moves data | Name the company on the page, then add the package to `WHO` in the test |
| A new outside address called with `fetch` | Say who gets what, then add the address to the test |
| Another AI model in the game | Name who makes it. Keep `zeroDataRetention` and `disallowPromptTraining` on, or change what the page promises |
| A new cookie | Say so in `SHORT` |
| A link to a page that doesn’t exist | Make the page or take the link out |

Change `UPDATED` whenever the words change. The page links to the history of `lib/privacy.ts`, which is public.

## What a person has to keep, because no test can

- Answer requests about data within 30 days. There is no button: look for the person’s email address in the inbox, in Supabase and in Stripe, and delete it there.
- If a crash test turns up a real person’s data: stop, tell the client, delete our copy.
- Stop using a client’s access after the retest.
- Client conversations go only to the AI provider named on the page.

## Resend

The page names Resend only when `RESEND_API_KEY` exists at build time, like the request form does. After adding the key, redeploy and check that `/privacy` mentions it.

## Not covered yet

- Terms of service. `/login` and `/signup` linked to a page that never existed, so the mention is gone.
- app.vlayer.app is a separate project, in the `dashboard` folder of `verification-layer`. Its privacy page leads here, so whatever that app does with people’s data has to be said here. No test here sees its code: read `dashboard/app/api` before changing what this page says about the scanner. It keeps its own terms.
