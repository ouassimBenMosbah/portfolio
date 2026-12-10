#!/usr/bin/env bash
# Runs on the VPS during a deploy: switch to the new release, restart, check, roll back on failure.
# Usage: remote-release.sh <release-name>
set -euo pipefail
REL="$1"
APP_DIR="$HOME/portfolio"
PORT=4100
export XDG_RUNTIME_DIR="/run/user/$(id -u)"

cd "$APP_DIR"
[ -d "releases/$REL" ] || { echo "missing release $REL"; exit 1; }
PREVIOUS="$(readlink current 2>/dev/null || true)"

ln -sfn "releases/$REL" current.tmp && mv -Tf current.tmp current
systemctl --user restart portfolio

for _ in $(seq 1 20); do
  # Host header: the server only answers the hosts listed in angular.json (allowedHosts).
  if curl -fs -o /dev/null -H "Host: ouassim.benmosbah.fr" "http://127.0.0.1:$PORT/fr"; then
    echo "release $REL is live"
    ls -1dt releases/* | tail -n +6 | xargs -r rm -rf   # keep the 5 latest
    exit 0
  fi
  sleep 1
done

echo "health check failed for $REL"
journalctl --user -u portfolio -n 30 --no-pager || true
if [ -n "$PREVIOUS" ]; then
  ln -sfn "$PREVIOUS" current.tmp && mv -Tf current.tmp current
  systemctl --user restart portfolio
  echo "rolled back to $PREVIOUS"
fi
exit 1
