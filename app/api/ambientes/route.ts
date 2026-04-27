import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET() {
  try {
    const session = await getSessionUser();

    if (!session?.id) {
      return NextResponse.json(
        { message: "No autenticado", records: [] },
        { status: 401 },
      );
    }

    const records = await prisma.ambiente.findMany({
      where: { estado: "active" },
    });

    return NextResponse.json({ records }, { status: 200 });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Error al obtener ambientes";
    return NextResponse.json(
      {
        message,
        error: message,
        details: String(error),
        records: [],
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
