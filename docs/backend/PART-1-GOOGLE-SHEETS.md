# Backend Specification: Part 1 - Google Sheets Integration

## Source of Truth
- **Google Sheet ID**: `1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8`
- **Authentication**: Server-side Google Cloud Service Account (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`).
- **Scopes**: `https://www.googleapis.com/auth/spreadsheets.readonly`

## Expected Tabs
1. `Products`: Core product data.
2. `Brands`: Brand list and descriptions.
3. `Categories`: Category list and descriptions.
4. `Business Info`: Business hours, addresses, contact numbers.
5. `Change Log`: Audit history records.

## Security Constraints
- Google credentials are strictly server-side.
- Browsers never query Google Sheets directly.
