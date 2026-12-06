#!/usr/bin/env bash
# Gera a versão web e publica na branch gh-pages (GitHub Pages).
set -euo pipefail
cd "$(dirname "$0")/.."
npx expo export --platform web
cp dist/index.html dist/404.html   # links diretos (ex.: /nerd-out/temas) também abrem o app
touch dist/.nojekyll               # sem isso o GitHub ignora a pasta _expo
TMP=$(mktemp -d)
cp -r dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="Nerd Out" -c user.email="noreply@users.noreply.github.com" commit -q -m "Publica o site"
git push -f "$(git -C "$OLDPWD" remote get-url origin)" gh-pages
echo "Publicado em https://calisants.github.io/nerd-out/"
