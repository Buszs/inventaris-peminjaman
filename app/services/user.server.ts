import { db } from '~/lib/db.server';

export async function findUserByUsername(username: string) {
  const [rows] = await db.query('SELECT * FROM user WHERE username = ?', [
    username,
  ]);

  return (rows as any[])[0];
}
