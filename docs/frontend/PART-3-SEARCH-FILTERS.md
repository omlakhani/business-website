# Frontend Specification: Part 3 - Search & Filtering

## Search Capabilities
- Operates client-side instantly against the published snapshot.
- Normalizes casing, trims whitespace, supports partial matches.
- Target fields:
  - Product Name
  - Brand (e.g. `Castrol`, `MRF`, `MAK`, `Gulf`, `TVS`, `JK Tyre`, `Apollo`, `CEAT`)
  - Category (e.g. `Lubricants`, `2 Wheeler Tyres`, `Tyre Tubes`)
  - Subcategory (e.g. `4T Synthetic`, `Front Tyre`, `Rear Tyre`)
  - Pack Size & Tyre Size (e.g. `1 L`, `3.00-17`, `90/90-18`, `2.75-18`)

## Filter Controls
- **Category Filter**: All, Lubricants, 2 Wheeler Tyres, Tyre Tubes.
- **Brand Filter**: All, Castrol, MAK, Gulf, TVS, MRF, JK Tyre, Apollo, CEAT.
- **Availability Filter**: All, In Stock (`Available = YES`), Out of Stock (`Available = NO`).
- **Featured Spotlight**: Highlighted badge and priority sort for products marked `Featured = YES`.

## Strict Public Guard
- Products where `Public = NO` are strictly excluded from all public search and filter results regardless of `Featured` value.
