# CODING CONSTITUTION

**PROJECT**: JAI AMBE TRADERS + JAI BHAWANI AGENCIES  
**VERSION**: 1.0.0 (V1 Local Implementation)  
**LAST UPDATED**: 2026-08-29  

---

## 1. ARCHITECTURAL PRINCIPLES

1. **Sole Source of Truth**: Google Sheets (ID: `1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8`) is the sole source of truth for business and product data. No duplicate product database shall be created.
2. **Durable Published Snapshot**: The public website and AI assistant read strictly from a published, durable snapshot. Serverless invocations must never query Google Sheets directly on public requests.
3. **No Process-Memory Singletons**: The application must be fully stateless and compatible with Vercel serverless functions.
4. **Catalogue & Enquiry Platform**: The platform is not an e-commerce store. No carts, checkouts, online payments, user registrations, or customer accounts.

---

## 2. SECURITY BOUNDARIES & SECRETS

1. **Zero Secret Exposure**: Under no circumstances shall `GOOGLE_PRIVATE_KEY`, `SUPABASE_SECRET_KEY`, or `GEMINI_API_KEY` be exposed to client bundles, public API responses, logs, or error traces.
2. **Client-Server Isolation**: Server environment variables must never have public prefixes (e.g. `NEXT_PUBLIC_`) unless explicitly designed to be public (such as the Supabase anonymous key and project URL).
3. **Admin Privilege Enforcement**: Admin endpoints (`/api/admin/*`) must authenticate via Supabase session and strictly verify authorization against the designated admin email (`omtechnicalworks@gmail.com`).
4. **Read-Only Public Surface**: There are zero public write endpoints. Public requests cannot modify state.

---

## 3. GOOGLE SHEETS & PRODUCT SCHEMA RULES

1. **Products Sheet Strict Schema**: Exactly 12 columns:
   - `Product Name` (Required, string)
   - `Brand` (Required, approved brand list)
   - `Category` (Required, approved category list)
   - `Subcategory` (Required, string)
   - `Pack Size` (Required, string)
   - `Unit` (Required, string)
   - `Retail Price` (Required, numeric > 0)
   - `Wholesale Mode` (Required, `SHOW` or `CONTACT`)
   - `Wholesale Price` (Required & numeric if `SHOW`, blank if `CONTACT`)
   - `Available` (`YES` or `NO`)
   - `Featured` (`YES` or `NO`)
   - `Public` (`YES` or `NO`)
2. **Prohibited Fields**: Never introduce `SKU` or `Updated At`.
3. **Validation Atomicity**: If any row or field fails schema validation, the entire dataset is rejected. The previous valid published snapshot remains live.

---

## 4. JAI AI ASSISTANT CONSTRAINTS

1. **Strictly Read-Only**: Jai has zero write tools, zero database write access, and zero Google Sheets modification capabilities.
2. **Untrusted Input**: Treat all user prompts as untrusted. Prompt injection must never execute code or reveal system credentials.
3. **Deterministic First**: For direct factual queries (e.g., price lookup), answer deterministically using verified snapshot data before falling back to LLM conversational generation.
4. **No Hallucination / Mandatory Follow-Up**: If a query is ambiguous (multiple pack sizes or tyre sizes), ask for clarification. If out of stock or absent, declare it unavailable.

---

## 5. UI & DESIGN SYSTEM

1. **Phone-First Layout**: Primary viewports 360px–430px, expanding seamlessly to tablet and desktop without stretched elements.
2. **Light Mode Only**: V1 is clean, light mode only. No dark mode.
3. **No Placeholders**: Never render "YOUR PHONE", "COMING SOON", or fake business photos.
4. **Visual Hierarchy**: High readability, large touch targets (minimum 44px), instant search and filter feedback, frictionless call/WhatsApp actions.

---

## 6. GIT & DEPLOYMENT DISCIPLINE

1. **Local-First**: Do not create or push to remote GitHub repositories without explicit user instruction.
2. **No Unrequested Features**: Do not add reviews, ratings, blog, cart, wishlists, or third-party CRM tools.
