import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

const grabacionModelAvailable = typeof (prisma as any).grabacion !== "undefined";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ message: "No autenticado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const label = String(body.label ?? "");
    const color = body.color !== undefined ? String(body.color) : undefined;

    if (!label) {
      return NextResponse.json({ message: "label es requerido" }, { status: 400 });
    }

    let grabacion: Record<string, unknown> | null = null;

    if (grabacionModelAvailable) {
      grabacion = await (prisma as any).grabacion.findUnique({ where: { id } });
    } else {
      const rows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
        SELECT * FROM "Grabacion" WHERE "id" = ${id} LIMIT 1
      `;
      grabacion = rows[0] ?? null;
    }

    if (!grabacion) {
      return NextResponse.json({ message: "Grabacion no encontrada" }, { status: 404 });
    }

    const marcadoresJson = String((grabacion as any).marcadoresJson ?? "[]");
    const marcadores: Array<Record<string, unknown>> = [];
    try {
      const parsed = JSON.parse(marcadoresJson);
      if (Array.isArray(parsed)) {
        marcadores.push(...parsed);
      }
    } catch {
      // ignorar JSON corrupto
    }

    const nuevoMarcador = {
      id: globalThis.crypto.randomUUID(),
      timestamp: Date.now(),
      label,
      color,
      createdAt: new Date().toISOString(),
    };

    marcadores.push(nuevoMarcador);

    if (grabacionModelAvailable) {
      await (prisma as any).grabacion.update({
        where: { id },
        data: {
          marcadoresJson: JSON.stringify(marcadores),
        },
      });
    } else {
      await prisma.$executeRaw`
        UPDATE "Grabacion"
        SET "marcadoresJson" = ${JSON.stringify(marcadores)},
            "fechaActualizacion" = ${new Date()}
        WHERE "id" = ${id}
      `;
    }

    return NextResponse.json(nuevoMarcador, { status: 201 });
  } catch (err) {
    console.error("[POST /api/recordings/[id]/marker]", err);
    return NextResponse.json(
      { message: "Error al agregar marcador", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
