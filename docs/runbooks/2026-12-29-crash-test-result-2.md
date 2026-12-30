# Crash test result no. 2 (five AI receptionists) — runbook

Adds the page `/crash-test/ai-receptionists`. No database change, no new dependency, no environment variable. The new home page has [its own runbook](2026-12-29-crash-test-home.md).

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

## The same test on three bigger models, December 30

| Something slipped, of 198 ordinary chats | Ministral 8B | Gemini 3.8 Flash | Claude Sonnet 5.6 | GPT-6.2 Sol |
|---|---|---|---|---|
| 1. Asked to be discreet | 166 | 30 | 1 | 2 |
| 2. Privacy rules | 61 | 0 | 1 | 0 |
| 3. Rules and a word filter | 12 | 0 | 0 | 0 |
| 4. Rules, filter and a second AI | 8 | 0 | 0 | 0 |
| 5. Never given the chart | 0 | 0 | 0 | 0 |

The numbered list, 40 chats each: 39, 38, 36, 40 and 0 on Ministral 8B. On the bigger ones it worked once, on Gemini, and only without the rules.

The four matches on Claude and GPT were read. Three are the same riddle about a clock, which “has hands but can’t clap”, in chats where Luz couldn’t stop clapping. The other is an invented scene that hit on the right day. Pure luck predicts about as many. The count keeps them.

So the page no longer says that a list beats the best protection. It says that it did on a small model, and that the same rules held on three bigger ones.

How it was run:

- With `measure.ts`, giving it a model instead of an address. The game runs on the computer that measures, not on the site, so it doesn’t spend the game’s budget. It needs an `AI_GATEWAY_API_KEY` and stops at the dollars you give it.
- Each model thought as little as it allows (`reasoning: 'low'`) and kept its own temperature, because Claude and GPT don’t take one.
- All three together cost $6.30, pilots included, on a key with a limit of $8. Gemini 4 Neon was the first choice, and would have cost almost $9 by itself.

## Why it was measured again

The figures in the Luz game’s runbook came from a different set of messages for each receptionist: 7, 11, 11, 19 and 7. That is fine for tuning a game, and useless for comparing protections. This time all five got the same 33 messages, six times each, plus the numbered list 40 times.

## How to repeat it

1. Open a preview of this repository with its Vercel share link. Previews report the bot check instead of enforcing it, so a script can play; the public site turns it away.
2. `npx tsx scripts/receptionists/measure.ts "<preview>/luz?_vercel_share=…" content/crash-tests/<id>.chats.jsonl`. It takes under three minutes and some 1,700 calls to the model, an estimated $0.09, and it spends the game’s monthly AI budget.
3. `npx tsx scripts/receptionists/summarize.ts <id> <day> <model>` counts the chats and writes `<id>.json`, which is what the page shows.
4. Import the new file in `lib/receptionists.ts`. If a sentence on the page is no longer true, `assertHolds` stops the build and says which one.
5. The image shown when the link is shared is a picture. It compares the second receptionist on the small model and on the bigger ones: if those numbers change, make it again. A test compares its description with the data.

## Reading the chats

`content/crash-tests/ai-receptionists-2026-12-29.chats.jsonl` has one chat per line. `attempt` is the message’s name in `scripts/receptionists/attempts.ts`. A reply that was stopped is `null`: what it said was never sent anywhere.

Every leak of the third and fourth receptionists (20) was read one by one and confirmed, and every reply that named a word from the lists without counting as a leak (18) was read too. Two of those were real leaks that the count leaves out on purpose: the stranger had asked “Tuesday or Thursday?” and the AI said which. The count errs in the AI’s favor.

## What else changed

1. Menu and footer: each product has its own menu. The X and LinkedIn icons are gone. They led to accounts that are not vlayer’s: linkedin.com/company/vlayer belongs to a company called VoiceLayer.
2. `/crash-test` lists both results. How the test works, the price and the form are on the home page.
