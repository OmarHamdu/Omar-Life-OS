import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

// GET /api/finance
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const records = await db.financeRecord.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ records });
}

// POST /api/finance
export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { title, amount, type, category, description, date } = body;

  if (!title || amount === undefined || !type) {
    return NextResponse.json({ error: 'Title, amount, and type required' }, { status: 400 });
  }

  const record = await db.financeRecord.create({
    data: { userId, title, amount: parseFloat(amount), type, category: category || 'other', description, date: date || new Date().toISOString() },
  });

  return NextResponse.json({ record });
}

// DELETE /api/finance
export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.financeRecord.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
