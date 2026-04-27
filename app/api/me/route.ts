import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET() {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json(
        { message: "No autenticado" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      id: user.id,
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      usuario: user.usuario,
      rol: user.rol,
    });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Error al obtener usuario";
    return NextResponse.json(
      { message, error: message },
      { status: 500 }
    );
  }
}
