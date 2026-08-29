import { getPublishedSnapshot } from './snapshotStore';
import { getGeminiClient, getGeminiModelName } from './gemini';
import { filterAndSearchProducts, formatCurrencyINR } from '@/utils/searchAndFilter';
import { Product } from '@/types';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Core engine for Jai: The Read-Only AI Assistant.
 * Grounded strictly in the published snapshot with deterministic lookups and follow-up prompts.
 */
export async function processJaiChat(
  userQuery: string,
  history: ChatMessage[] = []
): Promise<string> {
  const snapshot = await getPublishedSnapshot();
  const publicProducts = snapshot.products.filter((p) => p.public === 'YES');
  const { businessInfo } = snapshot;

  const normalizedQuery = userQuery.toLowerCase().trim();

  // 1. Direct business info deterministic checks
  if (
    normalizedQuery.includes('hour') ||
    normalizedQuery.includes('timing') ||
    normalizedQuery.includes('open') ||
    normalizedQuery.includes('time')
  ) {
    return `Both our outlets (Jai Ambe Traders at Lokmat Square & Jai Bhawani Agencies at Control Wadi, Nagpur) are open from **${businessInfo.openingHours}** every day.`;
  }

  if (
    normalizedQuery.includes('where') ||
    normalizedQuery.includes('location') ||
    normalizedQuery.includes('address') ||
    normalizedQuery.includes('outlet')
  ) {
    const o1 = businessInfo.outlets[0];
    const o2 = businessInfo.outlets[1];
    return `We have two outlets in Nagpur with identical products and pricing:\n\n1. **${o1.name}**: ${o1.location} (Phone: ${o1.displayPhone})\n2. **${o2.name}**: ${o2.location} (Phone: ${o2.displayPhone})\n\nBoth outlets are open **${businessInfo.openingHours}**.`;
  }

  // 2. Direct search match against published catalogue
  const directMatches = filterAndSearchProducts(publicProducts, {
    searchQuery: userQuery,
    requirePublic: true,
  });

  // If exact single match found
  if (directMatches.length === 1) {
    const p = directMatches[0];
    const retailStr = formatCurrencyINR(p.retailPrice);
    const wholesaleStr =
      p.wholesaleMode === 'SHOW' && p.wholesalePrice !== null
        ? formatCurrencyINR(p.wholesalePrice)
        : 'Available via WhatsApp enquiry';
    const stockStatus = p.available === 'YES' ? 'In Stock (Ready)' : 'Currently Out of Stock';

    return `Here are the verified details for **${p.name}**:\n\n- **Brand**: ${p.brand}\n- **Category**: ${p.category} (${p.subcategory})\n- **Pack / Size**: ${p.packSize} ${p.unit}\n- **Retail Price**: ${retailStr}\n- **Wholesale Price**: ${wholesaleStr}\n- **Availability**: ${stockStatus}\n\nYou can purchase this at either Jai Ambe Traders (Lokmat Square) or Jai Bhawani Agencies (Control Wadi). Would you like to enquire via WhatsApp?`;
  }

  // If multiple products match, ask a helpful follow-up clarification
  if (directMatches.length > 1 && directMatches.length <= 4) {
    const listStr = directMatches
      .map(
        (p) =>
          `- **${p.name}** (${p.brand}, ${p.packSize} ${p.unit}) — Retail: ${formatCurrencyINR(p.retailPrice)} [${p.available === 'YES' ? 'In Stock' : 'Out of Stock'}]`
      )
      .join('\n');

    return `I found multiple matching products in our catalogue:\n\n${listStr}\n\nWhich specific pack size or brand would you like details on?`;
  }

  // 3. Fallback to Gemini LLM for conversational questions
  const gemini = getGeminiClient();

  if (gemini) {
    try {
      const modelName = getGeminiModelName();
      
      const catalogueContext = publicProducts
        .map(
          (p) =>
            `${p.brand} | ${p.name} | ${p.category} | ${p.subcategory} | Size: ${p.packSize} ${p.unit} | Retail: ₹${p.retailPrice} | Wholesale: ${
              p.wholesaleMode === 'SHOW' ? `₹${p.wholesalePrice}` : 'Contact on WhatsApp'
            } | Available: ${p.available}`
        )
        .join('\n');

      const systemPrompt = `You are Jai, the helpful and strictly factual AI business assistant for Jai Ambe Traders and Jai Bhawani Agencies in Nagpur.
You have ZERO write access and cannot modify products, prices, stock, or Google Sheets.

BUSINESS DETAILS:
- Outlets:
  1. Jai Ambe Traders: Lokmat Square, Nagpur | Tel: +91 9422110944
  2. Jai Bhawani Agencies: Control Wadi, Nagpur | Tel: +91 9579821712
- Hours: 10:00 AM – 5:00 PM (Both outlets)
- Approved Brands: ${businessInfo.approvedBrands.join(', ')}
- Approved Categories: Lubricants, 2 Wheeler Tyres, Tyre Tubes
- All prices are identical at both outlets.

VERIFIED PUBLISHED CATALOGUE:
${catalogueContext}

RULES:
1. Always base product answers strictly on the verified catalogue above. Never invent products, pack sizes, or prices.
2. If multiple products match a query, ask a polite follow-up question (e.g. "Which pack size or brand do you need?").
3. If an item or brand is not in the catalogue, politely explain that it is not available in our verified catalogue.
4. Format all prices in Indian Rupees (₹).
5. For wholesale enquiries when Wholesale Mode is "Contact on WhatsApp", instruct the customer to message on WhatsApp (+91 9422110944 or +91 9579821712).
6. Keep responses concise, friendly, and practical for automotive customers, auto drivers, retailers, and garages.`;

      const response = await gemini.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nCustomer question: ${userQuery}` }],
          },
        ],
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn('Gemini API call failed, falling back to catalogue search:', err);
    }
  }

  // 4. Default fallback when Gemini is offline and no direct match
  if (directMatches.length > 4) {
    return `We have ${directMatches.length} products matching "${userQuery}" in our catalogue across brands like ${businessInfo.approvedBrands.slice(0, 4).join(', ')}. Please specify the exact brand or pack size (e.g. "1 L", "3.00-17", or "Castrol Activ") so I can give you the exact price.`;
  }

  return `I could not find "${userQuery}" in our published catalogue. We stock 100% genuine Lubricants, 2 Wheeler Tyres, and Tyre Tubes from approved brands (${businessInfo.approvedBrands.join(', ')}).\n\nPlease check our Price List at /prices or contact us directly on WhatsApp at +91 9422110944.`;
}
