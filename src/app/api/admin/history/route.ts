import { NextResponse } from 'next/server';
import { getSyncHistory } from '@/server/snapshotStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const history = await getSyncHistory();
    return NextResponse.json({
      success: true,
      history,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to load sync history.',
      },
      { status: 500 }
    );
  }
}
