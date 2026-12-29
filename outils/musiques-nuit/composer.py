"""Les musiques pour dormir d'Escale (v2205), écrites note à note avec de vrais instruments (VSCO 2 CE et VCSL, CC0).
  python3 composer.py <dossier avec VSCO-2-CE et VCSL> <dossier de sortie> [velours flute lointain maree abysse]
Les règles suivies (études dans docs/journal.md, v2205) : presque rien au-dessus de 1 kHz, aucune attaque, aucun battement,
force égale d'un bout à l'autre, une seule gamme de cinq notes (aucune tension à résoudre), et de moins en moins de notes.
12 minutes : 0 à 6 = on s'apaise ; 6 à 12 = la partie la plus calme, celle qui revient toute la nuit (« calme: 360 » dans son.js)."""
import sys, re, glob, os, subprocess, numpy as np, scipy.signal as sg, scipy.io.wavfile as wf, soundfile as sf
SR, DUR, X = 24000, 720, 7 # 24 kHz : ces musiques n'ont rien au-dessus de 2 kHz
SRC, OUT = sys.argv[1], sys.argv[2]
INST = {
  "violoncelles": "VSCO-2-CE/Strings/Cello Section/susvib/*_v1_*.wav", "altos": "VSCO-2-CE/Strings/Viola Section/susvib/*_v1_*.wav",
  "violons": "VSCO-2-CE/Strings/Violin Section/susVib/*_v1.wav", "contrebasse": "VSCO-2-CE/Strings/Solo Contrabass/SusNV/*_v1_*.wav",
  "clarinette": "VSCO-2-CE/Woodwinds/Clarinet/susLong/*_v1_*.wav", "cor": "VSCO-2-CE/Brass/F Horn/sus/*_v1_*.wav",
  "orgue": "VCSL/Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet/*.wav", "bec": "VCSL/Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/Sustain/*.wav",
  "tenor": "VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sustain/*.wav",
  "piano": "VCSL/Chordophones/Zithers/Grand Piano, Steinway B/Sus/*_vl2_*.wav", "carillon": "VCSL/Idiophones/Struck Idiophones/Hand Chimes/*.wav",
}
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
cache = {}
def bas(x, f, o=2): return sg.sosfiltfilt(sg.butter(o, f, fs=SR, output="sos"), x, axis=0)
def haut(x, f, o=2): return sg.sosfilt(sg.butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
def hauteur(x, pc):
    """La vraie hauteur (demi-tons MIDI, avec décimales) : le nom du fichier donne la note, le son donne l'octave et la justesse."""
    n = 1 << 16; y = np.zeros(n); m = x[:min(len(x), SR * 2)]; y[:len(m)] = m * np.hanning(len(m)); S = np.pad(np.abs(np.fft.rfft(y)), (0, n)); f = np.fft.rfftfreq(n, 1 / SR); best = None
    for o in range(1, 8):
        m0 = 12 * (o + 1) + pc
        for d in np.arange(-.6, .601, .02):
            f0 = 440 * 2 ** ((m0 + d - 69) / 12)
            if f0 < 38 or f0 > 1900: continue
            s = sum(S[int(round(f0 * k * n / SR))] / k ** .5 for k in range(1, 7)) - .8 * sum(S[int(round(f0 * (k - .5) * n / SR))] for k in range(1, 5))
            if best is None or s > best[0]: best = (s, m0 + d)
    return best[1]
def banque(nom):
    if nom in cache: return cache[nom]
    L, dec = [], []
    for p in sorted(glob.glob(glob.escape(SRC) + "/" + INST[nom].replace("[", "[[]"))):
        q = re.search(r"_([A-G]#?)(-?\d)", os.path.basename(p)); pc = NOTE[q.group(1)]; ecrit = 12 * (int(q.group(2)) + 1) + pc
        x, sr = sf.read(p, dtype="float64"); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: x = sg.resample_poly(x, SR // 300, sr // 300)
        x = haut(x, 45); e = np.sqrt(sg.fftconvolve(x ** 2, np.ones(SR // 10) / (SR // 10), "same") + 1e-14); mx = e.max(); d = np.argmax(e > .1 * mx); x = x[max(0, d - SR // 100):]; e = e[max(0, d - SR // 100):]
        if nom in ("piano", "carillon"): h = hauteur(x[SR // 10:], pc); dec.append(round((h - ecrit) / 12)); L.append((ecrit, h - ecrit - 12 * dec[-1], x / (np.sqrt((x[SR // 20:SR] ** 2).mean()) + 1e-9))); continue
        i = np.where(e > .45 * mx)[0]; a, b = i[0] + int(.7 * SR), i[-1] - int(.5 * SR)
        if b - a < 1.6 * SR: a, b = i[0] + int(.3 * SR), i[-1] - int(.2 * SR)
        if b - a < 1.2 * SR: continue
        y = x[a:b]; ee = np.sqrt(sg.fftconvolve(np.pad(y, SR // 2, "reflect") ** 2, np.hanning(SR // 2) / np.hanning(SR // 2).sum(), "same"))[SR // 2:-(SR // 2)]
        h = hauteur(y, pc); dec.append(round((h - ecrit) / 12)); L.append((ecrit, h - ecrit - 12 * dec[-1], y / (ee + 1e-9)))
    o = 12 * max(set(dec), key=dec.count); L = [(e + o + j, x) for e, j, x in L] # l'octave écrite n'est pas la même partout : la majorité décide
    cache[nom] = L; print(" ", nom, len(L), "notes", " ".join(f"{h:.1f}" for h, _ in sorted(L, key=lambda t: t[0]))); return L
pre = {}
def ajuste(nom, m, k=0):
    """L'enregistrement le plus proche, amené pile à la hauteur m. k = 1 : le voisin, pour qu'une même note n'ait pas toujours le même grain."""
    c = (nom, round(m, 2), k)
    if c not in pre:
        L = sorted(banque(nom), key=lambda t: abs(t[0] - m)); h, x = L[min(k, len(L) - 1)]
        if abs(h - m) > 5: h, x = L[0]
        n = int(len(x) / 2 ** ((m - h) / 12)); pre[c] = sg.resample(np.pad(x, 1200), int(n + 2400 / 2 ** ((m - h) / 12)))[1200:-1200]
    return pre[c]
def tenu(nom, m, dur, R):
    """Une note tenue aussi longtemps qu'on veut : des morceaux de la vraie note, pris au hasard et fondus l'un dans l'autre.
    Chaque morceau est posé en phase avec le précédent : sans ça, le fondu fait trembler les sons purs (flûte, orgue)."""
    n = int(dur * SR); y = np.zeros(n + 6 * SR); t = 0
    while t < n:
        x = ajuste(nom, m + round(float(R.uniform(-.045, .045)), 2), int(R.random() < .4)); g = min(len(x), int(R.uniform(2.6, 4.2) * SR)); F = min(int(1.1 * SR), g // 2 - 1); w = np.sin(np.linspace(0, np.pi / 2, F)); v = w[::-1]
        if not t: o = R.integers(0, max(1, len(x) - g)); y[:g] = x[o:o + g]; t = g - F; continue
        J = min(int(.03 * SR), len(x) // 8); g = min(g, len(x) - J); o = R.integers(0, max(1, len(x) - g - J)); q = y[t:t + F]; c = sg.correlate(x[o:o + F + J], q, "valid", "fft"); o += int(np.argmax(c)); s = x[o:o + g]
        r = float((q * s[:F]).sum() / np.sqrt((q ** 2).sum() * (s[:F] ** 2).sum() + 1e-12)); y[t:t + F] = (q * v + s[:F] * w) / np.sqrt(1 + 2 * max(0, r) * v * w); y[t + F:t + len(s)] = s[F:]; t += len(s) - F
    return y[:n]
def cloche(n, a, b):
    e = np.ones(n); A, B = int(a * SR), int(b * SR); e[:A] = np.sin(np.linspace(0, np.pi / 2, A)) ** 2; e[n - B:] *= np.cos(np.linspace(0, np.pi / 2, B)) ** 2; return e
class Piste:
    def __init__(s, graine): s.R = np.random.default_rng(graine); s.sec = np.zeros((DUR * SR + 20 * SR, 2)); s.env = np.zeros_like(s.sec)
    def poser(s, y, t, pan, g, rev):
        i = int(t * SR); k = min(len(y), len(s.sec) - i)
        if k <= 0: return
        q = (pan + 1) * np.pi / 4; st = np.stack([y[:k] * np.cos(q), y[:k] * np.sin(q)], 1) * g; s.sec[i:i + k] += st * (1 - rev); s.env[i:i + k] += st * rev
    def note(s, nom, m, t, dur, a, b, pan=0, g=1, rev=.5, f=None):
        y = tenu(nom, m, dur, s.R); y = bas(y, f) if f else y; s.poser(y * cloche(len(y), a, b), t, pan, g, rev)
    def nappe(s, nom, m, g, pan=0, rev=.5, f=700, t0=0, t1=DUR + 12, lon=(16, 26)):
        """Une voix qui ne s'arrête jamais : de longues notes qui se relaient, chacune entre et sort en 5 à 7 secondes."""
        t = t0 + s.R.uniform(-1, 0) if t0 else 0
        while t < t1:
            d = s.R.uniform(*lon); F = s.R.uniform(5, 7); s.note(nom, m, max(0, t), d, F, F, pan + s.R.uniform(-.12, .12), g * s.R.uniform(.88, 1.12), rev, f); t += d - F
def salle(x, R, T=5.5, f=1400):
    n = int(T * SR); t = np.arange(n) / SR; ir = R.standard_normal((n, 2)) * np.exp(-6.9 * t / T)[:, None]; m = R.standard_normal((n, 1)) * np.exp(-6.9 * t / T)[:, None]; ir = ir * .8 + m * .5
    ir = bas(ir, f); d = np.exp(-t / 1.2)[:, None]; ir = ir * d + bas(ir, f * .5) * (1 - d); a = int(.06 * SR); ir[:a] *= (np.sin(np.linspace(0, np.pi / 2, a)) ** 2)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); return sg.oaconvolve(x, ir, axes=0)[:len(x)]
def finir(p, nom, f0, f1, T=5.5, bosse=None, egal=.6):
    x = p.sec + salle(p.env, p.R, T); x = haut(x, 75)[:DUR * SR]
    # de plus en plus feutré : du filtre f0 au filtre f1 pendant les 6 premières minutes, puis plus rien ne change
    u = np.clip(np.arange(len(x)) / SR / 360, 0, 1)[:, None]; u = u * u * (3 - 2 * u); x = bas(x, f0, 2) * (1 - u) + bas(x, f1, 2) * u; x = bas(x, 2000, 1)
    # force égale : on corrige doucement (fenêtre de 14 s) ce qui monte ou descend
    e = np.sqrt(sg.fftconvolve(np.pad((x ** 2).mean(1), 7 * SR, "reflect"), np.hanning(14 * SR) / np.hanning(14 * SR).sum(), "same")[7 * SR:-7 * SR] + 1e-12); x *= ((np.median(e) / e) ** egal)[:, None]
    x *= (1 - .16 * u)
    A = np.ones(len(x)); a = 8 * SR; A[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; z = X * SR; A[-z:] = np.cos(np.linspace(0, np.pi / 2, z)); x *= A[:, None]
    os.makedirs(OUT, exist_ok=True); b = f"{OUT}/{nom}-brut.wav"; wf.write(b, SR, (x / np.abs(x).max() * .5).astype(np.float32))
    i = float(re.findall(r"I:\s+(-[\d.]+) LUFS", subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", b, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
    x = x / np.abs(x).max() * .5 * 10 ** ((-23 - i) / 20); print(nom, "crête", round(float(np.abs(x).max()), 2)); wf.write(b, SR, x.astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", b, "-ar", "48000", "-c:a", "libopus", "-b:a", "48k", "-vbr", "on", "-frame_duration", "60", "-application", "audio", "-map_metadata", "-1", f"{OUT}/{nom}.webm"], check=True)
def lent(t, a, b): u = min(1, t / 360); return a + (b - a) * u * u * (3 - 2 * u)  # du rythme a au rythme b en 6 minutes

def velours():  # un seul accord, la bémol, qui respire sans jamais changer ; quelques notes passent au travers
    p = Piste(11); L = [("contrebasse", 44, .34, 0), ("violoncelles", 44, .42, -.3), ("orgue", 51, .30, .35), ("violoncelles", 51, .46, .3), ("altos", 56, .55, -.45), ("orgue", 56, .30, .1), ("altos", 60, .62, .4), ("clarinette", 60, .20, -.2), ("altos", 63, .55, -.15), ("violons", 63, .22, .55), ("orgue", 63, .22, -.5), ("altos", 68, .24, .25)]
    for nom, m, g, pan in L: p.nappe(nom, m, g, pan, .6, 1400)
    t = 24; av = None
    while t < DUR: # les notes qui passent : fa, si bémol, mi bémol, do ; de plus en plus rares
        m = p.R.choice([n for n in (58, 60, 63, 65, 68) if n != av]); av = m; d = p.R.uniform(11, 15); p.note(p.R.choice(["cor", "clarinette", "altos"]), m, t, d, d * .42, d * .5, p.R.uniform(-.5, .5), .34, .75, 1200); t += lent(t, 13, 22) * p.R.uniform(.85, 1.15)
    t = 17
    while t < DUR: frappe(p, "carillon", p.R.choice([72, 75, 75, 80]), t, .13 * p.R.uniform(.7, 1), p.R.uniform(-.6, .6), .5, 1400, .85, 8); t += lent(t, 14, 30) * p.R.uniform(.7, 1.3) # une lueur, très loin
    finir(p, "velours-1", 1500, 1050, 6)
def flute():  # une seule note grave à la fois, toutes les 5 secondes, puis 7 ; elle monte et s'éteint, une fois à gauche, une fois à droite
    p = Piste(23); G = [50, 53, 55, 57, 60, 62]; t, c, av, i = 5, 2, None, 0
    for nom, m, g, pan in [("orgue", 41, .30, 0), ("violoncelles", 41, .20, -.2), ("orgue", 48, .26, .3), ("altos", 53, .20, -.4), ("violoncelles", 48, .20, .4)]: p.nappe(nom, m, g * .55, pan, .6, 1000)
    while t < DUR:
        P = lent(t, 5, 7); ch = [(k, 3 if abs(k - c) == 1 else 1) for k in range(6) if k != c and k != av and not {k, c} == {0, 4}]; w = np.array([x[1] for x in ch], float); w[[x[0] == 5 for x in ch]] *= .5; av, c = c, ch[p.R.choice(len(ch), p=w / w.sum())][0]
        d = P * 1.75; pan = -.42 if i % 2 else .42; m = G[c]; p.note("bec", m, t, d, d * .4, d * .58, pan, .62, .5, 1500); p.note("clarinette" if m < 58 else "tenor", m, t + .15, d, d * .45, d * .54, pan * .6, .22, .8, 1300); t += P; i += 1
    finir(p, "flute-1", 1500, 1100, 5)
def frappe(p, nom, m, t, g, pan, a, f, rev, fin=9):
    x = ajuste(nom, m).copy()[:int(fin * SR)]; x = bas(x, f, 2); x *= cloche(len(x), a, min(5, len(x) / SR * .55)); p.poser(x, t, pan, g, rev)
def lointain():  # un piano dans la pièce d'à côté : on n'entend plus les marteaux, seulement les cordes et la pièce
    p = Piste(37); t, av = 5, None
    for nom, m, g, pan in [("violoncelles", 39, .22, -.2), ("orgue", 46, .24, .3), ("altos", 51, .30, -.4), ("altos", 55, .28, .4), ("orgue", 58, .16, 0)]: p.nappe(nom, m, g * .8, pan, .65, 1000)
    MOT = [(39, 58, 63), (46, 55), (51, 65), (39, 60, 55), (46, 58), (48, 63), (39, 55), (51, 58, 60), (46, 53, 58), (48, 55, 60)]; k = None
    while t < DUR:
        k = p.R.choice([j for j in range(len(MOT)) if j != k]); M = MOT[k]; M = M if t < 330 or p.R.random() < .35 else M[:2]; e = lent(t, 2.3, 3.4)
        for j, m in enumerate(M): frappe(p, "piano", m, t + j * e * p.R.uniform(.95, 1.1), (1.1 if j == 0 else .85) * min(1, 2 ** ((m - 56) / 16)) * p.R.uniform(.85, 1.05), p.R.uniform(-.3, .3), .38, 1200, .66, 12)
        t += e * len(M) + lent(t, 4, 7.5) * p.R.uniform(.9, 1.15)
    finir(p, "lointain-1", 1500, 1050, 7)
def maree():  # des accords qui montent et se retirent au rythme d'un souffle lent : 10 secondes, puis 13
    p = Piste(41); AC = [(43, 50, 55, 59, 62), (48, 55, 59, 62, 64), (43, 50, 57, 59, 62), (40, 52, 55, 59, 62)]; t, i = 4, 0
    for nom, m, g, pan in [("contrebasse", 43, .22, 0), ("orgue", 50, .26, .25), ("altos", 55, .26, -.4), ("altos", 59, .24, .4), ("orgue", 62, .15, -.2)]: p.nappe(nom, m, g * .5, pan, .6, 1000)
    while t < DUR:
        P = lent(t, 10, 13); A = AC[i % 4]
        for j, m in enumerate(A): d = P * 1.45; nom = ("violoncelles" if m < 54 else "altos") if j != 3 else ["cor", "clarinette"][i % 2]; p.note(nom, m, t + .12 * j, d, d * .36, d * .6, [-.1, .3, -.5, .5, 0][j], [.24, .30, .36, .26, .30][j], .5, 1300)
        t += P; i += 1
    finir(p, "maree-1", 1500, 1050, 5.5, egal=.35)
def abysse():  # tout au fond : contrebasse, violoncelles et orgue, et de loin en loin une cloche très douce
    p = Piste(53); av = None
    for nom, m, g, pan in [("contrebasse", 38, .28, -.1), ("orgue", 38, .22, .1), ("violoncelles", 45, .48, -.35), ("contrebasse", 50, .30, .3), ("violoncelles", 50, .46, .4), ("orgue", 54, .30, -.3), ("altos", 54, .34, .2), ("altos", 57, .40, -.4), ("cor", 57, .16, .4), ("orgue", 62, .12, 0)]: p.nappe(nom, m, g, pan, .6, 900, lon=(18, 30))
    t = 14
    while t < DUR: m = p.R.choice([n for n in (57, 59, 62, 64, 66) if n != av]); av = m; frappe(p, "carillon", m, t, .42 * p.R.uniform(.8, 1), p.R.uniform(-.55, .55), .55, 1000, .85, 8); t += lent(t, 10, 19) * p.R.uniform(.85, 1.2)
    finir(p, "abysse-1", 1000, 750, 8)
for n in sys.argv[3:] or ["velours", "flute", "lointain", "maree", "abysse"]: globals()[n]()
