# Déploiement sur le VPS

Le site tourne sur le VPS (Ubuntu, Caddy déjà installé) comme service systemd utilisateur
`portfolio`, sur `127.0.0.1:4100`. Caddy reçoit `ouassim.benmosbah.fr` et lui transmet les requêtes.
Les autres sites du VPS (coteradar) ne sont pas touchés.

```
~/portfolio/
  releases/<date>-<commit>/   les 5 dernières versions
  current -> releases/…       la version en ligne
  shared/.env                 ANTHROPIC_API_KEY (écrit par le workflow, droits 600)
```

## Mise en place (une seule fois)

1. **Préparer le VPS**, depuis ton ordinateur :
   ```bash
   ssh -t coteradar 'bash -s' < deploy/vps-setup.sh
   ```
   Le script crée les dossiers et le service, puis ajoute le bloc Caddy. Il valide toute la
   config Caddy avant de la recharger, et remet la sauvegarde si quelque chose cloche.

2. **Créer une clé SSH réservée au déploiement**, sur ton ordinateur :
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/portfolio_deploy -N "" -C "github-deploy-portfolio"
   ssh-copy-id -i ~/.ssh/portfolio_deploy.pub coteradar
   ```

3. **Ajouter les secrets GitHub** (Settings › Secrets and variables › Actions), ou avec `gh` :
   ```bash
   gh secret set VPS_HOST --body "141.94.244.108"
   gh secret set VPS_USER --body "ubuntu"
   gh secret set VPS_SSH_KEY < ~/.ssh/portfolio_deploy
   ssh-keyscan -t ed25519 141.94.244.108 | gh secret set VPS_KNOWN_HOSTS
   ```
   `ANTHROPIC_API_KEY` est déjà là.

4. **Déployer** : onglet Actions › *Deploy to VPS* › *Run workflow*, ou pousser un tag `v*`.
   Le workflow teste, build, envoie la version, redémarre le service et vérifie qu'il répond.
   S'il ne répond pas, il remet la version précédente.

5. **Tester avant de changer le DNS** :
   ```bash
   curl -sk --resolve ouassim.benmosbah.fr:443:141.94.244.108 https://ouassim.benmosbah.fr/fr | head
   ```
   (Le certificat HTTPS n'existe qu'une fois le DNS pointé, d'où le `-k` ici.)

6. **Pointer le domaine** dans la zone DNS OVH de `benmosbah.fr` :
   - `ouassim` en `A` vers `141.94.244.108`
   - `ouassim` en `AAAA` vers `2001:41d0:305:2100::1:74ca`
   Supprime l'ancien enregistrement qui pointe vers l'hébergement OVH. Caddy obtient le
   certificat HTTPS tout seul dans les minutes qui suivent.

## Au quotidien

- Logs : `ssh coteradar 'journalctl --user -u portfolio -f'`
- Redémarrer : `ssh coteradar 'systemctl --user restart portfolio'`
- Revenir à une version : `ssh coteradar 'bash -s -- <release>' < deploy/remote-release.sh`
