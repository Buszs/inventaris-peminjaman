import { Form, redirect, useActionData, useNavigation } from 'react-router';
import bcrypt from 'bcryptjs';
import { findUserByUsername } from '~/services/user.server';
import { generateToken } from '~/lib/jwt.server';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { requireGuest } from '~/lib/auth.server';
import { Label } from '~/components/ui/label';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Package, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';

export async function loader({ request }: any) {
  requireGuest(request);
  return null;
}

export async function action({ request }: any) {
  const form = await request.formData();

  const username = form.get('username');
  const password = form.get('password');

  const user = await findUserByUsername(username);

  if (!user) {
    return Response.json({ error: 'User tidak ditemukan' }, { status: 404 });
  }

  const valid = await bcrypt.compare(password, user.password);

  if (!valid) {
    return Response.json({ error: 'Password salah' }, { status: 400 });
  }

  const token = generateToken({
    id: user.id_user,
    role: user.role,
    nama: user.nama,
  });

  return redirect('/dashboard', {
    headers: {
      'Set-Cookie': `token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400`,
    },
  });
}

export default function Login() {
  const actionData = useActionData<{ error?: string }>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {/* Background grid decoration */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative w-full max-w-md space-y-6">
        {/* Logo & Brand */}
        <div className="flex flex-col items-center space-y-3">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/30">
            <Package className="w-7 h-7 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Inventaris Kampus
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Sistem Peminjaman Barang
            </p>
          </div>
        </div>

        {/* Card */}
        <Card className="border-slate-700/50 bg-slate-800/60 backdrop-blur-sm shadow-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-white text-lg font-semibold">
              Masuk ke Akun
            </CardTitle>
            <CardDescription className="text-slate-400">
              Masukkan kredensial Anda untuk melanjutkan
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Form method="post" className="space-y-4">
              {/* Error Alert */}
              {actionData?.error && (
                <Alert className="border-red-500/30 bg-red-500/10">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <AlertDescription className="text-red-400">
                    {actionData.error}
                  </AlertDescription>
                </Alert>
              )}

              {/* Username */}
              <div className="space-y-2">
                <Label
                  htmlFor="username"
                  className="text-slate-300 text-sm font-medium"
                >
                  Username
                </Label>
                <Input
                  id="username"
                  name="username"
                  placeholder="Masukkan username"
                  autoComplete="username"
                  required
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 h-11"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-slate-300 text-sm font-medium"
                >
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  required
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20 h-11"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 mt-2 bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all duration-200 shadow-lg shadow-blue-600/20 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  'Masuk'
                )}
              </Button>
            </Form>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs">
          &copy; {new Date().getFullYear()} Inventaris Kampus. Hak cipta
          dilindungi.
        </p>
      </div>
    </div>
  );
}
