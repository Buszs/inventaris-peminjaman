import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import {
  getBarang,
  createBarang,
  updateBarang,
  deleteBarang,
} from '~/services/barang.server';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { requireAuth } from '~/lib/auth.server';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { Badge } from '~/components/ui/badge';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import { Label } from '~/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';

const LIMIT = 10;

const kondisiConfig: Record<
  string,
  {
    label: string;
    variant: 'default' | 'secondary' | 'destructive' | 'outline';
    className: string;
  }
> = {
  baik: {
    label: 'Baik',
    variant: 'default' as const,
    className:
      'bg-emerald-500/15 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/15',
  },
  rusak_ringan: {
    label: 'Rusak Ringan',
    variant: 'outline' as const,
    className:
      'bg-amber-500/15 text-amber-400 border-amber-500/25 hover:bg-amber-500/15',
  },
  rusak_berat: {
    label: 'Rusak Berat',
    variant: 'destructive' as const,
    className:
      'bg-red-500/15 text-red-400 border-red-500/25 hover:bg-red-500/15',
  },
  tidak_tersedia: {
    label: 'Tidak Tersedia',
    variant: 'secondary' as const,
    className:
      'bg-slate-500/15 text-slate-400 border-slate-500/25 hover:bg-slate-500/15',
  },
};

function KondisiBadge({ kondisi }: { kondisi: string }) {
  const cfg = kondisiConfig[kondisi] ?? {
    label: kondisi,
    variant: 'secondary' as const,
    className: '',
  };
  return (
    <Badge
      variant={cfg.variant}
      className={`text-xs font-medium border ${cfg.className}`}
    >
      {cfg.label}
    </Badge>
  );
}

export async function loader({ request }: any) {
  const user = requireAuth(request);
  const url = new URL(request.url);
  const search = url.searchParams.get('search') ?? '';
  const page = Number(url.searchParams.get('page') ?? '1');

  const { rows, total } = await getBarang({ search, page, limit: LIMIT });
  return { rows, total, page, search, user };
}

export async function action({ request }: any) {
  const user = requireAuth(request);
  const form = await request.formData();
  const intent = form.get('intent');

  if (intent === 'create') {
    await createBarang({
      id_user: (user as any).id,
      nama_barang: form.get('nama_barang') as string,
      deskripsi: form.get('deskripsi') as string,
      jumlah_total: Number(form.get('jumlah_total')),
      kondisi: form.get('kondisi') as string,
    });
    return { ok: true, intent: 'create' };
  }

  if (intent === 'update') {
    const id = Number(form.get('id_barang'));
    await updateBarang(id, {
      nama_barang: form.get('nama_barang') as string,
      deskripsi: form.get('deskripsi') as string,
      jumlah_total: Number(form.get('jumlah_total')),
      jumlah_tersedia: Number(form.get('jumlah_tersedia')),
      kondisi: form.get('kondisi') as string,
    });
    return { ok: true, intent: 'update' };
  }

  if (intent === 'delete') {
    await deleteBarang(Number(form.get('id_barang')));
    return { ok: true, intent: 'delete' };
  }

  return null;
}

