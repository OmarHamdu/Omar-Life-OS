import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function createUser(email: string, password: string, name?: string) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) throw new Error('User already exists');

  const hashedPassword = await hashPassword(password);
  return db.user.create({
    data: { email, password: hashedPassword, name },
  });
}

export async function authenticateUser(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !user.password) throw new Error('Invalid credentials');

  const isValid = await verifyPassword(password, user.password);
  if (!isValid) throw new Error('Invalid credentials');

  return user;
}
