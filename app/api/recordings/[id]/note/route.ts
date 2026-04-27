import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

const grabacionModelAvailable = typeof (prisma as any).grabacion !== "undefined";

export async function POST(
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
    const text = String(body.text ?? "").trim();

    if (!text) {
      return NextResponse.json({ message: "text es requerido" }, { status: 400 });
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
      return NextResponse.json(
        { message: "Grabacion no encontrada" },
        { status: 404 }
      );
    }

    const notasJson = String((grabacion as any).notasJson ?? "[]");
    const notas: Array<Record<string, unknown>> = [];
    try {
      const parsed = JSON.parse(notasJson);
      if (Array.isArray(parsed)) {
        notas.push(...parsed);
      }
    } catch {
      // ignorar JSON corrupto
    }

    const nuevaNota = {
      id: globalThis.crypto.randomUUID(),
      timestamp: Date.now(),
      text,
      createdAt: new Date().toISOString(),
    };

    notas.push(nuevaNota);

    if (grabacionModelAvailable) {
      await (prisma as any).grabacion.update({
        where: { id },
        data: {
          notasJson: JSON.stringify(notas),
        },
      });
    } else {
      await prisma.$executeRaw`
        UPDATE "Grabacion"
        SET "notasJson" = ${JSON.stringify(notas)},
            "fechaActualizacion" = ${new Date()}
        WHERE "id" = ${id}
      `;
    }

    return NextResponse.json(nuevaNota, { status: 201 });
  } catch (err) {
    console.error("[POST /api/recordings/[id]/note]", err);
    return NextResponse.json(
      { message: "Error al agregar nota", error: String(err) },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
