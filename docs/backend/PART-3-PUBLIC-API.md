# Backend Specification: Part 3, 4, 5, 6 - API, Cache & Sync Pipeline

## Part 3: Public Read-Only API (`/api/public/data`)
- Serves the published JSON snapshot.
- Filters out all rows with `Public = NO`.
- Exposes: `products`, `brands`, `categories`, `outlets`, `last_synced_at`.
- Zero write methods allowed (GET only).

## Part 4: Durable Published Snapshot Store
- Serverless-compatible snapshot persistence.
- Google Sheets is the source of truth; Supabase stores the published JSON payload (`published_snapshots` single row or durable key).
- In-memory process cache is not relied upon across Vercel lambdas.

## Part 5: Sync & Publish Pipeline (`/api/admin/sync`)
1. Verify Supabase JWT & confirm admin email is `omtechnicalworks@gmail.com`.
2. Fetch Sheets via Google Cloud API.
3. Validate entire workbook against strict 12-column schema.
4. If valid: write new snapshot, write Change Log entry, return 200 OK.
5. If invalid: preserve existing snapshot, log validation errors, return 422 Unprocessable Entity with error list.

## Part 6: Error Handling
- Sanitize error messages. Never expose stack traces, database credentials, or private keys.
