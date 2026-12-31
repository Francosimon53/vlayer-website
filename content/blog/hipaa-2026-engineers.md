---
title: "The Proposed HIPAA Security Rule: What Engineers Can Check Now"
date: "2026-04-16"
description: "What HHS proposed for the HIPAA Security Rule, what the rule says today, and what a code scanner can look for."
tags: ["hipaa", "compliance", "regulation", "engineering"]
---

In January 2025, HHS proposed a big change to the HIPAA Security Rule ([90 FR 898](https://www.federalregister.gov/documents/2025/01/06/2024-30983/hipaa-security-rule-to-strengthen-the-cybersecurity-of-electronic-protected-health-information)). As of December 31, 2026, it's still a proposal. There is no final rule and no date to comply with. The [federal agenda](https://www.reginfo.gov/public/do/eAgendaViewRule?pubId=202510&RIN=0945-AA22) gives July 2027 for the final step, and that date can move. Until then, [the current rule stays in effect](https://www.hhs.gov/hipaa/for-professionals/security/hipaa-security-rule-nprm/factsheet/index.html).

This article takes eight topics from the proposal. For each one: what's proposed, what the rule says today, and what vlayer 0.28.2, our open-source scanner, looks for. The code is made up, and the output is what the scanner prints about that problem. None of this is legal advice.

One word to know is **addressable**. It doesn't mean optional. You have to do an addressable item if it's reasonable and appropriate for you. If it isn't, you write down why, and you do something equivalent when that's reasonable ([45 CFR 164.306(d)(3)](https://www.law.cornell.edu/cfr/text/45/164.306)). The proposal would drop that category and make almost everything required.

## 1. Multi-factor authentication

- **Proposed:** MFA on the systems that handle electronic PHI, and for any action that changes what a user is allowed to do. There are exceptions, such as emergencies and old systems with a written plan to move off them.
- **Today:** Check that the person asking for access is who they claim to be. The rule doesn't name MFA ([45 CFR 164.312(d)](https://www.law.cornell.edu/cfr/text/45/164.312)).
- **vlayer looks for:** Logins that ask only for an email and a password.

```typescript
export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await authenticate(email, password);
  const token = jwt.sign({ userId: user.id }, SECRET);
  return Response.json({ token });
}
```

```
HIGH     app/api/auth/login/route.ts:3  Login Flow Without Second Factor Authentication
HIGH     app/api/auth/login/route.ts:4  Missing Automatic Session Timeout
HIGH     app/api/auth/login/route.ts:4  JWT Without Server-Side Revocation Mechanism
```

The last two are about the token. It never expires, and nothing can cancel it.

## 2. Encryption

- **Proposed:** Encrypt all electronic PHI, stored and in transit, with a few exceptions. The text doesn't name an algorithm.
- **Today:** Encryption is addressable in both cases (45 CFR 164.312(a)(2)(iv) and (e)(2)(ii)).
- **vlayer looks for:** Connections without SSL, `http://` addresses, PHI saved in the browser and backups without encryption.

```typescript
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false,
});
```

```
CRITICAL lib/db.ts:3  Encryption issue: SSL disabled
```

```typescript
localStorage.setItem('patient-notes', JSON.stringify(notes));
```

```
CRITICAL components/Notes.tsx:1  PHI stored in localStorage
CRITICAL components/Notes.tsx:1  ePHI Stored Without Encryption at Rest
```

It can't tell whether your database is encrypted on disk. That setting is usually in your cloud account, not in the code.

## 3. Automatic logoff

- **Proposed:** End a session after a period without activity that's reasonable for the system. The text gives no number of minutes.
- **Today:** The same idea, as an addressable item. No number either (45 CFR 164.312(a)(2)(iii)).
- **vlayer looks for:** Sessions longer than about 15 minutes. That limit is ours, not HIPAA's.

```typescript
const session = {
  maxAge: 86400000, // 24 hours, in milliseconds
  secure: true,
};
```

```
HIGH     lib/session.ts:2  Missing Automatic Session Timeout
```

## 4. Ending access

- **Proposed:** When someone leaves, end their access within one hour. If they could also reach another company's electronic PHI, tell that company within 24 hours.
- **Today:** Have a procedure to end access when someone leaves. It's addressable, with no deadline ([45 CFR 164.308(a)(3)(ii)(C)](https://www.law.cornell.edu/cfr/text/45/164.308)).
- **vlayer looks for:** Code that turns off a user and leaves their sessions open.

```typescript
export async function deactivateUser(userId: string) {
  await db.users.update({ where: { id: userId }, data: { active: false } });
}
```

```
CRITICAL lib/users.ts:1  Missing Immediate Access Revocation
```

**Fix:** Close the sessions in the same function. vlayer stops warning when it sees a call like `invalidateAllSessions(userId)`. It goes by the name, so it can still warn if yours is called something else.

## 5. Notice within 24 hours

- **Proposed:** A business associate that activates its contingency plan tells the covered entity within 24 hours. The deadline for reporting a breach is in a different rule, and this proposal doesn't change it.
- **Today:** A business associate reports a breach without unreasonable delay, and no later than 60 days after finding it ([45 CFR 164.410](https://www.law.cornell.edu/cfr/text/45/164.410)).
- **vlayer looks for:** Signs of an attack that the code handles without telling anyone, such as repeated failed logins.

```typescript
if (failedLoginAttempts > 10) {
  return lockAccount(user.id);
}
```

```
CRITICAL lib/auth.ts:1  Missing Breach Notification Mechanism
```

## 6. Network segmentation

- **Proposed:** Separate the parts of the network that handle electronic PHI, in a way that's reasonable for you.
- **Today:** The technical safeguards don't mention it.
- **vlayer looks for:** It can't see your network. It looks for hints in the code, such as a patient API that accepts requests from any website.

```typescript
app.use('/api/patients', cors({ origin: '*' }));
```

```
CRITICAL lib/cors.ts:1  Missing Network Segmentation for PHI
HIGH     lib/cors.ts:1  Open CORS Configuration (origin: "*")
```

## 7. Inventory and data map

- **Proposed:** A written inventory of your technology, and a map of how electronic PHI moves through it. Review both at least every 12 months.
- **Today:** A risk analysis is required (45 CFR 164.308(a)(1)(ii)(A)). The rule doesn't name an inventory or a map.
- **vlayer helps with:** Notes for both, in its JSON report. It lists the databases, storage and outside services it recognizes, and the lines where patient data comes in, is saved and goes out. It won't find everything, so use it as a start.

```bash
npx verification-layer scan ./src -f json -o report.json
```

## 8. Vulnerability scans

- **Proposed:** Scan for vulnerabilities at least every six months, and do a penetration test at least every 12 months.
- **Today:** A periodic evaluation, technical and nontechnical (45 CFR 164.308(a)(8)). The rule doesn't name scans or penetration tests.
- **vlayer looks for:** The setup of a tool like Dependabot, Snyk or Trivy. If it finds none, it prints this:

```
HIGH     project-level:1  Missing Vulnerability Scanning Configuration
```

It only looks in the folder you scan, so run it from the root of the project: `npx verification-layer scan .`

## What a scanner can't check

A lot of the proposal isn't about code. It also asks for a compliance audit every 12 months, a yearly check on each business associate, and a plan to restore critical systems within 72 hours. No code scanner can tell you whether you do those.

vlayer has templates for some of HIPAA's paperwork, such as an incident response plan. They help you write it. They don't check that anyone follows it.

```bash
npx verification-layer templates list
```

## If it becomes final

HHS proposed giving companies 180 days to comply, counted from the day a final rule takes effect. The final text may be different, or it may never come. These checks are worth doing either way.

```bash
npx verification-layer scan . --verbose
```

*Corrected on December 31, 2026. The first version of this article described the proposal as a rule already in force, and gave numbers that aren't in it.*
