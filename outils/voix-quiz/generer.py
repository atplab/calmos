"""Voix de Zeni pour « Qui veut gagner des bulles ? » (Azure, ressource gratuite F0). La clé n'est jamais affichée.
Une requête par question : la question puis les 4 réponses (bonne en premier), séparées par des silences d'une seconde.
ffmpeg repère les silences et donne les morceaux : index.json = { id: [[début, fin] × 5] } (secondes), lus dans l'ordre affiché.
Usage : python3 generer.py <voix> <dossier> ; LIMITE = caractères max pour ce lancement (toutes voix confondues, fichier compte.txt)."""
import html, json, os, re, subprocess, sys, time, urllib.error, urllib.request
KEY = os.environ["AZURE_SPEECH_KEY"].strip(); REG = os.environ["AZURE_SPEECH_REGION"].strip()
VOIX = {
    "qcsoleil": ("fr", "fr-FR-Soleil:MAI-Voice-2.1", "excited", "fr-CA", None),
    "qcmarc": ("fr", "fr-FR-Marc:MAI-Voice-2.1", "excited", "fr-CA", None),
    "frsoleil": ("fr", "fr-FR-Soleil:MAI-Voice-2.1", "excited", "", None),
    "frmarc": ("fr", "fr-FR-Marc:MAI-Voice-2.1", "joyful", "", None),
    "enjenny": ("en", "en-US-JennyNeural", "excited", "", ("+8%", "+4%")),
    "endavis": ("en", "en-US-DavisNeural", "excited", "", ("+8%", "+4%")),
}
v, OUT = sys.argv[1], sys.argv[2]
lang, nom, style, accent, pros = VOIX[v]
os.makedirs(OUT, exist_ok=True)
T = json.load(open(os.path.join(os.path.dirname(__file__), "textes.json")))
LIM = int(os.environ.get("LIMITE", "440000")); CPT = os.environ.get("COMPTE", "compte.txt")
compte = int(open(CPT).read()) if os.path.exists(CPT) else 0
IDX = os.path.join(OUT, "index.json")
index = json.load(open(IDX)) if os.path.exists(IDX) else {}
dernier = [0.0]

def ssml(morceaux):
    corps = "<break time='1000ms'/>".join(html.escape(m) for m in morceaux)
    if pros: corps = f"<prosody rate='{pros[0]}' pitch='{pros[1]}'>{corps}</prosody>"
    if accent: corps = f"<lang xml:lang='{accent}'>{corps}</lang>"
    corps = f"<mstts:express-as style='{style}' styledegree='{1.6 if pros else 2}'>{corps}</mstts:express-as>"
    loc = "en-US" if lang == "en" else "fr-CA" if accent else "fr-FR"
    return (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
            f"xml:lang='{loc}'><voice name='{nom}'>{corps}</voice></speak>")

def tts(morceaux):
    """mp3 ou None ; au plus ~18 requêtes par minute (limite de F0 : 20)."""
    for essai in range(6):
        att = 3.3 - (time.time() - dernier[0])
        if att > 0: time.sleep(att)
        dernier[0] = time.time()
        r = urllib.request.Request(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1", data=ssml(morceaux).encode(),
                                   headers={"Ocp-Apim-Subscription-Key": KEY, "User-Agent": "calmos-voix", "Content-Type": "application/ssml+xml",
                                            "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3"}, method="POST")
        try:
            with urllib.request.urlopen(r, timeout=90) as f: return f.read()
        except urllib.error.HTTPError as e:
            print("HTTP", e.code, flush=True)
            if e.code == 429: time.sleep(min(120, 15 * (essai + 1))); continue
            if e.code in (500, 502, 503, 504): time.sleep(10); continue
            if e.code in (401, 403): print("Quota ou clé refusés : arrêt.", flush=True); sys.exit(3)
            return None
        except Exception as e:
            print("réseau", type(e).__name__, flush=True); time.sleep(10)
    return None

def silences(f, d0=0.55, bruit=-38):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", f"silencedetect=noise={bruit}dB:d={d0}", "-f", "null", "-"], capture_output=True, text=True)
    deb = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", p.stderr)]
    fin = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    dur = re.search(r"Duration: (\d+):(\d+):([\d.]+)", p.stderr)
    d = int(dur.group(1)) * 3600 + int(dur.group(2)) * 60 + float(dur.group(3)) if dur else 0
    S = [(a, b) for a, b in zip(deb, fin) if a > 0.15 and b < d - 0.15]
    return S, d

def morceaux(f, txt):
    """les 4 derniers silences séparent la question et les réponses (les réponses sont courtes, sans pause) ;
    plusieurs réglages essayés, le premier dont les durées vont avec la longueur des textes est gardé"""
    for d0, bruit in ((0.55, -38), (0.35, -35), (0.22, -33), (0.15, -30)):
        S, d = silences(f, d0, bruit)
        if len(S) < 4 or not d: continue
        S = S[-4:]
        b = [0.0] + [x for s in S for x in s] + [d]
        m = [[round(max(0, b[2 * k] - (0.06 if k else 0)), 2), round(min(d, b[2 * k + 1] + 0.1), 2)] for k in range(5)]
        if m[0][1] < 0.6: continue
        if all(0.2 <= e - s <= 0.9 + 0.11 * len(t) for (s, e), t in zip(m[1:], txt[1:])): return m
    return None

