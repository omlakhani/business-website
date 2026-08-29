import { Product } from '@/types';

/**
 * Normalizes a string by converting to lower case, removing extra spaces,
 * and normalizing common tyre/pack dimension separators (e.g. 90/90 - 18 -> 90/90-18).
 */
export function normalizeSearchString(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/[?!,.:;]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\/\s*/g, '/');
}

/**
 * Deterministic search and filter engine for products.
 * Guarantees that Public = NO products are completely excluded from public results.
 */
export function filterAndSearchProducts(
  products: Product[],
  options: {
    searchQuery?: string;
    category?: string;
    brand?: string;
    availability?: 'ALL' | 'AVAILABLE' | 'UNAVAILABLE';
    featuredOnly?: boolean;
    requirePublic?: boolean;
  }
): Product[] {
  const {
    searchQuery = '',
    category = 'ALL',
    brand = 'ALL',
    availability = 'ALL',
    featuredOnly = false,
    requirePublic = true,
  } = options;

  return products.filter((product) => {
    // 1. Strict Public Filter
    if (requirePublic && product.public !== 'YES') {
      return false;
    }

    // 2. Featured filter if requested
    if (featuredOnly && product.featured !== 'YES') {
      return false;
    }

    // 3. Category Filter
    if (category !== 'ALL' && product.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }

    // 4. Brand Filter
    if (brand !== 'ALL' && product.brand.toLowerCase() !== brand.toLowerCase()) {
      return false;
    }

    // 5. Availability Filter
    if (availability === 'AVAILABLE' && product.available !== 'YES') {
      return false;
    }
    if (availability === 'UNAVAILABLE' && product.available !== 'NO') {
      return false;
    }

    // 6. Multi-term Search Query
    if (searchQuery && searchQuery.trim().length > 0) {
      const STOP_WORDS = new Set(['what', 'is', 'the', 'price', 'of', 'for', 'in', 'do', 'you', 'have', 'are', 'tell', 'me', 'about', 'how', 'much', 'cost', 'rate', 'rates', 'product', 'products', 'item', 'items']);
      const normalizedQuery = normalizeSearchString(searchQuery);
      let queryTokens = normalizedQuery.split(' ').filter(Boolean);

      // If tokens include keywords beyond stop words, filter out stop words
      const meaningfulTokens = queryTokens.filter((t) => !STOP_WORDS.has(t));
      if (meaningfulTokens.length > 0) {
        queryTokens = meaningfulTokens;
      }

      // Create a rich searchable document text for this product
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

      // Every meaningful token in the query must match something in the searchable blob
      const allTokensMatch = queryTokens.every((token) => searchableBlob.includes(token));
      if (!allTokensMatch) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Format currency strictly into Indian Rupees format: ₹450.00
 */
export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Generates the standardized WhatsApp Wholesale Enquiry URL.
 */
export function createWhatsAppWholesaleUrl(
  whatsappPhone: string,
  product: Product
): string {
  const message = `Hello, I would like to enquire about the wholesale price of ${product.name}, ${product.packSize} ${product.unit}.`;
  return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;
}
