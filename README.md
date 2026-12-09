# Portfolio

Site de Ouassim Ben Mosbah : Angular 22 avec rendu serveur (Node/Express), en français et en anglais.

## Structure

- `content/` : la seule source de vérité (profil, expériences, projets…), en JSON bilingue. Voir `content/README.md`.
- `src/app/content/` : lecture et types des données.
- `src/app/i18n/` : libellés d'interface FR/EN et gestion de la langue (`/fr/...`, `/en/...`).
- `src/app/layout/` : en-tête, pied de page, balises SEO (titre, description, `hreflang`, canonical).
- `src/app/pages/` : accueil, CV, projets, contact, page introuvable.
- `src/app/chat/` : le prompt (construit depuis `content/`, identique côté serveur et dans « Voir le prompt »), le découpage des réponses en cartes, le service de conversation.
- `src/server.ts` et `src/server/` : serveur Express et API `POST /api/chat` (Claude en streaming, validation, limites).

L'accueil est rendu à chaque requête (il lit `?profil=`), les autres pages sont prérendues au build. Tout fonctionne sans JavaScript, sauf la conversation.
Le formulaire de contact est un simple `POST` HTML vers Formcarry.

## Commandes

```bash
npm install
npm start                  # dev sur http://localhost:4200
npm run test:ci            # tests (Vitest)
npm run build              # build + prérendu dans dist/portfolio
npm run serve:ssr          # sert le build sur http://localhost:4000
npm run validate:content   # valide content/*.json (pip install jsonschema)
```

Les hôtes acceptés par le serveur sont listés dans `angular.json` (`security.allowedHosts`).

## Variables d'environnement (serveur)

| Variable | Rôle | Défaut |
|---|---|---|
| `ANTHROPIC_API_KEY` | Clé de l'API Claude. Sans elle, `/api/chat` répond 503 et la page le dit. | aucune |
| `CHAT_MODEL` | Modèle utilisé | `claude-opus-5-5` |
| `CHAT_LIMIT_PER_IP` | Questions par visiteur toutes les 10 minutes | 15 |
| `CHAT_LIMIT_PER_DAY` | Questions par jour pour tout le site (plafond de dépense) | 400 |
| `PORT` | Port du serveur | 4000 |

## Déploiement

L'ancien workflow `deploy.yml` (FTP OVH, sur tag `v*`) ne correspond plus à ce build : ne pas pousser de tag
avant la mise en place du déploiement sur le VPS.
