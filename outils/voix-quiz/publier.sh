#!/bin/sh
# Met en ligne les voix du quiz long dans atplab/calmos-voix (GitHub Pages), depuis le dossier $1 (un sous-dossier par voix).
# voix.json n'annonce une voix que si elle lit TOUTES les questions de sa langue (sinon le jeu n'aurait la voix que sur quelques questions).
# Un seul commit, remplacé à chaque fois. Jeton : $T (OTA_JETON, accès en écriture à calmos-voix).
set -e
[ -n "$T" ] || { echo "::error::Secret OTA_JETON manquant"; exit 1; }
SRC=$(cd "$1" && pwd); TX=$(cd "$(dirname "$0")" && pwd)/textes.json
W=$(mktemp -d); mkdir -p "$W/quiz"
cp -r "$SRC"/. "$W/quiz/"
cd "$W"
find quiz -name "_*" -delete
# sons en trop après le texte : coupés sans Azure (nettoie.py), liste des douteux dans quiz/<voix>/nettoie.json
command -v ffmpeg >/dev/null || sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1 || true
python3 -c "import numpy" 2>/dev/null || pip install -q numpy 2>/dev/null || pip install -q --break-system-packages numpy
for d in quiz/*/; do
  [ -f "$d/index.json" ] || continue
  case "$(basename "$d")" in en*) L=en ;; *) L=fr ;; esac
  python3 "$(dirname "$TX")/nettoie.py" "$d" $L || echo "::warning::nettoyage raté pour $d"
done
python3 - "$TX" <<'PY'
import json, os, sys
T = json.load(open(sys.argv[1]))
lang = lambda v: "en" if v.startswith("en") else "fr"
v = sorted(d for d in os.listdir("quiz") if os.path.exists(f"quiz/{d}/index.json"))
n = {d: len(json.load(open(f"quiz/{d}/index.json"))) for d in v}
ok = [d for d in v if n[d] >= len(T[lang(d)])]
# o : octets des mp3 de chaque voix (taille affichée avant « Télécharger la voix »)
o = {d: sum(os.path.getsize(f"quiz/{d}/{f}") for f in os.listdir(f"quiz/{d}") if f.endswith(".mp3")) for d in v}
json.dump({"voix": ok, "n": n, "o": o}, open("quiz/voix.json", "w"))
print("voix.json :", open("quiz/voix.json").read())
PY
touch .nojekyll
printf '# calmos-voix\nFichiers de voix du quiz de Calmos (Qui veut gagner des bulles ?), lus par l%sapp.\n' "'" > README.md
git init -q -b main && git add -A
git -c user.name=calmos -c user.email=github-actions@users.noreply.github.com commit -qm "voix du quiz"
git push -f -q "https://x-access-token:${T}@github.com/atplab/calmos-voix.git" main
du -sh quiz
