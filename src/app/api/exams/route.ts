import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const items = await db.exam.findMany({
    where: { userId },
    orderBy: { examDate: 'asc' },
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { courseName, examType, examDate, examTime, location, notes, color } = body;

  const item = await db.exam.create({
    data: {
      userId,
      courseName,
      examType,
      examDate,
      examTime,
      location,
      notes,
      color,
    },
  });

  return NextResponse.json({ item });
}

export async function PUT(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...fields } = body;

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  const item = await db.exam.update({
    where: { id },
    data: fields,
  });

  return NextResponse.json({ item });
}

export async function DELETE(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.exam.deleteMany({ where: { id, userId } });

  return NextResponse.json({ success: true });
}
