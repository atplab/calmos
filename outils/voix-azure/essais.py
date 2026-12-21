"""Essais de voix Azure pour le quiz long « Qui veut gagner des bulles ? ».
Lance par .github/workflows/voix-azure-essais.yml. La clé vient des secrets GitHub et n'est jamais affichée."""
import json, os, sys, urllib.request, urllib.error, html

KEY = os.environ["AZURE_SPEECH_KEY"].strip()
REG = os.environ["AZURE_SPEECH_REGION"].strip()
OUT = "essais-voix-azure"
os.makedirs(OUT, exist_ok=True)

FR = [("intro", "Question numéro trois… pour trois bulles !"), ("q", "Quel est le plus grand océan de la Terre ?"),
      ("a", "Réponse A… l'océan Atlantique !"), ("b", "Réponse B… l'océan Pacifique !"), ("c", "Réponse C… l'océan Indien !"),
      ("d", "Réponse D… l'océan Arctique !"), ("mot", "Alors… c'est ton dernier mot ?"), ("bravo", "Oui ! Bonne réponse ! Bravo !")]
EN = [("intro", "Question number three… for three bubbles!"), ("q", "What is the largest ocean on Earth?"),
      ("a", "A… the Atlantic Ocean!"), ("b", "B… the Pacific Ocean!"), ("c", "C… the Indian Ocean!"),
      ("d", "D… the Arctic Ocean!"), ("mot", "So… is that your final answer?"), ("bravo", "Yes! That's right! Well done!")]

def req(url, data=None, headers=None):
    h = {"Ocp-Apim-Subscription-Key": KEY, "User-Agent": "calmos-voix"}
    h.update(headers or {})
    r = urllib.request.Request(url, data=data, headers=h, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(r, timeout=60) as f:
            return f.read()
    except urllib.error.HTTPError as e:
        print("Erreur HTTP", e.code, url.split("?")[0].rsplit("/", 1)[-1]); return None

voix = json.loads(req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/voices/list") or "[]")
print(len(voix), "voix disponibles")
STY = ["excited", "cheerful", "friendly"]
def style(v):
    s = [x for x in STY if x in (v.get("StyleList") or [])]
    return s[0] if s else ""
def garde(v):
    loc, n = v["Locale"], v["ShortName"]
    if loc == "fr-CA": return True
    if loc == "fr-FR": return style(v) or "Multilingual" in n or any(k in n for k in ("Denise", "Henri"))
    if loc == "en-US": return bool(style(v)) or n in ("en-US-AndrewMultilingualNeural", "en-US-AvaMultilingualNeural")
    return False
choix = [v for v in voix if garde(v)]
# au plus 8 en français et 6 en anglais
fr = [v for v in choix if v["Locale"].startswith("fr")][:8]
en = [v for v in choix if v["Locale"].startswith("en")][:6]
liste = []
for v in fr + en:
    n, loc, st = v["ShortName"], v["Locale"], style(v)
    L = FR if loc.startswith("fr") else EN
    ok = 0
    for k, t in L:
        corps = f"<prosody rate='+8%' pitch='+4%'>{html.escape(t)}</prosody>"
        if st: corps = f"<mstts:express-as style='{st}' styledegree='1.6'>{corps}</mstts:express-as>"
        ssml = (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
                f"xml:lang='{loc}'><voice name='{n}'>{corps}</voice></speak>")
        a = req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1", ssml.encode(),
                {"Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3"})
        if a:
            open(f"{OUT}/{n}-{k}.mp3", "wb").write(a); ok += 1
    liste.append({"id": n, "locale": loc, "nom": v.get("LocalName") or v.get("DisplayName"), "genre": v.get("Gender"), "style": st, "fichiers": ok})
    print(n, loc, v.get("Gender"), st or "-", ok)
json.dump(liste, open(f"{OUT}/voix.json", "w"), ensure_ascii=False, indent=1)
