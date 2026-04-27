"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface CurrentUser {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  usuario: string;
  rol: string;
}

export function useCurrentUser() {
  const { data, isLoading } = useQuery<CurrentUser>({
    queryKey: ["me"],
    queryFn: () => api.get("/api/me"),
  });

  return {
    user: data,
    isLoading,
  };
}
