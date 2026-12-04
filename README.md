# Mody's Photo Studio

je veux creer une application moderne pour un ami photographe il s'appelle Mody creons la etape par etape

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ca95aa2b-144a-4428-87e1-2cb09b12a49c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Déploiement sur Vercel

Le build Nitro utilise le preset Vercel et génère la sortie compatible Build Output API avec `npm run build`. Dans Vercel, choisissez le framework **Other**, utilisez `npm run build` comme commande de build, laissez le répertoire de sortie vide et n’ajoutez pas de réécriture générale vers `/`.

Configurez les variables suivantes dans les paramètres Vercel, pour chaque environnement utilisé :

- `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` pour le client navigateur.
- `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY` pour les fonctions serveur.
- `SUPABASE_SERVICE_ROLE_KEY` côté serveur uniquement, pour les opérations privées. Ne préfixez jamais cette clé avec `VITE_`.
- Les assistants IA appellent la fonction Supabase `ai-chat`. Sur Lovable Cloud, demandez au chat du projet de déployer cette fonction depuis `supabase/functions/ai-chat/index.ts`; le déploiement CLI peut être refusé pour manque de droits sur le projet géré. La clé `LOVABLE_API_KEY` est gérée par Lovable et reste dans l’environnement de la fonction, sans être copiée dans Vercel ou `.env`.

Les assistants public et admin utilisent l’IA Lovable depuis cette fonction. L’assistant public consulte les shootings publiés et les créneaux réservés dans Supabase; l’assistant admin utilise des statistiques à jour sur les réservations, dossiers et shootings. Les recherches nominatives et actions sensibles restent traitées par le serveur; les noms et téléphones des clients ne sont pas transmis au modèle. La fonction vérifie elle-même le rôle administrateur pour les requêtes privées. Exécutez `supabase/migrations/20261204130000_assistant_profiles.sql` pour les messages d’accueil et suggestions de l’assistant public.

## PWA et réservations

Le site public et l’espace admin sont installables comme application depuis un navigateur compatible. Le service worker met en cache les ressources statiques et une page hors connexion; il ne met pas en cache les pages admin, les galeries privées ni les API. Le sitemap public est servi à `/sitemap.xml` et contient les shootings publiés.

Le nombre de nouvelles réservations apparaît sous forme de badge dans la navigation admin et sur le tableau de bord. Le calendrier indique les jours ayant déjà des réservations, mais seul un créneau horaire déjà pris est refusé. Exécutez `supabase/migrations/20261204152100_slot_specific_booking_availability.sql` sur Supabase pour appliquer cette règle.