def duree(f):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    return float(p.stdout.strip() or 0)

SIL = os.path.join(OUT, "_silence.mp3")
def separe(qid, txt):
    """secours : chaque morceau à part, recollés avec une seconde de silence"""
    if not os.path.exists(SIL):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "1", "-c:a", "libmp3lame", "-b:a", "32k", SIL])
    parts, b, t = [], [], 0.0
    global compte
    for i, m in enumerate(txt):
        a = tts([m]); compte += len(m)
        if not a: return None
        f = os.path.join(OUT, f"_p{i}.mp3"); open(f, "wb").write(a); parts.append(f)
        d = duree(f); b.append([round(max(0, t - (0.06 if i else 0)), 2), round(t + d + 0.1, 2)]); t += d + 1.0
    lst = os.path.join(OUT, "_l.txt")
    open(lst, "w").write("".join(f"file '{os.path.abspath(x)}'\nfile '{os.path.abspath(SIL)}'\n" for x in parts[:-1]) + f"file '{os.path.abspath(parts[-1])}'\n")
    f = os.path.join(OUT, qid + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", f])
    for x in parts + [lst]: os.remove(x)
    return b if os.path.exists(f) else None

def compacte(f, m):
    """garde seulement les 5 morceaux, séparés de 0,35 s (fichier ~2 fois plus petit), mp3 24 kb/s ; rend les nouveaux morceaux"""
    g = f + ".tmp.mp3"
    # un peu de marge avant chaque morceau : le seuil de silence rate parfois le tout début d'un mot (f, s, h…)
    m = [[round(max(0, s - 0.08, m[i - 1][1] if i else 0), 2), e] for i, (s, e) in enumerate(m)]
    fl = "".join(f"[0:a]atrim=start={s}:end={e},asetpts=PTS-STARTPTS[a{i}];" for i, (s, e) in enumerate(m))
    fl += "[1:a]asplit=4" + "".join(f"[s{i}]" for i in range(4)) + ";"
    fl += "".join(f"[a{i}]" + (f"[s{i}]" if i < 4 else "") for i in range(5)) + "concat=n=9:v=0:a=1[o]"
    p = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, "-f", "lavfi", "-t", "0.35", "-i", "anullsrc=r=16000:cl=mono",
                        "-filter_complex", fl, "-map", "[o]", "-ac", "1", "-ar", "16000", "-c:a", "libmp3lame", "-b:a", "24k", g], capture_output=True)
    if p.returncode or not os.path.exists(g): return m
    n, t = [], 0.0
    for s, e in m: n.append([round(t, 2), round(t + e - s, 2)]); t += e - s + 0.35
    os.replace(g, f)
    return n

# contrôle des sons en trop (nettoie.py) : une réponse beaucoup trop longue pour son texte, ou vide, est refaite morceau par morceau
try:
    import numpy  # noqa
    import nettoie as NT
except Exception as e:
    NT = None; print("contrôle des sons désactivé :", e, flush=True)
REGLE = [None]
def suspecte(qid, txt):
    # remplacé par la vérification à l'écoute (verif.py) ; gardé seulement si CONTROLE=1
    if not NT or not os.environ.get("CONTROLE"): return False
    if REGLE[0] is None and len(index) >= 150:
        try: REGLE[0] = NT.regle(OUT, T[lang], index)
        except Exception: REGLE[0] = False
    (a, b), (aq, bq) = REGLE[0] or (((0.51, 0.0183), (0.38, 0.048)) if lang == "fr" else ((0.45, 0.02), (0.35, 0.05)))
    e = NT.env(os.path.join(OUT, qid + ".mp3"))
    for k in range(5):
        j, dt = NT.coupe(NT.blobs(e, *index[qid][k]), (a + b * NT.lettres(txt[k])) if k else (aq + bq * NT.lettres(txt[k])))
        if dt and (k or dt in ("vide", "trop court")): return True
    return False
# REFAIRE = fichier json { voix: [ids] ou "auto" } : ces questions sont refaites morceau par morceau (sons en trop repérés à la publication)
RF = os.environ.get("REFAIRE", "")
refaire = json.load(open(RF)).get(v, []) if not os.environ.get("PHRASES_SEULES") and RF and os.path.exists(RF) else []
# « auto » : on cherche nous-mêmes les questions dont une réponse est trop longue pour son texte
refaire = [refaire] if refaire == "auto" else refaire
refaire = set(x for x in refaire if x != "auto") | ({q for q in index if q in T[lang] and suspecte(q, T[lang][q])} if "auto" in refaire else set())
refaire and print(v, ":", len(refaire), "questions à refaire morceau par morceau", flush=True)
for q in refaire: index.pop(q, None)
ok = saute = 0
def regle_q():
    try: return NT.regle(OUT, T[lang], index)[1] if NT and len(index) >= 150 else None
    except Exception: return None
