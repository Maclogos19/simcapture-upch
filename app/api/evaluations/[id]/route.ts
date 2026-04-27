import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

function mapEvaluation(row: Record<string, unknown>) {
  return {
    id: row.id,
    reservaId: row.reservaId,
    evaluadorId: row.evaluadorId,
    rubrica: row.rubricaJson ? JSON.parse(row.rubricaJson as string) : [],
    puntajeTotal: row.puntajeTotal ?? null,
    puntajeMaximo: row.puntajeMaximo ?? null,
    comentarioGeneral: row.comentarioGeneral ?? null,
    estado: row.estado ?? "BORRADOR",
    fechaCreacion: row.fechaCreacion,
    fechaActualizacion: row.fechaActualizacion,
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;

    let row: Record<string, unknown> | null = null;
    try {
      const found = await (prisma as any).evaluacionSesion?.findUnique?.({
        where: { id },
      });
      row = found as Record<string, unknown> | null;
    } catch {
      const raw = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `SELECT * FROM "EvaluacionSesion" WHERE "id" = $1`,
        id
      );
      row = raw[0] ?? null;
    }

    if (!row) {
      return NextResponse.json(
        { message: "Evaluacion no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(mapEvaluation(row));
  } catch (err) {
    console.error("[GET /api/evaluations/[id]]", err);
    return NextResponse.json(
      { message: "Error al obtener evaluacion", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const {
      rubrica,
      puntajeTotal: puntajeTotalInput,
      comentarioGeneral,
      estado,
    } = body;

    let existing: Record<string, unknown> | null = null;
    try {
      const found = await (prisma as any).evaluacionSesion?.findUnique?.({
        where: { id },
      });
      existing = found as Record<string, unknown> | null;
    } catch {
      const raw = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `SELECT * FROM "EvaluacionSesion" WHERE "id" = $1`,
        id
      );
      existing = raw[0] ?? null;
    }

    if (!existing) {
      return NextResponse.json(
        { message: "Evaluacion no encontrada" },
        { status: 404 }
      );
    }

    if (existing.evaluadorId !== session.id && session.rol !== "ADMIN") {
      return NextResponse.json(
        { message: "No tienes permiso para editar esta evaluacion" },
        { status: 403 }
      );
    }

    let puntajeTotal = puntajeTotalInput;
    if (rubrica && Array.isArray(rubrica) && puntajeTotal === undefined) {
      puntajeTotal = rubrica.reduce(
        (sum: number, c: { puntaje?: number }) => sum + (c.puntaje ?? 0),
        0
      );
    }

    const data: Record<string, unknown> = {
      fechaActualizacion: new Date(),
    };

    if (rubrica !== undefined) data.rubricaJson = JSON.stringify(rubrica);
    if (puntajeTotal !== undefined) data.puntajeTotal = puntajeTotal;
    if (comentarioGeneral !== undefined) data.comentarioGeneral = comentarioGeneral;
    if (estado !== undefined) data.estado = estado;

    let updated: Record<string, unknown>;
    try {
      const result = await (prisma as any).evaluacionSesion?.update?.({
        where: { id },
        data,
      });
      updated = result as Record<string, unknown>;
    } catch {
      const setFields: string[] = [];
      const values: unknown[] = [];
      let idx = 1;

      if (rubrica !== undefined) {
        setFields.push(`"rubricaJson" = $${idx++}`);
        values.push(JSON.stringify(rubrica));
      }
      if (puntajeTotal !== undefined) {
        setFields.push(`"puntajeTotal" = $${idx++}`);
        values.push(puntajeTotal);
      }
      if (comentarioGeneral !== undefined) {
        setFields.push(`"comentarioGeneral" = $${idx++}`);
        values.push(comentarioGeneral);
      }
      if (estado !== undefined) {
        setFields.push(`"estado" = $${idx++}`);
        values.push(estado);
      }
      setFields.push(`"fechaActualizacion" = now()`);
      values.push(id);

      const result = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `UPDATE "EvaluacionSesion" SET ${setFields.join(", ")} WHERE "id" = $${idx} RETURNING *`,
        ...values
      );
      updated = result[0];
    }

    return NextResponse.json(mapEvaluation(updated));
  } catch (err) {
    console.error("[PATCH /api/evaluations/[id]]", err);
    return NextResponse.json(
      { message: "Error al actualizar evaluacion", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
