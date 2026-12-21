"""2e essai : voix françaises Azure plus enjouées (HD, multilingues, styles, prosodie plus marquée). Clé jamais affichée."""
import json, os, urllib.request, urllib.error, html
KEY = os.environ["AZURE_SPEECH_KEY"].strip(); REG = os.environ["AZURE_SPEECH_REGION"].strip()
OUT = "essais-voix-azure-3"; os.makedirs(OUT, exist_ok=True)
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
STY = ["excited", "cheerful", "friendly"]
def style(v):
    s = [x for x in STY if x in (v.get("StyleList") or [])]; return s[0] if s else ""
# 3e essai : voix MAI de Microsoft qui ont des émotions (excited, joyful), et Henri au maximum
VAR = [("fr-FR-Marc:MAI-Voice-2.1", "excited"), ("fr-FR-Marc:MAI-Voice-2.1", "joyful"), ("fr-FR-Soleil:MAI-Voice-2.1", "excited"),
       ("fr-FR-Soleil:MAI-Voice-2.1", "joyful"), ("fr-FR-HenriNeural", "cheerful")]
byn = {v["ShortName"]: v for v in V}
choix = [(byn[n], s) for n, s in VAR if n in byn]
liste = []
for v, st in choix:
    n = v["ShortName"]
    loc = "fr-FR" if not v["Locale"].startswith("fr") else v["Locale"]
    ok = 0
    for k, t in FR:
        corps = html.escape(t) if "MAI" in n else f"<prosody rate='+12%' pitch='+8%'>{html.escape(t)}</prosody>"
        if not v["Locale"].startswith("fr"): corps = f"<lang xml:lang='fr-FR'>{corps}</lang>"
        if st: corps = f"<mstts:express-as style='{st}' styledegree='2'>{corps}</mstts:express-as>"
        ssml = (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
                f"xml:lang='{loc}'><voice name='{n}'>{corps}</voice></speak>")
        a = req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1", ssml.encode(),
                {"Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3"})
        if a: open(f"{OUT}/{n.replace(':', '_')}-{st}-{k}.mp3", "wb").write(a); ok += 1
    liste.append({"id": n, "locale": v["Locale"], "genre": v.get("Gender"), "style": st, "fichiers": ok})
    print(n, v.get("Gender"), st or "-", ok)
json.dump(liste, open(f"{OUT}/voix.json", "w"), ensure_ascii=False, indent=1)
