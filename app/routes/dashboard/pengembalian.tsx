import {
  Form,
  useLoaderData,
  redirect,
  useActionData,
  useNavigation,
} from 'react-router';
import { requireAuth } from '~/lib/auth.server';
import {
  getPeminjamanAktifByUser,
  getPengembalianByUser,
  createPengembalian,
} from '~/services/pengembalian.server';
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
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { Alert, AlertDescription } from '~/components/ui/alert';
import {
  RotateCcw,
  Package,
  CalendarDays,
  AlertCircle,
  Loader2,
  InboxIcon,
  Clock,
  CheckCircle2,
} from 'lucide-react';

const statusConfig: Record<
  string,
  { label: string; className: string; icon: any }
> = {
  dipinjam: {
    label: 'Menunggu Konfirmasi',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    icon: Clock,
  },
  dikembalikan: {
    label: 'Dikonfirmasi',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    icon: CheckCircle2,
  },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? {
    label: status,
    className: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
    icon: null,
  };
  const Icon = cfg.icon;
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium border gap-1 ${cfg.className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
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

export async function loader({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'peminjam') throw redirect('/dashboard');

  const peminjamanAktif = await getPeminjamanAktifByUser(user.id);
  const riwayat = await getPengembalianByUser(user.id);
  return { peminjamanAktif, riwayat };
}

export async function action({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'peminjam') throw redirect('/dashboard');

  const form = await request.formData();
  const id_peminjaman_raw = form.get('id_peminjaman');
  const tanggal_pengembalian = String(form.get('tanggal_pengembalian') ?? '');
  const kondisi_barang = String(form.get('kondisi_barang') ?? '');

  if (!id_peminjaman_raw || !tanggal_pengembalian || !kondisi_barang)
    return Response.json({ error: 'Semua field wajib diisi' }, { status: 400 });

  await createPengembalian({
    id_peminjaman: Number(id_peminjaman_raw),
    tanggal_pengembalian,
    kondisi_barang,
  });

  return redirect('/dashboard/pengembalian');
}

export default function PengembalianPage() {
  const { peminjamanAktif, riwayat }: any = useLoaderData();
  const actionData = useActionData<any>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-900">
          <RotateCcw className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100 leading-none">
            Pengembalian Barang
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Ajukan pengembalian barang yang sedang dipinjam
          </p>
        </div>
      </div>

      {/* Form Ajukan */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-blue-400" />
            <CardTitle className="text-base font-semibold text-slate-200">
              Ajukan Pengembalian
            </CardTitle>
          </div>
          <CardDescription className="text-slate-500 text-sm">
            Pilih barang yang ingin dikembalikan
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

          {peminjamanAktif.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-500">
              <Package className="w-10 h-10 mb-2 opacity-20" />
              <p className="text-sm">Tidak ada barang yang sedang dipinjam</p>
            </div>
          ) : (
            <Form method="post" className="grid gap-4 md:grid-cols-2">
              {/* Pilih Peminjaman */}
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-sm text-slate-300">
                  Pilih Barang yang Dikembalikan
                </Label>
                <Select name="id_peminjaman" required>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500">
                    <SelectValue placeholder="-- Pilih barang --" />
                  </SelectTrigger>
                  <SelectContent
                    className="bg-slate-800 border-slate-700"
                    style={{ width: 'var(--radix-select-trigger-width)' }}
                    align='start'
                    alignItemWithTrigger={false}
                  >
                    <SelectGroup>
                      {peminjamanAktif.map((item: any) => (
                        <SelectItem
                          key={item.id_peminjaman}
                          value={String(item.id_peminjaman)}
                          className="text-slate-200 focus:bg-slate-700 focus:text-slate-100"
                        >
                          <span className="flex items-center gap-2">
                            <Package className="w-3.5 h-3.5 text-slate-400" />
                            {item.nama_barang}
                            <span className="text-slate-500 text-xs">
                              — {item.jumlah_pinjam} unit · jatuh tempo{' '}
                              {formatDate(item.tanggal_kembali)}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Tanggal Pengembalian */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="tanggal_pengembalian"
                  className="text-sm text-slate-300"
                >
                  <CalendarDays className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                  Tanggal Pengembalian
                </Label>
                <Input
                  id="tanggal_pengembalian"
                  name="tanggal_pengembalian"
                  type="date"
                  required
                  className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500 scheme-dark"
                />
              </div>

              {/* Kondisi Barang */}
              <div className="space-y-1.5">
                <Label className="text-sm text-slate-300">
                  Kondisi Barang Saat Kembali
                </Label>
                <Select name="kondisi_barang" required>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200 focus:border-blue-500">
                    <SelectValue placeholder="Pilih kondisi" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem
                      value="baik"
                      className="text-slate-200 focus:bg-slate-700"
                    >
                      Baik
                    </SelectItem>
                    <SelectItem
                      value="rusak_ringan"
                      className="text-slate-200 focus:bg-slate-700"
                    >
                      Rusak Ringan
                    </SelectItem>
                    <SelectItem
                      value="rusak_berat"
                      className="text-slate-200 focus:bg-slate-700"
                    >
                      Rusak Berat
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2 pt-1">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 gap-2 min-w-40 shadow-lg shadow-blue-900/30"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Mengajukan...
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4" /> Ajukan Pengembalian
                    </>
                  )}
                </Button>
              </div>
            </Form>
          )}
        </CardContent>
      </Card>

      {/* Riwayat */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <CardTitle className="text-base font-semibold text-slate-200">
            Riwayat Pengembalian Saya
          </CardTitle>
          <CardDescription className="text-slate-500 text-sm">
            {riwayat.length} pengajuan tercatat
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
                  Tgl Dikembalikan
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jumlah
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Kondisi
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400 pr-6">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {riwayat.length === 0 ? (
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
                riwayat.map((item: any, i: number) => (
                  <TableRow
                    key={item.id_pengembalian}
                    className="border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                  >
                    <TableCell className="text-slate-500 text-sm pl-6">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-slate-200 font-medium text-sm">
                      {item.nama_barang}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {formatDate(item.tanggal_pengembalian)}
                    </TableCell>
                    <TableCell className="text-center text-slate-300 font-medium text-sm">
                      {item.jumlah_pinjam}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm capitalize">
                      {item.kondisi_barang?.replace('_', ' ') ?? '-'}
                    </TableCell>
                    <TableCell className="pr-6">
                      <StatusBadge status={item.status_peminjaman} />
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
