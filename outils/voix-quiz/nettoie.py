"""Retire les sons en trop après le texte (souffle, « hmm », petit cri) que la voix ajoute parfois.
Aucun appel à Azure : on lit l'énergie du son et on compare la durée au texte.
- questions : seul index.json change (fin de chaque morceau ramenée à la fin du texte) ; les mp3 ne changent pas,
  donc un téléphone qui a déjà les mp3 en cache reste cohérent.
- phrases (x-dm, x-ok…) : le mp3 est coupé (elles se jouent en entier).
Usage : python3 nettoie.py DOSSIER_VOIX LANGUE [--essai]   (écrit DOSSIER/nettoie.json : corrigés et douteux)"""
import json, os, re, subprocess, sys
import numpy as np

FR = 0.02  # trames de 20 ms


def env(f):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    n = len(x) // 320
    x = x[: n * 320].reshape(n, 320)
    return 10 * np.log10((x ** 2).mean(1) + 1e-12)


def blobs(e, s, t, thr=-45, gap=0.22, mn=0.05):
    """morceaux de voix entre s et t (s), les trous de moins de 0,22 s ne coupent pas"""
    a, b = int(s / FR), min(len(e), int(np.ceil(t / FR)))
    v = e[a:b] > thr
    B, i = [], 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and v[j]: j += 1
            if B and (i - B[-1][1]) * FR < gap: B[-1][1] = j
            else: B.append([i, j])
            i = j
        else: i += 1
    return [((x + a) * FR, (y + a) * FR) for x, y in B if (y - x) * FR >= mn]


def lettres(t):
    """longueur du texte dit : les nombres comptent comme dits en toutes lettres (≈ 6,5 lettres par chiffre)"""
    return len(re.sub(r"\d", "", t)) + 6.5 * len(re.findall(r"\d", t))


def coupe(B, att, mini=0.85, fin=0.0):
    """rend (garder jusqu'au morceau j, douteux) ; j = len(B)-1 si rien à couper.
    On coupe seulement une queue courte (≤ 1,4 s) séparée par un silence, quand ce qui reste a la durée du texte.
    Une queue plus longue n'est pas un petit son : le morceau est mal découpé (douteux, à refaire)."""
    if not B: return -1, "vide"
    full = B[-1][1] - B[0][0]
    court = 1.4 if mini >= 0.85 else 0.9  # phrases : seulement un petit son à la fin
    if full > 1.3 * att + 0.25 or mini < 0.85:
        for j in range(len(B) - 1):
            if B[j][1] - B[0][0] < mini * att: continue
            g = B[j + 1][0] - B[j][1]
            reste = B[-1][1] - B[j + 1][0]
            if g >= 0.2 and reste <= court:
                # le texte a une virgule (ou « … ») : la dernière partie peut être dite après une vraie pause
                S = B[j][1] - B[0][0]
                if fin and 0.5 * fin <= reste <= 2 * fin + 0.3 and abs(S - (att - fin)) < abs(S - att):
                    return len(B) - 1, "pause avant la fin"
                return j, ""
            if g >= 0.2: return len(B) - 1, "mal découpé"
            break
    if full > 1.7 * att + 0.5: return len(B) - 1, "trop long"
    if full < 0.6 * att: return len(B) - 1, "trop court"
    return len(B) - 1, ""


def droite(c, d):
    """durée = a + b × lettres, ajustée sur les cas sans son en trop (on écarte les plus longs, 5 tours)"""
    c, d = np.array(c), np.array(d)
    m = np.ones(len(c), bool)
    for _ in range(5):
        b, a = np.polyfit(c[m], d[m], 1)
        r = d - (a + b * c)
        m = r < np.percentile(r, 60)
    return float(a + np.median(r[m])), float(b)


