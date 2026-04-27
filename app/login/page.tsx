"use client"

import React, { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ShieldAlert, Mail, LockKeyhole } from "lucide-react"
import { signIn } from "@/lib/supabase/auth"
import { requestNotificationPermission } from "@/lib/notifications"

export default function LoginPage(): React.JSX.Element {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    startTransition(async () => {
      try {
        const result = await signIn({ email, password })

        if (!result || result.error) {
          setError(result?.error ?? "No pudimos iniciar sesión. Revisa tus credenciales.")
          return
        }

        router.replace("/")
        router.refresh()

        if ("Notification" in window && Notification.permission === "default") {
          requestNotificationPermission()
        }
      } catch {
        setError("Hubo un problema al intentar iniciar sesión.")
      }
    })
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#032B5B] via-[#043a75] to-[#032B5B] px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(255,184,0,0.10),transparent_30%),linear-gradient(120deg,rgba(255,255,255,0.03),transparent_36%,rgba(0,0,0,0.18))]" />
        <div className="absolute -top-24 left-[-5rem] h-72 w-72 rounded-full bg-white/[0.06] blur-3xl" />
        <div className="absolute bottom-[-6rem] right-[-4rem] h-80 w-80 rounded-full bg-black/15 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFB800] shadow-lg">
            <ShieldAlert className="h-8 w-8 text-[#032B5B]" />
          </div>
          <h1 className="text-center text-xl font-bold tracking-tight text-white">
            Simulación UPCH
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo institucional"
              autoComplete="username"
              required
              className="h-12 w-full rounded-2xl border border-white/10 bg-white pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#FFB800]/50 focus:ring-1 focus:ring-[#FFB800]/30"
            />
          </div>

          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              autoComplete="current-password"
              required
              className="h-12 w-full rounded-2xl border border-white/10 bg-white pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#FFB800]/50 focus:ring-1 focus:ring-[#FFB800]/30"
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200/40 bg-rose-500/10 px-4 py-3 text-center text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="h-12 w-full rounded-xl bg-[#FFB800] py-3 text-sm font-bold text-[#032B5B] transition hover:bg-[#e6a600] disabled:opacity-80"
          >
            {isPending ? "Validando..." : "Entrar al sistema"}
          </button>
        </form>
      </div>
    </main>
  )
}
