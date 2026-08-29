import assert from 'node:assert';

const mockPublicCatalogue = [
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
    name: 'Castrol Power1 4T 10W-40',
    brand: 'Castrol',
    category: 'Lubricants',
    subcategory: 'Synthetic Engine Oil',
    packSize: '1',
    unit: 'L',
    retailPrice: 580.00,
    wholesaleMode: 'SHOW',
    wholesalePrice: 520.00,
    available: 'YES',
    featured: 'YES',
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
];

function normalizeSearchString(str) {
  if (!str) return '';
  return str.toLowerCase().trim().replace(/[?!,.:;]/g, '').replace(/\s+/g, ' ').replace(/\s*-\s*/g, '-').replace(/\s*\/\s*/g, '/');
}

function filterMatches(products, query) {
  const STOP_WORDS = new Set(['what', 'is', 'the', 'price', 'of', 'for', 'in', 'do', 'you', 'have', 'are', 'tell', 'me', 'about', 'how', 'much', 'cost', 'rate', 'rates', 'product', 'products', 'item', 'items']);
  const normalizedQuery = normalizeSearchString(query);
  let queryTokens = normalizedQuery.split(' ').filter(Boolean);

  const meaningfulTokens = queryTokens.filter(t => !STOP_WORDS.has(t));
  if (meaningfulTokens.length > 0) queryTokens = meaningfulTokens;

  return products.filter((product) => {
    const productTokens = [
      product.name,
      product.brand,
      product.category,
      product.subcategory,
      product.packSize,
      product.unit,
      `${product.packSize} ${product.unit}`,
      `${product.packSize}${product.unit}`
    ].map((s) => normalizeSearchString(s));

    const searchableBlob = productTokens.join(' ');
    return queryTokens.every((token) => searchableBlob.includes(token));
  });
}

function simulateJaiResponse(userQuery) {
  const normalized = userQuery.toLowerCase().trim();

  if (normalized.includes('hour') || normalized.includes('timing') || normalized.includes('open')) {
    return 'Both our outlets (Jai Ambe Traders at Lokmat Square & Jai Bhawani Agencies at Control Wadi, Nagpur) are open from 10:00 AM – 5:00 PM every day.';
  }

  if (normalized.includes('where') || normalized.includes('location') || normalized.includes('outlet')) {
    return 'We have two outlets in Nagpur:\n1. Jai Ambe Traders: Lokmat Square, Nagpur (+91 9422110944)\n2. Jai Bhawani Agencies: Control Wadi, Nagpur (+91 9579821712)';
  }

  const directMatches = filterMatches(mockPublicCatalogue, userQuery);

  if (directMatches.length === 1) {
    const p = directMatches[0];
    return `Verified details for ${p.name}: Retail Price ₹${p.retailPrice.toFixed(2)}, Wholesale ₹${p.wholesalePrice.toFixed(2)}, Status: In Stock.`;
  }

  if (directMatches.length > 1) {
    const list = directMatches.map(p => `- ${p.name} (${p.packSize} ${p.unit})`).join('\n');
    return `I found multiple matching products in our catalogue:\n${list}\n\nWhich specific pack size or product do you need?`;
  }

  return `I could not find "${userQuery}" in our published catalogue.`;
}

console.log('--- RUNNING PHASE 12 & 13 JAI ASSISTANT GROUNDING TESTS ---');

// Test 1: Operating Hours Query
const r1 = simulateJaiResponse('What are your opening hours?');
assert.ok(r1.includes('10:00 AM – 5:00 PM'), 'Must state exact opening hours');
console.log('✓ Test 1 Passed: Operating hours answered deterministically');

// Test 2: Exact Tyre Query with conversational phrasing
const r2 = simulateJaiResponse('What is the price of MRF 3.00-17 tyre?');
assert.ok(r2.includes('1650.00'), 'Must contain exact retail price for MRF 3.00-17');
assert.ok(r2.includes('1480.00'), 'Must contain wholesale price');
console.log('✓ Test 2 Passed: Conversational tyre inquiry answered deterministically with exact price');

// Test 3: Ambiguous Product (Multiple Castrol products)
const r3 = simulateJaiResponse('What Castrol products do you have?');
assert.ok(r3.includes('Which specific pack size or product do you need?'), 'Must ask follow-up when ambiguous');
assert.ok(r3.includes('Castrol Activ 4T'));
assert.ok(r3.includes('Castrol Power1 4T'));
console.log('✓ Test 3 Passed: Clarifying follow-up triggered for ambiguous query');

// Test 4: Missing Item
const r4 = simulateJaiResponse('Exide Car Battery 12V');
assert.ok(r4.includes('could not find'), 'Must politely declare missing product not available');
console.log('✓ Test 4 Passed: Unavailable product correctly declared');

console.log('ALL PHASE 12 & 13 JAI AI GROUNDING TESTS PASSED SUCCESSFULLY!');
