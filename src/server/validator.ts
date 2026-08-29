import { Product, WholesaleMode, YesNo } from '@/types';
import { APPROVED_BRANDS, APPROVED_CATEGORIES } from '@/config/business';

export interface ValidationError {
  row: number; // 1-indexed (Row 1 = header, Row 2 = first data row)
  field: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  products: Product[];
  errors: ValidationError[];
  totalRows: number;
  validRows: number;
}

export const REQUIRED_COLUMNS = [
  'Product Name',
  'Brand',
  'Category',
  'Subcategory',
  'Pack Size',
  'Unit',
  'Retail Price',
  'Wholesale Mode',
  'Wholesale Price',
  'Available',
  'Featured',
  'Public',
] as const;

/**
 * Validates raw 2D array data from the "Products" Google Sheet tab.
 * Follows strict 12-column validation rules.
 */
export function validateProductsSheet(rawRows: string[][]): ValidationResult {
  const errors: ValidationError[] = [];
  const products: Product[] = [];

  if (!rawRows || rawRows.length === 0) {
    return {
      isValid: false,
      products: [],
      errors: [{ row: 1, field: 'Sheet', message: 'Products sheet is completely empty.' }],
      totalRows: 0,
      validRows: 0,
    };
  }

  // Row 1: Header validation
  const headerRow = rawRows[0].map((col) => (col ? col.trim() : ''));
  const columnIndexMap = new Map<string, number>();

  REQUIRED_COLUMNS.forEach((reqCol) => {
    const idx = headerRow.findIndex((h) => h.toLowerCase() === reqCol.toLowerCase());
    if (idx === -1) {
      errors.push({
        row: 1,
        field: reqCol,
        message: `Missing required column "${reqCol}" in Products header.`,
      });
    } else {
      columnIndexMap.set(reqCol, idx);
    }
  });

  // If header is invalid, return immediately
  if (errors.length > 0) {
    return {
      isValid: false,
      products: [],
      errors,
      totalRows: rawRows.length - 1,
      validRows: 0,
    };
  }

  // Helper to extract cell value
  const getCell = (row: string[], colName: typeof REQUIRED_COLUMNS[number]): string => {
    const idx = columnIndexMap.get(colName);
    if (idx === undefined || idx >= row.length) return '';
    return row[idx] ? String(row[idx]).trim() : '';
  };

  const dataRows = rawRows.slice(1);
  let validCount = 0;

  dataRows.forEach((row, index) => {
    const rowNum = index + 2; // Excel/Google Sheets row number
    const rowErrors: ValidationError[] = [];

    // Skip entirely empty rows
    const isRowEmpty = row.every((c) => !c || String(c).trim() === '');
    if (isRowEmpty) {
      return;
    }

    const name = getCell(row, 'Product Name');
    const brand = getCell(row, 'Brand');
    const category = getCell(row, 'Category');
    const subcategory = getCell(row, 'Subcategory');
    const packSize = getCell(row, 'Pack Size');
    const unit = getCell(row, 'Unit');
    const rawRetailPrice = getCell(row, 'Retail Price');
    const rawWholesaleMode = getCell(row, 'Wholesale Mode').toUpperCase();
    const rawWholesalePrice = getCell(row, 'Wholesale Price');
    const rawAvailable = getCell(row, 'Available').toUpperCase();
    const rawFeatured = getCell(row, 'Featured').toUpperCase();
    const rawPublic = getCell(row, 'Public').toUpperCase();

    // 1. Product Name (Required)
    if (!name) {
      rowErrors.push({ row: rowNum, field: 'Product Name', message: 'Product Name is required.' });
    }

    // 2. Brand (Required & must belong to approved brands)
    if (!brand) {
      rowErrors.push({ row: rowNum, field: 'Brand', message: 'Brand is required.' });
    } else {
      const isApprovedBrand = APPROVED_BRANDS.some((b) => b.toLowerCase() === brand.toLowerCase());
      if (!isApprovedBrand) {
        rowErrors.push({
          row: rowNum,
          field: 'Brand',
          value: brand,
          message: `Brand "${brand}" is not in the approved brand list (${APPROVED_BRANDS.join(', ')}).`,
        });
      }
    }

    // 3. Category (Required & must belong to approved categories)
    if (!category) {
      rowErrors.push({ row: rowNum, field: 'Category', message: 'Category is required.' });
    } else {
      const isApprovedCat = APPROVED_CATEGORIES.some((c) => c.toLowerCase() === category.toLowerCase());
      if (!isApprovedCat) {
        rowErrors.push({
          row: rowNum,
          field: 'Category',
          value: category,
          message: `Category "${category}" is not in the approved category list (${APPROVED_CATEGORIES.join(', ')}).`,
        });
      }
    }

    // 4. Subcategory (Required)
    if (!subcategory) {
      rowErrors.push({ row: rowNum, field: 'Subcategory', message: 'Subcategory is required.' });
    }

    // 5. Pack Size (Required)
    if (!packSize) {
      rowErrors.push({ row: rowNum, field: 'Pack Size', message: 'Pack Size is required.' });
    }

    // 6. Unit (Required)
    if (!unit) {
      rowErrors.push({ row: rowNum, field: 'Unit', message: 'Unit is required.' });
    }

    // 7. Retail Price (Required and numeric > 0)
    const cleanedRetail = rawRetailPrice.replace(/[₹,\s]/g, '');
    const retailPrice = parseFloat(cleanedRetail);
    if (!rawRetailPrice || isNaN(retailPrice) || retailPrice <= 0) {
      rowErrors.push({
        row: rowNum,
        field: 'Retail Price',
        value: rawRetailPrice,
        message: 'Retail Price must be a valid positive number greater than 0.',
      });
    }

    // 8. Wholesale Mode (Must be SHOW or CONTACT)
    if (rawWholesaleMode !== 'SHOW' && rawWholesaleMode !== 'CONTACT') {
      rowErrors.push({
        row: rowNum,
        field: 'Wholesale Mode',
        value: rawWholesaleMode,
        message: 'Wholesale Mode must be either "SHOW" or "CONTACT".',
      });
    }

    // 9. Wholesale Price Logic
    let wholesalePrice: number | null = null;
    if (rawWholesaleMode === 'SHOW') {
      const cleanedWholesale = rawWholesalePrice.replace(/[₹,\s]/g, '');
      const parsedWholesale = parseFloat(cleanedWholesale);
      if (!rawWholesalePrice || isNaN(parsedWholesale) || parsedWholesale <= 0) {
        rowErrors.push({
          row: rowNum,
          field: 'Wholesale Price',
          value: rawWholesalePrice,
          message: 'Wholesale Price is required and must be a positive number when Wholesale Mode is SHOW.',
        });
      } else {
        wholesalePrice = parsedWholesale;
      }
    } else if (rawWholesaleMode === 'CONTACT') {
      if (rawWholesalePrice && rawWholesalePrice.trim() !== '') {
        rowErrors.push({
          row: rowNum,
          field: 'Wholesale Price',
          value: rawWholesalePrice,
          message: 'Wholesale Price must be blank when Wholesale Mode is CONTACT.',
        });
      }
    }

    // 10. Available (YES or NO)
    if (rawAvailable !== 'YES' && rawAvailable !== 'NO') {
      rowErrors.push({
        row: rowNum,
        field: 'Available',
        value: rawAvailable,
        message: 'Available must be either "YES" or "NO".',
      });
    }

    // 11. Featured (YES or NO)
    if (rawFeatured !== 'YES' && rawFeatured !== 'NO') {
      rowErrors.push({
        row: rowNum,
        field: 'Featured',
        value: rawFeatured,
        message: 'Featured must be either "YES" or "NO".',
      });
    }

    // 12. Public (YES or NO)
    if (rawPublic !== 'YES' && rawPublic !== 'NO') {
      rowErrors.push({
        row: rowNum,
        field: 'Public',
        value: rawPublic,
        message: 'Public must be either "YES" or "NO".',
      });
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else {
      validCount++;
      // Standardize brand/category names to match official casing
      const matchedBrand = APPROVED_BRANDS.find((b) => b.toLowerCase() === brand.toLowerCase()) || brand;
      const matchedCategory = APPROVED_CATEGORIES.find((c) => c.toLowerCase() === category.toLowerCase()) || category;

      products.push({
        name,
        brand: matchedBrand,
        category: matchedCategory,
        subcategory,
        packSize,
        unit,
        retailPrice,
        wholesaleMode: rawWholesaleMode as WholesaleMode,
        wholesalePrice,
        available: rawAvailable as YesNo,
        featured: rawFeatured as YesNo,
        public: rawPublic as YesNo,
      });
    }
  });

  return {
    isValid: errors.length === 0,
    products,
    errors,
    totalRows: dataRows.length,
    validRows: validCount,
  };
}
