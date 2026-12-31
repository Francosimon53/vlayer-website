---
title: "AI Coding in Healthcare: What to Check Before You Merge"
date: "2026-04-23"
description: "Five things to check before you merge code that an AI tool wrote for a health app."
tags: ["ai", "cursor", "copilot", "hipaa"]
---

An AI coding tool can write code that works, passes its tests and still exposes patient data. So can a person.

Here are five things to look for before you merge. We made up the prompts and the code to show each problem. They don't come from any tool in particular. Under each one is what vlayer 0.28.2, our open-source scanner, prints about that problem.

## 1. The whole patient in an error log

You ask: "Add error handling to this patient update function."

You could get this:

```typescript
async function updatePatient(id: string, patient: Patient) {
  try {
    return await db.patients.update({ where: { id }, data: patient });
  } catch (err) {
    console.error('Patient update failed:', err, patient);
    throw err;
  }
}
```

It looks careful. But each time an update fails, the full record goes to your logs.

vlayer output:

```
CRITICAL lib/patients.ts:5  PHI Data in Error Logs or Thrown Errors
```

**Fix:** Log the ID and leave the record out:

```typescript
console.error('Update failed', { patientId: id });
```

Be careful with `err` too. If an email is already taken, for example, the Postgres error includes that email.

## 2. A password in the code

You ask: "Set up a PostgreSQL connection pool."

You could get this:

```typescript
import { Pool } from 'pg';

const pool = new Pool({
  host: 'db.healthapp.com',
  database: 'healthapp',
  user: 'admin',
  password: 'healthcare_prod_2024',
  ssl: false,
});
```

vlayer output:

```
CRITICAL lib/db.ts:7  Hardcoded password detected
CRITICAL lib/db.ts:7  Hardcoded Credentials Detected
CRITICAL lib/db.ts:8  Encryption issue: SSL disabled
```

**Fix:** Keep the connection string in an environment variable, and turn SSL on:

```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true },
});
```

## 3. A name pasted into SQL

You ask: "Write a search function for patients by name."

You could get this:

```typescript
async function searchPatients(name: string) {
  const query = `SELECT * FROM patients WHERE name LIKE '%${name}%'`;
  const result = await pool.query(query);
  return result.rows;
}
```

Whoever types in the search box can change the query.

vlayer output:

```
CRITICAL lib/search.ts:2  SQL query with template literal interpolation
HIGH     lib/search.ts:2  PHI Data Access Without Role/Permission Verification
MEDIUM   lib/search.ts:2  SELECT * on sensitive table
MEDIUM   lib/search.ts:2  SELECT * on PHI Tables Violates Minimum Necessary Principle
```

**Fix:** Send the name as a parameter, and ask only for the fields you need:

```typescript
async function searchPatients(name: string) {
  const result = await pool.query(
    'SELECT id, name, appointment_date FROM patients WHERE name LIKE $1',
    [`%${name}%`]
  );
  return result.rows;
}
```

vlayer still prints the HIGH line for this version, because nothing checks who is searching. That's number 5.

## 4. Patient data saved in the browser

You ask: "Cache the patient list so we don't load it again on every page."

You could get this:

```typescript
'use client';

useEffect(() => {
  fetch('/api/patients')
    .then(r => r.json())
    .then(data => {
      setPatients(data);
      localStorage.setItem('patientCache', JSON.stringify(data));
    });
}, []);
```

That list isn't encrypted, and it's still on the device after the person logs out.

vlayer output:

```
CRITICAL components/Dashboard.tsx:8  PHI stored in localStorage
CRITICAL components/Dashboard.tsx:8  ePHI Stored Without Encryption at Rest
MEDIUM   components/Dashboard.tsx:8  PHI caching detected
```

**Fix:** Keep the list in memory, or cache it on the server.

## 5. Routes that anyone can call

You ask: "Create a REST API for patient records."

You could get clean routes that work, with nothing that checks who is calling. Here are two:

```typescript
export async function GET() {
  const { rows } = await pool.query('SELECT id, name, diagnosis FROM patients');
  return Response.json(rows);
}

export async function DELETE(req: Request) {
  const { id } = await req.json();
  await pool.query('DELETE FROM patients WHERE id = $1', [id]);
  return Response.json({ deleted: true });
}
```

vlayer output:

```
HIGH     app/api/patients/route.ts:2  PHI Data Access Without Role/Permission Verification
HIGH     app/api/patients/route.ts:8  PHI Data Access Without Role/Permission Verification
```

**Fix:** Check the role before the query. This is the first route, with the check:

```typescript
export async function GET() {
  const provider = await requireRole('provider');
  const { rows } = await pool.query(
    'SELECT id, name, diagnosis FROM patients WHERE provider_id = $1',
    [provider.id]
  );
  return Response.json(rows);
}
```

It also helps to put the rules in the prompt: who can call each route, which patients they can see, and that every change gets logged.

Look for this one yourself too. If the query is written as `db.patients.findMany()`, vlayer 0.28.2 doesn't notice that the check is missing.

## Where the scan fits

Keep using the tools. Add one step before the merge:

1. The AI writes the code.
2. You review it.
3. The scan looks for exposed patient data.
4. You merge.

```bash
npx verification-layer scan ./src --verbose
```

A scan misses things, and so does a review. Use both. You can [run the scan on every pull request](/blog/fail-pr-on-phi).
