"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { User, LogOut, Mail, Shield } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { ScCard } from "@/components/ui/ScCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { signOut } from "@/lib/supabase/auth";

export default function PerfilPage() {
  const router = useRouter();
  const { user, isLoading } = useCurrentUser();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  if (isLoading) {
    return (
      <PageTransition>
        <div className="px-5 pt-6 pb-4">
          <h1 className="text-xl font-bold text-slate-800 mb-4">Perfil</h1>
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-slate-200 rounded-2xl" />
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-xl font-bold text-slate-800 mb-4">Perfil</h1>

        <ScCard className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#032B5B] flex items-center justify-center text-white">
              <User size={28} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                {user?.nombre ?? "Usuario"} {user?.apellido ?? ""}
              </h2>
              <p className="text-sm text-slate-500">{user?.usuario ?? ""}</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Mail size={16} className="text-slate-400" />
              <span>{user?.email ?? "No disponible"}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Shield size={16} className="text-slate-400" />
              <span className="capitalize">{user?.rol ?? "Usuario"}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 mt-4 py-3 px-4 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors"
          >
            <LogOut size={18} />
            Cerrar sesion
          </button>
        </ScCard>
      </div>
    </PageTransition>
  );
}
