import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();

    if (!session?.id) {
      return NextResponse.json(
        { message: "No autenticado", records: [], unreadCount: 0 },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get("limit") ?? 5);

    const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 5;

    const [records, unreadCount] = await Promise.all([
      prisma.notificacion.findMany({
        where: { usuarioId: session.id },
        orderBy: { fechaCreacion: "desc" },
        take: safeLimit,
      }),
      prisma.notificacion.count({
        where: { usuarioId: session.id, leidaEn: null },
      }),
    ]);

    return NextResponse.json(
      {
        records,
        unreadCount,
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalItems: unreadCount,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Error al obtener notificaciones";
    return NextResponse.json(
      {
        message,
        error: message,
        details: String(error),
        records: [],
        unreadCount: 0,
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
