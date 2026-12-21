"""2e essai : voix françaises Azure plus enjouées (HD, multilingues, styles, prosodie plus marquée). Clé jamais affichée."""
import json, os, urllib.request, urllib.error, html
KEY = os.environ["AZURE_SPEECH_KEY"].strip(); REG = os.environ["AZURE_SPEECH_REGION"].strip()
OUT = "essais-voix-azure-4"; os.makedirs(OUT, exist_ok=True)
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
# 4e essai : français québécois enthousiaste. (voix, style, accent demandé)
VAR = [("fr-CA-Sylvie:DragonHDLatestNeural", "", ""), ("fr-CA-Thierry:DragonHDLatestNeural", "", ""),
       ("fr-FR-Soleil:MAI-Voice-2.1", "excited", "fr-CA"), ("fr-FR-Marc:MAI-Voice-2.1", "excited", "fr-CA"),
       ("fr-FR-VivienneMultilingualNeural", "", "fr-CA"), ("fr-FR-RemyMultilingualNeural", "", "fr-CA"),
       ("fr-CA-AntoineNeural", "", ""), ("fr-CA-JeanNeural", "", "")]
byn = {v["ShortName"]: v for v in V}
choix = [(byn[n], s, acc) for n, s, acc in VAR if n in byn]
FR = [("intro", "Et voici la question numéro trois… pour trois bulles !"), ("q", "Quel est le plus grand océan de la Terre ?"),
      ("a", "Réponse A… l'océan Atlantique !"), ("b", "Réponse B… l'océan Pacifique !"), ("c", "Réponse C… l'océan Indien !"),
      ("d", "Réponse D… l'océan Arctique !"), ("mot", "Alors… c'est ton dernier mot ?"), ("bravo", "Oui ! Wow ! C'est la bonne réponse ! Bravo !")]
liste = []
for v, st, acc in choix:
    n = v["ShortName"]; ok = 0
    for k, t in FR:
        corps = html.escape(t) if "MAI" in n else f"<prosody rate='+14%' pitch='+10%'>{html.escape(t)}</prosody>"
        if acc: corps = f"<lang xml:lang='{acc}'>{corps}</lang>"
        if st: corps = f"<mstts:express-as style='{st}' styledegree='2'>{corps}</mstts:express-as>"
        ssml = (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' "
                f"xml:lang='fr-CA'><voice name='{n}'>{corps}</voice></speak>")
        a = req(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1", ssml.encode(),
                {"Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3"})
        if a: open(f"{OUT}/{n.replace(':', '_')}-{k}.mp3", "wb").write(a); ok += 1
    liste.append({"id": n, "style": st, "accent": acc, "fichiers": ok}); print(n, st or "-", acc or "-", ok)
json.dump(liste, open(f"{OUT}/voix.json", "w"), ensure_ascii=False, indent=1)
