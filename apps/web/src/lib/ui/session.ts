"use client";
import useSWR from "swr";
import type { Role } from "@/lib/session";

export type Me = { role: Role; name: string; plant: string | null } | null;
export function useMe() {
  const { data, isLoading } = useSWR<{ session: Me }>("/api/auth/me", (u: string) => fetch(u).then((r) => r.json()));
  const me = data?.session ?? null;
  return { me, loading: isLoading, can: (...roles: Role[]) => !!me && roles.includes(me.role), inPlant: (p: string) => !!me && (me.role === "admin" || me.role === "auditor" || me.plant === p) };
}
