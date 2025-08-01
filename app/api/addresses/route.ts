import db from '@/lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const vendors = await db.address.findMany({
      orderBy: { name: 'asc' },
    });

    return new Response(JSON.stringify(vendors), {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error al obtener addresses:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, latitude, longitude, user, street, city, zipCode, country } = body.data ?? {};

    if (!name || !latitude || !longitude || !user || !street || !city || !zipCode || !country) {
      return NextResponse.json({ error: 'Faltan campos' }, { status: 400 });
    }

    const newAddress = await db.address.create({
      data: {
        name,
        latitude,
        longitude,
        user: user,
        street,
        city,
        zipCode,
        country,
      },
    });

    return NextResponse.json(newAddress, {
      status: 201,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
    });
  } catch (err) {
    console.error('Error al guardar dirección:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
