import assert from 'node:assert';

// Simulate Snapshot Store and Validation Engine
const APPROVED_BRANDS = ['Castrol', 'MAK', 'Gulf', 'TVS', 'MRF', 'JK Tyre', 'Apollo', 'CEAT'];
const APPROVED_CATEGORIES = ['Lubricants', '2 Wheeler Tyres', 'Tyre Tubes'];
const REQUIRED_COLUMNS = [
  'Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit',
  'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'
];

let durableSnapshot = {
  version: 'v1.0.0',
  publishedAt: new Date().toISOString(),
  products: [
    {
      name: 'Castrol Activ 4T',
      brand: 'Castrol',
      category: 'Lubricants',
      subcategory: 'Engine Oil',
      packSize: '1',
      unit: 'L',
      retailPrice: 460.00,
      wholesaleMode: 'SHOW',
      wholesalePrice: 410.00,
      available: 'YES',
      featured: 'YES',
      public: 'YES',
    }
  ]
};

let syncAuditLogs = [];

function validateProductsSheet(rawRows) {
  const errors = [];
  const products = [];

  if (!rawRows || rawRows.length === 0) {
    return { isValid: false, products: [], errors: [{ row: 1, field: 'Sheet', message: 'Empty sheet' }] };
  }

  const headerRow = rawRows[0].map(c => c.trim());
  const colIndex = new Map();
  REQUIRED_COLUMNS.forEach(col => {
    const idx = headerRow.findIndex(h => h.toLowerCase() === col.toLowerCase());
    if (idx === -1) errors.push({ row: 1, field: col, message: `Missing ${col}` });
    else colIndex.set(col, idx);
  });

  if (errors.length > 0) return { isValid: false, products: [], errors };

  const getCell = (row, col) => row[colIndex.get(col)]?.trim() || '';

  rawRows.slice(1).forEach((row, idx) => {
    const rowNum = idx + 2;
    if (row.every(c => !c || c.trim() === '')) return;

    const name = getCell(row, 'Product Name');
    const brand = getCell(row, 'Brand');
    const category = getCell(row, 'Category');
    const subcategory = getCell(row, 'Subcategory');
    const packSize = getCell(row, 'Pack Size');
    const unit = getCell(row, 'Unit');
    const retailPrice = parseFloat(getCell(row, 'Retail Price'));
    const wholesaleMode = getCell(row, 'Wholesale Mode').toUpperCase();
    const rawWholesalePrice = getCell(row, 'Wholesale Price');
    const available = getCell(row, 'Available').toUpperCase();
    const featured = getCell(row, 'Featured').toUpperCase();
    const publicVal = getCell(row, 'Public').toUpperCase();

    if (!name) errors.push({ row: rowNum, field: 'Product Name', message: 'Required' });
    if (!APPROVED_BRANDS.includes(brand)) errors.push({ row: rowNum, field: 'Brand', message: 'Invalid brand' });
    if (!APPROVED_CATEGORIES.includes(category)) errors.push({ row: rowNum, field: 'Category', message: 'Invalid category' });
    if (isNaN(retailPrice) || retailPrice <= 0) errors.push({ row: rowNum, field: 'Retail Price', message: 'Invalid price' });

    let wholesalePrice = null;
    if (wholesaleMode === 'SHOW') {
      wholesalePrice = parseFloat(rawWholesalePrice);
      if (isNaN(wholesalePrice) || wholesalePrice <= 0) errors.push({ row: rowNum, field: 'Wholesale Price', message: 'Required for SHOW' });
    }

    if (errors.length === 0) {
      products.push({ name, brand, category, subcategory, packSize, unit, retailPrice, wholesaleMode, wholesalePrice, available, featured, public: publicVal });
    }
  });

  return { isValid: errors.length === 0, products, errors };
}

function processSyncAndPublish(rawSheetRows) {
  const validation = validateProductsSheet(rawSheetRows);
  const logId = `sync-${Date.now()}`;
  const timestamp = new Date().toISOString();

  if (!validation.isValid) {
    syncAuditLogs.unshift({
      id: logId,
      timestamp,
      status: 'FAILED',
      errors: validation.errors.map(e => `Row ${e.row} [${e.field}]: ${e.message}`),
      details: 'Validation rejected. Previous published snapshot preserved.'
    });
    return { success: false, error: 'Validation failed', errors: validation.errors };
  }

  // Atomically update published snapshot
  durableSnapshot = {
    version: `v${Date.now()}`,
    publishedAt: timestamp,
    products: validation.products,
  };

  syncAuditLogs.unshift({
    id: logId,
    timestamp,
    status: 'SUCCESS',
    productCount: validation.products.length,
    details: `Published ${validation.products.length} products.`
  });

  return { success: true, version: durableSnapshot.version, count: validation.products.length };
}

console.log('--- RUNNING PHASE 7 & 8 SYNC & PUBLISH PIPELINE TESTS ---');

// Test 1: Successful Sync Updates Snapshot
const newValidSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'],
  ['Castrol Power1', 'Castrol', 'Lubricants', 'Engine Oil', '1', 'L', '580', 'SHOW', '520', 'YES', 'YES', 'YES'],
  ['MRF Zapper', 'MRF', '2 Wheeler Tyres', 'Front Tyre', '90/90-12', 'Tyre', '1350', 'CONTACT', '', 'YES', 'NO', 'YES']
];

const syncResult1 = processSyncAndPublish(newValidSheet);
assert.strictEqual(syncResult1.success, true);
assert.strictEqual(durableSnapshot.products.length, 2);
assert.strictEqual(syncAuditLogs[0].status, 'SUCCESS');
console.log('✓ Test 1 Passed: Valid Sync successfully updated snapshot & logged SUCCESS');

// Test 2: Invalid Sync Rejection & Snapshot Preservation
const initialSnapshotVersion = durableSnapshot.version;
const invalidSheet = [
  ['Product Name', 'Brand', 'Category', 'Subcategory', 'Pack Size', 'Unit', 'Retail Price', 'Wholesale Mode', 'Wholesale Price', 'Available', 'Featured', 'Public'],
  ['Illegal Product', 'FakeBrand', 'FakeCategory', 'Unknown', '1', 'L', '-50', 'SHOW', '', 'YES', 'NO', 'YES']
];

const syncResult2 = processSyncAndPublish(invalidSheet);
assert.strictEqual(syncResult2.success, false);
assert.strictEqual(durableSnapshot.version, initialSnapshotVersion, 'Snapshot version must NOT change on invalid sync');
assert.strictEqual(durableSnapshot.products.length, 2, 'Snapshot product count must NOT change on invalid sync');
assert.strictEqual(syncAuditLogs[0].status, 'FAILED');
console.log('✓ Test 2 Passed: Invalid Sync rejected & previous valid snapshot strictly preserved');

console.log('ALL PHASE 7 & 8 SYNC PIPELINE TESTS PASSED SUCCESSFULLY!');
