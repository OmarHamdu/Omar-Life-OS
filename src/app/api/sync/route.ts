import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/session';
import { db } from '@/lib/db';

// GET /api/sync - get all user data for cloud sync
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await db.user.findUnique({ where: { id: userId } });

  return NextResponse.json({
    user: { id: user?.id, email: user?.email, name: user?.name },
    syncedAt: new Date().toISOString(),
  });
}
