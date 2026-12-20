import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
const key = () => { const k = process.env.STATION_SECRET_KEY ?? ""; if (k.length < 64) throw new Error("STATION_SECRET_KEY must be 64 hex chars"); return Buffer.from(k.slice(0, 64), "hex"); };
export function encryptSecret(plain: string): string { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv), ct = Buffer.concat([c.update(plain, "utf8"), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64"); }
export function decryptSecret(b64: string): string { const b = Buffer.from(b64, "base64"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"); }
export const fingerprint = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 12);
