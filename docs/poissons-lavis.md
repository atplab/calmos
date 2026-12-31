# Poissons « au lavis » : mode d'emploi (pour Claude)

But : refaire toutes les espèces 3D de l'aquarium dans le style choisi par l'utilisateur, à peu de frais.
**À lire : ce fichier, puis UNE fiche proche dans `shared/monde/aquarium/lavis/lot-*.js`. Ne pas relire `moteur.js` (46 Ko), ni les especes-*.js en entier.**

## Style validé (ne plus proposer de variantes)
- Mélange conte + aquarelle, dosage « la moitié ». Corps d'après le VRAI animal, nageoires qui poussent du corps et bougent depuis la racine.
- Attachant par le caractère (regard, paupières, gestes, petites marques de vécu), pas « mignon » ni bébé ; jamais réaliste au point de faire peur.
- Aucune nageoire qui passe à travers une autre.
- La bouche s'arrête AVANT l'œil, comme chez les vrais : `sourire(g, x, y, l…)` finit à x − l ≥ oeil[0] + 0,1 × oeilT / S + 2 ; si l'œil est haut, elle peut seulement passer dessous avec un vrai écart.
- Aucune nageoire ne passe par la tranche ni ne se replie : le moteur borne le battement de `pect` et de `caud` selon l'angle de vue (`vue` dans moteur.js). Le nom de la nageoire doit donc être le bon.
- Nageoires LENTES, plus calmes que dans la vraie vie (clown et combattant jugés trop rapides) : `rame` ≤ 4,6 et vitesse de `vie` ≤ 1,5.
- Aucun décor 3D attaché à un poisson (l'utilisateur a fait retirer l'anémone 3D du clown) : les décors sont peints.
- Poids : un animal = 3 à 5 dessins, ≤ 7 000 triangles, une texture de 1,5 Mo (`net: 0.75`).

## Fichiers
- `shared/monde/aquarium/lavis/moteur.js` : corps, nageoires, yeux, regard, nage, visites, repas, sommeil, trois quarts automatique (jamais de face). Commun à tous.
- `shared/monde/aquarium/lavis/lot-N.js` : environ 6 fiches par lot ; à inclure dans `index.src.html` après le lot précédent (`<script id="aq3lN">`). `Object.assign(AQ3.especes, { id: ANIMAL(fiche) })` remplace l'ancienne espèce.
- `outils/poissons/planche.py id1,id2 sortie.png` : la seule vérification à lancer (planche + rapport, 6 espèces au plus).