def rogne(f, debut, fin, pad=True):
    """garde [debut, fin] du mp3, avec 0,15 s de silence avant l'attaque et un fondu de fin"""
    g = f + ".tmp.mp3"
    af = f"atrim=start={debut:.2f}:end={fin:.2f},asetpts=PTS-STARTPTS" + (",adelay=150" if pad else "") + f",afade=t=out:st={max(0, fin - debut - 0.08 + (0.15 if pad else 0)):.2f}:d=0.08"
    p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f, "-af", af, "-ac", "1", "-ar", "16000", "-c:a", "libmp3lame", "-b:a", "24k", g], capture_output=True)
    p.returncode == 0 and os.replace(g, f)


def finale(t, b):
    """durée attendue de la dernière partie du texte, après sa dernière virgule (0 s'il n'y en a pas)"""
    m = re.split(r"[,;:…«»–—]", t.strip().rstrip("?!. "))
    return b * lettres(m[-1].strip()) if len(m) > 1 and lettres(m[-1].strip()) >= 3 else 0.0


def regle(D, T, I):
    """deux règles par voix : réponses (un seul morceau) et questions"""
    c, d, cq, dq = [], [], [], []
    for q in list(I)[:400]:
        e = env(os.path.join(D, q + ".mp3"))
        for k in range(5):
            B = blobs(e, *I[q][k])
            if not B: continue
            if k: len(B) == 1 and (c.append(lettres(T[q][k])), d.append(B[0][1] - B[0][0]))
            else: cq.append(lettres(T[q][0])); dq.append(B[-1][1] - B[0][0])
    return droite(c, d), droite(cq, dq)


def main():
    D, lang = sys.argv[1], sys.argv[2]
    essai = "--essai" in sys.argv
    tx = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "textes.json")))
    T, P = tx[lang], tx["phrases"][lang]
    IX = os.path.join(D, "index.json")
    I = json.load(open(IX))
    (a, b), (aq, bq) = regle(D, T, I)
    att = lambda t, k=1: (a + b * lettres(t)) if k else (aq + bq * lettres(t))
    corr, dout = [], []
    from concurrent.futures import ThreadPoolExecutor
    Q = [q for q in I if q in T]
    with ThreadPoolExecutor(8) as ex: EN = dict(zip(Q, ex.map(lambda q: env(os.path.join(D, q + ".mp3")), Q)))
    for q in Q:
        segs, e = I[q], EN.pop(q)
        for k, (s, t) in enumerate(segs):
            B = blobs(e, s, t)
            j, dt = coupe(B, att(T[q][k], k), 0.85, finale(T[q][k], bq if k == 0 else b))
            if dt: dout.append([q, k, dt])
            if j < 0: continue
            ns = round(max(s, B[0][0] - 0.06), 2)
            nt = round(min(t, B[j][1] + 0.15), 2)
            if j < len(B) - 1: corr.append([q, k, round(t - nt, 2)])
            segs[k] = [ns, nt]
    for k, t in P.items():
        f = os.path.join(D, k + ".mp3")
        if not os.path.exists(f): continue
        e = env(f)
        B = blobs(e, 0, len(e) * FR)
        j, dt = coupe(B, att(t, 0), 0.65, finale(t, bq))  # phrases dites vite (voix enthousiaste)
        if dt: dout.append([k, 0, dt])
        if j < 0: continue
        cut = j < len(B) - 1
        fin = B[j][1] + 0.15 if cut else len(e) * FR
        cut and corr.append([k, 0, round(len(e) * FR - fin, 2)])
        pad = B[0][0] < 0.1  # attaque collée au début : certains téléphones mangent le début du son
        if (cut or pad) and not essai: rogne(f, 0, fin, pad)
    if not essai: json.dump(I, open(IX, "w"), separators=(",", ":"))
    json.dump({"regle": [round(a, 3), round(b, 4), round(aq, 3), round(bq, 4)], "corriges": corr, "douteux": dout}, open(os.path.join(D, "nettoie.json"), "w"), ensure_ascii=False)
    print(os.path.basename(D), ":", len(corr), "morceaux coupés,", len(dout), "douteux", flush=True)


if __name__ == "__main__":
    main()
