import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "@/lib/prisma";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const user = await db.user.findUnique({
      where: { email },
      include: {
        favouriteVendors: true,
        orders: true,
        addresses: true,
      },
    });

    if (!user) {
      return new Response(JSON.stringify({ error: "Credenciales inválidas" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return new Response(JSON.stringify({ error: "Credenciales inválidas" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.fullName,
        favouriteVendors: user.favouriteVendors,
        orders: user.orders,
        addresses: user.addresses,
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    return new Response(JSON.stringify({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        favouriteVendors: user.favouriteVendors,
        orders: user.orders,
        addresses: user.addresses,
      }
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error en login mobile:", error);
    return new Response(JSON.stringify({ error: "Error interno del servidor" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
} 