- Galerie (bouton « Galerie » de l'aquarium, Calmos copie seulement) : l'utilisateur y voit toutes les espèces ; une espèce passe à « Refait » toute seule dès qu'elle vient de `ANIMAL(fiche)`. Il peut aussi mettre ou retirer chaque animal du bassin pour essayer (`aq:essai`, sans toucher à ses vrais poissons). `AQ3.photo(toile, id)` rend une photo du modèle : à reprendre pour l'étape B.

## Fiche (dessin : tête à droite, y vers le bas ; S = taille d'une unité, longueur du corps ≈ 1,4)
`id, S, c: [cx, cy]` centre · `ame` caractère · `taille: [min, max]`, `ombre: [l, h]` · `museau` arrondi · `peau: [x, y, l, h]` zone peinte
`profil: [[x, dos, ventre, largeur/hauteur], …]` de la queue au museau, d'après une vraie photo de profil
`fond(g, { deg })` dégradé · `pigments, pres, loin` taches d'aquarelle · `voile` 5 couleurs [r,v,b] de la racine au bord · `rayon, rayonA, sec, pli, plein, marge`
`ecailles: [x0, x1, y0, y1, sombre, clair, pas]` · `iris, cil, paupiere` (= couleur EXACTE de la peau autour de l'œil) · `oeil: [x, y], oeilT, nez: [x, y], levre`
`motif(g, O, R)` sous les écailles · `dessus(g, O)` par-dessus : ouïe, étoiles d'or, joue, sourire · `poils` sourcils et moustaches
`nageoires: [{ nom, attache, rayons: [[place 0-1, angle°, longueur, courbure], …], n, lobes, creux, pointe, coin, vie: [ampleur, retard au bout, retard d'un rayon à l'autre, vitesse, frémissement, phase], nu, nv }]`
- `nom` : caud, dos, anale, ventre, pect, corne, pelv (7 au plus, paires comptées deux fois). Attache : `dos: [x0, x1]`, `bas: [x0, x1]` ou `pied: [[x, y], [x, y]]`. Paires : `paire: 1, ecart, mini, decale, z, bombe`. Angles : 0 devant, 90 haut, 180 derrière.
- `raie: 1, envergure, disque` : animal plat vu de dessus.
Caractères : `AMIE` (douce, sourcils), `FIER` (ouvre ses voiles), `VIF` (rame, curieux), `SEREIN` (plane). En créer d'autres dans le lot si l'animal le demande : mêmes champs, `geste(a, G, o)` = ce qu'il fait quand on le touche.
`vivre(K, f, outils)` : ses habitudes. Reprendre celles de l'ancienne espèce (`grep -n "E.<id> = " shared/monde/aquarium/especes-*3d.js`, lire seulement ce bloc) : repos (`K.sigPret`), repas (`f.repas`, `f.repasFin`), visite (`f.vToc`…). Rend `{ avant(dt), geste(a, dt) }`.
Canaux de `a` : face (vers nous), x y z, rl roulis, pt tangage, ry tour, paup [haut, bas, penché, sourire], reg [x, y], ouvre (nageoires), bou (bouche), src (sourcils).
`f.jeu = (a, dt) => {…}` : prévu pour les scènes avec un décor ou entre poissons (étape finale) ; `f.jeu = null` pour rendre la main.

## Étapes d'un lot (viser peu d'allers-retours)
1. Lire les blocs des anciennes espèces du lot (couleurs, habitudes, taille) et connaître la vraie silhouette.
2. Écrire `lot-N.js` d'un coup, l'inclure, `node --check`, `node scripts/build-index.js`.
3. `planche.py` ; regarder la planche UNE fois, corriger tout ensemble, la relancer.
4. Supprimer les anciennes fonctions `E.<id>` et leur `memo` si rien d'autre ne s'en sert. Attention aux bébés (`bclown` se sert du memo `clown`) : `grep -n "nom(K)"` avant de couper.
5. Version (`sw.js`, `ecrans.js`), une ligne au journal, publier seulement `index.html` dans « Calmos copie », montrer la planche. Push seulement quand l'utilisateur le dit.

## Ordre
- [x] Lot 1 : koiciel, raieaur, clown, royal
- [ ] **Étape A, avant les lots : expressions.** Aujourd'hui le sourire est PEINT sur la peau (`sourire()` dans `dessus`). Le détacher en petite bouche dessinée par un programme comme l'œil (content, rieur, surpris « o », boudeur, endormi, gourmand), placée par un champ `bouche: [x, y, taille]` ; expressions nommées `f.mine("surpris", durée)` utilisées par toucher, repas, visite, sommeil. Joue qui rosit, larme ou éclat au besoin. Rester sobre : attachant, pas dessin animé.
- [ ] Lot 2 (voiles) : betta, bettagal, ange, gourami, rouge, discus
- [ ] Lot 3 (petits bancs, `net: 0.5`) : neon, cardinal, danio, rasbora, galaxie, hachette
- [ ] Lot 4 (eau douce) : platy, molly, cory, ancistrus, archer, flowerhorn
- [ ] Lot 5 (récif) : chirurgien, papillon, gramma, devil, mandarin, perroquet
- [ ] Lot 6 (ronds) : globe, coffre, lune, napoleon, savon, ananas
- [ ] Lot 7 (drôles de corps) : rascasse, volant, trompette, scie, urano, limace
- [ ] Lot 8 (caractères) : levres, mainrouge, lanterne, channa, kombucha, pompidou
- [ ] Lot 9 (grands et longs) : raie, requinb, regalec, hippo, dragonf, fleurdelise
- [ ] Lot 10 (fantaisie) : etoile, lumignon, cristalf, mn70, gardien, hockey
- [ ] Lot 11 (fêtes et bébés) : boule, noel, sapin, bclown, bglobe, bhippo, braie
- [ ] Lot 12 (nageurs, extension du moteur) : tortue, beluga, narval, cachalot, lamantin
- [ ] Lot 13 (pattes et poils, extension) : loutre, phoque, manchot, bebeping, axolotl
- [ ] Lot 14 (mous et carapaces, extension) : meduse, pieuvre, seiche, crabe, crevette, bernard, homard
- [ ] Étape B : images 2D (boutique, inventaire, bulle) = PHOTOS des nouveaux modèles prises par un script, pas de redessin.
- [ ] Étape C : scènes avec les décors et entre poissons (`f.jeu`), une fois pour toutes les espèces.
