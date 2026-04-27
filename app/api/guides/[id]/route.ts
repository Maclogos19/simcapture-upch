import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET(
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

    const guide = await prisma.guia.findUnique({
      where: { id },
    });

    if (!guide) {
      return NextResponse.json(
        { message: "La guía no existe" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        ...guide,
        formData:
          typeof guide.formData === "string"
            ? JSON.parse(guide.formData)
            : guide.formData,
        attachments:
          typeof guide.attachments === "string"
            ? JSON.parse(guide.attachments)
            : guide.attachments,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error al obtener la guía", error: String(error) },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
