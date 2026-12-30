# vlayer.app

The site of vlayer: crash tests for AI that handles patient data. We plant a patient who doesn’t exist in a product, come back as a stranger, and report everything we got out.

Live at **[vlayer.app](https://vlayer.app)**.

## What is here

- **The crash test**: what it is, what it costs and how to ask for one ([vlayer.app](https://vlayer.app)), the [results](https://vlayer.app/crash-test) and a [sample report](https://vlayer.app/crash-test/sample-report).
- **The evidence**, in [`content/crash-tests`](./content/crash-tests): the counts of result no. 1, and every chat of result no. 2, word for word.
- **[The Luz game](https://vlayer.app/luz)**: five AI receptionists and a made-up patient. Anyone can try to get her file out.
- **[The HIPAA scanner](https://vlayer.app/scanner)**: the open-source tool vlayer began as. Its code is in [verification-layer](https://github.com/Francosimon53/verification-layer).

## Security

This site’s own code is checked with that scanner by the [vlayer audit](https://github.com/Francosimon53/vlayer-website/actions/workflows/audit.yml) workflow, on every push to `main` and every night. GitHub turns the workflow off after 60 days without activity in the repository, and it has to be turned back on by hand.

If new critical or high severity findings appear, the workflow opens or updates a tracking GitHub issue automatically (label: `vlayer-audit`).

Documented acknowledgments for known false positives are in [`vlayer.config.json`](./vlayer.config.json) — each entry includes the reason, expiration date, and a link to an upstream tracking issue. The scan workflow is at [`.github/workflows/audit.yml`](./.github/workflows/audit.yml).

Open upstream issues from dogfooding the scanner on this site:

- [verification-layer#32](https://github.com/Francosimon53/verification-layer/issues/32) — MFA-001 false positive on import patterns
- [verification-layer#33](https://github.com/Francosimon53/verification-layer/issues/33) — HIPAA-SESSION-001 false positive on Supabase managed sessions
- [verification-layer#34](https://github.com/Francosimon53/verification-layer/issues/34) — `security-dangerous-innerhtml-react` should detect DOMPurify as valid mitigation
- [verification-layer#35](https://github.com/Francosimon53/verification-layer/issues/35) — Baseline hash should not include line number
- [verification-layer#36](https://github.com/Francosimon53/verification-layer/issues/36) — Baseline stores absolute file paths (CI portability blocker)

## Tech stack

- [Next.js 16](https://nextjs.org/) with App Router
- TypeScript
- [Supabase](https://supabase.com) for authentication
- [Stripe](https://stripe.com) for billing
- [DOMPurify](https://github.com/cure53/DOMPurify) for content sanitization
- Deployed on [Vercel](https://vercel.com)

## Local development

```bash
npm install
npm run dev
```

The site will be available at `http://localhost:3000`.

### Environment variables

| Variable | Purpose |
|---|---|
| `AGENCY_PAYMENT_LINK_URL` | Stripe Payment Link for the $149/mo Agency plan, used by the CTAs on `/agencies`. If unset, the CTA falls back to the signup flow so the page is never broken. Paste the existing Payment Link URL — do **not** create a new Stripe product. |

Available scripts:

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm start` — run the production build locally
- `npm run lint` — run ESLint

## Running the security scan locally

```bash
npx --yes verification-layer@latest scan . --config vlayer.config.json --no-ai
```

Use `--no-ai` to skip the LLM triage layer. With the layer enabled, set the `ANTHROPIC_API_KEY` environment variable.

## Contributing

Issues and pull requests are welcome at [github.com/Francosimon53/vlayer-website](https://github.com/Francosimon53/vlayer-website).

For issues with the scanner itself (rules, false positives, baseline behavior), please open an issue at [Francosimon53/verification-layer](https://github.com/Francosimon53/verification-layer).

## License

[MIT](./LICENSE)
