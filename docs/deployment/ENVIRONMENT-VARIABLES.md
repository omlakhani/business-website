# Environment Variables Configuration

**PROJECT**: JAI AMBE TRADERS + JAI BHAWANI AGENCIES  

---

## 1. Variable Reference & Security Boundary

| Variable Name | Required Scope | Client vs Server Exposure | Description |
| :--- | :--- | :--- | :--- |
| `SUPABASE_URL` | Client Safe | Client & Server | The URL of your Supabase project (e.g. `https://xyz.supabase.co`). |
| `SUPABASE_PUBLISHABLE_KEY` | Client Safe | Client & Server | The public anonymous/publishable API key for Supabase Auth. |
| `SUPABASE_SECRET_KEY` | **Server-Only Secret** | **Strictly Server-Side** | The Supabase service-role secret key. Used for durable snapshot storage and audit log inserts. **Never expose to client!** |
| `GOOGLE_SHEETS_ID` | Server-Side | Server-Side | Google Sheet ID: `1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8`. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | **Server-Only Secret** | **Strictly Server-Side** | The Google Cloud service account email authorized to read the spreadsheet. |
| `GOOGLE_PRIVATE_KEY` | **Server-Only Secret** | **Strictly Server-Side** | The RSA private key of the Google Cloud service account. |
| `GEMINI_API_KEY` | **Server-Only Secret** | **Strictly Server-Side** | The Google Gemini API key used by the server-side Jai Assistant. |
| `GEMINI_MODEL` | Server-Side | Server-Side | Gemini model identifier (default: `gemini-2.0-flash`). |

---

## 2. Local Setup Guide
1. Create a local file named `.env.local` in the project root directory:
   ```bash
   # From project root:
   cp .env.example .env.local
   ```
2. Open `.env.local` in your editor and enter the real values for each variable.
3. `.env.local` is listed in `.gitignore` and will never be tracked or committed to Git.
