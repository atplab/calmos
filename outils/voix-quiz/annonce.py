"""Écrit quiz/voix.json. Une voix n'est annoncée (jouable dans l'app) que si elle lit toutes les questions de sa langue
ET qu'elle a passé la vérification à l'écoute (verif.py : quiz/<voix>/verif.json couvre toutes ses questions).
Les morceaux en échec sont null dans index.json : l'app ne les lit pas.
Usage : python3 annonce.py DOSSIER_QUIZ"""
import json, os, sys
Q = sys.argv[1]
T = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "textes.json")))
lang = lambda v: "en" if v.startswith("en") else "fr"
v = sorted(d for d in os.listdir(Q) if os.path.exists(f"{Q}/{d}/index.json"))
n = {d: len(json.load(open(f"{Q}/{d}/index.json"))) for d in v}
def verifiee(d):
    f = f"{Q}/{d}/verif.json"
    if not os.path.exists(f): return False
    v = json.load(open(f))
    if v.get("accepte"): return v.get("verifies", 0) >= n[d]  # john l'a acceptée avec ses morceaux muets
    # vérifiée en entier, et au plus 5 % des questions avec un morceau muet (refusé à l'écoute)
    return v.get("verifies", 0) >= n[d] and len({x[0] for x in v.get("echecs", [])}) <= 0.05 * n[d]
ok = [d for d in v if n[d] >= len(T[lang(d)]) and verifiee(d)]
o = {d: sum(os.path.getsize(f"{Q}/{d}/{f}") for f in os.listdir(f"{Q}/{d}") if f.endswith(".mp3")) for d in v}
json.dump({"voix": ok, "n": n, "o": o}, open(f"{Q}/voix.json", "w"))
print("voix.json :", open(f"{Q}/voix.json").read(), flush=True)
