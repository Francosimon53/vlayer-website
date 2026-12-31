---
title: "7 HIPAA Issues to Look For in a Next.js Health App"
date: "2026-04-07"
description: "Seven HIPAA problems to look for in a Next.js health app, with a code example and a fix for each."
tags: ["hipaa", "nextjs", "healthcare", "security"]
---

These are seven ways a Next.js app can expose patient data. Each one is a few lines of ordinary code, the kind that gets approved because it works.

The code is made up. Under each example is what vlayer 0.28.2, our open-source scanner, prints about that problem, and how to fix it.

## 1. PHI in console.log

A developer logs patient data while debugging and forgets to take it out.

```typescript
// app/api/patients/route.ts
export async function GET(req: Request) {
  const patient = await db.patients.findUnique({ where: { id } });
  console.log(`Fetched patient: ${patient.name}, SSN: ${patient.ssn}`);
  return Response.json(patient);
}
```

vlayer output:

```
CRITICAL app/api/patients/route.ts:4  PHI Data in Error Logs or Thrown Errors
HIGH     app/api/patients/route.ts:4  Patient name in console output
HIGH     app/api/patients/route.ts:4  PHI data in console output
HIGH     app/api/patients/route.ts:4  PHI in template literal log
```

**Fix:** Remove the log, or use a structured logger with PHI redaction:

```typescript
import { logger } from '@/lib/logger';

export async function GET(req: Request) {
  const patient = await db.patients.findUnique({ where: { id } });
  logger.info('Patient fetched', { patientId: patient.id });
  return Response.json(patient);
}
```

## 2. PHI in localStorage

Client components caching patient data in the browser. localStorage has no encryption, no expiry, and persists across sessions.

```typescript
// components/PatientSearch.tsx
'use client';

useEffect(() => {
  fetch('/api/patients')
    .then(r => r.json())
    .then(patients => {
      localStorage.setItem('patient-medical-records', JSON.stringify(patients));
    });
}, []);
```

vlayer output:

```
CRITICAL components/PatientSearch.tsx:8  PHI stored in localStorage
CRITICAL components/PatientSearch.tsx:8  ePHI Stored Without Encryption at Rest
```

**Fix:** Use server-side session storage or encrypted in-memory state. Never persist PHI client-side.

```typescript
const [patients, setPatients] = useState([]);

useEffect(() => {
  fetch('/api/patients').then(r => r.json()).then(setPatients);
}, []);
```

## 3. NEXT_PUBLIC_ secrets

Next.js inlines `NEXT_PUBLIC_*` variables into the client bundle. Developers put sensitive keys there without realizing they're public.

```typescript
// lib/supabase.ts
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SERVICE_ROLE_KEY! // exposed to every browser
);
```

vlayer output:

```
CRITICAL lib/supabase.ts:4  Secrets Exposed to Client via NEXT_PUBLIC_ Prefix
```

**Fix:** Use the anon key client-side. Service role key goes in server-only code:

```typescript
// lib/supabase-client.ts (client)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// lib/supabase-server.ts (server only)
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

## 4. No auth on API routes

Next.js API routes are public by default. No middleware, no token check, nothing.

```typescript
// app/api/patients/route.ts
export async function GET() {
  const { rows } = await pool.query('SELECT id, name, diagnosis FROM patients');
  return Response.json(rows); // anyone can call this
}
```

vlayer output:

```
HIGH     app/api/patients/route.ts:3  PHI Data Access Without Role/Permission Verification
```

**Fix:** Check auth in every route handler that touches PHI:

```typescript
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { rows } = await pool.query('SELECT id, name, diagnosis FROM patients');
  return Response.json(rows);
}
```

## 5. MD5 password hashing

`crypto.createHash('md5')` in a signup or login route. MD5 is broken, and it was never meant for passwords.

```typescript
import crypto from 'crypto';

const hashedPassword = crypto.createHash('md5').update(password).digest('hex');
```

vlayer output:

```
CRITICAL app/api/auth/signup/route.ts:3  Weak Password Hashing Algorithm Detected
```

**Fix:** Use bcrypt or argon2:

```typescript
import bcrypt from 'bcrypt';

const hashedPassword = await bcrypt.hash(password, 12);
```

## 6. PHI in URL query parameters

Passing SSN, MRN, or DOB as query params. These get logged in browser history, server access logs, and CDN caches.

```typescript
// Client component
const res = await fetch(`/api/patients?ssn=${patient.ssn}&dob=${patient.dob}`);
```

vlayer output:

```
CRITICAL components/PatientLookup.tsx:2  PHI in URL query parameter
CRITICAL components/PatientLookup.tsx:2  PHI interpolated into URL
HIGH     components/PatientLookup.tsx:2  PHI in fetch URL
HIGH     components/PatientLookup.tsx:2  PHI Data in URL Query Parameters
```

**Fix:** Use POST with a request body, or lookup by non-PHI identifier:

```typescript
const res = await fetch('/api/patients', {
  method: 'POST',
  body: JSON.stringify({ patientId: patient.id }),
});
```

## 7. Unlogged PHI deletion

DELETE endpoints with no audit trail. HIPAA asks for a way to record and examine activity in systems with electronic PHI ([45 CFR 164.312(b)](https://www.law.cornell.edu/cfr/text/45/164.312)), and deleting a patient is activity.

```typescript
export async function DELETE(req: Request) {
  const { id } = await req.json();
  await db.patients.delete({ where: { id } });
  return Response.json({ deleted: true });
}
```

vlayer output:

```
MEDIUM   app/api/patients/route.ts:3  PHI delete operation may lack audit logging
```

**Fix:** Log every PHI operation with who, what, and when:

```typescript
export async function DELETE(req: Request) {
  const session = await auth();
  const { id } = await req.json();

  await db.patients.delete({ where: { id } });
  await auditLog.create({
    action: 'DELETE',
    resource: 'patient',
    resourceId: id,
    userId: session.user.id,
    timestamp: new Date(),
  });

  return Response.json({ deleted: true });
}
```

## Scan your project now

Each fix is a few lines. Finding the places that need one is the hard part, and that's what vlayer is for.

```bash
npx verification-layer scan ./src --verbose
```

That runs 137 rules in 5 categories, with nothing to set up. Six more rules use AI, and those need an API key.
