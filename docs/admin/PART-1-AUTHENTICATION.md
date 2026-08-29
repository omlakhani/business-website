# Admin Specifications: Parts 1 to 4

## Part 1: Authentication (`/admin/login`)
- Supabase Auth via Email/Password.
- Restricted explicitly to `omtechnicalworks@gmail.com`.
- Public sign-up is completely disabled.

## Part 2 & 3: Dashboard & Manual Sync (`/admin`)
- Overview metrics: Total Published, Available Products, Out of Stock Products, Last Sync Timestamp.
- One-click `SYNC & PUBLISH` button triggering `/api/admin/sync`.
- Display of live sync feedback, progress spinner, and detailed validation error tables on failure.
- Audit history / change log viewer.

## Part 4: Read-Only Product Inspection
- Searchable, filterable table of published products.
- **Strict Rule**: No inline editing or forms. All changes are made in Google Sheets.
