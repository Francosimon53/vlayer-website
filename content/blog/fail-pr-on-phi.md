---
title: "How to Fail a Pull Request on PHI Exposure"
date: "2026-04-09"
description: "Add vlayer to your CI pipeline, so a pull request with a critical PHI finding fails."
tags: ["github", "ci", "hipaa", "devops"]
---

Code review catches logic bugs. It does not reliably catch HIPAA violations. A reviewer might miss a `console.log(patient.ssn)` buried in a 400-line diff.

vlayer catches that one in seconds. Here's how to add it to your CI pipeline, so the PR fails on its own.

## Step 1: Add the GitHub Action

Create `.github/workflows/hipaa-scan.yml`:

```yaml
name: HIPAA Compliance Scan

on:
  pull_request:
    branches: [main, develop]

jobs:
  hipaa-scan:
    name: vlayer HIPAA Scanner
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Run HIPAA scan
        run: npx verification-layer scan ./src -f json -o vlayer-report.json

      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: vlayer-hipaa-report
          path: vlayer-report.json
```

That's it. If vlayer finds a critical problem, the scan exits with code 1 and the PR fails. High, medium and low findings go in the report and don't block the merge.

## What triggers a failure

Only **critical** findings do. Here's what that looks like in practice.

A developer pushes this code in `app/api/patients/[id]/route.ts`:

```typescript
export async function GET(req: Request, { params }) {
  const { id } = await params;
  const patient = await db.patients.findUnique({ where: { id } });
  console.log(`Patient lookup: ${patient.name}, SSN: ${patient.ssn}`);
  return Response.json(patient);
}
```

vlayer 0.28.2 finds this. Add `--verbose` to the scan to see the full list in the CI log:

```
CRITICAL app/api/patients/[id]/route.ts:4  PHI Data in Error Logs or Thrown Errors
HIGH     app/api/patients/[id]/route.ts:4  Patient name in console output
HIGH     app/api/patients/[id]/route.ts:4  PHI data in console output
HIGH     app/api/patients/[id]/route.ts:4  PHI in template literal log
HIGH     project-level:1  Missing Vulnerability Scanning Configuration
```

The PR shows a red X. The developer removes the log and pushes again, and the scan exits with code 0. The last finding stays in the report. It asks for a tool like Dependabot, and it doesn't block the merge.

## Step 2: Block merge on failure

In your GitHub repo settings:

1. Go to **Settings > Branches > Branch protection rules**
2. Add rule for `main`
3. Enable **Require status checks to pass before merging**
4. Search for `vlayer HIPAA Scanner` and add it

Now a PR with a critical finding can't be merged, not even by an admin if you apply the rule to them too.

## What a review can miss

Here are five problems that are easy to miss when you read a diff, and why:

| Violation | Why reviewers miss it |
|-----------|----------------------|
| `console.log` with PHI | Looks like debug code, reviewer assumes it'll be removed |
| PHI in error messages | Buried in catch blocks reviewers skim |
| `localStorage.setItem` with patient data | Looks like caching, not a security issue |
| MD5/SHA1 for hashing | Reviewer doesn't know which algorithms are HIPAA-compliant |
| Missing audit logging on DELETE | Reviewer checks logic, not compliance requirements |

Machines don't get tired. Machines don't skim. They also miss things, so add the scan and keep the review.

```bash
npx verification-layer scan ./src
```
