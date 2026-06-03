import { NextRequest, NextResponse } from 'next/server';
import { createUser, authenticateUser } from '@/lib/auth';
import { createSession, deleteSession, getSession } from '@/lib/session';

// POST /api/auth/register
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, password, name, token } = body;

    if (action === 'register') {
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
      }
      if (password.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
      }

      const user = await createUser(email, password, name);
      const sessionToken = createSession(user);

      return NextResponse.json({
        success: true,
        user: { id: user.id, email: user.email, name: user.name },
        token: sessionToken,
      });
    }

    if (action === 'login') {
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
      }

      const user = await authenticateUser(email, password);
      const sessionToken = createSession(user);

      return NextResponse.json({
        success: true,
        user: { id: user.id, email: user.email, name: user.name },
        token: sessionToken,
      });
    }

    if (action === 'logout') {
      if (token) deleteSession(token);
      return NextResponse.json({ success: true });
    }

    if (action === 'verify') {
      if (!token) return NextResponse.json({ valid: false }, { status: 401 });
      const session = getSession(token);
      if (!session) return NextResponse.json({ valid: false }, { status: 401 });
      return NextResponse.json({ valid: true, user: { id: session.userId, email: session.email, name: session.name } });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
