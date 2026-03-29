import { Form, useLoaderData, redirect, useNavigation } from 'react-router';
import { requireAuth } from '~/lib/auth.server';
import {
  getPengembalianMenunggu,
  getPengembalianSelesai,
  konfirmasiPengembalian,
} from '~/services/pengembalian.server';
import { Button } from '~/components/ui/button';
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
  RotateCcw,
  PackageCheck,
  InboxIcon,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

function KondisiBadge({ kondisi }: { kondisi: string }) {
  const map: Record<string, string> = {
    baik: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    rusak_ringan: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    rusak_berat: 'bg-red-500/15 text-red-400 border-red-500/25',
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium border capitalize ${map[kondisi] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/25'}`}
    >
      {kondisi?.replace('_', ' ') ?? '-'}
    </Badge>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export async function loader({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'admin') throw redirect('/dashboard');

  const menunggu = await getPengembalianMenunggu();
  const selesai = await getPengembalianSelesai();
  return { menunggu, selesai };
}

export async function action({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'admin') throw redirect('/dashboard');

  const form = await request.formData();
  const id_pengembalian = Number(form.get('id_pengembalian'));
  const id_peminjaman = Number(form.get('id_peminjaman'));
  const id_barang = Number(form.get('id_barang'));
  const jumlah_pinjam = Number(form.get('jumlah_pinjam'));

  if (!id_pengembalian || !id_peminjaman || !id_barang || !jumlah_pinjam)
    return Response.json({ error: 'Data tidak lengkap' }, { status: 400 });

  await konfirmasiPengembalian(
    id_pengembalian,
    id_peminjaman,
    id_barang,
    jumlah_pinjam,
  );

  return redirect('/dashboard/admin/pengembalian');
}

export default function AdminPengembalianPage() {
  const { menunggu, selesai }: any = useLoaderData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-900">
            <RotateCcw className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100 leading-none">
              Manajemen Pengembalian
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Konfirmasi pengembalian barang dari peminjam
            </p>
          </div>
        </div>

        {menunggu.length > 0 && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-amber-400 text-sm font-medium">
              {menunggu.length} menunggu konfirmasi
            </span>
          </div>
        )}
      </div>

      {/* Tabel Menunggu Konfirmasi */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <CardTitle className="text-base font-semibold text-slate-200">
              Menunggu Konfirmasi
            </CardTitle>
          </div>
          <CardDescription className="text-slate-500 text-sm">
            {menunggu.length} pengajuan belum dikonfirmasi
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-700/30 hover:bg-slate-700/30 border-slate-700/50">
                <TableHead className="text-xs font-semibold text-slate-400 pl-6">
                  #
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Peminjam
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Barang
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jumlah
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Kembali
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Kondisi
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-400 pr-6">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menunggu.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-14 text-slate-500"
                  >
                    <InboxIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Tidak ada pengajuan yang menunggu</p>
                  </TableCell>
                </TableRow>
              ) : (
                menunggu.map((item: any, i: number) => (
                  <TableRow
                    key={item.id_pengembalian}
                    className="border-slate-700/50 hover:bg-amber-500/5 transition-colors"
                  >
                    <TableCell className="text-slate-500 text-sm pl-6">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-slate-200 font-medium text-sm">
                      {item.nama_peminjam}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">
                      {item.nama_barang}
                    </TableCell>
                    <TableCell className="text-center text-slate-300 font-medium text-sm">
                      {item.jumlah_pinjam}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(item.tanggal_pengembalian)}
                    </TableCell>
                    <TableCell>
                      <KondisiBadge kondisi={item.kondisi_barang} />
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Form method="post">
                        <input
                          type="hidden"
                          name="id_pengembalian"
                          value={item.id_pengembalian}
                        />
                        <input
                          type="hidden"
                          name="id_peminjaman"
                          value={item.id_peminjaman}
                        />
                        <input
                          type="hidden"
                          name="id_barang"
                          value={item.id_barang}
                        />
                        <input
                          type="hidden"
                          name="jumlah_pinjam"
                          value={item.jumlah_pinjam}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={isSubmitting}
                          className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 gap-1 shadow-none"
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <PackageCheck className="w-3 h-3" />
                          )}
                          Konfirmasi
                        </Button>
                      </Form>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Tabel Selesai */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <CardTitle className="text-base font-semibold text-slate-200">
              Riwayat Pengembalian
            </CardTitle>
          </div>
          <CardDescription className="text-slate-500 text-sm">
            {selesai.length} pengembalian telah dikonfirmasi
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-700/30 hover:bg-slate-700/30 border-slate-700/50">
                <TableHead className="text-xs font-semibold text-slate-400 pl-6">
                  #
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Peminjam
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Barang
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jumlah
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Dikembalikan
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400 pr-6">
                  Kondisi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selesai.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-14 text-slate-500"
                  >
                    <InboxIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Belum ada riwayat pengembalian</p>
                  </TableCell>
                </TableRow>
              ) : (
                selesai.map((item: any, i: number) => (
                  <TableRow
                    key={item.id_pengembalian}
                    className="border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                  >
                    <TableCell className="text-slate-500 text-sm pl-6">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-slate-200 font-medium text-sm">
                      {item.nama_peminjam}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">
                      {item.nama_barang}
                    </TableCell>
                    <TableCell className="text-center text-slate-300 font-medium text-sm">
                      {item.jumlah_pinjam}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(item.tanggal_pengembalian)}
                    </TableCell>
                    <TableCell className="pr-6">
                      <KondisiBadge kondisi={item.kondisi_barang} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
