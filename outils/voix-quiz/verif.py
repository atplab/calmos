"""Vérifie les voix du quiz en les « écoutant » : reconnaissance vocale (faster-whisper, gratuit, dans l'action GitHub).
1. Chaque fichier complet est transcrit mot à mot ; on aligne les mots sur le texte attendu (question puis 4 réponses,
   la bonne en premier) et on en tire les coupes (au lieu des silences), en s'aidant de l'énergie du son.
2. Chaque morceau coupé est réécouté seul : il doit ressembler à SON texte mieux qu'aux 3 autres réponses,
   commencer et finir dans le silence, et rien ne doit rester après le dernier mot.
3. Un morceau qui échoue devient null dans index.json : l'app ne le lit pas (silence plutôt qu'une mauvaise réponse).
Usage :
  verif.py analyse DOSSIER LANGUE SORTIE.json [--part i --parts n] [--ids l0,l8] [--avant]
  verif.py assemble DOSSIER LANGUE parts*.json      (écrit index.json et verif.json dans DOSSIER)
  verif.py phrases DOSSIER LANGUE                    (coupe/vérifie x-*.mp3, écrit DOSSIER/verif-phrases.json)"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
from rapidfuzz import fuzz
from unidecode import unidecode

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import nettoie as NT  # env(), blobs(), rogne()

FR = NT.FR
MODELE = os.environ.get("MODELE", "small")
DBG = "--ids" in sys.argv
_m = [None]


def modele():
    if _m[0] is None:
        from faster_whisper import WhisperModel
        _m[0] = WhisperModel(MODELE, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
    return _m[0]


def asr(f, lang, indice=None):
    """[(mot, début, fin)] ; indice = textes attendus (aide les noms propres, sans favoriser une réponse)"""
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768  # décodé par ffmpeg (évite PyAV)
    segs, _ = modele().transcribe(x, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                                  condition_on_previous_text=False, temperature=0,
                                  initial_prompt=indice)
    return [(w.word, w.start, w.end) for s in segs for w in (s.words or [])]


NB = {"fr": "zero un deux trois quatre cinq six sept huit neuf".split(), "en": "zero one two three four five six seven eight nine".split()}


def norme(t):
    """lettres et chiffres seulement, sans accents ni lettres doublées (comparaison « à l'oreille » des noms propres)"""
    t = unidecode(t).lower().replace("&", " et ")
    t = re.sub(r"[^a-z0-9]", "", t)
    t = re.sub(r"([a-z])\1+", r"\1", t)
    return t.replace("h", "") or t


def sim(a, b):
    return fuzz.ratio(norme(a), norme(b)) / 100 if a and b else 0.0


try:
    from num2words import num2words
except Exception:
    num2words = None


SYM = {"fr": {"$": " dollars ", "%": " pour cent ", "€": " euros ", "°": " degrés ", "km": " kilomètres ", "m": " mètres "},
       "en": {"$": " dollars ", "%": " percent ", "€": " euros ", "°": " degrees ", "km": " kilometers ", "m": " meters "}}


def en_lettres(t, lang):
    """le texte tel qu'on le dit : nombres en lettres, symboles en mots (200 $ → deux cents dollars)"""
    S = SYM.get(lang, SYM["fr"])
    t = re.sub(r"(?<=\d)\s*(km|m)\b", lambda m: S[m.group(1)], t)
    for k in ("$", "%", "€", "°"): t = t.replace(k, S[k])
    t = re.sub(r"(\d)[\s\u202f\u00a0](?=\d{3}\b)", r"\1", t)  # 1 000 → 1000
    if num2words:
        t = re.sub(r"\d+(?:[.,]\d+)?", lambda m: num2words(float(m.group().replace(",", ".")) if re.search(r"[.,]", m.group()) else int(m.group()), lang=lang), t)
    return t


def formes(t):
    return [x for x in {norme(t), norme(en_lettres(t, LANG[0]))} if x]


LANG = ["fr"]


def proche(t, h, toutes=None):
    """ressemblance entre le texte attendu t et ce qui a été entendu h (0 à 1) ;
    toutes = les 5 textes : on compare aussi la partie qui distingue cette réponse des 3 autres (« Le traité de … »)"""
    if not h or not norme(h): return 0.0
    c = formes(t)
    hh = [norme(h), norme(en_lettres(h, LANG[0]))]
    sc = max(fuzz.ratio(x, y) for x in c for y in hh) / 100
    if toutes:
        mots = [x.split() for x in toutes[1:]]
        n = 0
        while all(len(m) > n + 1 for m in mots) and len({norme(m[n]) for m in mots}) == 1: n += 1
        if n:
            d = norme(" ".join(t.split()[n:]))
            # on retire de ce qui est entendu les premiers mots communs aux 4 réponses (« Le traité de »), puis on compare le reste
            pre = norme(" ".join(t.split()[:n]))
            hw = h.split()
            reste = h
            for m in range(1, min(len(hw), n + 2) + 1):
                if fuzz.ratio(norme(" ".join(hw[:m])), pre) >= 75: reste = " ".join(hw[m:])
            dd = formes(" ".join(t.split()[n:]))
            rr = [x for x in {norme(reste), norme(en_lettres(reste, LANG[0]))} if x]
            if dd and rr: sc = max(sc, 0.5 * sc + 0.5 * max(fuzz.ratio(x, y) for x in dd for y in rr) / 100)
    return sc


def aligne(W, T):
    """W = mots reconnus, T = 5 textes ; rend 5 plages [i, k) de mots (ou None) qui collent le mieux, dans l'ordre"""
    n = len(W)
    nw = [len(t.split()) for t in T]
    lt = [max(4, len(norme(t))) for t in T]
    txt = [norme(w[0]) for w in W]
    T = [norme(t) for t in T]
    cat = lambda i, k: "".join(txt[i:k])
    NEG = -1e9
    f = [[NEG] * (n + 1) for _ in range(6)]
    back = [[None] * (n + 1) for _ in range(6)]
    f[0][0] = 0.0
    for j in range(1, n + 1): f[0][j], back[0][j] = f[0][j - 1] - 0.15 * len(txt[j - 1]), ("j", j - 1)
    for p in range(5):
        for j in range(n + 1):
            if f[p][j] <= NEG / 2: continue
            # partie vide (rien reconnu)
            if f[p][j] > f[p + 1][j]: f[p + 1][j], back[p + 1][j] = f[p][j], ("v", j)
            pen = 0.0
            for i in range(j, min(n, j + 8) + 1):  # i - j mots ignorés (sons en trop) avant cette partie
                if i > j: pen += 0.15 * len(txt[i - 1])
                for k in range(i + 1, min(n, i + nw[p] + 4) + 1):
                    s = f[p][j] - pen + lt[p] * fuzz.ratio(T[p], cat(i, k)) / 100
                    if s > f[p + 1][k]: f[p + 1][k], back[p + 1][k] = s, ("s", j, i)
    # mots après la dernière réponse = sons en trop
    best, kb = NEG, n
    for k in range(n + 1):
        s = f[5][k] - 0.15 * sum(len(x) for x in txt[k:])
        if s > best: best, kb = s, k
    R, k = [None] * 5, kb
    for p in range(5, 0, -1):
        b = back[p][k]
        if b[0] == "v": k = b[1]; continue
        _, j, i = b
        R[p - 1] = (i, k); k = j
    return R


def aligne_blocs(H, T):
    """H = texte entendu dans chaque morceau de son ; rend 5 plages [i, k) de morceaux (ou None), dans l'ordre.
    Un morceau laissé de côté (son en trop) coûte peu s'il n'a pas de mots."""
    n = len(H)
    hn = [norme(h) for h in H]
    Tn = [norme(t) for t in T]
    lt = [max(4, len(t)) for t in Tn]
    saute = lambda x: 0.2  # laisser de côté un morceau (son en trop, mot inventé par la reconnaissance) coûte peu
    NEG = -1e9
    f = [[NEG] * (n + 1) for _ in range(6)]
    back = [[None] * (n + 1) for _ in range(6)]
    f[0][0] = 0.0
    for j in range(1, n + 1): f[0][j], back[0][j] = f[0][j - 1] - saute(j - 1), ("j",)
    for p in range(5):
        for j in range(n + 1):
            if f[p][j] <= NEG / 2: continue
            if f[p][j] > f[p + 1][j]: f[p + 1][j], back[p + 1][j] = f[p][j], ("v", j)
            pen = 0.0
            for i in range(j, min(n, j + 5) + 1):
                if i > j: pen += saute(i - 1)
                for k in range(i + 1, min(n, i + (8 if p == 0 else 3)) + 1):
                    bord = (not hn[i]) + (k - 1 > i and not hn[k - 1])  # morceau sans mot au bord : sans doute un son en trop
                    sc = f[p][j] - pen - 0.5 * bord + lt[p] * proche(T[p], " ".join(H[i:k]), T if p else None)
                    if sc > f[p + 1][k]: f[p + 1][k], back[p + 1][k] = sc, ("s", j, i)
    best, kb = NEG, n
    for k in range(n + 1):
        sc = f[5][k] - sum(saute(x) for x in range(k, n))
        if sc > best: best, kb = sc, k
    R, k = [None] * 5, kb
    for p in range(5, 0, -1):
        b = back[p][k]
        if b[0] == "v": k = b[1]; continue
        _, j, i = b
        R[p - 1] = (i, k); k = j
    return R


def bornes(e, s, t, prev, nxt):
    """début et fin d'un morceau d'après les mots (s, t), recalés sur l'énergie du son"""
    B = NT.blobs(e, max(0, prev), nxt)
    deb, fin = s - 0.1, t + 0.15
    for a, b in B:
        if a <= s + 0.1 and b >= s - 0.05:  # morceau de son qui contient le premier mot
            if a >= s - 0.4: deb = a - 0.06
            break
    for a, b in B:
        if a <= t - 0.05 <= b + 0.05:  # morceau de son qui contient le dernier mot
            fin = b + 0.1 if b <= t + 0.35 else t + 0.15  # collé à un son en trop : on coupe juste après le mot
            break
    return round(max(prev, deb, 0), 2), round(min(nxt, fin), 2)


def extrait(f, s, t):
    g = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", f"atrim={s:.2f}:{t:.2f},asetpts=PTS-STARTPTS,adelay=300,apad=pad_dur=0.3",
                    "-ac", "1", "-ar", "16000", g], check=True)
    return g


