export async function action() {
  return new Response(null, {
    headers: {
      'Set-Cookie': 'token=; HttpOnly; Path=/; Max-Age=0',
      Location: '/login',
    },
    status: 302,
  });
}