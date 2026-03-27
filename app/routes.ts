import { type RouteConfig, route } from '@react-router/dev/routes';

export default [
  route('/', 'routes/home.tsx'),
  route('/login', 'routes/login.tsx'),
  route('logout', 'routes/logout.tsx'),
  route('/dashboard', 'routes/dashboard/layout.tsx', [
    route('', 'routes/dashboard/index.tsx'),
    route('barang', 'routes/dashboard/barang.tsx'),
    route('peminjaman', 'routes/dashboard/peminjaman.tsx'),
    route("admin/peminjaman", "routes/dashboard/admin.peminjaman.tsx"),
    route('pengembalian', 'routes/dashboard/pengembalian.tsx'),
    route('admin/pengembalian', 'routes/dashboard/admin.pengembalian.tsx')
  ]),
] satisfies RouteConfig;
