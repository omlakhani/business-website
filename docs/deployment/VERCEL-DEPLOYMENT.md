# Vercel Deployment Guide

**PROJECT**: JAI AMBE TRADERS + JAI BHAWANI AGENCIES  
**FRAMEWORK**: Next.js 15 (App Router, Serverless)  

---

## 1. Local Pre-Deployment Checks
Before initiating any deployment:
1. Ensure all master tests pass:
   ```bash
   npm test
   ```
2. Ensure production build compiles cleanly:
   ```bash
   npm run build
   ```
3. Run security secret leak scan:
   ```bash
   npm run test:security
   ```

---

## 2. Setting Environment Variables in Vercel
In your Vercel Project Settings $\rightarrow$ Environment Variables, configure the following keys:

| Variable Name | Exposure | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Client Safe) | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Client Safe) | Supabase anonymous public key |
| `SUPABASE_SECRET_KEY` | Server-Only Secret | Supabase service-role key (NEVER make public) |
| `GOOGLE_SHEETS_ID` | Server-Only | `1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Server-Only Secret | Dedicated GCP service account email |
| `GOOGLE_PRIVATE_KEY` | Server-Only Secret | GCP RSA private key |
| `GEMINI_API_KEY` | Server-Only Secret | Google Gemini API key |
| `GEMINI_MODEL` | Server-Only | e.g. `gemini-2.0-flash` |
| `ADMIN_EMAIL` | Server-Only | `omtechnicalworks@gmail.com` |

---

## 3. Git & Repository Rules
- Strictly keep development local until the user explicitly requests GitHub repository creation and deployment.
- Never commit `.env` or `.env.local` to git.
