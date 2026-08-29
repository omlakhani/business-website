# Security & Deployment Architecture

## Security Principles
1. **Zero Secret Leakage**: `SUPABASE_SECRET_KEY`, `GOOGLE_PRIVATE_KEY`, and `GEMINI_API_KEY` are isolated to serverless functions.
2. **Untrusted Input**: All AI prompts and admin parameters are sanitized and validated.
3. **Public Read-Only Guarantee**: No write mutations exist on public endpoints.

## Testing Strategy
1. **Unit Tests**: Schema validation rules, currency formatting, search tokenizer, and tyre size parser.
2. **Integration Tests**: Admin auth guard, sync pipeline with valid/invalid sheets, error reporting.
3. **End-to-End Checks**: Homepage contact buttons, catalogue filtering, WhatsApp wholesale message generation.

## Vercel Deployment Rules
1. Stateless lambdas; all persistence in durable Supabase snapshot table.
2. Build validation with `npm run build`.
3. No local file writes or long-lived in-memory caches.
