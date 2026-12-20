import "server-only";
import { cookies } from "next/headers";
import { COOKIE, readSession, type Role, type Session } from "@/lib/session";

export async function getSession(): Promise<Session | null> {
  return readSession((await cookies()).get(COOKIE)?.value);
}

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Every write route and server action calls this first. Throws HttpError(401|403). */
export async function requireRole(...roles: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) throw new HttpError(401, "Sign in first.");
  if (!roles.includes(s.role)) throw new HttpError(403, `This needs the ${roles.join(" or ")} role.`);
  return s;
}

/** Plant scoping: admins and auditors see everything; others only their own plant. */
export function canSeePlant(s: Session | null, plant: string): boolean {
  if (!s) return false;
  return s.role === "admin" || s.role === "auditor" || s.plant === plant;
}
export async function requirePlant(plant: string, ...roles: Role[]): Promise<Session> {
  const s = await requireRole(...roles);
  if (!canSeePlant(s, plant)) throw new HttpError(403, "That plant isn't yours.");
  return s;
}

export function errorResponse(e: unknown): Response {
  if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
  console.error(e);
  return Response.json({ error: "Something went wrong. Try again." }, { status: 500 });
}
