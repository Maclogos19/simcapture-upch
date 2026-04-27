import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createServerSupabaseClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set(name, value, options)
          } catch (error) {
            // This will throw when called from a Server Component
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set(name, "", options)
          } catch (error) {
            // This will throw when called from a Server Component
          }
        },
      },
    }
  )
}

export async function getSession() {
  const supabase = await createServerSupabaseClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getUser() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export type SessionUser = {
  id: string
  email: string
  nombre: string
  apellido: string
  usuario: string
  rol: string
  habilitado: boolean
  actorProfileId?: string
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const user = await getUser()
  if (!user) return null

  const meta = user.user_metadata as Record<string, unknown> ?? {}

  return {
    id: user.id,
    email: user.email!,
    nombre: String(meta.nombre ?? ""),
    apellido: String(meta.apellido ?? ""),
    usuario: String(meta.usuario ?? ""),
    rol: String(meta.rol ?? "UNKNOWN"),
    habilitado: Boolean(meta.habilitado ?? true),
    actorProfileId: meta.actorProfileId as string | undefined,
  }
}
