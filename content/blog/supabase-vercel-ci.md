---
title: "How to Scan a Supabase + Vercel Health App in CI"
date: "2026-04-21"
description: "Step-by-step guide to adding HIPAA scanning to a Supabase + Vercel + Next.js health app."
tags: ["supabase", "vercel", "hipaa", "ci"]
---

Supabase, Vercel and Next.js let a small team ship a health app fast. The tools can be set up securely, and the code you write on top can still log a patient's name or send the wrong key to the browser. That code is what vlayer reads.

Here's how to add vlayer to this stack in five steps.

## What to look for in this stack

Before we set up CI, here's what the scan looks like. We wrote a small app with four mistakes in it:

```bash
npx verification-layer scan ./src --verbose
```

vlayer 0.28.2 prints these four, among others:

```
CRITICAL lib/supabase.ts:5  Secrets Exposed to Client via NEXT_PUBLIC_ Prefix
CRITICAL components/PatientList.tsx:13  PHI stored in localStorage
HIGH     lib/api.ts:1  Encryption issue: Unencrypted HTTP URL
MEDIUM   app/api/patients/route.ts:10  PHI delete operation may lack audit logging
```

Let's fix the pipeline first, then the code.

## Step 1: Add vlayer to your Vercel build

Create `.github/workflows/hipaa-scan.yml`:

```yaml
name: HIPAA Compliance Scan

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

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

## Step 2: Fix the Supabase client pattern

Look for this one first: the service role key in client-side code. That key skips Row Level Security, so whoever finds it in the browser can read every table.

```typescript
// WRONG: service role key in NEXT_PUBLIC_ variable
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
);
```

vlayer catches this:

```
CRITICAL lib/supabase.ts:4  Secrets Exposed to Client via NEXT_PUBLIC_ Prefix
```

**Fix:** Two clients — anon for the browser, service role for the server:

```typescript
// lib/supabase-browser.ts (client components)
import { createBrowserClient } from '@supabase/ssr';

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// lib/supabase-admin.ts (server only)
import 'server-only';
import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // no NEXT_PUBLIC_ prefix
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
);
```

## Step 3: Enable RLS and stop using SELECT *

Supabase Row Level Security is your access control layer. Without it, any authenticated user can read any row.

```typescript
// WRONG: no RLS, SELECT * returns all fields
const { data } = await supabase.from('patients').select('*');
```

vlayer output:

```
HIGH     app/api/patients/route.ts:2  PHI Data Access Without Role/Permission Verification
MEDIUM   app/api/patients/route.ts:2  PHI read operation may lack audit logging
MEDIUM   app/api/patients/route.ts:2  SELECT * on PHI Tables Violates Minimum Necessary Principle
```

**Fix:** Select only the fields you need:

```typescript
const { data } = await supabase
  .from('patients')
  .select('id, name, appointment_date');
```

And enable RLS in your Supabase migration:

```sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own patients"
  ON patients FOR SELECT
  USING (auth.uid() = provider_id);
```

## Step 4: Add audit logging

Supabase doesn't log PHI access by default. You need an audit table.

```sql
CREATE TABLE audit_log (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  resource text NOT NULL,
  resource_id text,
  created_at timestamptz DEFAULT now()
);
```

```typescript
async function auditLog(userId: string, action: string, resource: string, resourceId: string) {
  await supabase.from('audit_log').insert({ user_id: userId, action, resource, resource_id: resourceId });
}
```

## Step 5: Verify the fix

Run the scan again. With the four mistakes fixed, our small app has no critical findings, so the PR passes. These stay in the report:

```
HIGH     project-level:1  Missing Vulnerability Scanning Configuration
MEDIUM   app/api/patients/route.ts:9  PHI read operation may lack audit logging
MEDIUM   app/api/patients/route.ts:20  PHI delete operation may lack audit logging
MEDIUM   app/api/patients/route.ts:20  Data deletion without apparent logging
```

The first one asks for a tool like Dependabot. The other three are there because the scanner can't tell that `auditLog` already covers those lines. That's for a person to check. From here on, every PR gets scanned.

```bash
npx verification-layer scan ./src --verbose
```