RQ = regle_q() or ((0.38, 0.048) if lang == "fr" else (0.35, 0.05))
def mesure(f, t):
    """(durée de la phrase sans le son en trop, durée attendue, défaut, morceaux, j)"""
    e = NT.env(f); B = NT.blobs(e, 0, len(e) * NT.FR); att = RQ[0] + RQ[1] * NT.lettres(t)
    j, dt = NT.coupe(B, att, 0.65, NT.finale(t, RQ[1]))
    return (B[j][1] - B[0][0] if j >= 0 else 0), att, dt, B, j
# PHRASES = { voix: [ids, "auto"] } : phrases refaites (« auto » : celles trop courtes ou trop longues pour leur texte)
PF = os.environ.get("PHRASES", "")
ph = json.load(open(PF)).get(v, []) if PF and os.path.exists(PF) else []
MK = os.path.join(OUT, "_phrases.ok")  # phrases déjà refaites plus tôt dans ce lancement
if os.path.exists(MK): ph = []
ph = set(x for x in ph if x != "auto") | ({k for k, t in T["phrases"][lang].items() if NT and os.path.exists(os.path.join(OUT, k + ".mp3"))
                                           and mesure(os.path.join(OUT, k + ".mp3"), t)[2]} if "auto" in ph else set())
ph and print(v, ": phrases à refaire", sorted(ph), flush=True)
for k, t in T["phrases"][lang].items():
    f = os.path.join(OUT, k + ".mp3")
    if os.path.exists(f) and k not in ph: continue
    best = None
    for prise in range(3 if NT else 1):  # jusqu'à 3 prises : on garde celle dont la durée colle le mieux au texte
        a = tts([t]); compte += len(t)
        if not a: break
        g = f + f".{prise}.mp3"; open(g, "wb").write(a)
        if not NT: best = (0, g); break
        S, att, dt, B, j = mesure(g, t)
        # petit bout isolé à la fin (≤ 0,9 s après un silence) qu'on n'a pas pu couper : sans doute un son en trop
        queue = j == len(B) - 1 and len(B) > 1 and B[-1][0] - B[-2][1] >= 0.35 and B[-1][1] - B[-1][0] <= 0.9
        sc = abs(S / att - 1) + (1 if dt else 0) + (0.5 if queue else 0)
        print(k, "prise", prise + 1, round(S, 2), "s pour", round(att, 2), "attendues", dt, flush=True)
        if best is None or sc < best[0]: best = (sc, g, B, j)
        if not dt and not queue and 0.8 <= S / att <= 1.3: break
    if best:
        os.replace(best[1], f)
        if NT and best[2]: NT.rogne(f, max(0, best[2][0][0] - 0.02), best[2][best[3]][1] + 0.15)
    for x in os.listdir(OUT):
        if x.startswith(k + ".mp3.") : os.remove(os.path.join(OUT, x))
if os.environ.get("PHRASES_SEULES"): open(MK, "w").close(); open(CPT, "w").write(str(compte)); json.dump(index, open(IDX, "w"), separators=(",", ":")); sys.exit(0)
for qid, txt in T[lang].items():
    if qid in index: continue
    n = sum(len(x) for x in txt)
    if compte + n > LIM: print("Limite du mois atteinte :", compte, flush=True); break
    f = os.path.join(OUT, qid + ".mp3")
    m = None
    if qid not in refaire:
        a = tts(txt); compte += n
        if not a: saute += 1; continue
        open(f, "wb").write(a)
        m = morceaux(f, txt)
        if m:
            m = index[qid] = compacte(f, m)
            if suspecte(qid, txt):
                print("sons en trop, morceaux séparés :", qid, flush=True); m = None
                if compte + n > LIM: print("Limite du mois atteinte :", compte, flush=True); break
        else: print("silences mal repérés, morceaux séparés :", qid, flush=True)
    if not m:
        os.path.exists(f) and os.remove(f); index.pop(qid, None)
        m = separe(qid, txt)
        if not m: saute += 1; continue
        m = compacte(f, m)
    index[qid] = m; ok += 1
    if ok % 10 == 0:
        json.dump(index, open(IDX, "w"), separators=(",", ":")); open(CPT, "w").write(str(compte)); print(v, ok, "faites,", compte, "caractères", flush=True)
json.dump(index, open(IDX, "w"), separators=(",", ":")); open(CPT, "w").write(str(compte))
os.path.exists(SIL) and os.remove(SIL)
os.path.exists(MK) and os.remove(MK)
print(v, ":", len(index), "/", len(T[lang]), "questions,", saute, "ratées,", compte, "caractères au total", flush=True)
