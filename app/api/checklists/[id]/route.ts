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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;

    const checklist = await prisma.checklistPreSesion.findUnique({
      where: { reservaId: id },
    });

    if (!checklist) {
      return NextResponse.json({ message: "Checklist no encontrado" }, { status: 404 });
    }

    return NextResponse.json(mapChecklist(checklist as unknown as Record<string, unknown>));
  } catch (err) {
    console.error("[GET /api/checklists/[id]]", err);
    return NextResponse.json(
      { message: "Error al obtener checklist", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const data: Record<string, unknown> = {};

    if (body.items !== undefined) {
      data.itemsJson = JSON.stringify(body.items);
    }
    if (body.todosListos !== undefined) {
      data.todosListos = body.todosListos;
    }
    if (body.comentarios !== undefined) {
      data.comentarios = body.comentarios;
    }
    if (body.todosListos === true) {
      data.completadoPorId = session.id;
      data.fechaCompletado = new Date();
    }
    data.fechaActualizacion = new Date();

    const updated = await prisma.checklistPreSesion.update({
      where: { reservaId: id },
      data,
    });

    // TODO: Fallback raw SQL si Prisma Client no reconoce el modelo:
    // const setClauses = [`"fechaActualizacion" = now()`];
    // const values: unknown[] = [];
    // if (body.items !== undefined) { setClauses.push(`"itemsJson" = $${values.length + 1}`); values.push(JSON.stringify(body.items)); }
    // if (body.todosListos !== undefined) { setClauses.push(`"todosListos" = $${values.length + 1}`); values.push(body.todosListos); }
    // if (body.comentarios !== undefined) { setClauses.push(`"comentarios" = $${values.length + 1}`); values.push(body.comentarios); }
    // if (body.todosListos === true) { setClauses.push(`"completadoPorId" = $${values.length + 1}`); values.push(session.id); setClauses.push(`"fechaCompletado" = now()`); }
    // const query = `UPDATE "ChecklistPreSesion" SET ${setClauses.join(", ")} WHERE "reservaId" = $${values.length + 1} RETURNING *`;
    // values.push(id);
    // const updated = await prisma.$queryRawUnsafe(query, ...values);

    return NextResponse.json(mapChecklist(updated as unknown as Record<string, unknown>));
  } catch (err) {
    console.error("[PATCH /api/checklists/[id]]", err);
    return NextResponse.json(
      { message: "Error al actualizar checklist", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
