import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/session';

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const items = await db.academicRef.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // Key must match what UniversityHub expects: data.refs
    return NextResponse.json({ refs: items });
  } catch (error) {
    console.error('[GET /api/academic-refs]', error);
    return NextResponse.json(
      { error: 'فشل في تحميل المراجع' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { title, type, url, content, courseName } = body;

    const item = await db.academicRef.create({
      data: {
        userId,
        title,
        type: type ?? 'link',
        url: url ?? null,
        content: content ?? null,
        courseName: courseName ?? null,
      },
    });

    // Key must match what UniversityHub expects: data.ref
    return NextResponse.json({ ref: item });
  } catch (error) {
    console.error('[POST /api/academic-refs]', error);
    return NextResponse.json(
      { error: 'فشل في إضافة المرجع' },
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

    const item = await db.academicRef.update({
      where: { id },
      data: fields,
    });

    return NextResponse.json({ ref: item });
  } catch (error) {
    console.error('[PUT /api/academic-refs]', error);
    return NextResponse.json(
      { error: 'فشل في تحديث المرجع' },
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

    await db.academicRef.deleteMany({ where: { id, userId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/academic-refs]', error);
    return NextResponse.json(
      { error: 'فشل في حذف المرجع' },
      { status: 500 },
    );
  }
}
