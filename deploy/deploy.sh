#!/usr/bin/env bash
# Deploy games.jorgecarbajal.dev. Run as jorgencarbajal; sudo's to `gamesite` internally.
#   /srv/games/deploy/deploy.sh
#
# Push from ~/projects/games first — this only pulls what's on origin/main.
# Same shape as the main site's deploy/deploy.sh; see that file for the longer
# explanation of each step.
set -euo pipefail

APP_DIR=/srv/games
SVC_USER=gamesite
SERVICE=games
PORT=3002

echo "==> Pulling"
sudo -u "$SVC_USER" -H git -C "$APP_DIR" pull

# Reinstall only when the pull changed the lockfile (npm stamps
# node_modules/.package-lock.json at install time). npm ci, not npm install,
# so a deploy never rewrites the lockfile.
if [ "$APP_DIR/package-lock.json" -nt "$APP_DIR/node_modules/.package-lock.json" ]; then
  echo "==> Installing dependencies"
  sudo -u "$SVC_USER" -H bash -c "cd $APP_DIR && npm ci"
else
  echo "==> Dependencies unchanged, skipping install"
fi

# `next start` serves the prebuilt .next directory, so a restart without a
# build changes nothing.
echo "==> Building"
sudo -u "$SVC_USER" -H bash -c "cd $APP_DIR && npm run build"

echo "==> Restarting"
sudo systemctl restart "$SERVICE"
sleep 2
systemctl show "$SERVICE" -p User -p WorkingDirectory -p MainPID
curl -sI "http://127.0.0.1:$PORT" | head -1
