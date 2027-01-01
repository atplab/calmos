# Pêche, monde Cuisine (4) : « La grande marmite »

Maquette jouable **validée le 1er janv. 2027** (« C'est parfait ! »). Rien n'est encore dans l'app : le monde 4 des joueurs est toujours l'ancien (games/peche/monde-cuisine.js).
Artifact : « La grande marmite », https://claude.ai/artifact/1vjZBKTTmEv9LL6HaUMv6x (slug 0780a527-5e9f-474b-9d66-eaca50fc60bd).

## Fichiers
- `decor-cuisine.js` (`PECUD`) : cuisine, cuisinière, marmite, bouillon, légumes, bol, Zeni en toque ; peint une fois par taille d'écran.
- `jeu-cuisine.js` (`PECUI`) : geste, règles, démonstration, bulle, prises dans le bol, panneau d'essais.
- `outils.js` (`PEOUT`) : copie des outils de decor-cerisiers.js et monde-lac.js. Dans l'app, prendre les originaux, pas cette copie.
- `page.html` : page et CSS. `donnees.json` : les 100 poissons actuels, le coffre et Zeni, tirés de l'app par `extraire.py`.
- `python3 construire.py` fabrique `index.html` (à publier dans l'artifact). `essai.py` : joueur simulé (Playwright), fonction `page()` et geste `BOT`.

## Règles validées
1. Toucher le bouillon lance un croûton ; un poisson caché mord.
2. « Tourne » : tourner le doigt dans le sens du poisson, n'importe où à l'écran ; le courant le rapproche du bol. « Inverse » : il a fait demi-tour. On additionne les virages du trajet (fonction `trace`), la taille et la place du rond ne comptent pas.
3. À contresens trop longtemps, une feuille de basilic s'envole ; sans feuille, il file. Légendaire et coffre ne se perdent jamais.
4. On ne voit que des ombres ; éclaircie brève, au hasard, toutes les 60 à 90 s.
5. Défi « Corsé » (`R.defi` = 1,2, table `DEFI`). Mesuré avec le joueur simulé : commun 8 à 10 s, épique 20 à 35 s, légendaire 30 s environ.
6. Le bol : démonstration en boucle avant les deux premières prises (« Mène le poisson dans le bol ! »), gouttes claires qui tracent le chemin, flèche au début, « Dans le bol ! », et les trois dernières prises posées au milieu du bol, petites.

## Décor validé
Le « Premier » décor, marmite « Cuivre poli » (`POTS.c2`), bol, grille et marmite vus sous le même angle (`VUE` = 0,6), bouillon en remous peints au pixel (aucun trait), planches en fuite, table au premier plan, légumes peints un par un.
Écartés, à ne pas reporter dans l'app : `THEMES` v1 à v4, `POTS` c1 et c3, tout ce qui dépend de `V` (styles gouache, aquarelle, nuit), le panneau « Essais ».

## Reste à faire, une étape à la fois, avec son accord
1. Poissons : planche de 8 dans le style du Lac (outils-poissons.js), puis lots de 12. Garder le Roi des fromages (ck40).
2. Musique jouée par le code, thème cuisine, 2 ou 3 versions au choix ; bruitages à la force de ceux des Cerisiers ; banc anti-tics à 0.
3. Code dans l'app : jeu, tutoriel, règles, anglais. Noms, raretés, chances et prises des joueurs inchangés.
4. À lui demander avant de coder : garder la « Commande de Zeni » et retirer les « bulles de cuisson » ? (conseillé ; il n'a pas encore répondu).
