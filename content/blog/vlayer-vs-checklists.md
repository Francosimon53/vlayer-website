---
title: "HIPAA Checklist or Code Scan? What Each One Can See"
date: "2026-04-28"
description: "What a HIPAA checklist can tell you, what a code scan can, and why it helps to have both."
tags: ["opensource", "hipaa", "security", "healthcare"]
---

A HIPAA checklist asks good questions. The catch is that someone answers them one day, and the code keeps changing.

This article compares a checklist with a scan by vlayer. We make vlayer, so keep that in mind. The short answer is to keep the checklist and add the scan.

## How a yes goes out of date

Picture a team that fills in a checklist every quarter:

- Is all PHI encrypted at rest? **Yes.** The database is encrypted.
- Are access controls in place? **Yes.** People have to log in.
- Is there an audit log? **Yes.** It goes to CloudWatch.

All three can be true that day. The next week, someone adds these lines to three different files:

```typescript
// lib/patients.ts
console.log(`Patient ${patient.name} diagnosed with ${patient.diagnosis}`);

// components/Dashboard.tsx
localStorage.setItem('patient-ssn', patient.ssn);

// lib/auth.ts
const hash = crypto.createHash('md5').update(password).digest('hex');
```

The checklist still says yes. This is what vlayer 0.28.2 prints for those files, with one line of code in each:

```
CRITICAL lib/patients.ts:1  PHI Data in Error Logs or Thrown Errors
CRITICAL components/Dashboard.tsx:1  PHI stored in localStorage
CRITICAL components/Dashboard.tsx:1  ePHI Stored Without Encryption at Rest
CRITICAL lib/auth.ts:1  Weak Password Hashing Algorithm Detected
HIGH     lib/patients.ts:1  Patient name in console output
HIGH     lib/patients.ts:1  PHI data in console output
HIGH     lib/patients.ts:1  PHI in template literal log
HIGH     project-level:1  Missing Vulnerability Scanning Configuration
```

The last line is about the whole project. It asks for a tool like Dependabot.

## What each one can see

| | Checklist | Code scan |
|---|---|---|
| **Looks at** | What people say about the system | The code |
| **When** | When someone fills it in | On every pull request, if you set it up |
| **Good for** | Policies, training, contracts, who has access | PHI in logs, URLs and the browser, passwords in the code |
| **Can't see** | What changed in the code since then | Anything outside the code |
| **Goes wrong when** | A yes stops being true | It warns about something harmless, or misses a problem |
| **You get** | Signed answers | A file, a line and the name of the problem |

## A date and a pull request

Say you fill in the checklist on January 15. On January 20, a pull request adds a patient's name to a log. The checklist won't notice until someone opens it again. A scan that runs on every pull request looks at it that day, and [a critical finding can stop the merge](/blog/fail-pr-on-phi).

## What you can show an auditor

If someone asks how you keep PHI out of your logs, a policy is one answer. The policy and the scan reports from your pull requests are a stronger one, because they show what was checked and when.

They don't prove that you comply with HIPAA. The scanner only reads code. It can't see your contracts, your training or who has a key to the office.

## Try it

```bash
# Scan the code
npx verification-layer scan ./src --verbose

# Get a score from 0 to 100
npx verification-layer score ./src

# Save a report to share
npx verification-layer scan ./src -f html -o hipaa-report.html
```

vlayer is free and open source. This scan runs 137 rules in 5 categories. Six more rules use AI, and those need an API key.

Keep the checklist. Add the scan.
