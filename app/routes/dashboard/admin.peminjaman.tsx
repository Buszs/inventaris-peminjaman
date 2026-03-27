import { Form, useLoaderData, redirect, useNavigation } from 'react-router';
import { requireAuth } from '~/lib/auth.server';
import {
  getAllPeminjaman,
  getPeminjamanById,
  updateStatusPeminjaman,
  kurangiStokBarang,
  tambahStokBarang,
} from '~/services/peminjaman.server';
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
  ShieldCheck,
  Check,
  X,
  InboxIcon,
  Clock,
  PackageCheck,
} from 'lucide-react';

const statusConfig: Record<
  string,
  { label: string; className: string; icon: any }
> = {
  dipinjam: {
    label: 'Dipinjam',
    className: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
    icon: Clock,
  },
  dikembalikan: {
    label: 'Dikembalikan',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    icon: PackageCheck,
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

// ── Loader ───────────────────────────────────────────────
export async function loader({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'admin') throw redirect('/dashboard');

  const peminjaman = await getAllPeminjaman();
  return { peminjaman };
}

export async function action({ request }: any) {
  const user: any = requireAuth(request);
  if (user.role !== 'admin') throw redirect('/dashboard');

  const form = await request.formData();
  const intent = String(form.get('intent'));
  const id_peminjaman = Number(form.get('id_peminjaman'));

  const data: any = await getPeminjamanById(id_peminjaman);
  if (!data)
    return Response.json({ error: 'Data tidak ditemukan' }, { status: 404 });

  if (intent === 'kembalikan') {
    if (data.status !== 'dipinjam')
      return Response.json(
        { error: 'Hanya yang sedang dipinjam bisa dikembalikan' },
        { status: 400 },
      );

    await tambahStokBarang(data.id_barang, data.jumlah_pinjam);
    await updateStatusPeminjaman(id_peminjaman, 'dikembalikan');
  }

  return redirect('/dashboard/admin/peminjaman');
}

// ── Component ────────────────────────────────────────────
export default function AdminPeminjamanPage() {
  const { peminjaman }: any = useLoaderData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const dipinjamCount = peminjaman.filter(
    (p: any) => p.status === 'dipinjam',
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-900">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100 leading-none">
              Manajemen Peminjaman
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Kelola pengajuan dari semua pengguna
            </p>
          </div>
        </div>

        {dipinjamCount > 0 && (
          <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/25 rounded-lg px-3 py-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <span className="text-blue-400 text-sm font-medium">
              {dipinjamCount} barang sedang dipinjam
            </span>
          </div>
        )}
      </div>

      {/* Table */}
      <Card className="border-slate-700/50 bg-slate-800/60">
        <CardHeader className="pb-4 border-b border-slate-700/50">
          <CardTitle className="text-base font-semibold text-slate-200">
            Semua Pengajuan
          </CardTitle>
          <CardDescription className="text-slate-500 text-sm">
            {peminjaman.length} total pengajuan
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
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Pinjam
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Tgl Kembali
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-slate-400">
                  Jml
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-400">
                  Status
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-400 pr-6">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {peminjaman.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-14 text-slate-500"
                  >
                    <InboxIcon className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Belum ada data peminjaman</p>
                  </TableCell>
                </TableRow>
              ) : (
                peminjaman.map((item: any, i: number) => (
                  <TableRow
                    key={item.id_peminjaman}
                    className={`border-slate-700/50 transition-colors ${
                      item.status === 'dipinjam'
                        ? 'hover:bg-blue-500/5'
                        : 'hover:bg-slate-700/30'
                    }`}
                  >
                    <TableCell className="text-slate-500 text-sm pl-6">
                      {i + 1}
                    </TableCell>
                    <TableCell className="text-slate-200 font-medium text-sm">
                      {item.nama}
                    </TableCell>
                    <TableCell className="text-slate-300 text-sm">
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
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {item.status === 'dipinjam' ? (
                        <Form method="post">
                          <input
                            type="hidden"
                            name="id_peminjaman"
                            value={item.id_peminjaman}
                          />
                          <input
                            type="hidden"
                            name="intent"
                            value="kembalikan"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            disabled={isSubmitting}
                            className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 gap-1 shadow-none"
                          >
                            <PackageCheck className="w-3 h-3" />
                            Kembalikan
                          </Button>
                        </Form>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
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
