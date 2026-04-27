import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();

    if (!session?.id) {
      return NextResponse.json(
        { message: "No autenticado" },
        { status: 401 },
      );
    }

    const { id } = await params;

    const updated = await prisma.notificacion.updateMany({
      where: { id, usuarioId: session.id },
      data: { leidaEn: new Date() },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { message: "Notificación no encontrada" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Error al marcar notificación";
    return NextResponse.json(
      { message, error: message, details: String(error) },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
