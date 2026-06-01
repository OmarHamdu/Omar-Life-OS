import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

// GET /api/servers
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const servers = await db.serverMonitor.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ servers });
}

// POST /api/servers
export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { name, host, port, protocol } = body;

  if (!name || !host) {
    return NextResponse.json({ error: 'Name and host required' }, { status: 400 });
  }

  const server = await db.serverMonitor.create({
    data: { userId, name, host, port: port || 80, protocol: protocol || 'http' },
  });

  return NextResponse.json({ server });
}

// POST /api/servers/ping - ping a server
export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id } = body;

  if (!id) return NextResponse.json({ error: 'Server ID required' }, { status: 400 });

  const server = await db.serverMonitor.findFirst({ where: { id, userId } });
  if (!server) return NextResponse.json({ error: 'Server not found' }, { status: 404 });

  // Perform ping
  const start = Date.now();
  let status = 'offline';

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${server.protocol}://${server.host}:${server.port}`, {
      method: 'HEAD',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    status = response.ok ? 'online' : 'offline';
  } catch {
    status = 'offline';
  }

  const responseTime = Date.now() - start;

  const updated = await db.serverMonitor.update({
    where: { id },
    data: {
      status,
      lastCheck: new Date().toISOString(),
      uptime: responseTime,
    },
  });

  return NextResponse.json({ server: updated, responseTime });
}

// DELETE /api/servers
export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.serverMonitor.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
