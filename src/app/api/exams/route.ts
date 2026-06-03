import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const items = await db.exam.findMany({
      where: { userId },
      orderBy: { examDate: 'asc' },
    });

    // Key must match what UniversityHub expects: data.exams
    return NextResponse.json({ exams: items });
  } catch (error) {
    console.error('[GET /api/exams]', error);
    return NextResponse.json(
      { error: 'فشل في تحميل الامتحانات' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { courseName, examType, examDate, examTime, location, notes, color } = body;

    const item = await db.exam.create({
      data: {
        userId,
        courseName,
        examType: examType ?? 'final',
        examDate,
        examTime: examTime ?? null,
        location: location ?? null,
        notes: notes ?? null,
        color: color ?? '#f59e0b',
      },
    });

    // Key must match what UniversityHub expects: data.exam
    return NextResponse.json({ exam: item });
  } catch (error) {
    console.error('[POST /api/exams]', error);
    return NextResponse.json(
      { error: 'فشل في إضافة الامتحان' },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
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

    return NextResponse.json({ exam: item });
  } catch (error) {
    console.error('[PUT /api/exams]', error);
    return NextResponse.json(
      { error: 'فشل في تحديث الامتحان' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await db.exam.deleteMany({ where: { id, userId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/exams]', error);
    return NextResponse.json(
      { error: 'فشل في حذف الامتحان' },
      { status: 500 },
    );
  }
}
