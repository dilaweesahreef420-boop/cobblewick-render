#!/bin/bash
# usage: GH_TOKEN=xxxx ./push_render.sh   (repo: dilaweesahreef420-boop/3qgtg, pushes v9 to main; old main is kept on branch v7-backup)
set -e
REPO=${REPO:-dilaweesahreef420-boop/3qgtg}; : "${GH_TOKEN:?set GH_TOKEN}"
cd "$(dirname "$0")"; rm -rf .git; git init -q -b main; git config user.email "studio@local"; git config user.name "studio"
git remote add origin "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"
if git ls-remote --exit-code --heads origin main >/dev/null 2>&1; then git fetch -q origin main; git push -q origin FETCH_HEAD:refs/heads/v7-backup 2>/dev/null || true; fi
git add -A; git commit -q -m "studio v9 + squarewheel"; git push -q -f origin main; echo "pushed -> render workflow starts (Actions tab / gh run list)"
