import { google } from 'googleapis';

export interface RawSheetData {
  products: string[][];
  brands?: string[][];
  categories?: string[][];
  businessInfo?: string[][];
  changeLog?: string[][];
}

/**
 * Creates an authenticated Google Sheets client using server-side service account credentials.
 * NEVER exposed to the frontend.
 */
export function getGoogleSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !privateKey) {
    throw new Error('Google Cloud Service Account credentials (GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY) are not configured.');
  }

  // Handle line breaks in private key if passed as single-line string with \n
  if (privateKey.includes('\\n')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  return google.sheets({ version: 'v4', auth });
}

/**
 * Fetches all expected tabs from the configured Google Sheet.
 */
export async function fetchRawSheetData(sheetIdOverride?: string): Promise<RawSheetData> {
  const sheetId = sheetIdOverride || process.env.GOOGLE_SHEETS_ID || '1Wbu_tMD9h1mTs0gN8NTkjmisz3VZf_jRz_jzEWSqzC8';
  const sheets = getGoogleSheetsClient();

  // Fetch Products (Mandatory)
  const productsRes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: 'Products!A1:Z',
  });

  const products = (productsRes.data.values as string[][]) || [];

  // Optional secondary tabs
  let brands: string[][] = [];
  let categories: string[][] = [];
  let businessInfo: string[][] = [];

  try {
    const brandsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Brands!A1:Z',
    });
    brands = (brandsRes.data.values as string[][]) || [];
  } catch (err) {
    // Brands tab optional fallback
  }

  try {
    const categoriesRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Categories!A1:Z',
    });
    categories = (categoriesRes.data.values as string[][]) || [];
  } catch (err) {
    // Categories tab optional fallback
  }

  return {
    products,
    brands,
    categories,
    businessInfo,
  };
}
