import { z } from "npm:zod@3.25.76";
import { verifySolution } from "npm:altcha-lib@2.10.0/v1";

const payloadSchema = z.object({
  algorithm: z.literal("SHA-256"),
  challenge: z.string().regex(/^[a-f0-9]{64}$/),
  signature: z.string().regex(/^[a-f0-9]{64}$/),
  salt: z.string().max(200).regex(/^[a-f0-9]+\?expires=\d+&$/),
  number: z.number().int().min(0).max(100000),
});

export async function validateCaptcha(token: string, key: string) {
  try {
    const parsed = payloadSchema.safeParse(JSON.parse(atob(token)));
    if (!parsed.success) return null;
    const payload = parsed.data;
    if (!await verifySolution(payload, key, true)) return null;
    const expiry = Number(new URLSearchParams(payload.salt.split("?")[1]).get("expires"));
    if (!Number.isFinite(expiry) || expiry * 1000 <= Date.now()) return null;
    return { signature: payload.signature, expires_at: new Date(expiry * 1000).toISOString() };
  } catch {
    return null;
  }
}