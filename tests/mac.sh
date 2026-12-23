#!/bin/bash
# Installs this checkout into the real Übersicht on a real Mac and checks what it shows.
# Made for a throwaway CI machine: it overwrites the installed widget and its recorded hours.
[ "$CI" = true ] || { echo "Only for CI: this deletes recorded hours."; exit 1; }
set -eu
widgets="$HOME/Library/Application Support/Übersicht/widgets"; w="$widgets/laptop-hours.widget"
data="$HOME/Library/Application Support/Laptop Hours"; mkdir -p shots
fail() { echo "FAIL: $1"; screencapture -x shots/fail.png || true; exit 1; }
until_ok() { local n=$1; shift; for _ in $(seq "$n"); do "$@" && return 0; sleep 1; done; return 1; }
page() { "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-first-run --user-data-dir="$(mktemp -d)" --virtual-time-budget=20000 --dump-dom "http://127.0.0.1:41416/1" 2>/dev/null; }

echo "macOS $(sw_vers -productVersion)"
idle=$(ioreg -c IOHIDSystem | awk '/"HIDIdleTime"/ { print $NF / 1000000000; exit }')
echo "idle: $idle"; [ -n "$idle" ] || fail "ioreg gives no HIDIdleTime"

ls -d /Applications/*bersicht.app >/dev/null 2>&1 || brew install --quiet --cask ubersicht
# There is no one here to confirm the "downloaded from the internet" dialog.
xattr -dr com.apple.quarantine /Applications/*bersicht.app
mkdir -p "$w/lib" "$data"
cp laptop-hours.widget/*.jsx "$w/"; cp laptop-hours.widget/lib/settings.js "$w/lib/"
# Nobody types on this machine, so do not count it as away. Updates stay off: this checkout is under test.
sed -i '' -e 's/AWAY_AFTER = 5/AWAY_AFTER = 100000/' -e 's/AUTO_UPDATE = true/AUTO_UPDATE = false/' "$w/lib/settings.js"
python3 tests/sample.py > "$data/minutes.txt"
open /Applications/*bersicht.app
until_ok 60 curl -sf -o /dev/null http://127.0.0.1:41416/ || fail "Übersicht does not start"

counted() { [ "$(tail -n 1 "$data/minutes.txt" | cut -d ' ' -f 1)" -ge $(( $(date +%s) / 60 - 1 )) ]; }
until_ok 60 counted || fail "the current minute is not recorded"
echo "recorded: $(tail -n 1 "$data/minutes.txt"), now $(date '+%Y-%m-%d %H:%M')"

page > shots/page.html || true
for text in "last 7 days" "longest stretch" "started today" "#ffd166"; do grep -q "$text" shots/page.html || fail "page misses: $text"; done
screencapture -x shots/desktop.png || echo "no screenshot"

# A broken index.jsx must be repaired by update.jsx, with the version from the release branch.
if curl -fsSL -o shots/release.jsx https://raw.githubusercontent.com/Mortify4315/laptop-hours-widget/release/laptop-hours.widget/index.jsx; then
  echo 'export const render = ( => broken' > "$w/index.jsx"
  sed -i '' 's/AUTO_UPDATE = false/AUTO_UPDATE = true/' "$w/lib/settings.js"
  pkill -f bersicht || true; sleep 3; open /Applications/*bersicht.app
  until_ok 60 cmp -s shots/release.jsx "$w/index.jsx" || fail "the updater did not repair index.jsx"
  sleep 5; page > shots/repaired.html || true
  grep -q "last 7 days" shots/repaired.html || fail "the repaired widget does not show"
  grep -q "AWAY_AFTER = 100000" "$w/lib/settings.js" || fail "the update changed the settings"
  echo "repair: ok"
fi
echo "ALL OK"
