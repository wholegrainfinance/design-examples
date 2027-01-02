#!/bin/sh
# Guard against committing client- or person-specific data.
#
# The forbidden terms live OUTSIDE the repository, one case-insensitive
# extended regex per line ('#' starts a comment), in
#   ${WG_DENYLIST:-$HOME/.config/wholegrain/denylist.txt}
# The list itself is never printed: a hit reports only file:line.
#
# Usage:
#   scripts/check-denylist.sh            scan every tracked text file
#   scripts/check-denylist.sh --staged   scan only lines added in the index
#
# Exit 0 = clean (or no list on this machine), 1 = hits found.
set -eu

LIST="${WG_DENYLIST:-$HOME/.config/wholegrain/denylist.txt}"

if [ ! -f "$LIST" ]; then
    echo "check-denylist: no denylist at $LIST -- skipping" >&2
    exit 0
fi

TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT INT TERM
grep -v '^[[:space:]]*#' "$LIST" | grep -v '^[[:space:]]*$' > "$TMP" || true

if [ ! -s "$TMP" ]; then
    echo "check-denylist: denylist is empty -- skipping" >&2
    exit 0
fi

cd "$(git rev-parse --show-toplevel)"

if [ "${1:-}" = "--staged" ]; then
    HITS=$(git diff --cached -U0 --no-color | awk -v pats="$TMP" '
        /^\+\+\+ / { f = substr($0, 7); next }
        /^@@ / {
            s = $3; sub(/^\+/, "", s); split(s, a, ","); n = a[1] - 1; next
        }
        /^\+/ { n++; print f ":" n ":" substr($0, 2); next }
        /^ / { n++ }
    ' | grep -i -E -f "$TMP" | cut -d: -f1,2 || true)
else
    HITS=$(git grep -I -n -i -E -f "$TMP" | cut -d: -f1,2 || true)
fi

if [ -n "$HITS" ]; then
    echo "check-denylist: forbidden terms found at:" >&2
    printf '%s\n' "$HITS" >&2
    exit 1
fi
echo "check-denylist: clean"
