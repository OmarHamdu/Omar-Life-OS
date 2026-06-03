import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/session';
import { db } from '@/lib/db';

// POST /api/notifications - send a notification
export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { type, message } = body;

  if (!type || !message) {
    return NextResponse.json({ error: 'Type and message required' }, { status: 400 });
  }

  if (type === 'telegram') {
    // Get user's telegram config
    const config = await db.notificationConfig.findFirst({
      where: { userId, type: 'telegram', enabled: true },
    });

    if (!config) {
      return NextResponse.json({ error: 'Telegram not configured. Set up bot token and chat ID first.' }, { status: 400 });
    }

    const configData = JSON.parse(config.config);
    const botToken = configData.botToken;
    const chatId = configData.chatId;

    if (!botToken || !chatId) {
      return NextResponse.json({ error: 'Invalid Telegram configuration' }, { status: 400 });
    }

    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      });

      const result = await res.json();
      if (!result.ok) throw new Error(result.description || 'Failed to send');

      return NextResponse.json({ success: true, sent: true });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to send';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  if (type === 'webhook') {
    const config = await db.notificationConfig.findFirst({
      where: { userId, type: 'webhook', enabled: true },
    });

    if (!config) {
      return NextResponse.json({ error: 'Webhook not configured' }, { status: 400 });
    }

    const configData = JSON.parse(config.config);
    const webhookUrl = configData.url;

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, timestamp: new Date().toISOString() }),
      });

      return NextResponse.json({ success: true, sent: true });
    } catch {
      return NextResponse.json({ error: 'Failed to send webhook' }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Unsupported notification type' }, { status: 400 });
}

// GET /api/notifications - get notification configs
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const configs = await db.notificationConfig.findMany({
    where: { userId },
  });

  return NextResponse.json({ configs });
}

// PUT /api/notifications - save notification config
export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { type, config: configData, enabled } = body;

  if (!type || !configData) {
    return NextResponse.json({ error: 'Type and config required' }, { status: 400 });
  }

  const existing = await db.notificationConfig.findFirst({ where: { userId, type } });

  if (existing) {
    await db.notificationConfig.update({
      where: { id: existing.id },
      data: { config: JSON.stringify(configData), enabled: enabled !== false },
    });
  } else {
    await db.notificationConfig.create({
      data: { userId, type, config: JSON.stringify(configData), enabled: enabled !== false },
    });
  }

  return NextResponse.json({ success: true });
}

// DELETE /api/notifications
export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.notificationConfig.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
