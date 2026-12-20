import "server-only";
import { neon } from "@neondatabase/serverless";
let _sql: ReturnType<typeof neon> | null = null;
export const sql = () => (_sql ??= neon(process.env.DATABASE_URL!));
export const hasDb = () => !!process.env.DATABASE_URL;
