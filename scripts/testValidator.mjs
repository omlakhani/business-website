import assert from 'node:assert';

const APPROVED_BRANDS = [
  'Castrol',
  'MAK',
  'Gulf',
  'TVS',
  'MRF',
  'JK Tyre',
  'Apollo',
  'CEAT',
];

const APPROVED_CATEGORIES = [
  'Lubricants',
  '2 Wheeler Tyres',
  'Tyre Tubes',
];

const REQUIRED_COLUMNS = [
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
];

function validateProductsSheet(rawRows) {
  const errors = [];
  const products = [];

  if (!rawRows || rawRows.length === 0) {
    return {
      isValid: false,
      products: [],
      errors: [{ row: 1, field: 'Sheet', message: 'Products sheet is completely empty.' }],
      totalRows: 0,
      validRows: 0,
    };
  }

  const headerRow = rawRows[0].map((col) => (col ? col.trim() : ''));
  const columnIndexMap = new Map();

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

  if (errors.length > 0) {
    return {
      isValid: false,
      products: [],
      errors,
      totalRows: rawRows.length - 1,
      validRows: 0,
    };
  }

  const getCell = (row, colName) => {
    const idx = columnIndexMap.get(colName);
    if (idx === undefined || idx >= row.length) return '';
    return row[idx] ? String(row[idx]).trim() : '';
  };

  const dataRows = rawRows.slice(1);
  let validCount = 0;

  dataRows.forEach((row, index) => {
    const rowNum = index + 2;
    const rowErrors = [];

    const isRowEmpty = row.every((c) => !c || String(c).trim() === '');
    if (isRowEmpty) return;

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

    if (!name) rowErrors.push({ row: rowNum, field: 'Product Name', message: 'Product Name is required.' });

    if (!brand) {
      rowErrors.push({ row: rowNum, field: 'Brand', message: 'Brand is required.' });
    } else {
      const isApprovedBrand = APPROVED_BRANDS.some((b) => b.toLowerCase() === brand.toLowerCase());
      if (!isApprovedBrand) {
        rowErrors.push({
          row: rowNum,
          field: 'Brand',
          value: brand,
          message: `Brand "${brand}" is not in approved list.`,
        });
      }
    }

    if (!category) {
      rowErrors.push({ row: rowNum, field: 'Category', message: 'Category is required.' });
    } else {
      const isApprovedCat = APPROVED_CATEGORIES.some((c) => c.toLowerCase() === category.toLowerCase());
      if (!isApprovedCat) {
        rowErrors.push({
          row: rowNum,
          field: 'Category',
          value: category,
          message: `Category "${category}" is not in approved list.`,
        });
      }
    }

    if (!subcategory) rowErrors.push({ row: rowNum, field: 'Subcategory', message: 'Subcategory is required.' });
    if (!packSize) rowErrors.push({ row: rowNum, field: 'Pack Size', message: 'Pack Size is required.' });
    if (!unit) rowErrors.push({ row: rowNum, field: 'Unit', message: 'Unit is required.' });

    const cleanedRetail = rawRetailPrice.replace(/[₹,\s]/g, '');
    const retailPrice = parseFloat(cleanedRetail);
    if (!rawRetailPrice || isNaN(retailPrice) || retailPrice <= 0) {
      rowErrors.push({ row: rowNum, field: 'Retail Price', value: rawRetailPrice, message: 'Invalid retail price.' });
    }

    if (rawWholesaleMode !== 'SHOW' && rawWholesaleMode !== 'CONTACT') {
      rowErrors.push({ row: rowNum, field: 'Wholesale Mode', value: rawWholesaleMode, message: 'Invalid wholesale mode.' });
    }

    let wholesalePrice = null;
    if (rawWholesaleMode === 'SHOW') {
      const cleanedWholesale = rawWholesalePrice.replace(/[₹,\s]/g, '');
      const parsedWholesale = parseFloat(cleanedWholesale);
      if (!rawWholesalePrice || isNaN(parsedWholesale) || parsedWholesale <= 0) {
        rowErrors.push({ row: rowNum, field: 'Wholesale Price', value: rawWholesalePrice, message: 'Wholesale Price required when SHOW.' });
      } else {
        wholesalePrice = parsedWholesale;
      }
    } else if (rawWholesaleMode === 'CONTACT') {
      if (rawWholesalePrice && rawWholesalePrice.trim() !== '') {
        rowErrors.push({ row: rowNum, field: 'Wholesale Price', value: rawWholesalePrice, message: 'Wholesale Price must be blank when CONTACT.' });
      }
    }

    if (rawAvailable !== 'YES' && rawAvailable !== 'NO') {
      rowErrors.push({ row: rowNum, field: 'Available', value: rawAvailable, message: 'Available must be YES or NO.' });
    }
    if (rawFeatured !== 'YES' && rawFeatured !== 'NO') {
      rowErrors.push({ row: rowNum, field: 'Featured', value: rawFeatured, message: 'Featured must be YES or NO.' });
    }
    if (rawPublic !== 'YES' && rawPublic !== 'NO') {
      rowErrors.push({ row: rowNum, field: 'Public', value: rawPublic, message: 'Public must be YES or NO.' });
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else {
      validCount++;
      products.push({
        name,
        brand,
        category,
        subcategory,
        packSize,
        unit,
        retailPrice,
        wholesaleMode: rawWholesaleMode,
        wholesalePrice,
        available: rawAvailable,
        featured: rawFeatured,
        public: rawPublic,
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

console.log('--- RUNNING PHASE 5 & 6 SCHEMA VALIDATION TESTS ---');

// Test 1: Perfectly valid 12-column Sheet data
const validRawSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'],
  ['Castrol Activ 4T', 'Castrol', 'Lubricants', 'Engine Oil', '1', 'L', '460', 'SHOW', '410', 'YES', 'YES', 'YES'],
  ['MRF Mogrip Meteor', 'MRF', '2 Wheeler Tyres', 'Rear Tyre', '3.00-17', 'Tyre', '1650', 'CONTACT', '', 'YES', 'NO', 'YES']
];

const res1 = validateProductsSheet(validRawSheet);
assert.strictEqual(res1.isValid, true, 'Valid sheet should pass validation');
assert.strictEqual(res1.products.length, 2);
console.log('✓ Test 1 Passed: Valid Sheet dataset passed with 0 errors');

// Test 2: Missing Column in Header
const badHeaderSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Available', 'Featured', 'Public'] // Missing Wholesale Mode & Wholesale Price
];
const res2 = validateProductsSheet(badHeaderSheet);
assert.strictEqual(res2.isValid, false);
assert.ok(res2.errors.some(e => e.field === 'Wholesale Mode'));
console.log('✓ Test 2 Passed: Missing header columns detected');

// Test 3: Unapproved Brand
const unapprovedBrandSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'],
  ['Fake Oil', 'UnknownBrandX', 'Lubricants', 'Oil', '1', 'L', '200', 'CONTACT', '', 'YES', 'NO', 'YES']
];
const res3 = validateProductsSheet(unapprovedBrandSheet);
assert.strictEqual(res3.isValid, false);
assert.strictEqual(res3.errors[0].row, 2);
assert.strictEqual(res3.errors[0].field, 'Brand');
console.log('✓ Test 3 Passed: Unapproved brand rejected with exact row 2');

// Test 4: Wholesale Mode Rule Violations
const badWholesaleSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'],
  ['Castrol 1', 'Castrol', 'Lubricants', 'Oil', '1', 'L', '400', 'SHOW', '', 'YES', 'NO', 'YES'], // SHOW requires wholesale price
  ['Castrol 2', 'Castrol', 'Lubricants', 'Oil', '1', 'L', '400', 'CONTACT', '350', 'YES', 'NO', 'YES'] // CONTACT requires blank wholesale price
];
const res4 = validateProductsSheet(badWholesaleSheet);
assert.strictEqual(res4.isValid, false);
assert.strictEqual(res4.errors.length, 2);
console.log('✓ Test 4 Passed: Wholesale Mode SHOW/CONTACT rules strictly enforced');

console.log('ALL PHASE 5 & 6 DATA VALIDATION TESTS PASSED SUCCESSFULLY!');
