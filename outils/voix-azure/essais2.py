"""2e essai : voix françaises Azure plus enjouées (HD, multilingues, styles, prosodie plus marquée). Clé jamais affichée."""
import json, os, urllib.request, urllib.error, html
KEY = os.environ["AZURE_SPEECH_KEY"].strip(); REG = os.environ["AZURE_SPEECH_REGION"].strip()
OUT = "essais-voix-azure-2"; os.makedirs(OUT, exist_ok=True)
FR = [("intro", "Question numéro trois… pour trois bulles !"), ("q", "Quel est le plus grand océan de la Terre ?"),
      ("a", "Réponse A… l'océan Atlantique !"), ("b", "Réponse B… l'océan Pacifique !"), ("c", "Réponse C… l'océan Indien !"),
      ("d", "Réponse D… l'océan Arctique !"), ("mot", "Alors… c'est ton dernier mot ?"), ("bravo", "Oui ! Bonne réponse ! Bravo !")]
def req(url, data=None, headers=None):
    h = {"Ocp-Apim-Subscription-Key": KEY, "User-Agent": "calmos-voix"}; h.update(headers or {})
    r = urllib.request.Request(url, data=data, headers=h, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(r, timeout=60) as f: return f.read()
    except urllib.error.HTTPError as e:
        print("Erreur HTTP", e.code); return None
V = json.loads(req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/voices/list") or "[]")
fr = [v for v in V if v["Locale"].startswith("fr-")]
print("Voix françaises :")
for v in fr: print(" ", v["ShortName"], v.get("Gender"), v.get("StyleList") or "")
STY = ["excited", "cheerful", "friendly"]
def style(v):
    s = [x for x in STY if x in (v.get("StyleList") or [])]; return s[0] if s else ""
# françaises HD ou multilingues (hors celles du 1er essai), puis voix anglaises multilingues qui ont un style joyeux et parlent français
deja = {"fr-CA-Sylvie:DragonHDLatestNeural", "fr-CA-Thierry:DragonHDLatestNeural"}
choix = [v for v in fr if v["ShortName"] not in deja and ("DragonHD" in v["ShortName"] or "Multilingual" in v["ShortName"])][:8]
choix += [v for v in V if v["Locale"] == "en-US" and "Multilingual" in v["ShortName"] and style(v)][:3]
# Denise et Henri encore, avec le style poussé au maximum et une prosodie plus marquée
choix += [v for v in V if v["ShortName"] in ("fr-FR-DeniseNeural", "fr-FR-HenriNeural")]
liste = []
for v in choix:
    n, st = v["ShortName"], style(v)
    loc = "fr-FR" if not v["Locale"].startswith("fr") else v["Locale"]
    ok = 0
    for k, t in FR:
        corps = f"<prosody rate='+12%' pitch='+8%'>{html.escape(t)}</prosody>"
        if not v["Locale"].startswith("fr"): corps = f"<lang xml:lang='fr-FR'>{corps}</lang>"
        if st: corps = f"<mstts:express-as style='{st}' styledegree='2'>{corps}</mstts:express-as>"
        ssml = (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
                f"xml:lang='{loc}'><voice name='{n}'>{corps}</voice></speak>")
        a = req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1", ssml.encode(),
                {"Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3"})
        if a: open(f"{OUT}/{n.replace(':', '_')}-{k}.mp3", "wb").write(a); ok += 1
    liste.append({"id": n, "locale": v["Locale"], "genre": v.get("Gender"), "style": st, "fichiers": ok})
    print(n, v.get("Gender"), st or "-", ok)
json.dump(liste, open(f"{OUT}/voix.json", "w"), ensure_ascii=False, indent=1)