def controle(f, e, s, t, lang, T, k):
    """réécoute le morceau [s, t] seul ; rend (raison de l'échec ou "", texte entendu)"""
    if t - s < 0.12: return "vide", ""
    g = extrait(f, s, t)
    try: W = asr(g, lang)
    finally: os.remove(g)
    h = "".join(w[0] for w in W).strip()
    if not h and not k: return "rien reconnu", h
    own = proche(T[k], h, T if k else None) if h else 0.0
    autres = max(proche(T[j], h, T) for j in range(1, 5) if j != k) if k and h else 0.0
    # réponse presque identique aux autres (« Entre 10 et 20 » / « Entre 10 et 30 ») : il suffit qu'elle soit nettement la plus proche
    net = own >= 0.9 and own >= autres + 0.02
    if k and not net and (own < 0.5 or own < autres + 0.1):
        # 2e écoute avec les 4 réponses en indice (aide les noms propres sans favoriser l'une d'elles) : il faut alors un net gagnant
        g = extrait(f, s, t)
        try: W2 = asr(g, lang, ", ".join(T[1:]) + ".")
        finally: os.remove(g)
        h2 = "".join(w[0] for w in W2).strip()
        o2 = proche(T[k], h2, T) if h2 else 0.0
        a2 = max(proche(T[j], h2, T) for j in range(1, 5) if j != k) if h2 else 0.0
        if o2 >= 0.75 and o2 >= a2 + 0.2: W, h = W2, h2
        elif not h: return "rien reconnu", h
        else: return f"ne ressemble pas à sa réponse ({own:.2f} contre {autres:.2f}, avec indice {o2:.2f} contre {a2:.2f})", h + " | " + h2
    if not k and own < 0.6: return f"question mal reconnue ({own:.2f})", h
    lh = min(len(norme(h)), len(norme(en_lettres(h, LANG[0]))))
    if lh > 1.5 * max(len(x) for x in formes(T[k])) + 6: return "mots en trop", h
    # rien après le dernier mot : de l'énergie plus de 0,35 s après sa fin = son en trop
    fin_mot = s + max(0.0, W[-1][2] - 0.3)
    reste = [b for b in NT.blobs(e, fin_mot + 0.35, t) if b[1] - b[0] >= 0.1]
    if reste: return "son après la fin", h
    # début et fin dans le silence (sinon un bout de mot est coupé)
    if k and e[min(len(e) - 1, int(s / FR))] > -40: return "début coupé", h
    if e[min(len(e) - 1, int(t / FR))] > -40 and t < len(e) * FR - 0.05: return "fin coupée", h
    return "", h


