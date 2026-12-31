---
title: "PHI in Logs: 5 Patterns a Code Review Can Miss"
date: "2026-04-14"
description: "5 ways PHI can end up in production logs without anyone noticing in code review."
tags: ["security", "logging", "hipaa", "healthcare"]
---

Logs are an easy place to leak PHI. A developer adds one while debugging, a reviewer approves it, and the patient's data stays in CloudWatch or Datadog until someone thinks to look.

Here are 5 patterns that are easy to miss in review. The code is made up. Under each one is what vlayer 0.28.2, our open-source scanner, prints about it.

## 1. Direct console.log with patient data

The classic. A developer logs a patient object during debugging and forgets to remove it.

```typescript
async function getPatient(id: string) {
  const patient = await db.patients.findUnique({ where: { id } });
  console.log('Patient data:', patient.name, 'SSN:', patient.ssn);
  return patient;
}
```

vlayer output:

```
CRITICAL lib/patients.ts:3  PHI Data in Error Logs or Thrown Errors
HIGH     lib/patients.ts:3  Patient name in console output
HIGH     lib/patients.ts:3  PHI data in console output
```

**Fix:** Delete the log. If you need observability, log the patient ID only:

```typescript
logger.info('Patient fetched', { patientId: id });
```

## 2. JSON.stringify on patient objects

This one is sneaky. The developer doesn't log individual fields — they stringify the whole object. Reviewers see `JSON.stringify` and think "serialization," not "PHI leak."

```typescript
export async function POST(req: Request) {
  const patient = await req.json(); // { name, ssn, dob, diagnosis }
  console.log(JSON.stringify(patient));
  await createPatient(patient);
}
```

vlayer output:

```
CRITICAL app/api/patients/route.ts:3  PHI Data in Error Logs or Thrown Errors
HIGH     app/api/patients/route.ts:3  Patient object serialized to console
```

vlayer goes by the word `patient` here. Call the variable `body` and it says nothing, so a reviewer still has to look for this one.

**Fix:** Log only non-PHI metadata:

```typescript
logger.info('Patient create request', {
  requestId: crypto.randomUUID(),
  fieldCount: Object.keys(patient).length,
});
```

## 3. Template literal logs

Harder to spot in review because the PHI is interpolated, not passed as an argument.

```typescript
console.log(`Processing appointment for patient ${patient.name}, diagnosis: ${patient.diagnosis}`);
```

vlayer output:

```
CRITICAL lib/appointments.ts:1  PHI Data in Error Logs or Thrown Errors
HIGH     lib/appointments.ts:1  Patient name in console output
HIGH     lib/appointments.ts:1  PHI data in console output
HIGH     lib/appointments.ts:1  PHI in template literal log
```

**Fix:** Same pattern — log IDs, not PHI:

```typescript
logger.info('Processing appointment', { appointmentId, patientId: patient.id });
```

## 4. Error handlers that leak PHI

Catch blocks often log the full error context, which includes the request body or database row that caused the error.

```typescript
try {
  await updatePatient(patientId, data);
} catch (err) {
  console.error('Failed to update patient:', err.message, data);
  // data has the patient's SSN and diagnosis
}
```

vlayer output:

```
CRITICAL lib/patients.ts:4  PHI Data in Error Logs or Thrown Errors
```

**Fix:** Log the error without the data payload:

```typescript
try {
  await updatePatient(patientId, data);
} catch (err) {
  logger.error('Patient update failed', {
    patientId,
    errorMessage: err.message,
  });
  throw err;
}
```

## 5. Logger without redaction

Even when teams switch to a proper logger, they often log full objects without a redaction layer.

```typescript
import { logger } from './logger';

logger.info('Patient record accessed', patient);
// The log now has her name, SSN and date of birth
```

vlayer output:

```
CRITICAL routes/patients.ts:3  PHI Data in Error Logs or Thrown Errors
HIGH     routes/patients.ts:3  PHI logged without redaction
```

**Fix:** Create a redaction middleware in your logger:

```typescript
const redactedFields = ['name', 'ssn', 'dob', 'diagnosis', 'medications'];

function redact(obj: Record<string, any>) {
  const clean = { ...obj };
  for (const field of redactedFields) {
    if (field in clean) clean[field] = '[REDACTED]';
  }
  return clean;
}

logger.info('Patient record accessed', redact(patient));
// Logs: { name: '[REDACTED]', ssn: '[REDACTED]', dob: '[REDACTED]', ... }
```

## The pattern

All 5 can slip through the same way: the reviewer asks "does the feature work?" and nobody asks "what does the log contain?"

vlayer asks the second question on every run:

```bash
npx verification-layer scan ./src --verbose
```

It has 143 rules and it still misses things, like the `body` above. Run it, and keep reviewing.
