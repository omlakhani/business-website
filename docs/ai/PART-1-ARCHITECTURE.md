# AI Specification: Jai Read-Only Assistant (Parts 1 to 5)

## 1. Architecture
- Powered by Google Gemini (`@google/genai`).
- API key kept strictly server-side (`GEMINI_API_KEY`).
- System instruction injects verified published snapshot data as context.

## 2. Public vs Admin Assistant
- **Public Jai**: Answers queries on prices, pack sizes, tyre sizes, brand availability, outlet directions, contact info.
- **Admin Jai**: Answers product & inventory questions. Zero Sheet-editing or command-execution abilities.

## 3. Strict Prohibitions
- No write tools.
- No Google Sheets write tools.
- No Supabase write tools.
- No execution of untrusted user-supplied commands.

## 4. Deterministic Priority & Follow-Up Rules
- For direct price/stock queries, query published snapshot first.
- If multiple items match (e.g. `Servo` or `Castrol Activ`), ask clarifying follow-up questions instead of guessing.
- If an item is missing or out of stock, state that clearly without hallucinating.
