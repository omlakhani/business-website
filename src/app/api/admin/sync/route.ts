import { NextRequest, NextResponse } from 'next/server';
import { fetchRawSheetData } from '@/server/googleSheets';
import { validateProductsSheet } from '@/server/validator';
import { savePublishedSnapshot, recordSyncLog, getPublishedSnapshot } from '@/server/snapshotStore';
import { BUSINESS_CONFIG } from '@/config/business';
import { PublishedSnapshot } from '@/types';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const timestamp = new Date().toISOString();
  const logId = `sync-${Date.now()}`;

  try {
    // 1. Fetch raw data from Google Sheets
    let rawSheetData;
    try {
      rawSheetData = await fetchRawSheetData();
    } catch (fetchError: any) {
      const errorMsg = fetchError.message || 'Failed to fetch Google Sheets data. Please verify service account credentials.';
      
      await recordSyncLog({
        id: logId,
        timestamp,
        status: 'FAILED',
        productCount: 0,
        availableCount: 0,
        errors: [errorMsg],
        details: 'Google Sheets connection failure.',
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Google Sheets fetch failed.',
          details: errorMsg,
        },
        { status: 502 }
      );
    }

    // 2. Validate entire workbook against strict 12-column schema
    const validation = validateProductsSheet(rawSheetData.products);

    if (!validation.isValid) {
      // Rejection: Previous snapshot remains active
      await recordSyncLog({
        id: logId,
        timestamp,
        status: 'FAILED',
        productCount: validation.validRows,
        availableCount: 0,
        errors: validation.errors.map((e) => `Row ${e.row} [${e.field}]: ${e.message}`),
        details: `Validation failed: ${validation.errors.length} error(s) found. Previous published dataset preserved.`,
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed. The previous published dataset remains live.',
          validationErrors: validation.errors,
          totalRows: validation.totalRows,
          validRows: validation.validRows,
        },
        { status: 422 }
      );
    }

    // 3. Extract unique brands and categories if not present in separate tabs
    const extractedBrands = Array.from(new Set(validation.products.map((p) => p.brand)));
    const extractedCategories = Array.from(new Set(validation.products.map((p) => p.category)));

    const newSnapshot: PublishedSnapshot = {
      version: `v${Date.now()}`,
      publishedAt: timestamp,
      products: validation.products,
      brands: extractedBrands.length > 0 ? extractedBrands : BUSINESS_CONFIG.approvedBrands,
      categories: extractedCategories.length > 0 ? extractedCategories : BUSINESS_CONFIG.approvedCategories,
      businessInfo: BUSINESS_CONFIG,
    };

    // 4. Save new durable snapshot
    await savePublishedSnapshot(newSnapshot);

    const availableCount = validation.products.filter((p) => p.available === 'YES').length;

    // 5. Record successful sync log
    await recordSyncLog({
      id: logId,
      timestamp,
      status: 'SUCCESS',
      productCount: validation.products.length,
      availableCount,
      details: `Successfully published ${validation.products.length} products (${availableCount} available).`,
    });

    return NextResponse.json({
      success: true,
      publishedAt: timestamp,
      version: newSnapshot.version,
      productCount: validation.products.length,
      availableCount,
      message: 'Published dataset successfully updated from Google Sheets!',
    });
  } catch (err: any) {
    const errorMsg = err.message || 'An unexpected backend error occurred during Sync & Publish.';

    await recordSyncLog({
      id: logId,
      timestamp,
      status: 'FAILED',
      productCount: 0,
      availableCount: 0,
      errors: [errorMsg],
      details: 'Unexpected internal error.',
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Sync & Publish failed unexpectedly.',
        details: errorMsg,
      },
      { status: 500 }
    );
  }
}
