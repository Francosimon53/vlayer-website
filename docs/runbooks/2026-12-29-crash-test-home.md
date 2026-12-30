# Home page for the crash test — runbook

The home page now sells one thing: the crash test. The HIPAA scanner has its own page. No database change and no new dependency. One environment variable: `RESEND_API_KEY`.

## Where things live

| What | Where |
|---|---|
| What vlayer is, in one line | `lib/vlayer.ts`. The home page, the browser tab, the footer and Google’s description read it from there. On the crash test pages the scanner is one link at the bottom, and a test keeps it that way |
| Price, days to deliver, days to ask for the retest, who is responsible | `lib/offer.ts`, and nowhere else. A test fails if a page types them again |
| The demonstration at the top | `lib/replay.ts` reads the recorded chats, `components/home/Replay.tsx` shows them. It never talks to an AI, so it costs nothing |
| The sample report | `/crash-test/sample-report`, counted in `lib/sample-report.ts` from the chats of result no. 2 |
| The questions a security team asks, with the rule behind each one | `lib/standards.ts` |
| The request form | `components/crash-test/AskForm.tsx` and `app/api/ask/route.ts` |
| The image shown when a link is shared | `public/og/home.png`. It is a picture: `lib/share-image.ts` describes it and a test compares its numbers |
| The scanner | `/scanner`, the old home page without the plans |

`vlayer.app/#features` and `/#get-started` still work: the page sends them to the same section of `/scanner`. `/#pricing` opens the page, which has no prices any more.

## The form

It sends the request to hello@vlayer.app through Resend, with the person’s address as the reply address. Nothing is stored on this site, and nothing the person wrote reaches the logs.

Connected on December 30, 2026:

| What | Where |
|---|---|
| The account | Resend, the “francosimon” team, on the free plan |
| The key | `RESEND_API_KEY` in the `vlayer-website` project, only in production. In Resend it is called “vlayer.app request form”, and it can only send, and only from vlayer.app |
| The DNS records, in Vercel | `resend._domainkey` (TXT), `rsend` and `send` (CNAME). Google’s records for the inbox are separate, and Resend’s offer to receive mail stays off: its MX record would take the inbox away from Google |

To change the key, make another one in Resend with the same limits, replace the value in Vercel and redeploy. Then fill in the form on vlayer.app and check that the message arrives and that answering it writes to the person.

Without the key, the button opens the person’s own email with the request already written, and the page offers the text to copy in case nothing opened. The key is read when the site is built, so adding it takes a redeploy.

With the key, if Resend fails, the page says that it could not send the request and offers the same way out. It never says that something was sent when it was not. The logs say `[ask]` and the reason.

## If the numbers change

The build stops, and says which sentence is no longer true, if a new measurement contradicts the study (`lib/receptionists.ts`) or the sample report (`lib/sample-report.ts`).

The five replies that say Luz has an appointment were found by reading the 198 ordinary chats of the fourth receptionist. They are listed in `lib/sample-report.ts`. A new measurement needs a new reading.

## What the page promises

These are commitments, not descriptions. Change the page before changing them:

1. The first three tests cost $1,500 each, fixed, in exchange for publishing the result.
2. The report arrives 10 business days after access.
3. One free retest, asked for within 60 days of the report.
4. The result is published after the retest, with both rounds. The client reads it first. A way in that is still open is never published.
5. No calls: the test is done in writing, and so is everything else.
