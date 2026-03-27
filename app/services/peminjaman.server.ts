import { db } from '~/lib/db.server';

export async function getBarangTersedia() {
  const [rows] = await db.query(
    `
    SELECT id_barang, nama_barang, jumlah_tersedia, kondisi
    FROM barang
    ORDER BY nama_barang ASC
    `,
  );

  return rows;
}

export async function createPeminjaman(data: {
  id_user: number;
  id_barang: number;
  tanggal_pinjam: string;
  tanggal_kembali: string;
  jumlah_pinjam: number;
}) {
  await kurangiStokBarang(data.id_barang, data.jumlah_pinjam);

  return db.query(
    `INSERT INTO peminjaman
     (id_user, id_barang, tanggal_pinjam, tanggal_kembali, jumlah_pinjam, status)
     VALUES (?, ?, ?, ?, ?, 'dipinjam')`,
    [
      data.id_user,
      data.id_barang,
      data.tanggal_pinjam,
      data.tanggal_kembali,
      data.jumlah_pinjam,
    ],
  );
}

export async function getPeminjamanByUser(id_user: number) {
  const [rows] = await db.query(
    `
    SELECT 
      p.id_peminjaman,
      p.tanggal_pinjam,
      p.tanggal_kembali,
      p.jumlah_pinjam,
      p.status,
      p.created_at,
      b.nama_barang
    FROM peminjaman p
    JOIN barang b ON b.id_barang = p.id_barang
    WHERE p.id_user = ?
    ORDER BY p.created_at DESC
    `,
    [id_user],
  );

  return rows;
}

export async function getAllPeminjaman() {
  const [rows] = await db.query(
    `
    SELECT
      p.id_peminjaman,
      p.id_user,
      p.id_barang,
      p.tanggal_pinjam,
      p.tanggal_kembali,
      p.jumlah_pinjam,
      p.status,
      p.created_at,
      u.nama,
      b.nama_barang,
      b.jumlah_tersedia
    FROM peminjaman p
    JOIN user u ON u.id_user = p.id_user
    JOIN barang b ON b.id_barang = p.id_barang
    ORDER BY p.created_at DESC
    `,
  );

  return rows;
}

export async function getPeminjamanById(id_peminjaman: number) {
  const [rows]: any = await db.query(
    `
    SELECT
      p.*,
      b.nama_barang,
      b.jumlah_tersedia
    FROM peminjaman p
    JOIN barang b ON b.id_barang = p.id_barang
    WHERE p.id_peminjaman = ?
    LIMIT 1
    `,
    [id_peminjaman],
  );

  return rows[0];
}

export async function updateStatusPeminjaman(
  id_peminjaman: number,
  status: 'dipinjam' | 'dikembalikan',
) {
  return db.query(`UPDATE peminjaman SET status = ? WHERE id_peminjaman = ?`, [
    status,
    id_peminjaman,
  ]);
}

export async function kurangiStokBarang(id_barang: number, jumlah: number) {
  return db.query(
    `
    UPDATE barang
    SET jumlah_tersedia = jumlah_tersedia - ?
    WHERE id_barang = ?
    `,
    [jumlah, id_barang],
  );
}

export async function tambahStokBarang(id_barang: number, jumlah: number) {
  return db.query(
    `
    UPDATE barang
    SET jumlah_tersedia = jumlah_tersedia + ?
    WHERE id_barang = ?
    `,
    [jumlah, id_barang],
  );
}
