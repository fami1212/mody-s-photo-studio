CREATE TABLE public.assistant_profiles (
  id text PRIMARY KEY CHECK (id IN ('booking', 'admin')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
  greeting text NOT NULL CHECK (char_length(greeting) BETWEEN 1 AND 1000),
  help_text text NOT NULL CHECK (char_length(help_text) BETWEEN 1 AND 4000),
  suggestions jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(suggestions) = 'array' AND jsonb_array_length(suggestions) <= 5),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.assistant_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.assistant_profiles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.assistant_profiles TO authenticated;
GRANT ALL ON public.assistant_profiles TO service_role;

CREATE POLICY "public read booking assistant profile"
  ON public.assistant_profiles FOR SELECT TO anon USING (id = 'booking');
CREATE POLICY "authenticated read assistant profiles"
  ON public.assistant_profiles FOR SELECT TO authenticated
  USING (id = 'booking' OR private.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins manage assistant profiles"
  ON public.assistant_profiles FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin'))
  WITH CHECK (private.has_role(auth.uid(), 'admin'));

CREATE TRIGGER assistant_profiles_updated_at
  BEFORE UPDATE ON public.assistant_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.assistant_profiles (id, title, greeting, help_text, suggestions)
VALUES
  (
    'booking',
    'Assistant Mody',
    'Bonjour ! Je peux vous renseigner sur les tarifs mariage, baptême, studio et extérieur, les déplacements ou la réservation. Que souhaitez-vous savoir ?',
    'Je peux répondre aux questions sur les tarifs mariage et baptême, les séances studio et extérieur, les déplacements et la réservation. Pour une autre demande, contactez Mody sur WhatsApp : https://wa.me/212645914716.',
    '["Quels sont les tarifs pour une séance en studio ?", "Quelles sont les formules pour un mariage ?", "Comment réserver une séance photo ?"]'::jsonb
  ),
  (
    'admin',
    'Assistant Mody',
    'Bonjour Mody ! Je fonctionne sans IA externe ni crédits. Je peux résumer vos réservations, lister les dossiers et liens actifs, préparer des textes modèles, et guider le changement d’un statut avec confirmation.',
    'Je fonctionne sans IA externe ni crédits. Je peux exécuter des commandes simples et préparer des textes modèles :\n• « Résume les réservations »\n• « Liste les réservations nouvelles »\n• « Liste mes dossiers et les liens actifs »\n• « Change le statut de [nom complet] en confirmée »\n• « Rédige une publication mariage »\n• « Prépare une réponse WhatsApp pour [nom du client] »\nPour un changement de statut, je fournis une commande de confirmation à recopier avant toute modification.',
    '["Résume les réservations", "Liste les réservations nouvelles", "Liste mes dossiers et les liens actifs", "Rédige une publication mariage", "Prépare une réponse WhatsApp"]'::jsonb
  )
ON CONFLICT (id) DO NOTHING;
