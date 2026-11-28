CREATE TABLE public.admin_push_subscriptions (
  endpoint text PRIMARY KEY CHECK (char_length(endpoint) BETWEEN 1 AND 2048),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  p256dh text NOT NULL CHECK (char_length(p256dh) BETWEEN 1 AND 256),
  auth text NOT NULL CHECK (char_length(auth) BETWEEN 1 AND 256),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX admin_push_subscriptions_user_id_idx
  ON public.admin_push_subscriptions (user_id);

ALTER TABLE public.admin_push_subscriptions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_push_subscriptions FROM anon, authenticated;
GRANT ALL ON public.admin_push_subscriptions TO service_role;