def analyse_un(f, lang, T, seg0=None):
    """morceaux de son (silences de 0,28 s ou plus) écoutés un par un, puis rangés dans l'ordre du texte attendu"""
    e = NT.env(f)
    dur = len(e) * FR
    B = NT.blobs(e, 0, dur, gap=0.28, mn=0.08)
    H = []
    for a, b in B:
        g = extrait(f, max(0, a - 0.05), min(dur, b + 0.05))
        try: H.append("".join(w[0] for w in asr(g, lang)).strip())
        finally: os.remove(g)
    R = aligne_blocs(H, T)
    out = []
    for p, r in enumerate(R):
        if not r: out.append((None, "rien reconnu", "", None)); continue
        i, k = r
        s = max(B[i - 1][1] + 0.01 if i else 0, B[i][0] - 0.06)
        t = min(B[k][0] - 0.01 if k < len(B) else dur, B[k - 1][1] + 0.1)
        s, t = round(s, 2), round(t, 2)
        why, h = controle(f, e, s, t, lang, T, p)
        out.append(([s, t] if not why else None, why, h, [s, t]))
    if DBG: print("  blocs", [(round(a, 2), round(b, 2), h) for (a, b), h in zip(B, H)], "\n  plages", R, "\n  coupes", [o[3] for o in out], [o[2] for o in out], flush=True)
    av = [controle(f, e, s, t, lang, T, p)[0] for p, (s, t) in enumerate(seg0)] if seg0 else None
    return {"seg": [o[0] for o in out], "pourquoi": [o[1] for o in out], "entendu": [o[2] for o in out], "blocs": H, "avant": av}


