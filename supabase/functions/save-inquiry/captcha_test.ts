import { createChallenge } from "npm:altcha-lib@2.10.0/v1";
import { validateCaptcha } from "./captcha.ts";

const key = "test-only-captcha-signing-key";
async function token(expires: Date) {
  const challenge = await createChallenge({ hmacKey: key, number: 7, expires });
  return btoa(JSON.stringify({ ...challenge, number: 7 }));
}

Deno.test("CAPTCHA accepts a signed valid solution", async () => {
  if (!await validateCaptcha(await token(new Date(Date.now() + 60000)), key)) throw new Error("Valid solution rejected");
});
Deno.test("CAPTCHA rejects expired solutions", async () => {
  if (await validateCaptcha(await token(new Date(Date.now() - 60000)), key)) throw new Error("Expired solution accepted");
});
Deno.test("CAPTCHA rejects forged signatures", async () => {
  if (await validateCaptcha(await token(new Date(Date.now() + 60000)), "wrong-key")) throw new Error("Forged signature accepted");
});
Deno.test("CAPTCHA rejects malformed input", async () => {
  if (await validateCaptcha("not-a-proof", key)) throw new Error("Malformed input accepted");
});