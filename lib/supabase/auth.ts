import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export type SignInResult =
  | { error: null, user: { id: string; email: string; nombre: string; rol: string }; session: { access_token: string } }
  | { error: string; user: null; session: null }

export async function signIn({ email, password }: { email: string; password: string }): Promise<SignInResult> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    return { error: data.error ?? "Login failed", user: null, session: null }
  }

  return {
    error: null,
    user: data.user,
    session: data.session,
  }
}

export async function signOut() {
  await fetch("/api/auth/logout", { method: "POST" })
}
