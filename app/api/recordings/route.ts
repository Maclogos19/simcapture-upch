import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

const VALID_DEVICE_TYPES = ["CAMERA", "SCREEN", "AUDIO"] as const;

function mapGrabacion(g: Record<string, unknown>) {
  return {
    id: g.id,
    reservaId: g.reservaId,
    iniciadaPorId: g.iniciadaPorId,
    deviceType: g.deviceType,
    fileUrl: g.fileUrl,
    fileSize: g.fileSize,
    durationSeconds: g.durationSeconds,
    estado: g.estado,
    notasJson: g.notasJson,
    marcadoresJson: g.marcadoresJson,
    fechaInicio: g.fechaInicio,
    fechaFin: g.fechaFin,
    fechaActualizacion: g.fechaActualizacion,
    reserva: g.reserva,
  };
}

const grabacionModelAvailable = typeof (prisma as any).grabacion !== "undefined";

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { message: "No autenticado", records: [] },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const reservaId = searchParams.get("reservaId");
    const estado = searchParams.get("estado");
    const limit = Number(searchParams.get("limit") ?? 20);
    const page = Number(searchParams.get("page") ?? 1);

    const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 20;
    const safePage = Number.isFinite(page) && page > 0 ? page : 1;

    let records: Array<Record<string, unknown>> = [];
    let total = 0;

    if (grabacionModelAvailable) {
      const where: Record<string, unknown> = {};
      if (reservaId) {
        where.reservaId = reservaId;
      } else {
        where.iniciadaPorId = session.id;
      }
      if (estado) {
        where.estado = estado;
      }

      const [found, count] = await Promise.all([
        (prisma as any).grabacion.findMany({
          where,
          include: { reserva: true },
          orderBy: { fechaInicio: "desc" },
          skip: (safePage - 1) * safeLimit,
          take: safeLimit,
        }),
        (prisma as any).grabacion.count({ where }),
      ]);
      records = found.map((r: any) => r as Record<string, unknown>);
      total = count;
    } else {
      const conditions: string[] = [];
      const values: (string | number)[] = [];
      let paramIndex = 1;

      if (reservaId) {
        conditions.push(`"reservaId" = $${paramIndex++}`);
        values.push(reservaId);
      } else {
        conditions.push(`"iniciadaPorId" = $${paramIndex++}`);
        values.push(session.id);
      }
      if (estado) {
        conditions.push(`"estado" = $${paramIndex++}`);
        values.push(estado);
      }

      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

      const rawRecords = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
        `SELECT * FROM "Grabacion" ${whereClause} ORDER BY "fechaInicio" DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
        ...values,
        safeLimit,
        (safePage - 1) * safeLimit
      );

      const countResult = await prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
        `SELECT COUNT(*) as count FROM "Grabacion" ${whereClause}`,
        ...values
      );

      records = rawRecords;
      total = Number(countResult[0]?.count ?? 0);
    }

    return NextResponse.json({
      records: records.map((r) => mapGrabacion(r)),
      pagination: {
        currentPage: safePage,
        totalPages: Math.ceil(total / safeLimit),
        totalItems: total,
      },
    });
  } catch (err) {
    console.error("[GET /api/recordings]", err);
    return NextResponse.json(
      { message: "Error al obtener grabaciones", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const reservaId = String(body.reservaId ?? "");
    const deviceType = String(body.deviceType ?? "");

    if (!reservaId) {
      return NextResponse.json({ message: "reservaId es requerido" }, { status: 400 });
    }
    if (!VALID_DEVICE_TYPES.includes(deviceType as any)) {
      return NextResponse.json({ message: "deviceType invalido" }, { status: 400 });
    }

    const reserva = await prisma.reserva.findUnique({ where: { id: reservaId } });
    if (!reserva) {
      return NextResponse.json({ message: "Reserva no encontrada" }, { status: 404 });
    }

    let esDocenteAsignado = false;
    if (reserva.scenarioId) {
      const escenarioDocente = await prisma.escenarioDocente.findFirst({
        where: { escenarioId: reserva.scenarioId, docenteId: session.id },
      });
      esDocenteAsignado = !!escenarioDocente;
    }
    const esInstructor = session.rol === "INSTRUCTOR";

    if (!esDocenteAsignado && !esInstructor) {
      return NextResponse.json(
        { message: "Sin permiso para iniciar grabacion" },
        { status: 403 }
      );
    }

    if (grabacionModelAvailable) {
      const grabacionActiva = await (prisma as any).grabacion.findFirst({
        where: { reservaId, estado: "GRABANDO" },
      });
      if (grabacionActiva) {
        return NextResponse.json(
          { message: "Ya existe una grabacion activa para esta reserva" },
          { status: 409 }
        );
      }
    } else {
      const activas = await prisma.$queryRaw<Array<Record<string, unknown>>>`
        SELECT * FROM "Grabacion" WHERE "reservaId" = ${reservaId} AND "estado" = 'GRABANDO' LIMIT 1
      `;
      if (activas.length > 0) {
        return NextResponse.json(
          { message: "Ya existe una grabacion activa para esta reserva" },
          { status: 409 }
        );
      }
    }

    const id = globalThis.crypto.randomUUID();
    const fechaInicio = new Date();

    if (grabacionModelAvailable) {
      await (prisma as any).grabacion.create({
        data: {
          id,
          reservaId,
          iniciadaPorId: session.id,
          deviceType,
          estado: "GRABANDO",
          notasJson: "[]",
          marcadoresJson: "[]",
          fechaInicio,
        },
      });
    } else {
      await prisma.$executeRaw`
        INSERT INTO "Grabacion" ("id", "reservaId", "iniciadaPorId", "deviceType", "estado", "notasJson", "marcadoresJson", "fechaInicio")
        VALUES (${id}, ${reservaId}, ${session.id}, ${deviceType}, 'GRABANDO', '[]', '[]', ${fechaInicio})
      `;
    }

    await prisma.reserva.update({
      where: { id: reservaId },
      data: { estado: "EN_SIMULACION", fechaActualizacion: new Date() },
    });

    let grabacion: Record<string, unknown> | null = null;
    if (grabacionModelAvailable) {
      grabacion = await (prisma as any).grabacion.findUnique({
        where: { id },
        include: { reserva: true },
      });
    } else {
      const rows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
        SELECT * FROM "Grabacion" WHERE "id" = ${id} LIMIT 1
      `;
      grabacion = rows[0] ?? null;
      if (grabacion) {
        const resRows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
          SELECT * FROM "Reserva" WHERE "id" = ${reservaId} LIMIT 1
        `;
        (grabacion as any).reserva = resRows[0] ?? null;
      }
    }

    if (!grabacion) {
      return NextResponse.json(
        { message: "Grabacion creada pero no se pudo recuperar" },
        { status: 500 }
      );
    }

    return NextResponse.json(mapGrabacion(grabacion), { status: 201 });
  } catch (err) {
    console.error("[POST /api/recordings]", err);
    return NextResponse.json(
      { message: "Error al iniciar grabacion", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
