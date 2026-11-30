import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { inquirySchema } from "./schema.ts";
import { createChallenge } from "npm:altcha-lib@2.10.0/v1";
import { validateCaptcha } from "./captcha.ts";

const reply = (body: object, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

// Public write-only contact intake. No inquiry read/update/delete API is exposed.
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const captchaKey = Deno.env.get("CAPTCHA_HMAC_KEY");
  if (!captchaKey) return reply({ error: "CAPTCHA is unavailable. Please call or WhatsApp us." }, 503);
  if (request.method === "GET") {
    return reply(await createChallenge({ hmacKey: captchaKey, maxnumber: 100000, expires: new Date(Date.now() + 10 * 60 * 1000) }));
  }
  if (request.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  let input: unknown;
  try {
    const body = await request.text();
    if (body.length > 8000) return reply({ error: "Inquiry is too large" }, 413);
    input = JSON.parse(body);
  } catch {
    return reply({ error: "Please submit a valid inquiry" }, 400);
  }
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return reply({ error: "Please check your name, email, phone and message" }, 400);
  const proof = await validateCaptcha(parsed.data.captcha, captchaKey);
  if (!proof) return reply({ error: "Please complete a new CAPTCHA verification." }, 400);

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return reply({ error: "Inquiry storage is unavailable" }, 503);
  try {
    const database = createClient(url, key, { auth: { persistSession: false } });
    // Expired signatures cannot pass verification; reclaim them without a scheduled job.
    await database.from("used_captcha_challenges").delete().lt("expires_at", new Date().toISOString());
    const { error: captchaError } = await database.from("used_captcha_challenges").insert(proof);
    if (captchaError) return reply({ error: "Please complete a new CAPTCHA verification." }, 400);
    const { captcha: _captchaToken, ...details } = parsed.data;
    const { error } = await database.from("contact_submissions").insert({
      ...details,
      message: parsed.data.message ?? "",
    });
    if (error) return reply({ error: "Your inquiry could not be saved. Please try again." }, 500);
    return reply({ success: true });
  } catch {
    return reply({ error: "Inquiry storage is unavailable" }, 503);
  }
});