# Portfolio

Site de Ouassim Ben Mosbah : Angular 22 avec rendu serveur (Node/Express), en français et en anglais.

## Structure

- `content/` : la seule source de vérité (profil, expériences, projets…), en JSON bilingue. Voir `content/README.md`.
- `src/app/content/` : lecture et types des données.
- `src/app/i18n/` : libellés d'interface FR/EN et gestion de la langue (`/fr/...`, `/en/...`).
- `src/app/layout/` : en-tête, pied de page, balises SEO (titre, description, `hreflang`, canonical).
- `src/app/pages/` : accueil, CV, projets, contact, page introuvable.
- `src/server.ts` : serveur Express. L'API de l'agent IA viendra ici.

Toutes les pages sont prérendues au build dans les deux langues : elles fonctionnent sans JavaScript.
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

## Déploiement

L'ancien workflow `deploy.yml` (FTP OVH, sur tag `v*`) ne correspond plus à ce build : ne pas pousser de tag
avant la mise en place du déploiement sur le VPS.
