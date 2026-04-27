import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;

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
        const reservaRows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
          SELECT * FROM "Reserva" WHERE "id" = ${(grabacion as any).reservaId} LIMIT 1
        `;
        (grabacion as any).reserva = reservaRows[0] ?? null;
      }
    }

    if (!grabacion) {
      return NextResponse.json({ message: "Grabacion no encontrada" }, { status: 404 });
    }

    return NextResponse.json(mapGrabacion(grabacion));
  } catch (err) {
    console.error("[GET /api/recordings/[id]]", err);
    return NextResponse.json(
      { message: "Error al obtener grabacion", error: String(err) },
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

    const fileUrl = body.fileUrl !== undefined ? String(body.fileUrl) : undefined;
    const fileSize = body.fileSize !== undefined ? Number(body.fileSize) : undefined;
    const durationSeconds = body.durationSeconds !== undefined ? Number(body.durationSeconds) : undefined;

    let existing: Record<string, unknown> | null = null;

    if (grabacionModelAvailable) {
      existing = await (prisma as any).grabacion.findUnique({ where: { id } });
    } else {
      const rows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
        SELECT * FROM "Grabacion" WHERE "id" = ${id} LIMIT 1
      `;
      existing = rows[0] ?? null;
    }

    if (!existing) {
      return NextResponse.json({ message: "Grabacion no encontrada" }, { status: 404 });
    }

    const reservaId = String((existing as any).reservaId);
    const fechaFin = new Date();

    if (grabacionModelAvailable) {
      await (prisma as any).grabacion.update({
        where: { id },
        data: {
          estado: "FINALIZADA",
          fechaFin,
          fileUrl,
          fileSize,
          durationSeconds,
        },
      });
    } else {
      await prisma.$executeRaw`
        UPDATE "Grabacion"
        SET "estado" = 'FINALIZADA',
            "fechaFin" = ${fechaFin},
            "fileUrl" = ${fileUrl ?? null},
            "fileSize" = ${fileSize ?? null},
            "durationSeconds" = ${durationSeconds ?? null},
            "fechaActualizacion" = ${new Date()}
        WHERE "id" = ${id}
      `;
    }

    await prisma.reserva.update({
      where: { id: reservaId },
      data: { estado: "FINALIZADA", fechaActualizacion: new Date() },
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
        const reservaRows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
          SELECT * FROM "Reserva" WHERE "id" = ${reservaId} LIMIT 1
        `;
        (grabacion as any).reserva = reservaRows[0] ?? null;
      }
    }

    return NextResponse.json(mapGrabacion(grabacion as Record<string, unknown>));
  } catch (err) {
    console.error("[PATCH /api/recordings/[id]]", err);
    return NextResponse.json(
      { message: "Error al finalizar grabacion", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
