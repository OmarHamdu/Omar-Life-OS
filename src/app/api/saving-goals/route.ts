import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

// GET /api/saving-goals
export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const goals = await db.savingGoal.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ goals });
}

// POST /api/saving-goals
export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { title, targetAmount, emoji, deadline } = body;

  if (!title || !targetAmount) {
    return NextResponse.json({ error: 'Title and target amount required' }, { status: 400 });
  }

  const goal = await db.savingGoal.create({
    data: { userId, title, targetAmount: parseFloat(targetAmount), emoji: emoji || '🎯', deadline },
  });

  return NextResponse.json({ goal });
}

// PUT /api/saving-goals
export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, currentAmount } = body;

  if (!id || currentAmount === undefined) {
    return NextResponse.json({ error: 'ID and current amount required' }, { status: 400 });
  }

  const goal = await db.savingGoal.updateMany({
    where: { id, userId },
    data: { currentAmount: parseFloat(currentAmount) },
  });

  return NextResponse.json({ goal });
}

// DELETE /api/saving-goals
export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.savingGoal.deleteMany({ where: { id, userId } });
  return NextResponse.json({ success: true });
}
