#!/bin/sh
# Met en ligne les voix du quiz long dans atplab/calmos-voix (GitHub Pages), depuis le dossier $1 (un sous-dossier par voix).
# Une voix déjà vérifiée à l'écoute (quiz/<voix>/verif.json dans calmos-voix) n'est jamais remplacée par une copie non vérifiée.
# voix.json (annonce.py) n'annonce une voix que si elle est complète ET vérifiée. Jeton : $T (OTA_JETON).
set -e
[ -n "$T" ] || { echo "::error::Secret OTA_JETON manquant"; exit 1; }
SRC=$(cd "$1" && pwd); ICI=$(cd "$(dirname "$0")" && pwd)
for essai in 1 2 3; do
  W=$(mktemp -d)
  git clone -q --depth 1 "https://x-access-token:${T}@github.com/atplab/calmos-voix.git" "$W"
  mkdir -p "$W/quiz"
  for d in "$SRC"/*/; do
    v=$(basename "$d")
    [ -f "$d/index.json" ] || continue
    if [ -f "$W/quiz/$v/verif.json" ]; then echo "$v déjà vérifiée : gardée telle quelle"; continue; fi
    rm -rf "$W/quiz/$v"; cp -r "$d" "$W/quiz/$v"; find "$W/quiz/$v" -name "_*" -delete
  done
  python3 "$ICI/annonce.py" "$W/quiz"
  cd "$W"; touch .nojekyll
  git add -A
  git -c user.name=calmos -c user.email=github-actions@users.noreply.github.com commit -qm "voix du quiz" || { echo "rien de neuf"; exit 0; }
  git push -q origin HEAD:main && { du -sh quiz; exit 0; }
  cd /; echo "calmos-voix a changé pendant la mise en ligne, nouvel essai"
done
exit 1
