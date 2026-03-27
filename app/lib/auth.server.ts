import { redirect } from 'react-router';
import { verifyToken } from './jwt.server';

function getToken(request: Request) {
  const cookie = request.headers.get('cookie');
  if (!cookie) return null;
  const match = cookie.match(/token=([^;]+)/);
  return match ? match[1] : null;
}

export function requireAuth(request: Request) {
  const token = getToken(request);
  if (!token) throw redirect('/login');

  try {
    return verifyToken(token);
  } catch {
    throw redirect('/login');
  }
}

export function requireGuest(request: Request) {
  const token = getToken(request);
  if (!token) return null;

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return null;
  }

  if (payload) throw redirect('/dashboard');

  return null;
}
