import { db } from '~/lib/db.server';

export async function getBarang({
  search = '',
  page = 1,
  limit = 10,
}: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const offset = (page - 1) * limit;
  const like = `%${search}%`;

  const [rows]: any = await db.query(
    `SELECT * FROM barang
     WHERE nama_barang LIKE ? OR deskripsi LIKE ? OR kondisi LIKE ?
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [like, like, like, limit, offset],
  );

  const [[{ total }]]: any = await db.query(
    `SELECT COUNT(*) as total FROM barang
     WHERE nama_barang LIKE ? OR deskripsi LIKE ? OR kondisi LIKE ?`,
    [like, like, like],
  );

  return { rows, total: Number(total) };
}

export async function getBarangById(id: number) {
  const [rows]: any = await db.query(
    `SELECT * FROM barang WHERE id_barang = ?`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createBarang(data: {
  id_user: number;
  nama_barang: string;
  deskripsi: string;
  jumlah_total: number;
  kondisi: string;
}) {
  return db.query(
    `INSERT INTO barang (id_user, nama_barang, deskripsi, jumlah_total, jumlah_tersedia, kondisi)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.id_user,
      data.nama_barang,
      data.deskripsi,
      data.jumlah_total,
      data.jumlah_total,
      data.kondisi,
    ],
  );
}

export async function updateBarang(
  id: number,
  data: {
    nama_barang: string;
    deskripsi: string;
    jumlah_total: number;
    jumlah_tersedia: number;
    kondisi: string;
  },
) {
  return db.query(
    `UPDATE barang
     SET nama_barang=?, deskripsi=?, jumlah_total=?, jumlah_tersedia=?, kondisi=?
     WHERE id_barang=?`,
    [
      data.nama_barang,
      data.deskripsi,
      data.jumlah_total,
      data.jumlah_tersedia,
      data.kondisi,
      id,
    ],
  );
}

export async function deleteBarang(id: number) {
  return db.query(`DELETE FROM barang WHERE id_barang = ?`, [id]);
}
