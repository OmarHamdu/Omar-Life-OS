import { NextResponse } from 'next/server';

// Simple session management using JWT-like tokens
const sessions = new Map<string, { userId: string; email: string; name: string | null; expiresAt: number }>();

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export function createSession(user: { id: string; email: string; name: string | null }): string {
  const token = `life_os_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  const expiresAt = Date.now() + SESSION_DURATION;
  sessions.set(token, { userId: user.id, email: user.email, name: user.name, expiresAt });
  return token;
}

export function getSession(token: string) {
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session;
}

export function deleteSession(token: string) {
  sessions.delete(token);
}

export function getUserIdFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7);
  const session = getSession(token);
  return session?.userId ?? null;
}
