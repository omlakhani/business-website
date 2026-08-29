# Backend Specification: Part 2 - Data Validation Rules

## Products Validation Schema (Exact 12 Columns)
| Column Name | Type | Rules |
| :--- | :--- | :--- |
| `Product Name` | String | Required, non-empty |
| `Brand` | String | Required, must belong to approved brands |
| `Category` | String | Required, must belong to approved categories |
| `Subcategory` | String | Required, non-empty |
| `Pack Size` | String | Required, non-empty |
| `Unit` | String | Required, non-empty |
| `Retail Price` | Number | Required, numeric > 0 |
| `Wholesale Mode` | String | Must be exactly `SHOW` or `CONTACT` |
| `Wholesale Price` | Number/Blank | Required & numeric > 0 if `SHOW`, must be empty if `CONTACT` |
| `Available` | String | Must be `YES` or `NO` |
| `Featured` | String | Must be `YES` or `NO` |
| `Public` | String | Must be `YES` or `NO` |

## Rejection & Atomicity Policy
- Any missing required column, unapproved brand/category, invalid enum value, or broken price rule invalidates the sync.
- Validation failures output exact row numbers and offending field names.
- The previous valid snapshot remains active.
