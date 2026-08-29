import assert from 'node:assert';

// Mock product dataset testing all edge cases
const mockProducts = [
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
  },
  {
    name: 'MAK 4T Plus 20W-40',
    brand: 'MAK',
    category: 'Lubricants',
    subcategory: 'Engine Oil',
    packSize: '900',
    unit: 'ml',
    retailPrice: 380.00,
    wholesaleMode: 'CONTACT',
    wholesalePrice: null,
    available: 'YES',
    featured: 'NO',
    public: 'YES',
  },
  {
    name: 'MRF Mogrip Meteor',
    brand: 'MRF',
    category: '2 Wheeler Tyres',
    subcategory: 'Rear Tyre',
    packSize: '3.00-17',
    unit: 'Tyre',
    retailPrice: 1650.00,
    wholesaleMode: 'SHOW',
    wholesalePrice: 1480.00,
    available: 'YES',
    featured: 'NO',
    public: 'YES',
  },
  {
    name: 'Secret Castrol Product',
    brand: 'Castrol',
    category: 'Lubricants',
    subcategory: 'Test',
    packSize: '5',
    unit: 'L',
    retailPrice: 2000.00,
    wholesaleMode: 'SHOW',
    wholesalePrice: 1800.00,
    available: 'YES',
    featured: 'YES',
    public: 'NO', // Hidden product
  },
  {
    name: 'JK Tyre Blaze BF32',
    brand: 'JK Tyre',
    category: '2 Wheeler Tyres',
    subcategory: 'Front Tyre',
    packSize: '2.75-17',
    unit: 'Tyre',
    retailPrice: 1280.00,
    wholesaleMode: 'SHOW',
    wholesalePrice: 1140.00,
    available: 'NO', // Out of stock
    featured: 'NO',
    public: 'YES',
  },
];

function normalizeSearchString(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\/\s*/g, '/');
}

function filterAndSearchProducts(products, options = {}) {
  const {
    searchQuery = '',
    category = 'ALL',
    brand = 'ALL',
    availability = 'ALL',
    featuredOnly = false,
    requirePublic = true,
  } = options;

  return products.filter((product) => {
    if (requirePublic && product.public !== 'YES') return false;
    if (featuredOnly && product.featured !== 'YES') return false;
    if (category !== 'ALL' && product.category.toLowerCase() !== category.toLowerCase()) return false;
    if (brand !== 'ALL' && product.brand.toLowerCase() !== brand.toLowerCase()) return false;
    if (availability === 'AVAILABLE' && product.available !== 'YES') return false;
    if (availability === 'UNAVAILABLE' && product.available !== 'NO') return false;

    if (searchQuery && searchQuery.trim().length > 0) {
      const normalizedQuery = normalizeSearchString(searchQuery);
      const queryTokens = normalizedQuery.split(' ').filter(Boolean);

      const productTokens = [
        product.name,
        product.brand,
        product.category,
        product.subcategory,
        product.packSize,
        product.unit,
        `${product.packSize} ${product.unit}`,
        `${product.packSize}${product.unit}`,
      ].map((s) => normalizeSearchString(s));

      const searchableBlob = productTokens.join(' ');
      const allTokensMatch = queryTokens.every((token) => searchableBlob.includes(token));
      if (!allTokensMatch) return false;
    }

    return true;
  });
}

function formatCurrencyINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

console.log('--- RUNNING PHASE 3 & 4 TEST SUITE ---');

// Test 1: Public Guard
const publicResults = filterAndSearchProducts(mockProducts, {});
assert.strictEqual(publicResults.length, 4, 'Should strictly filter out Public = NO products');
console.log('✓ Test 1 Passed: Public = NO strictly filtered out');

// Test 2: Search with Tyre Size
const tyreResults = filterAndSearchProducts(mockProducts, { searchQuery: '3.00 - 17' });
assert.strictEqual(tyreResults.length, 1, 'Should find MRF 3.00-17 despite spacing differences');
assert.strictEqual(tyreResults[0].name, 'MRF Mogrip Meteor');
console.log('✓ Test 2 Passed: Tyre size search with spaces handled correctly');

// Test 3: Search with Pack Size
const packResults = filterAndSearchProducts(mockProducts, { searchQuery: '900 ml' });
assert.strictEqual(packResults.length, 1);
assert.strictEqual(packResults[0].brand, 'MAK');
console.log('✓ Test 3 Passed: Pack size search (900 ml) succeeded');

// Test 4: Brand and Availability Filter
const outOfStock = filterAndSearchProducts(mockProducts, { availability: 'UNAVAILABLE' });
assert.strictEqual(outOfStock.length, 1);
assert.strictEqual(outOfStock[0].name, 'JK Tyre Blaze BF32');
console.log('✓ Test 4 Passed: Out of stock availability filtering succeeded');

// Test 5: Currency Formatting
const formattedPrice = formatCurrencyINR(450);
console.log('Formatted Price Example:', formattedPrice);
assert.ok(formattedPrice.includes('450.00'), 'Price must include .00 decimal fraction in INR');
console.log('✓ Test 5 Passed: Currency formatted accurately');

console.log('ALL PHASE 3 & 4 TESTS PASSED SUCCESSFULLY!');
