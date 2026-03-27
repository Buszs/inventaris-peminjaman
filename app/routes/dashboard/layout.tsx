import { Outlet, useLoaderData } from 'react-router';
import Sidebar from '~/components/sidebar';
import Navbar from '~/components/navbar';
import { requireAuth } from '~/lib/auth.server';

export async function loader({ request }: any) {
  const user = requireAuth(request);
  return { user };
}

export default function DashboardLayout() {
  const { user }: any = useLoaderData()

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Sidebar user={user}  />

      {/* Konten utama — offset sidebar 256px */}
      <div className="ml-64 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 p-6 bg-slate-900">
          <Outlet context={{ user }} />
        </main>
      </div>
    </div>
  );
}