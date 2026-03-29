import { db } from '~/lib/db.server';

// Peminjam: ambil daftar peminjaman aktif miliknya yang belum diajukan pengembalian
export async function getPeminjamanAktifByUser(id_user: number) {
  const [rows] = await db.query(
    `SELECT
       p.id_peminjaman,
       p.tanggal_pinjam,
       p.tanggal_kembali,
       p.jumlah_pinjam,
       p.status,
       b.nama_barang,
       b.kondisi
     FROM peminjaman p
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.id_user = ?
       AND p.status = 'dipinjam'
       AND p.id_peminjaman NOT IN (
         SELECT id_peminjaman FROM pengembalian
       )
     ORDER BY p.tanggal_kembali ASC`,
    [id_user],
  );
  return rows;
}

// Peminjam: lihat riwayat pengajuan pengembalian miliknya
export async function getPengembalianByUser(id_user: number) {
  const [rows] = await db.query(
    `SELECT
       pr.id_pengembalian,
       pr.tanggal_pengembalian,
       pr.kondisi_barang,
       pr.created_at,
       p.status AS status_peminjaman,
       p.jumlah_pinjam,
       b.nama_barang
     FROM pengembalian pr
     JOIN peminjaman p ON p.id_peminjaman = pr.id_peminjaman
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.id_user = ?
     ORDER BY pr.created_at DESC`,
    [id_user],
  );
  return rows;
}

// Peminjam: ajukan pengembalian
export async function createPengembalian(data: {
  id_peminjaman: number;
  tanggal_pengembalian: string;
  kondisi_barang: string;
}) {
  return db.query(
    `INSERT INTO pengembalian (id_peminjaman, tanggal_pengembalian, kondisi_barang)
     VALUES (?, ?, ?)`,
    [data.id_peminjaman, data.tanggal_pengembalian, data.kondisi_barang],
  );
}

// Admin: semua pengajuan pengembalian yang menunggu konfirmasi
export async function getPengembalianMenunggu() {
  const [rows] = await db.query(
    `SELECT
       pr.id_pengembalian,
       pr.tanggal_pengembalian,
       pr.kondisi_barang,
       pr.created_at,
       p.id_peminjaman,
       p.id_barang,
       p.jumlah_pinjam,
       p.status AS status_peminjaman,
       u.nama AS nama_peminjam,
       b.nama_barang
     FROM pengembalian pr
     JOIN peminjaman p ON p.id_peminjaman = pr.id_peminjaman
     JOIN user u ON u.id_user = p.id_user
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.status = 'dipinjam'
     ORDER BY pr.created_at ASC`,
  );
  return rows;
}

// Admin: semua riwayat pengembalian yang sudah dikonfirmasi
export async function getPengembalianSelesai() {
  const [rows] = await db.query(
    `SELECT
       pr.id_pengembalian,
       pr.tanggal_pengembalian,
       pr.kondisi_barang,
       pr.created_at,
       p.id_peminjaman,
       p.jumlah_pinjam,
       p.status AS status_peminjaman,
       u.nama AS nama_peminjam,
       b.nama_barang
     FROM pengembalian pr
     JOIN peminjaman p ON p.id_peminjaman = pr.id_peminjaman
     JOIN user u ON u.id_user = p.id_user
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.status = 'dikembalikan'
     ORDER BY pr.created_at DESC`,
  );
  return rows;
}

// Admin: konfirmasi pengembalian → update status peminjaman + kembalikan stok
export async function konfirmasiPengembalian(
  id_pengembalian: number,
  id_peminjaman: number,
  id_barang: number,
  jumlah: number,
) {
  // Update status peminjaman
  await db.query(
    `UPDATE peminjaman SET status = 'dikembalikan' WHERE id_peminjaman = ?`,
    [id_peminjaman],
  );
  // Kembalikan stok
  await db.query(
    `UPDATE barang SET jumlah_tersedia = jumlah_tersedia + ? WHERE id_barang = ?`,
    [jumlah, id_barang],
  );
}