def arg(n, d=None):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d


def main():
    mode, D, lang = sys.argv[1:4]
    LANG[0] = lang
    TX = json.load(open(os.path.join(ICI, "textes.json")))
    T = TX[lang]
    if mode == "analyse":
        I = json.load(open(os.path.join(D, "index.json")))
        ids = arg("--ids").split(",") if arg("--ids") else sorted(q for q in I if q in T)
        i, n = int(arg("--part", 0)), int(arg("--parts", 1))
        res = {}
        for q in ids[i::n]:
            try: res[q] = analyse_un(os.path.join(D, q + ".mp3"), lang, T[q], I.get(q) if "--avant" in sys.argv else None)
            except Exception as x: res[q] = {"seg": [None] * 5, "pourquoi": ["erreur " + str(x)[:80]] * 5}
            r = res[q]; bad = [p for p in range(5) if r["seg"][p] is None]
            print(q, "ok" if not bad else "ÉCHEC " + "; ".join(f"{p}: {r['pourquoi'][p]}" for p in bad),
                  ("| avant : " + str(r["avant"])) if r.get("avant") else "", flush=True)
        json.dump(res, open(sys.argv[4], "w"), ensure_ascii=False)
    elif mode == "assemble":
        I = json.load(open(os.path.join(D, "index.json")))
        res = {}
        for p in sys.argv[4:]: res.update(json.load(open(p)))
        ech = []
        for q, r in res.items():
            I[q] = r["seg"]
            ech += [[q, p, r["pourquoi"][p], r.get("entendu", [""] * 5)[p]] for p in range(5) if r["seg"][p] is None]
        json.dump(I, open(os.path.join(D, "index.json"), "w"), separators=(",", ":"))
        V = os.path.join(D, "verif.json")
        old = json.load(open(V)) if os.path.exists(V) else {}
        vus = sorted(set(old.get("vus", [])) | set(res))
        old.update({"modele": MODELE, "vus": vus, "verifies": len(vus), "echecs": ech if not old.get("echecs") else
                    [x for x in old["echecs"] if x[0] not in res] + ech})
        json.dump(old, open(V, "w"), ensure_ascii=False)
        print("vérifiés", len(res), "échecs", len(ech), "questions en échec", len({x[0] for x in ech}), flush=True)
    elif mode == "phrases":
        P = TX["phrases"][lang]
        out = {}
        for k, t in P.items():
            f = os.path.join(D, k + ".mp3")
            if not os.path.exists(f): continue
            for tour in range(2):
                e = NT.env(f); W = [w for w in asr(f, lang) if norme(w[0])]; dur = len(e) * FR
                if not W: out[k] = ["rien reconnu", ""]; break
                h = "".join(w[0] for w in W)
                if proche(t, h) < 0.6: out[k] = [f"phrase mal reconnue ({proche(t, h):.2f})", h]; break
                s, fin = bornes(e, W[0][1], W[-1][2], 0, dur)
                if tour == 0 and (fin < dur - 0.25 or s > 0.25 or e[0] > -45):  # son en trop à la fin ou début à refaire
                    NT.rogne(f, max(0, s - 0.02), fin, True); continue
                why, h = controle(f, e, s, fin, lang, [t] * 5, 0)
                out[k] = [why, h]; break
            print(k, out.get(k), flush=True)
        json.dump(out, open(os.path.join(D, "verif-phrases.json"), "w"), ensure_ascii=False)


if __name__ == "__main__":
    main()
