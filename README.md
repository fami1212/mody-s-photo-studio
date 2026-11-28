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

L’assistant admin ne dépend d’aucun fournisseur IA ni de crédits. Il répond à des commandes prédéfinies : résumé des réservations, liste des demandes, dossiers et liens actifs, changement de statut après confirmation, et modèles de publications ou de réponses WhatsApp. Les textes sont des modèles à personnaliser, pas de la rédaction IA libre. L’application et Supabase doivent toutefois rester disponibles.

Le chatbot public répond sans appel à un fournisseur IA et sans quota de messages. Il renseigne les tarifs officiels, les déplacements et les moyens de réservation; il ne consulte pas l’agenda et ne confirme pas de créneau. Les questions hors de cette FAQ sont orientées vers WhatsApp. Les réponses sont prédéfinies et ne constituent pas une conversation IA libre.

## PWA et notifications admin

Le site public et l’espace admin sont installables comme application depuis un navigateur compatible. Le service worker met en cache les ressources statiques et une page hors connexion; il ne met pas en cache les pages admin, les galeries privées ni les API.

Les notifications Web Push sont réservées aux administrateurs et signalent les nouvelles demandes reçues par le formulaire ou le chatbot. L’administrateur doit se connecter, choisir **Activer les alertes** et autoriser les notifications dans son navigateur. Sur iPhone/iPad, ajoutez d’abord l’application à l’écran d’accueil; les notifications Web Push nécessitent iOS/iPadOS 16.4 ou ultérieur.

Pour activer les notifications :

1. Exécutez la migration `supabase/migrations/20261127162600_admin_web_push_subscriptions.sql` sur le projet Supabase.
2. Générez une paire VAPID avec `npx web-push generate-vapid-keys`.
3. Configurez dans Vercel, côté serveur, `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` et `WEB_PUSH_SUBJECT` (par exemple `mailto:admin@votre-domaine.ma`). Ajoutez aussi `SUPABASE_SERVICE_ROLE_KEY` côté serveur si elle n’est pas déjà configurée.
4. Configurez `VITE_WEB_PUSH_PUBLIC_KEY` avec la même valeur publique que `WEB_PUSH_PUBLIC_KEY`, puis redéployez.

La clé privée VAPID et la clé Supabase service role ne doivent jamais être exposées dans le navigateur ou préfixées par `VITE_`. Les notifications affichent un message générique sans nom ni téléphone du client; toucher la notification ouvre les réservations admin.
