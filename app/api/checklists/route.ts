import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

function mapChecklist(row: Record<string, unknown>) {
  return {
    id: row.id,
    reservaId: row.reservaId,
    completadoPorId: row.completadoPorId ?? null,
    items: row.itemsJson ? JSON.parse(row.itemsJson as string) : [],
    todosListos: row.todosListos ?? false,
    comentarios: row.comentarios ?? null,
    fechaCompletado: row.fechaCompletado ?? null,
    fechaActualizacion: row.fechaActualizacion,
  };
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const body = await req.json();
    const { reservaId, items } = body;

    if (!reservaId || !Array.isArray(items)) {
      return NextResponse.json({ message: "Datos incompletos" }, { status: 400 });
    }

    const reserva = await prisma.reserva.findUnique({ where: { id: reservaId } });
    if (!reserva) {
      return NextResponse.json({ message: "Reserva no encontrada" }, { status: 404 });
    }

    const existing = await prisma.checklistPreSesion.findUnique({
      where: { reservaId },
    });

    if (existing) {
      return NextResponse.json(mapChecklist(existing as unknown as Record<string, unknown>));
    }

    // TODO: Si Prisma Client no reconoce el modelo ChecklistPreSesion,
    // comentar el bloque anterior y usar $executeRaw:
    // const existingRaw = await prisma.$queryRawUnsafe(
    //   `SELECT * FROM "ChecklistPreSesion" WHERE "reservaId" = $1`,
    //   reservaId
    // );
    // if (Array.isArray(existingRaw) && existingRaw.length > 0) {
    //   return NextResponse.json(mapChecklist(existingRaw[0] as Record<string, unknown>));
    // }
    // const createdRaw = await prisma.$executeRawUnsafe(
    //   `INSERT INTO "ChecklistPreSesion" ("id", "reservaId", "itemsJson", "todosListos", "comentarios", "fechaActualizacion")
    //    VALUES (gen_random_uuid(), $1, $2, false, null, now()) RETURNING *`,
    //   reservaId,
    //   JSON.stringify(items)
    // );
    // return NextResponse.json(mapChecklist(createdRaw as unknown as Record<string, unknown>));

    const created = await prisma.checklistPreSesion.create({
      data: {
        reservaId,
        itemsJson: JSON.stringify(items),
        todosListos: false,
        comentarios: null,
      },
    });

    return NextResponse.json(mapChecklist(created as unknown as Record<string, unknown>));
  } catch (err) {
    console.error("[POST /api/checklists]", err);
    return NextResponse.json(
      { message: "Error al crear checklist", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
