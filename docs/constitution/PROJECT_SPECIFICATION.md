# MASTER PROJECT SPECIFICATION: JAI AMBE TRADERS + JAI BHAWANI AGENCIES

## 1. PROJECT OBJECTIVE
Production-quality, phone-first business catalogue and enquiry website for:
1. **Jai Ambe Traders** (Lokmat Square, Nagpur | +91 9422110944 | Maps: https://maps.app.goo.gl/mdC4c7T6yA7mRPhE7)
2. **Jai Bhawani Agencies** (Control Wadi, Nagpur | +91 9579821712 | Maps: https://maps.app.goo.gl/AS4FSqZ4rWi773KY9)

### Core Product Lines
- Lubricants
- 2 Wheeler Tyres
- Tyre Tubes

### Approved Brands
- Castrol, MAK, Gulf, TVS, MRF, JK Tyre, Apollo, CEAT

### Operating Hours
- 10 AM to 5 PM (Both outlets)

---

## 2. ROUTES
- `/`: Phone-first Homepage with equal branding, quick contact, hours, approved brands, and link to prices.
- `/prices`: Public Product Catalogue with deterministic search, multi-field filtering, wholesale modal/WhatsApp trigger, and currency formatting (`₹450.00`).
- `/admin/login`: Supabase email/password login restricted to `omtechnicalworks@gmail.com`.
- `/admin`: Protected Admin Dashboard for inspection, sync history, and triggering manual "Sync & Publish".

---

## 3. GOOGLE SHEETS & DATA INTEGRATION
- **Google Sheet ID**: `1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8`
- **Tabs**: `Products`, `Brands`, `Categories`, `Business Info`, `Change Log`
- **Products Columns (Exact 12)**: `Product Name`, `Brand`, `Category`, `Subcategory`, `Pack Size`, `Unit`, `Retail Price`, `Wholesale Mode`, `Wholesale Price`, `Available`, `Featured`, `Public`.

---

## 4. JAI AI ASSISTANT
- Read-only information assistant grounded in published snapshot data.
- Built on Google Gemini SDK (`@google/genai`).
- Zero database write tools or Sheets credentials.
