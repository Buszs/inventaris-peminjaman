import { db } from '~/lib/db.server';

export async function getAdminStats() {
  const [[totalBarang]]: any = await db.query(
    `SELECT COUNT(*) as total, SUM(jumlah_tersedia) as stok_tersedia FROM barang`,
  );

  const [[peminjaman_aktif]]: any = await db.query(
    `SELECT COUNT(*) as total FROM peminjaman WHERE status = 'dipinjam'`,
  );

  const [[menunggu_persetujuan]]: any = await db.query(
    `SELECT COUNT(*) as total FROM peminjaman WHERE status = 'menunggu'`,
  );

  const [[menunggu_pengembalian]]: any = await db.query(
    `SELECT COUNT(*) as total 
     FROM pengembalian pr
     JOIN peminjaman p ON p.id_peminjaman = pr.id_peminjaman
     WHERE p.status = 'dipinjam'`,
  );

  const [kondisiStats]: any = await db.query(
    `SELECT kondisi, COUNT(*) as total FROM barang GROUP BY kondisi`,
  );

  // Grafik: peminjaman per bulan (6 bulan terakhir)
  const [grafikData]: any = await db.query(
    `SELECT 
       DATE_FORMAT(created_at, '%Y-%m') as bulan,
       COUNT(*) as total
     FROM peminjaman
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
     GROUP BY DATE_FORMAT(created_at, '%Y-%m')
     ORDER BY bulan ASC`,
  );

  // Pengajuan terbaru (5 terakhir)
  const [pengajuanTerbaru]: any = await db.query(
    `SELECT p.id_peminjaman, p.tanggal_pinjam, p.jumlah_pinjam,
            p.status, u.nama, b.nama_barang
     FROM peminjaman p
     JOIN user u ON u.id_user = p.id_user
     JOIN barang b ON b.id_barang = p.id_barang
     ORDER BY p.created_at DESC
     LIMIT 5`,
  );

  return {
    totalBarang: Number(totalBarang.total),
    stokTersedia: Number(totalBarang.stok_tersedia ?? 0),
    peminjamanAktif: Number(peminjaman_aktif.total),
    menungguPersetujuan: Number(menunggu_persetujuan.total),
    menungguPengembalian: Number(menunggu_pengembalian.total),
    kondisiStats,
    grafikData,
    pengajuanTerbaru,
  };
}

export async function getPeminjamStats(id_user: number) {
  const [sedangDipinjam]: any = await db.query(
    `SELECT p.id_peminjaman, p.tanggal_pinjam, p.tanggal_kembali,
            p.jumlah_pinjam, b.nama_barang, b.kondisi
     FROM peminjaman p
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.id_user = ? AND p.status = 'dipinjam'
     ORDER BY p.tanggal_kembali ASC`,
    [id_user],
  );

  const [riwayatPengajuan]: any = await db.query(
    `SELECT p.id_peminjaman, p.tanggal_pinjam, p.tanggal_kembali,
            p.jumlah_pinjam, p.status,
            b.nama_barang
     FROM peminjaman p
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.id_user = ?
     ORDER BY p.created_at DESC
     LIMIT 5`,
    [id_user],
  );

  const [pengajuanPengembalian]: any = await db.query(
    `SELECT pr.id_pengembalian, pr.tanggal_pengembalian, pr.kondisi_barang,
            pr.created_at, p.status, p.jumlah_pinjam, b.nama_barang
     FROM pengembalian pr
     JOIN peminjaman p ON p.id_peminjaman = pr.id_peminjaman
     JOIN barang b ON b.id_barang = p.id_barang
     WHERE p.id_user = ?
     ORDER BY pr.created_at DESC
     LIMIT 5`,
    [id_user],
  );

  const [barangTersedia]: any = await db.query(
    `SELECT id_barang, nama_barang, jumlah_tersedia, kondisi
     FROM barang
     WHERE jumlah_tersedia > 0
     ORDER BY nama_barang ASC
     LIMIT 8`,
  );

  return {
    sedangDipinjam,
    riwayatPengajuan,
    pengajuanPengembalian,
    barangTersedia,
  };
}
