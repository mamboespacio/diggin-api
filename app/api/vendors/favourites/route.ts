import db from '@/lib/prisma';
import { withAuth } from '@/lib/withAuth';

export const GET = withAuth(async (user, _req) => {
  const favourites = await db.user.findUnique({
    where: { id: user.id },
    include: {
      favouriteVendors: true,
    },
  });

  return new Response(JSON.stringify(favourites?.favouriteVendors ?? []), {
    status: 200,
  });
});

export const POST = withAuth(async (user, req) => {
  const { vendorId, action } = await req.json();

  if (!vendorId || !['add', 'remove'].includes(action)) {
    return new Response(JSON.stringify({ error: 'vendorId y action requeridos' }), { status: 400 });
  }

  const data = {
    favouriteVendors: {
      [action === 'add' ? 'connect' : 'disconnect']: { id: vendorId },
    },
  };

  const updatedUser = await db.user.update({
    where: { id: user.id },
    data,
    include: { favouriteVendors: true },
  });

  return new Response(JSON.stringify({ user: updatedUser }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});


export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
