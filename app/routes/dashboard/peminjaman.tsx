import {
  Form,
  useLoaderData,
  redirect,
  useActionData,
  useNavigation,
} from 'react-router';
import { requireAuth } from '~/lib/auth.server';
import {
  createPeminjaman,
  getBarangTersedia,
  getPeminjamanByUser,
} from '~/services/peminjaman.server';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Alert, AlertDescription } from '~/components/ui/alert';
import {
  ClipboardList,
  Plus,
  Package,
  CalendarDays,
  AlertCircle,
  Loader2,
  InboxIcon,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; className: string }> = {
  menunggu: {
    label: 'Menunggu Persetujuan',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  },
  dipinjam: {
    label: 'Disetujui',
    className: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  },
  dikembalikan: {
    label: 'Dikembalikan',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? {
    label: status,
    className: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium border ${cfg.className}`}
    >
      {cfg.label}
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

// ── Loader ───────────────────────────────────────────────
export async function loader({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'peminjam') throw redirect('/dashboard');

  const barang = await getBarangTersedia();
  const peminjaman = await getPeminjamanByUser(user.id);
  return { barang, peminjaman };
}

// ── Action ───────────────────────────────────────────────
export async function action({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'peminjam') throw redirect('/dashboard');

  const form = await request.formData();
  const id_barang = Number(form.get('id_barang'));
  const jumlah_pinjam = Number(form.get('jumlah_pinjam'));
  const tanggal_pinjam = String(form.get('tanggal_pinjam'));
  const tanggal_kembali = String(form.get('tanggal_kembali'));

  if (!id_barang || !jumlah_pinjam || !tanggal_pinjam || !tanggal_kembali)
    return Response.json({ error: 'Semua field wajib diisi' }, { status: 400 });

  if (jumlah_pinjam < 1)
    return Response.json({ error: 'Jumlah pinjam minimal 1' }, { status: 400 });

  await createPeminjaman({
    id_user: user.id,
    id_barang,
    tanggal_pinjam,
    tanggal_kembali,
    jumlah_pinjam,
  });
  return redirect('/dashboard/peminjaman');
}

// ── Component ────────────────────────────────────────────
export default function PeminjamanPage() {
  const { barang, peminjaman }: any = useLoaderData();
  const actionData = useActionData<any>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-900">
          <ClipboardList className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100 leading-none">
            Peminjaman Barang
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Ajukan dan pantau status peminjaman Anda
          </p>
        </div>
      </div>

      {/* Form Ajukan */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-400" />
            <CardTitle className="text-base font-semibold text-slate-200">
              Ajukan Peminjaman
            </CardTitle>
          </div>
          <CardDescription className="text-slate-500 text-sm">
            Pilih barang dan tentukan tanggal peminjaman
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          {actionData?.error && (
            <Alert className="mb-4 border-red-500/30 bg-red-500/10">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400">
                {actionData.error}
              </AlertDescription>
            </Alert>
          )}

          <Form method="post" className="grid gap-4 md:grid-cols-2">
            {/* Pilih Barang */}
            <div className="space-y-1.5">
              <Label className="text-sm text-slate-300">Pilih Barang</Label>
              <Select name="id_barang" required>
                <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500">
                  <SelectValue placeholder="-- Pilih barang yang tersedia --" />
                </SelectTrigger>
                <SelectContent
                  className="bg-slate-800 border-slate-700"
                  style={{ width: 'var(--radix-select-trigger-width)' }}
                >
                  {barang.length === 0 ? (
                    <div className="p-3 text-sm text-slate-400 text-center">
                      Tidak ada barang tersedia
                    </div>
                  ) : (
                    barang.map((item: any) => (
                      <SelectItem
                        key={item.id_barang}
                        value={String(item.id_barang)}
                        className="text-slate-200 focus:bg-slate-700 focus:text-slate-100"
                      >
                        <span className="flex items-center gap-2">
                          <Package className="w-3.5 h-3.5 text-slate-400" />
                          {item.nama_barang}
                          <span className="text-slate-500 text-xs">
                            — stok: {item.jumlah_tersedia}
                          </span>
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Jumlah */}
            <div className="space-y-1.5">
              <Label htmlFor="jumlah_pinjam" className="text-sm text-slate-300">
                Jumlah Pinjam
              </Label>
              <Input
                id="jumlah_pinjam"
                name="jumlah_pinjam"
                type="number"
                min="1"
                placeholder="1"
                required
                className="bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>

            {/* Tanggal Pinjam */}
            <div className="space-y-1.5">
              <Label
                htmlFor="tanggal_pinjam"
                className="text-sm text-slate-300"
              >
                <CalendarDays className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                Tanggal Pinjam
              </Label>
              <Input
                id="tanggal_pinjam"
                name="tanggal_pinjam"
                type="date"
                required
                className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500 scheme-dark"
              />
            </div>

            {/* Tanggal Kembali */}
            <div className="space-y-1.5">
              <Label
                htmlFor="tanggal_kembali"
                className="text-sm text-slate-300"
              >
                <CalendarDays className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                Tanggal Kembali
              </Label>
              <Input
                id="tanggal_kembali"
                name="tanggal_kembali"
                type="date"
                required
                className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500 scheme-dark"
              />
            </div>

            <div className="md:col-span-2 pt-1">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 gap-2 min-w-36 shadow-lg shadow-blue-900/30"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Mengajukan...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Ajukan Peminjaman
                  </>
                )}
              </Button>
            </div>
          </Form>
        </CardContent>
      </Card>

      {/* Riwayat */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <CardTitle className="text-base font-semibold text-slate-200">
            Riwayat Pengajuan Saya
          </CardTitle>
          <CardDescription className="text-slate-500 text-sm">
            {peminjaman.length} pengajuan tercatat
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
                  Barang
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Pinjam
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Kembali
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jumlah
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400 pr-6">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {peminjaman.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-14 text-slate-500"
                  >
                    <InboxIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Belum ada pengajuan peminjaman</p>
                  </TableCell>
                </TableRow>
              ) : (
                peminjaman.map((item: any, i: number) => (
                  <TableRow
                    key={item.id_peminjaman}
                    className="border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                  >
                    <TableCell className="text-slate-500 text-sm pl-6">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-slate-200 font-medium text-sm">
                      {item.nama_barang}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(item.tanggal_pinjam)}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(item.tanggal_kembali)}
                    </TableCell>
                    <TableCell className="text-center text-slate-300 font-medium text-sm">
                      {item.jumlah_pinjam}
                    </TableCell>
                    <TableCell className="pr-6">
                      <StatusBadge status={item.status} />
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
