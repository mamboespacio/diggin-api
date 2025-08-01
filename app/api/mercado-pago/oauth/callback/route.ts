// /app/api/mercado-pago/oauth/callback/route.ts

import db from "@/lib/prisma";

const CLIENT_ID = process.env.MP_CLIENT_ID!;
const CLIENT_SECRET = process.env.MP_CLIENT_SECRET!;
const REDIRECT_URI = process.env.MP_REDIRECT_URI!;

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const vendorId = searchParams.get("state");

  if (!code || !vendorId) {
    return new Response("Missing code or vendorId", { status: 400 });
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    code,
    redirect_uri: REDIRECT_URI,
  });

  const tokenRes = await fetch("https://api.mercadopago.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = await tokenRes.json();

  if (!data.access_token) {
    console.error("OAuth error:", data);
    return new Response("Failed to retrieve access_token", { status: 500 });
  }

  await db.vendor.update({
    where: { id: Number(vendorId) },
    data: {
      mercadoPagoAccessToken: data.access_token,
      mercadoPagoRefreshToken: data.refresh_token,
      mercadoPagoUserId: data.user_id?.toString(),
    },
  });

  return Response.redirect("https://tu-front.com/vendor/mercado-pago/success");
}
