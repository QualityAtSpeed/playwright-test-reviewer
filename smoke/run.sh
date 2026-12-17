#!/usr/bin/env bash
# Smoke test of the reviewer: one quick review of the example spec on Sonnet, checked against smoke/expectations.json.
# Tests the working copy of this repo (--plugin-dir), not an installed version of the plugin.
#
#   bash smoke/run.sh                 review, save the report in smoke/out/, check it
#   bash smoke/run.sh <report.md>     only check an existing report
#
# Exit code: 0 pass (warnings allowed), 1 the report misses the bar, 2 the review itself failed.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
smoke="$root/smoke"

if [ $# -ge 1 ]; then
    exec node "$smoke/check-report.mjs" "$1"
fi

command -v claude >/dev/null || { echo "smoke: the claude CLI is not on PATH" >&2; exit 2; }
mkdir -p "$smoke/out"
report="$smoke/out/$(date +%Y-%m-%d-%H%M%S)-$$-todos.md"

echo "smoke: reviewing examples/todo-app/tests/e2e/todos.spec.js on sonnet (about a minute)..."
# --setting-sources project: leave out the user settings, so an installed copy of the plugin doesn't load next to
# the working copy. Read-only tools only: the reviewer never changes a file.
start=$(date +%s)
if ! (cd "$root/examples/todo-app" && claude -p \
        --model sonnet \
        --plugin-dir "$root" \
        --agent playwright-test-reviewer:playwright-test-reviewer \
        --setting-sources project \
        --no-session-persistence \
        --allowedTools "Read,Grep,Glob,Bash(ls:*),Bash(grep:*),Bash(find:*),Bash(wc:*),Bash(cat:*),Bash(sed:*)" \
        -- \
        "Review tests/e2e/todos.spec.js. This folder is the repo root; the app source is in src/. There is no project file, so use your defaults. Do a normal review (one run), including intent and coverage. Return the complete report and nothing else." \
        < /dev/null > "$report"); then
    echo "smoke: the review failed, see $report" >&2
    exit 2
fi
echo "smoke: review done in $(( $(date +%s) - start ))s, report in ${report#$root/}"
echo
node "$smoke/check-report.mjs" "$report"
