import { NextRequest, NextResponse } from 'next/server';
import { processJaiChat } from '@/server/jaiAssistant';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = body?.message;
    const history = body?.history || [];

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'A valid message prompt is required.' },
        { status: 400 }
      );
    }

    // Process read-only grounded response
    const reply = await processJaiChat(message.trim(), history);

    return NextResponse.json({
      success: true,
      reply,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to process your request at this moment.',
      },
      { status: 500 }
    );
  }
}
