import { Link, useLocation, useOutletContext } from 'react-router';
import { Package, LayoutDashboard, ArrowLeftRight, RotateCcw, Package2 } from 'lucide-react';
import { cn } from '~/lib/utils';

type User = {
  user: {
    id_user: number;
    nama: string;
    role: 'admin' | 'peminjam';
  };
};

export default function Sidebar({ user }: User) {
  const { pathname } = useLocation();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },

    ...(user.role === 'admin'
      ? [
          { to: '/dashboard/barang', label: 'Barang', icon: Package },
          { to: '/dashboard/admin/peminjaman', label: 'Peminjaman', icon: ArrowLeftRight },
          { to: '/dashboard/admin/pengembalian', label: 'Pengembalian', icon: RotateCcw },
        ]
      : [
          { to: '/dashboard/peminjaman', label: 'Peminjaman', icon: ArrowLeftRight },
          { to: '/dashboard/pengembalian', label: 'Pengembalian', icon: RotateCcw },
        ]),
  ];

  return (
    <aside className="w-64 h-screen bg-slate-900 flex flex-col fixed left-0 top-0 z-30 border-r border-slate-700/50">

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700/50">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-500 shadow-lg shadow-blue-500/30 shrink-0">
          <Package2 className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="text-white font-bold text-sm tracking-wide">Inventaris</p>
          <p className="text-slate-400 text-xs">Kampus</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest px-3 mb-2">Menu</p>
        {navItems.map(({ to, label, icon: Icon }) => {
          // active: exact untuk dashboard, startsWith untuk yang lain
          const isActive = to === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(to);

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800',
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0 transition-colors',
                  isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300',
                )}
              />
              {label}
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-slate-700/50">
        <p className="text-slate-600 text-[10px] text-center">
          © {new Date().getFullYear()} Inventaris Kampus
        </p>
      </div>
    </aside>
  );
}