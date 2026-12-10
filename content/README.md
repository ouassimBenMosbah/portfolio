# Contenu du portfolio (source unique)

Ces fichiers JSON sont la **seule source de vérité** du nouveau portfolio. Ils alimenteront :
le site (FR/EN), l'agent conversationnel, le CV généré pour une offre, `llms.txt` et le serveur MCP.

| Fichier | Contenu |
|---|---|
| `profile.json` | Identité, accroche, contact, réseaux, langues, atouts, centres d'intérêt |
| `experiences.json` | Expériences pro (missions, technos) |
| `education.json` | Diplômes |
| `projects.json` | Projets (remplace le service `ProjectsFetcherService` codé en dur) |
| `skills.json` | Compétences groupées |
| `opinions.json` | Opinions tech de Ouassim, que l'agent cite sans jamais inventer |
| `personas.json` | Profils de visiteurs (recruteur, CTO, dev, client) et adaptation de l'agent |

Chaque texte affiché est un objet `{ "fr": "...", "en": "..." }`. Une valeur `null` signifie « info manquante » :
le site et l'agent doivent l'ignorer, jamais l'inventer.

Validation : `pip install jsonschema && python3 scripts/validate_content.py` (schémas dans `schema/`).

## Sources extraites
- `public/assets/images/resume_ouassim.pdf` (CV)
- `projects-fetcher.service.ts` (3 projets), `home-route.component.html` (accroche),
  `contact-information.component.html` (email, téléphone)

## À compléter ou valider par Ouassim
1. **Traductions anglaises** : toutes rédigées par Claude, à relire.
2. **Opinions tech** (`opinions.json`) : 6 questions sans réponse. C'est ce qui rendra l'agent intéressant.
3. **Réalisations chiffrées** (`experiences[].achievements`) : vides. Ex. gains de perf, taille d'équipe, produits livrés.
4. **Perfect Memory / Cellance** : type de contrat, URL, une phrase sur ce que fait l'entreprise et le produit.
5. **Disponibilité et modes de travail** (`profile.availability`, `profile.workModes`) : CDI, freelance, remote ?
6. **Niveaux de compétence** (`skills[].level`) et années de début : inconnus, sauf Angular/TS/RxJS (2018, déduit du CV).
7. **Années des projets** (`projects[].year`).
8. **CV PDF anglais** (`profile.resumePdf.en`) : inexistant. Il pourra être généré depuis ces données.
9. **Téléphone** : il est public sur le site actuel. À confirmer s'il doit rester visible et être donné par l'agent.
10. **URL LinkedIn** : reconstruite à partir du pseudo du CV, à vérifier.
11. **Personas** : proposition de départ, à valider (libellés, questions suggérées, ton).

## Décisions de conception (validées par Ouassim le 7 décembre 2026)
- **Voix** : l'IA parle à la première personne, comme Ouassim (« je », jamais « il »). Une mention discrète indique que les réponses sont générées par une IA.
- **Changement de profil** : une animation courte (moins d'une seconde) donne l'impression que le site se reconstruit : chaque bloc apparaît en gris puis se dévoile, en cascade. Désactivée si l'utilisateur a demandé moins d'animations.
- **Fiche de poste** : on ne parle pas de « CV adapté à l'offre » (ça laisse croire que le CV est modifié). Le visiteur partage ses besoins, et le site met en avant les compétences et expériences pertinentes, sans rien inventer.
