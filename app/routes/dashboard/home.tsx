import { useLoaderData, redirect, Link } from 'react-router';
import { requireAuth } from '~/lib/auth.server';
import { getAdminStats, getPeminjamStats } from '~/services/dashboard.server';
import { Badge } from '~/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '~/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import {
  Package,
  ClipboardList,
  Clock,
  RotateCcw,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Boxes,
  PackageCheck,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '~/components/ui/button';

// ── Helpers ──────────────────────────────────────────────
function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatBulan(ym: string) {
  const [year, month] = ym.split('-');
  return new Date(Number(year), Number(month) - 1).toLocaleDateString('id-ID', {
    month: 'short',
    year: '2-digit',
  });
}

const kondisiColor: Record<string, string> = {
  baik: 'bg-emerald-500',
  rusak_ringan: 'bg-amber-500',
  rusak_berat: 'bg-red-500',
  tidak_tersedia: 'bg-slate-500',
};

const kondisiLabel: Record<string, string> = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
  tidak_tersedia: 'Tidak Tersedia',
};

const statusCfg: Record<string, { label: string; className: string }> = {
  menunggu: {
    label: 'Menunggu',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  },
  dipinjam: {
    label: 'Dipinjam',
    className: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  },
  dikembalikan: {
    label: 'Dikembalikan',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  },
};

const kondisiBadgeCfg: Record<string, string> = {
  baik: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  rusak_ringan: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  rusak_berat: 'bg-red-500/15 text-red-400 border-red-500/25',
  tidak_tersedia: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
};

// ── Loader ───────────────────────────────────────────────
export async function loader({ request }: any) {
  const user: any = requireAuth(request);

  if (user.role === 'admin') {
    const stats = await getAdminStats();
    return { role: 'admin', user, stats };
  }

  if (user.role === 'peminjam') {
    const data = await getPeminjamStats(user.id);
    return { role: 'peminjam', user, data };
  }

  throw redirect('/login');
}

// ── Root Component ───────────────────────────────────────
export default function DashboardHome() {
  const { role, user, stats, data }: any = useLoaderData();

  if (role === 'admin') return <AdminDashboard user={user} stats={stats} />;
  return <PeminjamDashboard user={user} data={data} />;
}

