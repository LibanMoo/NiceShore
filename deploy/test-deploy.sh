#!/usr/bin/env bash
# Tests deploy.sh without a real server: systemctl, curl and the migrate tool
# are replaced by small fakes in a temporary folder. Run by CI on every push.
#
#   bash deploy/test-deploy.sh
set -euo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT

export BASE="$T/opt" ENV_FILE="$T/api.env" SERVICE=test-api HEALTH_URL=http://fake/ KEEP_RELEASES=2
WEB="$T/www"
mkdir -p "$BASE/releases" "$WEB/.well-known" "$T/fakebin"
echo "DB_NAME=test" >"$ENV_FILE"
echo "lets-encrypt-token" >"$WEB/.well-known/token"
echo "left over from before" >"$WEB/stale.html"

# --- fakes -------------------------------------------------------------------
cat >"$T/fakebin/sudo" <<'EOF'
#!/usr/bin/env bash
[ "$1" = -n ] && shift
exec "$@"
EOF
cat >"$T/fakebin/systemctl" <<EOF
#!/usr/bin/env bash
echo "\$*" >>"$T/systemctl.log"
EOF
# "Healthy" when the live release contains a HEALTHY file.
cat >"$T/fakebin/curl" <<EOF
#!/usr/bin/env bash
[ -f "$BASE/current/HEALTHY" ]
EOF
printf '#!/usr/bin/env bash\n' >"$T/fakebin/sleep" # don't really wait 20 s
if ! command -v rsync >/dev/null; then
	# Minimal stand-in for machines without rsync (CI has the real one).
	cat >"$T/fakebin/rsync" <<'EOF'
#!/usr/bin/env bash
src=${@: -2:1} dst=${@: -1}
find "$dst" -mindepth 1 -maxdepth 1 ! -name .user.ini ! -name .well-known ! -name .htaccess -exec rm -rf {} +
cp -r "$src". "$dst"
EOF
fi
chmod +x "$T"/fakebin/*
export PATH="$T/fakebin:$PATH"

# make_release <name> <healthy|broken> <migrate-ok|migrate-fails>
make_release() {
	local d="$BASE/releases/$1"
	mkdir -p "$d/bin" "$d/web"
	printf '#!/usr/bin/env bash\n' >"$d/bin/niceshore-server"
	if [ "$3" = migrate-ok ]; then
		printf '#!/usr/bin/env bash\ntest -r .env && echo "%s" >>"%s/migrate.log"\n' "$1" "$T" >"$d/bin/niceshore-migrate"
	else
		printf '#!/usr/bin/env bash\necho "migration failed" >&2\nexit 1\n' >"$d/bin/niceshore-migrate"
	fi
	chmod +x "$d"/bin/*
	echo "<h1>$1</h1>" >"$d/web/index.html"
	# Same size and same timestamp in every release, like a real Vite build can be:
	# the deploy must still notice the content changed.
	touch -d '2026-01-01 00:00:00' "$d/web/index.html"
	if [ "$2" = healthy ]; then touch "$d/HEALTHY"; fi
}

deploy() { bash "$HERE/deploy.sh" "$BASE/releases/$1" "$WEB" >"$T/out.log" 2>&1; }

PASS=0
check() { # check <description> <command...>
	local what=$1
	shift
	if "$@"; then
		PASS=$((PASS + 1))
		echo "  ok   $what"
	else
		echo "  FAIL $what"
		echo "---- deploy output ----"
		cat "$T/out.log"
		exit 1
	fi
}
fails() { ! "$@"; }
live() { basename "$(readlink -f "$BASE/current")"; }
restarts() { grep -c restart "$T/systemctl.log" 2>/dev/null || echo 0; }

echo "1. First deploy"
make_release 20260101-000001-aaaaaaa healthy migrate-ok
check "deploy succeeds" deploy 20260101-000001-aaaaaaa
check "current points at the new release" [ "$(live)" = 20260101-000001-aaaaaaa ]
check "migrations ran with .env available" grep -q 20260101-000001-aaaaaaa "$T/migrate.log"
check "API was restarted" [ "$(restarts)" = 1 ]
check "web app published" grep -q 20260101-000001-aaaaaaa "$WEB/index.html"
check "old web files removed" [ ! -e "$WEB/stale.html" ]
check "Let's Encrypt folder kept" [ -f "$WEB/.well-known/token" ]

echo "2. Second, healthy deploy"
make_release 20260101-000002-bbbbbbb healthy migrate-ok
check "deploy succeeds" deploy 20260101-000002-bbbbbbb
check "current points at release 2" [ "$(live)" = 20260101-000002-bbbbbbb ]
check "web app updated to release 2" grep -q 20260101-000002-bbbbbbb "$WEB/index.html"

echo "3. Broken release (API doesn't start)"
make_release 20260101-000003-ccccccc broken migrate-ok
check "deploy fails" fails deploy 20260101-000003-ccccccc
check "rolled back to release 2" [ "$(live)" = 20260101-000002-bbbbbbb ]
check "restarted again after rollback" [ "$(restarts)" = 4 ]
check "web app still release 2" grep -q 20260101-000002-bbbbbbb "$WEB/index.html"

echo "4. Migration fails"
make_release 20260101-000004-ddddddd healthy migrate-fails
check "deploy fails" fails deploy 20260101-000004-ddddddd
check "live release unchanged" [ "$(live)" = 20260101-000002-bbbbbbb ]
check "API not restarted" [ "$(restarts)" = 4 ]

echo "5. Old releases cleaned up"
make_release 20260101-000005-eeeeeee healthy migrate-ok
check "deploy succeeds" deploy 20260101-000005-eeeeeee
check "only the newest $KEEP_RELEASES releases kept" \
	[ "$(cd "$BASE/releases" && echo *)" = "20260101-000004-ddddddd 20260101-000005-eeeeeee" ]

echo
echo "All $PASS checks passed."