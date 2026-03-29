import { Form, useMatches } from 'react-router';
import { LogOut, ChevronRight, House } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/components/ui/button';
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

const segmentLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  barang: 'Barang',
  peminjaman: 'Peminjaman',
  pengembalian: 'Pengembalian',
};

function Breadcrumb() {
  if (typeof window === 'undefined') return null;
  const segments = window.location.pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center gap-1 text-sm">
      <House className="w-3.5 h-3.5 text-slate-500" />
      {segments.map((seg, i) => (
        <span key={seg} className="flex items-center gap-1">
          <ChevronRight className="w-3 h-3 text-slate-600" />
          <span
            className={
              i === segments.length - 1
                ? 'text-slate-200 font-medium'
                : 'text-slate-500'
            }
          >
            {segmentLabels[seg] ?? seg}
          </span>
        </span>
      ))}
    </nav>
  );
}

function getInitials(nama: string) {
  return nama
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

export default function Navbar() {
  const [logoutOpen, setLogoutOpen] = useState(false);

  const matches = useMatches();
  const layoutMatch = matches.find((m) => (m.data as any)?.user);
  const user = (layoutMatch?.data as any)?.user as
    | { nama: string; role: string }
    | undefined;

  return (
    <header className="h-14 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 flex items-center justify-between px-6 sticky top-0 z-20">
      <Breadcrumb />

      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-300 text-xs font-bold">
              {getInitials(user.nama)}
            </div>
            <div className="leading-tight text-right hidden sm:block">
              <p className="text-slate-200 text-sm font-medium leading-none">
                {user.nama}
              </p>
              <p className="text-slate-500 text-xs capitalize mt-0.5">
                {user.role}
              </p>
            </div>
          </div>
        )}

        <div className="w-px h-6 bg-slate-700" />

        {/* Tombol logout — buka dialog, tidak langsung submit */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setLogoutOpen(true)}
          className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 gap-2 h-8 px-3 cursor-pointer transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="text-xs hidden sm:inline">Logout</span>
        </Button>
      </div>

      {/* Konfirmasi Logout */}
      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-100">
              Keluar dari akun?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Sesi Anda akan diakhiri dan Anda akan diarahkan ke halaman login.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className='bg-slate-800 border-slate-700'>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent">
              Batal
            </AlertDialogCancel>
            <Form method="post" action="/logout">
              <AlertDialogAction className='bg-slate-800 '>
                <Button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 border-0 w-full"
                >
                  
                  Logout
                </Button>
              </AlertDialogAction>
            </Form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
