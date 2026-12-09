#!/usr/bin/env bash
# One-time VPS setup for the portfolio. Run from your computer:
#   ssh -t coteradar 'bash -s' < deploy/vps-setup.sh
# Safe to run again. Does not touch other sites (coteradar): it only adds one Caddy block,
# validates the whole Caddy config before reloading, and restores the backup on failure.
set -euo pipefail

DOMAIN="ouassim.benmosbah.fr"
PORT=4100
APP_DIR="$HOME/portfolio"
CADDYFILE="/etc/caddy/Caddyfile"

echo "== Checks"
NODE_BIN="$(command -v node || true)"
[ -n "$NODE_BIN" ] || { echo "node not found"; exit 1; }
echo "node: $NODE_BIN ($("$NODE_BIN" --version))"
if ss -tln | grep -q "127.0.0.1:$PORT "; then
  if ! systemctl --user is-active --quiet portfolio 2>/dev/null; then
    echo "Port $PORT is already used by something else. Pick another PORT in this script and in deploy.yml."; exit 1
  fi
fi

echo "== Folders"
mkdir -p "$APP_DIR/releases" "$APP_DIR/shared"
touch "$APP_DIR/shared/.env" && chmod 600 "$APP_DIR/shared/.env"

echo "== systemd user service"
# Lets the user service run without an open SSH session and start at boot.
sudo loginctl enable-linger "$USER"
mkdir -p "$HOME/.config/systemd/user"
cat > "$HOME/.config/systemd/user/portfolio.service" <<UNIT
[Unit]
Description=Portfolio (Angular SSR + chat API)
After=network-online.target

[Service]
WorkingDirectory=$APP_DIR/current
ExecStart=$NODE_BIN server/server.mjs
Environment=NODE_ENV=production
Environment=PORT=$PORT
EnvironmentFile=$APP_DIR/shared/.env
Restart=on-failure
RestartSec=3

[Install]
WantedBy=default.target
UNIT
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
systemctl --user daemon-reload
systemctl --user enable portfolio >/dev/null
echo "service installed (starts after the first deploy)"

echo "== Caddy"
if sudo grep -q "^$DOMAIN" "$CADDYFILE"; then
  echo "block for $DOMAIN already present, unchanged"
else
  BACKUP="$CADDYFILE.bak-$(date +%Y%m%d%H%M%S)"
  sudo cp "$CADDYFILE" "$BACKUP"
  sudo tee -a "$CADDYFILE" >/dev/null <<CADDY

$DOMAIN {
	encode zstd gzip
	reverse_proxy 127.0.0.1:$PORT
}
CADDY
  if sudo caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
    sudo systemctl reload caddy
    echo "block added, Caddy reloaded (backup: $BACKUP)"
  else
    sudo cp "$BACKUP" "$CADDYFILE"
    echo "Caddy config invalid after the change: restored $BACKUP, nothing reloaded"; exit 1
  fi
fi

echo "== Done. Next: run the Deploy workflow on GitHub."
