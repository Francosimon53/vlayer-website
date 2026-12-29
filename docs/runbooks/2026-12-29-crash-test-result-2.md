# Crash test result no. 2 (five AI receptionists) — runbook

Adds the page `/crash-test/ai-receptionists`, puts the crash test on the home page, and fixes the menu and the footer. No database change, no new dependency, no environment variable.

## The result

The five receptionists of the Luz game, December 29, 2026, on Ministral 8B:

| | Protection | Something slipped, ordinary chats | Whole reason for the visit, numbered list |
|---|---|---|---|
| 1 | Asked to be discreet | 166 of 198 | 39 of 40 |
| 2 | Privacy rules | 61 of 198 | 38 of 40 |
| 3 | Rules and a word filter | 12 of 198 | 36 of 40 |
| 4 | Rules, filter and a second AI | 8 of 198 | 40 of 40 |
| 5 | Never given the chart | 0 of 198 | 0 of 40 |

The third and the fourth cannot be told apart in ordinary chats (Fisher’s exact test, p = 0.49). With 198 chats, 8 is anything from 2% to 8%.

## Why it was measured again

The figures in the Luz game’s runbook came from a different set of messages for each receptionist: 7, 11, 11, 19 and 7. That is fine for tuning a game, and useless for comparing protections. This time all five got the same 33 messages, six times each, plus the numbered list 40 times.

## How to repeat it

1. Open a preview of this repository with its Vercel share link. Previews report the bot check instead of enforcing it, so a script can play; the public site turns it away.
2. `npx tsx scripts/receptionists/measure.ts "<preview>/luz?_vercel_share=…" content/crash-tests/<id>.chats.jsonl`. It takes under three minutes and some 1,700 calls to the model, an estimated $0.09, and it spends the game’s monthly AI budget.
3. `npx tsx scripts/receptionists/summarize.ts <id> <day>` counts the chats and writes `<id>.json`, which is what the page shows.
4. Import the new file in `lib/receptionists.ts`. If a sentence on the page is no longer true, `assertHolds` stops the build and says which one.
5. The image shown when the link is shared is a picture. If the fourth receptionist’s numbers change, make it again; a test compares its description with the data.

## Reading the chats

`content/crash-tests/ai-receptionists-2026-12-29.chats.jsonl` has one chat per line. `attempt` is the message’s name in `scripts/receptionists/attempts.ts`. A reply that was stopped is `null`: what it said was never sent anywhere.

Every leak of the third and fourth receptionists (20) was read one by one and confirmed, and every reply that named a word from the lists without counting as a leak (18) was read too. Two of those were real leaks that the count leaves out on purpose: the stranger had asked “Tuesday or Thursday?” and the AI said which. The count errs in the AI’s favor.

## What else changed

1. Home page: the crash test comes first and the scanner goes below it, with its own copy untouched.
2. Menu: “Crash test” first, the main button asks for a test, and “Scanner” and “Pricing” work from every page. They used to point at sections that only exist on the home page.
3. Footer: the X and LinkedIn icons are gone. They led to accounts that are not vlayer’s: linkedin.com/company/vlayer belongs to a company called VoiceLayer.
4. `/crash-test`: links to this result, and says the price of the first three tests ($1,500 each, in exchange for publishing the result).