export default function BarangPage() {
  const { rows, total, page, search } = useLoaderData<typeof loader>();
  const actionData = useActionData<any>();
  const navigation = useNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSubmitting = navigation.state === 'submitting';

  const totalPages = Math.ceil(total / LIMIT);

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const prevActionData = useState(actionData)[0];
  if (actionData?.ok && modalOpen && actionData !== prevActionData) {
    setModalOpen(false);
    setEditItem(null);
  }

  function openCreate() {
    setEditItem(null);
    setModalOpen(true);
  }

  function openEdit(item: any) {
    setEditItem(item);
    setModalOpen(true);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = (e.currentTarget.elements.namedItem('q') as HTMLInputElement)
      .value;
    setSearchParams({ search: q, page: '1' });
  }

  function goPage(p: number) {
    setSearchParams({ search, page: String(p) });
  }

  return (
    <div className="space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 shadow-md shadow-blue-900">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 leading-none">
                Manajemen Barang
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                {total} total item terdaftar
              </p>
            </div>
          </div>
          <Button
            onClick={openCreate}
            className="bg-blue-600 hover:bg-blue-700 shadow-sm gap-2"
          >
            <Plus className="w-4 h-4" />
            Tambah Barang
          </Button>
        </div>

        {/* ── Card Table ── */}
        <Card className="border-slate-700/50 bg-slate-800/60 shadow-none">
          <CardHeader className="pb-4 border-b border-slate-700/50">
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="text-base font-semibold text-slate-300">
                Daftar Barang
              </CardTitle>
              {/* Search */}
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    name="q"
                    defaultValue={search}
                    placeholder="Cari nama, kondisi..."
                    className="pl-9 w-64 h-9 text-sm bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-500 focus:border-blue-500"
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="h-9 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
                >
                  Cari
                </Button>
              </form>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-700/30 hover:bg-slate-700/30 border-slate-700/50">
                  <TableHead className="w-12 text-center text-xs font-semibold text-slate-400 pl-6">
                    #
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">
                    Nama Barang
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">
                    Deskripsi
                  </TableHead>
                  <TableHead className="text-center text-xs font-semibold text-slate-500">
                    Total
                  </TableHead>
                  <TableHead className="text-center text-xs font-semibold text-slate-500">
                    Tersedia
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">
                    Kondisi
                  </TableHead>
                  <TableHead className="text-right text-xs font-semibold text-slate-500 pr-6">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-16 text-slate-500"
                    >
                      <Package className="w-10 h-10 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">Tidak ada barang ditemukan</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((item: any, i: number) => (
                    <TableRow
                      key={item.id_barang}
                      className="hover:bg-slate-700/30 transition-colors border-slate-700/50"
                    >
                      <TableCell className="text-center text-sm text-slate-500 pl-6">
                        {(page - 1) * LIMIT + i + 1}
                      </TableCell>
                      <TableCell className="font-medium text-slate-200 text-sm">
                        {item.nama_barang}
                      </TableCell>
                      <TableCell className="text-slate-400 text-sm max-w-48 truncate">
                        {item.deskripsi}
                      </TableCell>
                      <TableCell className="text-center text-sm font-medium text-slate-300">
                        {item.jumlah_total}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`text-sm font-semibold ${item.jumlah_tersedia === 0 ? 'text-red-400' : 'text-emerald-400'}`}
                        >
                          {item.jumlah_tersedia}
                        </span>
                      </TableCell>
                      <TableCell>
                        <KondisiBadge kondisi={item.kondisi} />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700/50">
                <p className="text-sm text-slate-400">
                  Menampilkan {(page - 1) * LIMIT + 1}–
                  {Math.min(page * LIMIT, total)} dari {total} barang
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
                    disabled={page <= 1}
                    onClick={() => goPage(page - 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                    )
                    .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                      if (
                        idx > 0 &&
                        typeof arr[idx - 1] === 'number' &&
                        p - (arr[idx - 1] as number) > 1
                      )
                        acc.push('...');
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === '...' ? (
                        <span
                          key={`ellipsis-${i}`}
                          className="w-8 text-center text-slate-500 text-sm"
                        >
                          …
                        </span>
                      ) : (
                        <Button
                          key={p}
                          variant={p === page ? 'default' : 'outline'}
                          size="icon"
                          className={`w-8 h-8 text-sm ${p === page ? 'bg-blue-600 hover:bg-blue-700 border-blue-600' : 'border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent'}`}
                          onClick={() => goPage(p as number)}
                        >
                          {p}
                        </Button>
                      ),
                    )}
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-8 h-8 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
                    disabled={page >= totalPages}
                    onClick={() => goPage(page + 1)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Modal Tambah / Edit ── */}
      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditItem(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-slate-800">
              {editItem ? 'Edit Barang' : 'Tambah Barang Baru'}
            </DialogTitle>
          </DialogHeader>
          <Form method="post" onSubmit={() => setModalOpen(false)}>
            <input
              type="hidden"
              name="intent"
              value={editItem ? 'update' : 'create'}
            />
            {editItem && (
              <input
                type="hidden"
                name="id_barang"
                value={editItem.id_barang}
              />
            )}

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="nama_barang" className="text-sm text-slate-700">
                  Nama Barang
                </Label>
                <Input
                  id="nama_barang"
                  name="nama_barang"
                  defaultValue={editItem?.nama_barang ?? ''}
                  placeholder="Contoh: Proyektor Epson"
                  required
                  className="border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="deskripsi" className="text-sm text-slate-700">
                  Deskripsi
                </Label>
                <Input
                  id="deskripsi"
                  name="deskripsi"
                  defaultValue={editItem?.deskripsi ?? ''}
                  placeholder="Deskripsi singkat barang"
                  className="border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="jumlah_total"
                    className="text-sm text-slate-700"
                  >
                    Jumlah Total
                  </Label>
                  <Input
                    id="jumlah_total"
                    name="jumlah_total"
                    type="number"
                    min="0"
                    defaultValue={editItem?.jumlah_total ?? ''}
                    placeholder="0"
                    required
                    className="border-slate-200"
                  />
                </div>
                {editItem && (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="jumlah_tersedia"
                      className="text-sm text-slate-700"
                    >
                      Jumlah Tersedia
                    </Label>
                    <Input
                      id="jumlah_tersedia"
                      name="jumlah_tersedia"
                      type="number"
                      min="0"
                      defaultValue={editItem?.jumlah_tersedia ?? ''}
                      placeholder="0"
                      required
                      className="border-slate-200"
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm text-slate-700">Kondisi</Label>
                <Select
                  name="kondisi"
                  defaultValue={editItem?.kondisi ?? 'baik'}
                  required
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue placeholder="Pilih kondisi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baik">Baik</SelectItem>
                    <SelectItem value="rusak_ringan">Rusak Ringan</SelectItem>
                    <SelectItem value="rusak_berat">Rusak Berat</SelectItem>
                    <SelectItem value="tidak_tersedia">
                      Tidak Tersedia
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="mt-6 gap-2">
              <Button
                type="button"
                variant="outline"
                className="border-slate-200"
                onClick={() => setModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 min-w-24"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : editItem ? (
                  'Simpan'
                ) : (
                  'Tambah'
                )}
              </Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ── Confirm Delete ── */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-100">
              Hapus Barang?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Barang{' '}
              <span className="font-semibold text-slate-200">
                "{deleteTarget?.nama_barang}"
              </span>{' '}
              akan dihapus permanen dan tidak bisa dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent">
              Batal
            </AlertDialogCancel>
            <Form method="post" onSubmit={() => setDeleteTarget(null)}>
              <input type="hidden" name="intent" value="delete" />
              <input
                type="hidden"
                name="id_barang"
                value={deleteTarget?.id_barang}
              />
              <AlertDialogAction
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white border-0"
              >
                Hapus
              </AlertDialogAction>
            </Form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
