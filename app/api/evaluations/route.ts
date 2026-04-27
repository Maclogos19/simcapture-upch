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

function isAuthorized(rol: string) {
  return ["INSTRUCTOR", "TEACHER", "ADMIN"].includes(rol);
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    if (!isAuthorized(session.rol)) {
      return NextResponse.json(
        { message: "No tienes permiso para evaluar sesiones" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { reservaId, rubrica } = body;

    if (!reservaId || !Array.isArray(rubrica)) {
      return NextResponse.json(
        { message: "Datos incompletos" },
        { status: 400 }
      );
    }

    const reserva = await prisma.reserva.findUnique({
      where: { id: reservaId },
    });

    if (!reserva) {
      return NextResponse.json(
        { message: "Reserva no encontrada" },
        { status: 404 }
      );
    }

    if (reserva.estado !== "FINALIZADA") {
      return NextResponse.json(
        { message: "La reserva debe estar FINALIZADA para evaluarla" },
        { status: 400 }
      );
    }

    let existing: Record<string, unknown> | null = null;
    try {
      const found = await (prisma as any).evaluacionSesion?.findUnique?.({
        where: { reservaId },
      });
      existing = found as Record<string, unknown> | null;
    } catch {
      const raw = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `SELECT * FROM "EvaluacionSesion" WHERE "reservaId" = $1`,
        reservaId
      );
      existing = raw[0] ?? null;
    }

    if (existing) {
      return NextResponse.json(mapEvaluation(existing));
    }

    const puntajeMaximo = rubrica.reduce(
      (sum: number, c: { puntajeMaximo?: number }) =>
        sum + (c.puntajeMaximo ?? 0),
      0
    );

    let created: Record<string, unknown>;
    try {
      const result = await (prisma as any).evaluacionSesion?.create?.({
        data: {
          reservaId,
          evaluadorId: session.id,
          rubricaJson: JSON.stringify(rubrica),
          puntajeMaximo,
          estado: "BORRADOR",
        },
      });
      created = result as Record<string, unknown>;
    } catch {
      const result = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `INSERT INTO "EvaluacionSesion" ("id", "reservaId", "evaluadorId", "rubricaJson", "puntajeMaximo", "comentarioGeneral", "estado", "fechaCreacion", "fechaActualizacion")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, null, 'BORRADOR', now(), now())
         RETURNING *`,
        reservaId,
        session.id,
        JSON.stringify(rubrica),
        puntajeMaximo
      );
      created = result[0];
    }

    return NextResponse.json(mapEvaluation(created));
  } catch (err) {
    console.error("[POST /api/evaluations]", err);
    return NextResponse.json(
      { message: "Error al crear evaluacion", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const reservaId = searchParams.get("reservaId");
    const limit = Math.min(Number(searchParams.get("limit") ?? "20"), 100);
    const page = Math.max(Number(searchParams.get("page") ?? "1"), 1);
    const offset = (page - 1) * limit;

    let whereClause = `"evaluadorId" = '${session.id}'`;
    if (reservaId) {
      whereClause += ` AND "reservaId" = '${reservaId}'`;
    }

    let records: Array<Record<string, unknown>> = [];
    let total = 0;

    try {
      const client = prisma as any;
      const findMany = client.evaluacionSesion?.findMany;
      const count = client.evaluacionSesion?.count;

      if (findMany && count) {
        const where: Record<string, unknown> = { evaluadorId: session.id };
        if (reservaId) where.reservaId = reservaId;

        records = await findMany({
          where,
          orderBy: { fechaActualizacion: "desc" },
          skip: offset,
          take: limit,
        });
        total = await count({ where });
      } else {
        throw new Error("Prisma client no reconoce el modelo");
      }
    } catch {
      const countRaw = await prisma.$queryRawUnsafe<
        Array<{ count: number }>
      >(
        `SELECT COUNT(*) as count FROM "EvaluacionSesion" WHERE ${whereClause}`
      );
      total = Number(countRaw[0]?.count ?? 0);

      records = await prisma.$queryRawUnsafe<
        Array<Record<string, unknown>>
      >(
        `SELECT * FROM "EvaluacionSesion" WHERE ${whereClause} ORDER BY "fechaActualizacion" DESC LIMIT ${limit} OFFSET ${offset}`
      );
    }

    return NextResponse.json({
      records: records.map(mapEvaluation),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("[GET /api/evaluations]", err);
    return NextResponse.json(
      { message: "Error al listar evaluaciones", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
