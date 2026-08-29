import { NextResponse } from 'next/server';
import { getPublishedSnapshot } from '@/server/snapshotStore';
import { Product } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const snapshot = await getPublishedSnapshot();

    // Strict security rule: Only public products can be returned by the public API
    const publicProducts: Product[] = snapshot.products.filter(
      (p) => p.public === 'YES'
    );

    return NextResponse.json({
      success: true,
      publishedAt: snapshot.publishedAt,
      version: snapshot.version,
      businessInfo: snapshot.businessInfo,
      brands: snapshot.brands,
      categories: snapshot.categories,
      products: publicProducts,
      totalCount: publicProducts.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to retrieve public product data at this time.',
      },
      { status: 500 }
    );
  }
}
