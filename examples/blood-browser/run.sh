#!/bin/sh
# Checks five models of Blood Browser code with TLA-blood.
#
#   sh run.sh [-v] [CLONE]
#
#   -v      also print TLA-blood's full output, with the traces
#   CLONE   a local clone of blood-browser to read from, instead of GitHub
#
# Set TLA_BLOOD to use another program than ./tla-blood at the top of this repository.
set -eu

repo=context-dot-dev/blood-browser
commit=7de0bf2d81da4c5505af7010505c4ca4ab850599

verbose=no
if [ "${1:-}" = "-v" ]; then
    verbose=yes
    shift
fi
clone=${1:-}

here=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
tla=${TLA_BLOOD:-$here/../../tla-blood}
if ! [ -x "$tla" ]; then
    echo "can't find $tla. Build it first: blood build -o tla-blood" >&2
    exit 1
fi

tmp=$(mktemp -d)
trap 'rm -rf -- "${tmp:?}"' EXIT
trap 'exit 1' HUP INT TERM

# Puts one file of blood-browser, at the commit above, into the temporary folder.
fetch() {
    to=$tmp/$(basename -- "$1")
    if [ -n "$clone" ]; then
        git -C "$clone" show "$commit:$1" > "$to"
    else
        curl -fsSL --retry 3 -o "$to" "https://raw.githubusercontent.com/$repo/$commit/$1"
    fi
}

for file in app/pool app/pool_payload app/serve app/serve_pressure netio/h1 netio/dns; do
    fetch "pkg/$file.blood"
done

# A read buffer of 8 bytes instead of 262144 keeps the pool's states small. This is the only change to the code.
sed 's/let want:u64 = 262144$/let want:u64 = 8/' "$tmp/pool.blood" > "$tmp/small"
if cmp -s "$tmp/small" "$tmp/pool.blood"; then echo "can't find the read size in pool.blood" >&2; exit 1; fi
mv "$tmp/small" "$tmp/pool.blood"

bad=0

# check NAME STATUS RULE FILE...
# RULE is the rule that must break, or "-" when the model must pass.
check() {
    name=$1 want=$2 rule=$3
    shift 3
    got=0
    "$tla" "$@" > "$tmp/out" 2>&1 || got=$?
    verdict=ok
    if [ "$got" != "$want" ]; then verdict=DIFFERENT; fi
    if [ "$rule" = "-" ]; then line="PASS  "; else line="FAIL  $rule() returned false"; fi
    if ! grep -qF "$line" "$tmp/out"; then verdict=DIFFERENT; fi
    printf '%-7s expected %-2s  actual %-2s  %-9s  %s\n' "$name" "$want" "$got" "$verdict" "$(grep -E '^(PASS|FAIL|STOPPED)' "$tmp/out" || true)"
    if [ "$verdict" != ok ]; then bad=1; fi
    if [ "$verdict" != ok ] || [ "$verbose" = yes ]; then
        echo
        cat "$tmp/out"
        echo
    fi
}

check pool 12 one_result_per_job "$tmp/pool.blood" "$tmp/pool_payload.blood" "$tmp/serve_pressure.blood" "$here/pool_model.blood"
check chunks 12 nothing_adds_up "$tmp/h1.blood" "$here/chunks_model.blood"
check dns 12 truncated_is_not_an_answer "$here/bytes.blood" "$tmp/dns.blood" "$here/dns_model.blood"
check many 12 no_result_is_thrown_away "$here/many_model.blood"
check queue 0 - "$tmp/serve.blood" "$tmp/pool_payload.blood" "$tmp/serve_pressure.blood" "$here/queue_model.blood"

exit "$bad"
