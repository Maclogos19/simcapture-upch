import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }

    // Get user metadata
    const meta = data.user?.user_metadata as Record<string, unknown> ?? {}
    const userData = {
      id: data.user!.id,
      email: data.user!.email!,
      nombre: String(meta.nombre ?? ""),
      apellido: String(meta.apellido ?? ""),
      usuario: String(meta.usuario ?? ""),
      rol: String(meta.rol ?? "UNKNOWN"),
      habilitado: Boolean(meta.habilitado ?? true),
    }

    return NextResponse.json({
      user: userData,
      session: {
        access_token: data.session?.access_token,
        expires_at: data.session?.expires_at,
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
