---
title: "Building a Telehealth App: An Engineer's HIPAA Checklist"
date: "2026-04-30"
description: "A HIPAA checklist for engineers who build telehealth apps: what to do, what to avoid, and what a code scanner can find."
tags: ["telehealth", "hipaa", "healthcare", "checklist"]
---

A telehealth app can hold video visits, prescriptions, diagnosis codes and insurance data, all in one place. This is a checklist for the people who write its code.

The code is made up. Where you see a scan result, it's what vlayer 0.28.2, our open-source scanner, prints about that problem. Where the scanner can't help, we say so. This isn't legal advice, and passing a scan doesn't make an app HIPAA compliant.

## Access

### MFA for every user

Use MFA for patients, providers and admins. HIPAA's current rule asks you to check that people are who they claim to be, and it doesn't name MFA ([45 CFR 164.312(d)](https://www.law.cornell.edu/cfr/text/45/164.312)). [A proposed rule](/blog/hipaa-2026-engineers) would require it, with some exceptions.

- Ask for a second factor at login, such as an authenticator app.
- Keep the result in the session, so every route can check it.
- Ask again before sensitive actions, like prescriptions and record exports.

vlayer warns about a login that asks only for an email and a password:

```typescript
const user = await authenticate(email, password);
```

```
HIGH     app/api/auth/login/route.ts:1  Login Flow Without Second Factor Authentication
```

### A session timeout

HIPAA asks for automatic logoff after a time without activity. It doesn't say how long (45 CFR 164.312(a)(2)(iii)), so that's a decision you have to make. If you use NextAuth.js, an idle session lasts [30 days unless you change it](https://next-auth.js.org/configuration/options#session).

vlayer warns above about 15 minutes. That limit is ours.

```typescript
const session = { maxAge: 86400000 }; // 24 hours, in milliseconds
```

```
HIGH     lib/session.ts:1  Missing Automatic Session Timeout
```

**Fix:** Pick a shorter time, and count it from the last request. In express-session, that's `maxAge: 900000` (15 minutes) with `rolling: true`.

### Roles and fields

Providers see their own patients. Billing sees insurance data. Nobody gets `SELECT *`.

```typescript
const patients = await db.query('SELECT * FROM patients');
```

```
HIGH     lib/patients.ts:1  PHI Data Access Without Role/Permission Verification
MEDIUM   lib/patients.ts:1  SELECT * on sensitive table
MEDIUM   lib/patients.ts:1  SELECT * on PHI Tables Violates Minimum Necessary Principle
```

**Fix:** Check the role first, then ask only for the fields that role needs:

```typescript
const provider = await requireRole('provider');

const patients = await db.query(
  'SELECT id, name, appointment_date FROM patients WHERE provider_id = $1',
  [provider.id]
);
```

## Data in transit

### HTTPS everywhere

Between your own services too.

```typescript
const apiUrl = 'http://internal-api.healthapp.com/patients';
```

```
HIGH     lib/api.ts:1  Encryption issue: Unencrypted HTTP URL
```

**Fix:** Use `https://`.

### Encrypted calls

In a WebRTC call, the browser has to encrypt the audio and the video ([RFC 8827](https://www.rfc-editor.org/rfc/rfc8827.html)). The signaling that sets up the call is up to you: use `wss://`, never `ws://`. If the call goes through a media server, that server can usually see the video, so treat it as one more place that handles PHI.

vlayer doesn't check any of this.

### SSL to the database

```typescript
const pool = new Pool({ ssl: false });
```

```
CRITICAL lib/db.ts:1  Encryption issue: SSL disabled
```

**Fix:** Use `ssl: { rejectUnauthorized: true }`.

## Data at rest

### No PHI in the browser

Keep it out of localStorage and cookies.

```typescript
localStorage.setItem('patient-diagnosis', diagnosis);
document.cookie = `patient_ssn=${ssn}`;
```

```
CRITICAL components/Visit.tsx:1  PHI stored in localStorage
CRITICAL components/Visit.tsx:1  ePHI Stored Without Encryption at Rest
CRITICAL components/Visit.tsx:2  PHI stored in cookies
```

**Fix:** Keep it in memory, and ask the server again when you need it.

### Encrypted database and backups

Encryption for the database is usually a setting in your cloud account, where a code scanner can't see it. Check it there. For backups, vlayer looks for code like this:

```typescript
const backupConfig = { encrypt: false };
```

```
CRITICAL lib/backup.ts:1  Encryption issue: Backup encryption disabled
```

**Fix:** Use `{ encrypt: true, algorithm: 'aes-256-gcm' }`.

## PHI where it doesn't belong

### Logs

Video session logs, API request logs and error handlers can all leak PHI.

```typescript
console.log(`Video session started for patient ${patient.name}, SSN: ${patient.ssn}`);
```

```
CRITICAL lib/video.ts:1  PHI Data in Error Logs or Thrown Errors
HIGH     lib/video.ts:1  Patient name in console output
HIGH     lib/video.ts:1  PHI data in console output
HIGH     lib/video.ts:1  PHI in template literal log
```

**Fix:** Log the session and leave the patient out: `logger.info('Video session started', { sessionId })`.

### URLs

A URL ends up in the browser history and in server logs.

```typescript
const res = await fetch(`/api/appointments?patient_ssn=${ssn}`);
```

```
HIGH     lib/appointments.ts:1  PHI in fetch URL
HIGH     lib/appointments.ts:1  PHI Data in URL Query Parameters
```

**Fix:** Use an ID that means nothing outside your app:

```typescript
const res = await fetch(`/api/appointments/${appointment.id}`);
```

### Error messages

```typescript
res.status(404).json({ error: `Patient ${name} (SSN: ${ssn}) not found` });
```

vlayer 0.28.2 doesn't catch this one, so look for it yourself.

**Fix:** Send `{ error: 'Not found' }`.

## Audit log

### Record every access

HIPAA asks for a way to record and examine activity in systems with electronic PHI (45 CFR 164.312(b)). It doesn't list the fields. Start with who, what and when:

```typescript
await auditLog.create({
  userId: session.user.id,
  action: 'VIEW_PATIENT_RECORD',
  resourceType: 'patient',
  resourceId: patient.id,
  ipAddress: req.ip,
  timestamp: new Date(),
});
```

Do the same for logins, logouts, password resets and failed attempts.

vlayer warns when a file handles patient data and has no log call it recognizes. It doesn't recognize every function, so it can warn even when you do keep a log.

### Protect the log

A log that anyone can edit doesn't prove much. Use append-only storage. vlayer doesn't check this.

## Keeping and deleting

### How long to keep records

HIPAA doesn't say how long to keep medical records. State law usually does ([HHS](https://www.hhs.gov/hipaa/for-professionals/faq/580/does-hipaa-require-covered-entities-to-keep-medical-records-for-any-period/index.html)). The six years you may have read about are for HIPAA's own paperwork, such as policies and procedures ([45 CFR 164.316(b)(2)(i)](https://www.law.cornell.edu/cfr/text/45/164.316)). Find out what your states ask for before you set a number.

vlayer warns below six years. Take that as a reminder to check, because it isn't HIPAA's limit for patient records.

```yaml
patient_records:
  deleteAfter: 365 days
```

```
HIGH     config/retention.yml:2  PHI retention period may be too short
```

### Mark as deleted first

```typescript
await db.patients.delete({ where: { id } });
```

```
MEDIUM   app/api/patients/route.ts:1  PHI delete operation may lack audit logging
```

**Fix:** Mark the record as deleted, and log who did it. That way you can undo a mistake.

```typescript
await db.patients.update({ where: { id }, data: { deletedAt: new Date() } });
```

## Run the scan

```bash
# Scan the code
npx verification-layer scan ./src --verbose

# Get a score from 0 to 100
npx verification-layer score ./src

# Save a report to share
npx verification-layer scan ./src -f html -o hipaa-report.html
```

You can also [run it on every pull request](/blog/fail-pr-on-phi).

## The whole list

| Area | What to do | What vlayer 0.28.2 does |
|------|------------|-------------------------|
| Access | MFA for every user | Looks for logins without it |
| Access | Session timeout | Warns above about 15 minutes |
| Access | Check the role | Looks for queries without a check |
| Access | No `SELECT *` | Finds it on patient tables |
| In transit | HTTPS only | Finds `http://` addresses |
| In transit | `wss://` for signaling | Doesn't check |
| In transit | SSL to the database | Finds it turned off |
| At rest | No PHI in the browser | Finds localStorage and cookies |
| At rest | Encrypted database | Can't see it |
| At rest | Encrypted backups | Finds it turned off |
| PHI | None in logs | Looks for it |
| PHI | None in URLs | Looks for it |
| PHI | None in error messages | Finds some, misses the one above |
| Audit | Log every access | Looks for files without a log |
| Audit | Append-only storage | Doesn't check |
| Deleting | Follow your state's time limit | Warns below six years |
| Deleting | Mark as deleted first | Warns about deletes without a log |

A scan covers part of this list. The rest needs a person.

*Corrected on December 31, 2026. The first version of this article gave 15 minutes for a session and six years for patient records as HIPAA's numbers. HIPAA doesn't set either one.*
