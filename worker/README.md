# Backend sécurisé NEXUS AI

Ce dossier contient le moteur serveur destiné à Cloudflare Workers. Il garde la clé OpenAI hors du navigateur et du dépôt public.

## Configuration nécessaire

1. Créer un compte Cloudflare et un Worker nommé `nexus-ai-backend`.
2. Déployer ce dossier avec Wrangler ou connecter le dépôt à Cloudflare Workers.
3. Dans Worker → Settings → Variables and Secrets, ajouter ces deux secrets :
   - `OPENAI_API_KEY` : une clé API créée sur https://platform.openai.com/api-keys
   - `NEXUS_ACCESS_TOKEN` : un code privé aléatoire d'au moins 24 caractères, à conserver secret.
4. L'adresse du Worker sera de la forme `https://nexus-ai-backend.<ton-compte>.workers.dev`.
5. Dans les réglages NEXUS sur le téléphone, saisir cette adresse et le même code privé.

La clé API OpenAI est distincte d'un abonnement ChatGPT et son utilisation est facturée séparément. Ne jamais coller cette clé dans l'interface mobile, dans GitHub ou dans un message.

## Routes

- `GET /health` : vérification de disponibilité.
- `POST /api/chat` : reçoit l'historique de conversation et renvoie une réponse.
- Origine autorisée : `https://lartdusouvenirweb.github.io`.
- Authentification obligatoire par en-tête `X-Nexus-Token`.
- Les requêtes à l'API OpenAI utilisent `store: false`.

Le Worker ne contrôle pas encore Windows et ne réalise aucune automatisation locale.
