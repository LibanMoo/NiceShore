#!/usr/bin/env bash
# Runs ON THE SERVER as the "deploy" user, started by .github/workflows/deploy.yml.
#
#   deploy.sh <release-dir> <web-root>
#
# 1. run database migrations      (stops here if they fail: nothing changes)
# 2. point /opt/niceshore/current at the new release and restart the API
# 3. check the API answers        (if not: switch back to the old release)
# 4. copy the web app into the aaPanel site folder
# 5. delete old releases, keeping the newest $KEEP_RELEASES
set -euo pipefail

RELEASE_DIR=${1:?usage: deploy.sh <release-dir> <web-root>}
WEB_ROOT=${2:?usage: deploy.sh <release-dir> <web-root>}

# Overridable so the script can be tested away from the real server.
BASE=${BASE:-/opt/niceshore}
ENV_FILE=${ENV_FILE:-/etc/niceshore/api.env}
SERVICE=${SERVICE:-niceshore-api}
HEALTH_URL=${HEALTH_URL:-http://127.0.0.1:8080/}
KEEP_RELEASES=${KEEP_RELEASES:-5}

CURRENT="$BASE/current"

log() { printf '\n==> %s\n' "$*"; }

[ -x "$RELEASE_DIR/bin/niceshore-server" ] || { echo "No server binary in $RELEASE_DIR" >&2; exit 1; }
[ -d "$WEB_ROOT" ] || { echo "Web root $WEB_ROOT does not exist" >&2; exit 1; }
[ -r "$ENV_FILE" ] || { echo "Cannot read $ENV_FILE" >&2; exit 1; }

# The server and the migrate tool both read .env from their working folder.
ln -sfn "$ENV_FILE" "$RELEASE_DIR/.env"

PREVIOUS=$(readlink -f "$CURRENT" 2>/dev/null || true)

switch_to() {
	ln -sfn "$1" "$BASE/current.tmp"
	mv -Tf "$BASE/current.tmp" "$CURRENT" # atomic: there is never a moment with no "current"
}

api_is_healthy() {
	for _ in $(seq 1 20); do
		if curl -fsS --max-time 2 "$HEALTH_URL" >/dev/null 2>&1; then
			return 0
		fi
		sleep 1
	done
	return 1
}

log "Running database migrations"
(cd "$RELEASE_DIR" && ./bin/niceshore-migrate)

log "Switching to $(basename "$RELEASE_DIR")"
switch_to "$RELEASE_DIR"
sudo -n systemctl restart "$SERVICE"

log "Checking the API answers at $HEALTH_URL"
if ! api_is_healthy; then
	echo "The new release did not start." >&2
	if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ] && [ "$PREVIOUS" != "$(readlink -f "$RELEASE_DIR")" ]; then
		echo "Rolling back to $(basename "$PREVIOUS")" >&2
		switch_to "$PREVIOUS"
		sudo -n systemctl restart "$SERVICE"
	fi
	echo "See the logs with: journalctl -u $SERVICE -n 100" >&2
	exit 1
fi

log "Publishing the web app to $WEB_ROOT"
# .user.ini and .well-known belong to aaPanel (PHP settings, Let's Encrypt): leave them alone.
# --checksum compares file contents: index.html is often the same size in every
# build, and size + time alone could make rsync skip the new one.
rsync -a --delete --checksum \
	--exclude='.user.ini' --exclude='.well-known' --exclude='.htaccess' \
	"$RELEASE_DIR/web/" "$WEB_ROOT/"

log "Removing old releases (keeping $KEEP_RELEASES)"
# Release folders are named <date>-<time>-<commit>, so sorting by name is newest-first.
ACTIVE=$(readlink -f "$CURRENT")
mapfile -t RELEASES < <(printf '%s\n' "$BASE"/releases/*/ | sort -r)
for old in "${RELEASES[@]:$KEEP_RELEASES}"; do
	old=${old%/}
	[ "$(readlink -f "$old")" = "$ACTIVE" ] && continue
	rm -rf -- "$old"
done

log "Deployed $(basename "$RELEASE_DIR")"