// ═══════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════
function AdminDashboard({ user, stats }: any) {
  const {
    totalBarang,
    stokTersedia,
    peminjamanAktif,
    menungguPersetujuan,
    menungguPengembalian,
    kondisiStats,
    grafikData,
    pengajuanTerbaru,
  } = stats;

  // Hitung max untuk skala bar chart
  const maxGrafik = Math.max(...grafikData.map((d: any) => Number(d.total)), 1);
  const totalKondisi = kondisiStats.reduce(
    (s: number, k: any) => s + Number(k.total),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-slate-100">
          Selamat datang, {user.nama} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-0.5">
          Berikut ringkasan sistem inventaris hari ini
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Boxes className="w-5 h-5 text-blue-400" />}
          iconBg="bg-blue-500/10"
          label="Total Barang"
          value={totalBarang}
          sub={`${stokTersedia} unit tersedia`}
          to="/dashboard/barang"
        />
        <StatCard
          icon={<ClipboardList className="w-5 h-5 text-emerald-400" />}
          iconBg="bg-emerald-500/10"
          label="Sedang Dipinjam"
          value={peminjamanAktif}
          sub="peminjaman aktif"
          to="/dashboard/admin/peminjaman"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          iconBg="bg-amber-500/10"
          label="Menunggu Persetujuan"
          value={menungguPersetujuan}
          sub="pengajuan baru"
          to="/dashboard/admin/peminjaman"
          alert={menungguPersetujuan > 0}
        />
        <StatCard
          icon={<RotateCcw className="w-5 h-5 text-purple-400" />}
          iconBg="bg-purple-500/10"
          label="Menunggu Pengembalian"
          value={menungguPengembalian}
          sub="perlu konfirmasi"
          to="/dashboard/admin/pengembalian"
          alert={menungguPengembalian > 0}
        />
      </div>

      {/* Grafik + Kondisi */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar Chart Peminjaman */}
        <Card className="border-slate-700/50 bg-slate-800/60 lg:col-span-2">
          <CardHeader className="pb-3 border-b border-slate-700/50">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <CardTitle className="text-sm font-semibold text-slate-200">
                Peminjaman 6 Bulan Terakhir
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            {grafikData.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-slate-500 text-sm">
                Belum ada data peminjaman
              </div>
            ) : (
              <div className="flex items-end gap-3 h-36">
                {grafikData.map((d: any) => {
                  const height = Math.max(
                    (Number(d.total) / maxGrafik) * 100,
                    4,
                  );
                  return (
                    <div
                      key={d.bulan}
                      className="flex-1 flex flex-col items-center gap-1.5"
                    >
                      <span className="text-xs text-slate-400 font-medium">
                        {d.total}
                      </span>
                      <div
                        className="w-full relative flex items-end"
                        style={{ height: '96px' }}
                      >
                        <div
                          className="w-full rounded-t-md bg-blue-500/70 hover:bg-blue-500 transition-colors"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {formatBulan(d.bulan)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Kondisi Barang */}
        <Card className="border-slate-700/50 bg-slate-800/60">
          <CardHeader className="pb-3 border-b border-slate-700/50">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-400" />
              <CardTitle className="text-sm font-semibold text-slate-200">
                Kondisi Barang
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-5 space-y-3">
            {kondisiStats.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">
                Belum ada data
              </p>
            ) : (
              kondisiStats.map((k: any) => {
                const pct =
                  totalKondisi > 0
                    ? Math.round((Number(k.total) / totalKondisi) * 100)
                    : 0;
                return (
                  <div key={k.kondisi} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">
                        {kondisiLabel[k.kondisi] ?? k.kondisi}
                      </span>
                      <span className="text-slate-500">
                        {k.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${kondisiColor[k.kondisi] ?? 'bg-slate-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pengajuan Terbaru */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-400" />
              <CardTitle className="text-sm font-semibold text-slate-200">
                Pengajuan Terbaru
              </CardTitle>
            </div>
            <Link to="/dashboard/admin/peminjaman">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-slate-400 hover:text-slate-200 gap-1 px-2"
              >
                Lihat Semua <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-700/30 hover:bg-slate-700/30 border-slate-700/50">
                <TableHead className="text-xs font-semibold text-slate-400 pl-6">
                  Peminjam
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Barang
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Pinjam
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jml
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400 pr-6">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pengajuanTerbaru.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-10 text-slate-500 text-sm"
                  >
                    Belum ada pengajuan
                  </TableCell>
                </TableRow>
              ) : (
                pengajuanTerbaru.map((item: any) => {
                  const cfg = statusCfg[item.status];
                  return (
                    <TableRow
                      key={item.id_peminjaman}
                      className="border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                    >
                      <TableCell className="text-slate-200 font-medium text-sm pl-6">
                        {item.nama}
                      </TableCell>
                      <TableCell className="text-slate-300 text-sm">
                        {item.nama_barang}
                      </TableCell>
                      <TableCell className="text-slate-400 text-sm">
                        {formatDate(item.tanggal_pinjam)}
                      </TableCell>
                      <TableCell className="text-center text-slate-300 font-medium text-sm">
                        {item.jumlah_pinjam}
                      </TableCell>
                      <TableCell className="pr-6">
                        <Badge
                          variant="outline"
                          className={`text-xs font-medium border ${cfg?.className}`}
                        >
                          {cfg?.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PEMINJAM DASHBOARD
// ═══════════════════════════════════════════════════════════
function PeminjamDashboard({ user, data }: any) {
  const {
    sedangDipinjam,
    riwayatPengajuan,
    pengajuanPengembalian,
    barangTersedia,
  } = data;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-slate-100">
          Halo, {user.nama} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-0.5">
          Pantau peminjaman dan ajukan pengembalian di sini
        </p>
      </div>

      {/* Stat mini */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          icon={<ClipboardList className="w-5 h-5 text-blue-400" />}
          iconBg="bg-blue-500/10"
          label="Sedang Dipinjam"
          value={sedangDipinjam.length}
          sub="barang aktif"
          to="/dashboard/peminjaman"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          iconBg="bg-amber-500/10"
          label="Pengajuan Saya"
          value={
            riwayatPengajuan.filter(
              (p: any) => p.status === 'menunggu',
            ).length
          }
          sub="menunggu approval"
          to="/dashboard/peminjaman"
        />
        <StatCard
          icon={<RotateCcw className="w-5 h-5 text-emerald-400" />}
          iconBg="bg-emerald-500/10"
          label="Pengembalian"
          value={
            pengajuanPengembalian.filter((p: any) => p.status === 'dipinjam')
              .length
          }
          sub="menunggu konfirmasi"
          to="/dashboard/pengembalian"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Barang Sedang Dipinjam */}
        <Card className="border-slate-700/50 bg-slate-800/60">
          <CardHeader className="pb-4 border-b border-slate-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-blue-400" />
                <CardTitle className="text-sm font-semibold text-slate-200">
                  Sedang Dipinjam
                </CardTitle>
              </div>
              <Link to="/dashboard/pengembalian">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 gap-1 px-2"
                >
                  Kembalikan <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-2">
            {sedangDipinjam.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-slate-500">
                <Package className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">Tidak ada barang yang dipinjam</p>
              </div>
            ) : (
              sedangDipinjam.map((item: any) => {
                const isLate = new Date(item.tanggal_kembali) < new Date();
                return (
                  <div
                    key={item.id_peminjaman}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30 border border-slate-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <Package className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-slate-200 text-sm font-medium">
                          {item.nama_barang}
                        </p>
                        <p className="text-slate-500 text-xs">
                          {item.jumlah_pinjam} unit
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-xs font-medium ${isLate ? 'text-red-400' : 'text-slate-400'}`}
                      >
                        {isLate ? '⚠ Terlambat' : 'Jatuh tempo'}
                      </p>
                      <p
                        className={`text-xs ${isLate ? 'text-red-400' : 'text-slate-500'}`}
                      >
                        {formatDate(item.tanggal_kembali)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Riwayat Pengajuan */}
        <Card className="border-slate-700/50 bg-slate-800/60">
          <CardHeader className="pb-4 border-b border-slate-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-blue-400" />
                <CardTitle className="text-sm font-semibold text-slate-200">
                  Pengajuan Terbaru
                </CardTitle>
              </div>
              <Link to="/dashboard/peminjaman">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-slate-400 hover:text-slate-200 gap-1 px-2"
                >
                  Lihat Semua <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-2">
            {riwayatPengajuan.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-slate-500">
                <ClipboardList className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">Belum ada pengajuan</p>
              </div>
            ) : (
              riwayatPengajuan.map((item: any) => {
                const cfg = statusCfg[item.status];
                return (
                  <div
                    key={item.id_peminjaman}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30 border border-slate-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-600/50 flex items-center justify-center">
                        <ClipboardList className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-slate-200 text-sm font-medium">
                          {item.nama_barang}
                        </p>
                        <p className="text-slate-500 text-xs">
                          {formatDate(item.tanggal_pinjam)} ·{' '}
                          {item.jumlah_pinjam} unit
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs font-medium border ${cfg?.className}`}
                    >
                      {cfg?.label}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Barang Tersedia */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Boxes className="w-4 h-4 text-blue-400" />
              <CardTitle className="text-sm font-semibold text-slate-200">
                Barang Tersedia
              </CardTitle>
            </div>
            <Link to="/dashboard/peminjaman">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-slate-400 hover:text-slate-200 gap-1 px-2"
              >
                Pinjam <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <CardDescription className="text-slate-500 text-sm">
            Barang yang dapat dipinjam saat ini
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {barangTersedia.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-slate-500">
              <ShieldAlert className="w-8 h-8 mb-2 opacity-20" />
              <p className="text-sm">Tidak ada barang tersedia</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {barangTersedia.map((item: any) => (
                <div
                  key={item.id_barang}
                  className="p-3 rounded-lg bg-slate-700/30 border border-slate-700/50 space-y-2 hover:bg-slate-700/50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Package className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-slate-200 text-sm font-medium leading-tight">
                    {item.nama_barang}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-xs">
                      {item.jumlah_tersedia} unit
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] border px-1.5 py-0 ${kondisiBadgeCfg[item.kondisi] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/25'}`}
                    >
                      {kondisiLabel[item.kondisi] ?? item.kondisi}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  icon,
  iconBg,
  label,
  value,
  sub,
  to,
  alert = false,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: number;
  sub: string;
  to: string;
  alert?: boolean;
}) {
  return (
    <Link to={to}>
      <Card
        className={`border-slate-700/50 bg-slate-800/60 hover:bg-slate-700/60 transition-colors cursor-pointer ${
          alert ? 'border-amber-500/30' : ''
        }`}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div
              className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}
            >
              {icon}
            </div>
            {alert && (
              <span className="w-2 h-2 rounded-full bg-amber-400 mt-1" />
            )}
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-100">{value}</p>
            <p className="text-xs font-medium text-slate-400 mt-0.5">{label}</p>
            <p className="text-xs text-slate-600 mt-0.5">{sub}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
