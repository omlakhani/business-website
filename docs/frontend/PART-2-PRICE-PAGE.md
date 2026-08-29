# Frontend Specification: Part 2 - Public Price Catalogue

## Route: `/prices`

## Product Display Fields
Every public product displays:
- **Product Name**
- **Brand**
- **Category & Subcategory**
- **Pack Size & Unit** (e.g. `1 L`, `3.00-17`)
- **Retail Price** formatted as Indian Rupees: `₹450.00`
- **Wholesale Price Logic**:
  - If `Wholesale Mode == 'SHOW'`: Displays the exact numeric wholesale price (`₹410.00`).
  - If `Wholesale Mode == 'CONTACT'`: Displays a "Contact us" action button linking to WhatsApp with pre-filled enquiry text.
- **Availability Badge**: Available vs Currently Unavailable.

## WhatsApp Wholesale Enquiry Format
```
Hello, I would like to enquire about the wholesale price of [Product Name], [Pack Size] [Unit].
```
