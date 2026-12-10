import crypto from 'crypto';
import { cookies } from 'next/headers';

export const COOKIE_NAME = 'pp_admin';

export function adminToken() {
  return crypto
    .createHmac('sha256', process.env.ADMIN_SECRET || '')
    .update('admin')
    .digest('hex');
}

export async function isAdmin() {
  const jar = await cookies();
  const value = jar.get(COOKIE_NAME)?.value;
  return Boolean(value) && value === adminToken();
}

export function passwordMatches(input) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected) return false;
  const a = Buffer.from(String(input ?? ''));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
