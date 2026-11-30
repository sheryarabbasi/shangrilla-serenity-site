CREATE TABLE public.used_captcha_challenges (signature text PRIMARY KEY CHECK (length(signature) = 64), expires_at timestamptz NOT NULL);
GRANT ALL ON public.used_captcha_challenges TO service_role;
REVOKE ALL ON public.used_captcha_challenges FROM anon, authenticated;
ALTER TABLE public.used_captcha_challenges ENABLE ROW LEVEL SECURITY;