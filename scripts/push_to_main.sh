#!/usr/bin/env bash
# Push a scheduled job's data commit to main with its required statuses on it.
#
# main requires the `docs-sync` and `merge-integrity` checks. docs-sync.yml only
# runs on pull requests, and a push made with the job's token starts no workflow
# (merge-integrity.yml included), so a job's plain `git push` to main is rejected
# (GH013). This runs both checkers on the job's own commit, records each verdict
# as a commit status of the same name, and only then pushes that commit to main.
# A data commit that either checker would fail is never pushed.
#
# Usage: scripts/push_to_main.sh NAME
#   NAME     names the scratch branch bot/NAME the commit is staged on, so the
#            status can be attached before main sees it.
# Needs GH_TOKEN (the job's token, with `statuses: write` and `contents: write`)
# and the commit to push at HEAD, one commit on top of the checked-out
# $GITHUB_SHA. Exits 0 when there is nothing new to push.
#
# DOCS_SYNC_CMD and MERGE_INTEGRITY_CMD override the checker commands (tests only).
set -euo pipefail

name="${1:?usage: push_to_main.sh NAME}"
target="${GITHUB_REF_NAME:-main}"
scratch="bot/${name}"
start="${GITHUB_SHA:?GITHUB_SHA is not set}"
check_cmd="${DOCS_SYNC_CMD:-python3 tools/check_docs_sync.py}"
integrity_cmd="${MERGE_INTEGRITY_CMD:-python3 tools/check_merge_integrity.py}"
run_url="${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is not set}/actions/runs/${GITHUB_RUN_ID:-0}"

data_commit="$(git rev-parse HEAD)"
if [ "$data_commit" = "$(git rev-parse "$start")" ]; then
  echo "Nothing new to push."
  exit 0
fi

drop_scratch() {
  git push --quiet origin --delete "$scratch" 2>/dev/null || true
}

# post_status CONTEXT EXIT: record CONTEXT's verdict on $sha (EXIT 0 is success).
post_status() {
  local state=failure verdict=failed
  if [ "$2" = 0 ]; then state=success verdict=passed; fi
  local description="$1 $verdict on this ${GITHUB_WORKFLOW:-scheduled} commit"
  gh api --silent -X POST "repos/$GITHUB_REPOSITORY/statuses/$sha" \
    -f state="$state" -f context="$1" \
    -f description="${description:0:140}" -f target_url="$run_url"
}

for attempt in 1 2 3; do
  git fetch --quiet origin "$target"
  tip="$(git rev-parse "origin/$target")"

  # Replay the data commit on the current tip of main.
  git checkout --quiet --detach "$tip"
  if ! git cherry-pick --keep-redundant-commits "$data_commit" >/dev/null; then
    git cherry-pick --abort || true
    echo "::error::The data commit conflicts with $target; not pushed." >&2
    exit 1
  fi
  if git diff --quiet "$tip" HEAD; then
    echo "$target already has this data."
    exit 0
  fi
  sha="$(git rev-parse HEAD)"

  # The status can only be set on a commit GitHub already has.
  git push --quiet --force origin "HEAD:refs/heads/$scratch"
  docs=0
  $check_cmd --base "$tip" --head "$sha" || docs=1
  post_status docs-sync "$docs"
  integrity=0
  $integrity_cmd || integrity=1  # checks the checkout, which is $sha
  post_status merge-integrity "$integrity"
  if [ "$docs" != 0 ] || [ "$integrity" != 0 ]; then
    drop_scratch
    failed=""
    [ "$docs" = 0 ] || failed="docs-sync"
    [ "$integrity" = 0 ] || failed="${failed:+$failed and }merge-integrity"
    echo "::error::$failed failed on the data commit; not pushed to $target." >&2
    exit 1
  fi

  if git push --quiet origin "HEAD:$target"; then
    drop_scratch
    echo "Pushed $sha to $target (attempt $attempt)."
    exit 0
  fi
  echo "$target moved or rejected the push; retrying."
done

drop_scratch
echo "::error::Could not push the data commit to $target after 3 attempts." >&2
exit 1
