# Calmos (app française de jeux relaxants, PWA + Android Capacitor)

## Build et publication
- Dépôt /home/claude/calmos : `index.html` est GÉNÉRÉ (ne jamais l'éditer à la main) par `node scripts/build-index.js` à partir de `index.src.html` (squelette + marqueurs `/*@inclure chemin*/`) et des sources : `games/<jeu>/` (un dossier par jeu : jeu.js, musique.js, tuto.js, apparence*.css…), `shared/` rangé par sujet (core, input, ui, salons, reglages, boutique, en-ligne, monde/aquarium, monde/histoire, musique, donnees, mots), `web/` (service worker, anti-zoom), `mobile/` (OTA, push). Plan d'ensemble dans README.md. Aussi : `sw.js`, `native/calmos-native.js` (AdMob/UMP, bouton retour), `android/` (Capacitor), `politique-confidentialite/`.
- Après CHAQUE modif : bump `sw.js` (`V='nds-gsNNN'`) + numéro de version (`const APPV = "vNNNN · gsNNN"` en tête de shared/reglages/ecrans.js) ; `node scripts/build-index.js` ; vérifier les scripts inline avec `node --check` (« bad 0 ») ; publier l'artifact « Calmos copie » (slug 81d5d5b7-ce75-4652-b7c0-af705cbb26ee, https://claude.ai/artifact/H2tifCrKnQmz27P7sa3ttM) via publish_files, path /home/claude/calmos/index.html, label « vNNNN … », base_version = version live (en cas de 409, reprendre `live`).
- Push : GitHub seulement quand l'utilisateur dit « push » ; GitHub + OTA quand il dit « push sur les 2 » : mettre `[ota]` dans le message du commit poussé sur main, l'action GitHub `.github/workflows/ota.yml` construit, signe (secret OTA_CLE_PRIVEE) et publie dans atplab/calmos-updates (la clé n'est pas dans les sessions ; `npm run update` seulement sur le PC). « Pull les nouveautés » = récupérer atplab/calmos. `git add -A .`, `git pull --rebase`, commit avec les trailers `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et `Claude-Session: <url session>`.
- Version Android : android/app/build.gradle (versionCode / versionName ; incrémenter si Play Console dit « déjà utilisé »). L'utilisateur génère lui-même l'AAB signé.

## Tests et pièges
- Playwright Python (chromium), retirer les overlays `.sfr,#famlock,#apsc,#ntt,#apm`, `st.set('sty:i',1)`, poser `calmos-family-v1` = {band:'adult'}. Ouvrir : salle d'arcade `hub('brick')`, Motuiles `scrOpenIA()`, échecs `chBegin(chNewGame({k:'loc'}))`, dames `dmBegin(dmNew({k:'loc'}))`.
- Appareils : Galaxy S25 Ultra (Android 17, 120 Hz) et tablette ≈ 1152×610 px CSS en paysage, 720×1152 en portrait. Piège : `cqw` sur le conteneur lui-même se résout sur l'ancêtre ; utiliser des `%`.
- Barre du haut (`.top.stk`) : uniquement en CSS, jamais repositionnée en JS ni `#app` zoomé dans les jeux. Tester à 390, 699, 700, 1091 et 1364 px de large.
- Firefox : fond noir et jeux sans décor = uBlock Origin chez l'utilisateur (pas un bug).

## Règles permanentes
- Achats en argent réel cachés depuis la v2124 (`ACHATS_OUVERTS` dans shared/boutique/produits.js) : ne les remettre que quand l'utilisateur le dit. Tout nouvel objet payant (pack, clé, bulles) doit se cacher avec cet interrupteur.
- Chaque jeu, et chaque nouveau jeu, a un tutoriel interactif comme premier niveau (bouton « Passer le tutoriel ») ; chaque nouveauté de gameplay a son mini-tutoriel. Moteur : shared/ui/tutoriel.js (`TU.run`) + registre shared/ui/tutoriels-jeux.js (`TJ.ajouter(id, {ecran, garde, etapes})`), un games/<jeu>/tuto.js par jeu. Textes courts, tutoiement, Zeni comme guide.
- Input : passer par `shared/input/` (`Input.sur(actions, fn)`, actions abstraites), jamais d'écouteur clavier direct dans un jeu. Jeux : fonctions `pXxx(r)`, actions `act.*`.
- Refontes (Social, cartes, interface…) : plan et maquettes validées avant de coder, puis une étape à la fois.
- Ricochets : calme, sans vocabulaire de pêche, pub, chronomètre ni pression ; aucune image prise sur internet (droits d'auteur), sons naturels (pas de bruit blanc).
- Social : amis réservés aux comptes adultes et adolescents ; garder Firebase sous ~3 000 lectures par jour.
- Résumé du samedi (shared/ui/semaine.js, tableau NV) : à chaque version visible par les joueurs, ajouter une ligne courte en langage joueur [date, n/c/f, emoji, texte].

## Préférences
- Réponses très brèves en français, peu de narration, peu d'appels d'outils, ne pas relire ni vérifier en trop. Conversations longues = coûteuses : proposer d'en ouvrir une nouvelle.

## Historique
- Tout le détail par version (v1266 → v1821 : refacto, Noël, Ricochets, aquarium, Social, cartes, images par seconde…) est dans `docs/journal.md`. Ne pas le lire en entier : y chercher avec grep le jeu ou le fichier concerné avant de modifier du code existant. Ajouter les nouvelles notes de version à la fin de `docs/journal.md` (une ligne courte), pas ici.
- v1945 · gs1197 : Pêche Cuisine, Roi des fromages (ck40, légendaire) redessiné à sa demande : meule entamée (la part manquante = la bouche), pâte à trous, croûte dorée, couronne à pointes de fromage, cape bleue à hermine, queue = une part. Animations rdf* (monde-cuisine.css) : mâchouille (CSS d: path), couronne qui se balance, pierres qui scintillent, cape, queue, fromage qui coule, bulles des trous. Fichiers : games/peche/poissons-cuisine.js (D.ck40), monde-cuisine.css.
- v1946 · gs1198 : Roi des fromages (ck40) refait dans le style des poissons de l'aquarium, à sa demande (forme de meule entamée gardée) : épaisseur de croûte, trous en relief, œil à iris et reflets (pupille qui regarde, rdflk), queue, nageoire du ventre et nageoire de côté à rayons (rdfqu, rdfna, rdfpe), couronne d'or posée de biais sur la croûte (rdfcr, rdfgm), cape de velours attachée sous la couronne avec plis et ourlet d'hermine ondulé (rdfcp), reflet (rdfsh), bords coupés qui suivent la bouche (rdflv). Fichiers : games/peche/poissons-cuisine.js (D.ck40), monde-cuisine.css.
- v1947 · gs1199 : Roi des fromages (ck40), à sa demande : l'intérieur de la bouche n'est plus rouge (plus de langue), c'est de la pâte dans l'ombre (dégradé ck40m).
