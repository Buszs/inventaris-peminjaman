import { Form, useLoaderData, useMatches } from 'react-router';
import { LogOut, ChevronRight, House } from 'lucide-react';
import { Button } from '~/components/ui/button';

// Label breadcrumb per path segment
const segmentLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  barang: 'Barang',
  peminjaman: 'Peminjaman',
  pengembalian: 'Pengembalian',
};

function Breadcrumb() {
  // Ambil pathname dari window agar tidak perlu prop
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
  // Data user diambil dari root loader (dashboard layout)
  const matches = useMatches();
  const layoutMatch = matches.find((m) => (m.data as any)?.user);
  const user = (layoutMatch?.data as any)?.user as
    | { nama: string; role: string }
    | undefined;

  return (
    <header className="h-14 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Breadcrumb */}
      <Breadcrumb />

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* User info */}
        {user && (
          <div className="flex items-center gap-2.5">
            {/* Avatar */}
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

        {/* Divider */}
        <div className="w-px h-6 bg-slate-700" />

        {/* Logout */}
        <Form method="post" action="/logout">
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 gap-2 h-8 px-3 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="text-xs hidden sm:inline">Logout</span>
          </Button>
        </Form>
      </div>
    </header>
  );
}
