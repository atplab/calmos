# Poissons « au lavis » : mode d'emploi (pour Claude)

But : refaire toutes les espèces 3D de l'aquarium dans le style choisi par l'utilisateur, à peu de frais.
**À lire : ce fichier, puis UNE fiche proche dans `shared/monde/aquarium/lavis/lot-*.js`. Ne pas relire `moteur.js` (46 Ko), ni les especes-*.js en entier.**

## Style validé (ne plus proposer de variantes)
- Mélange conte + aquarelle, dosage « la moitié ». Corps d'après le VRAI animal, nageoires qui poussent du corps et bougent depuis la racine.
- Attachant par le caractère (regard, paupières, gestes, petites marques de vécu), pas « mignon » ni bébé ; jamais réaliste au point de faire peur.
- Aucune nageoire qui passe à travers une autre.
- La bouche s'arrête AVANT l'œil, comme chez les vrais  : `bouche: [x, y, l]` finit à x − 1,06 × l ≥ oeil[0] + 0,1 × oeilT / S ; si l'œil est haut, elle peut seulement passer dessous avec un vrai écart.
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
`ecailles: [x0, x1, y0, y1, sombre, clair, pas]` · `bouche: [x, y, longueur]` (bout du museau, coin vers l'arrière), `levre` couleur du trait, `joue: [x, y, rayon]` où elle rosit · `iris, cil, paupiere` (= couleur EXACTE de la peau autour de l'œil) · `oeil: [x, y], oeilT, nez: [x, y]`
`motif(g, O, R)` sous les écailles · `dessus(g, O)` par-dessus : ouïe, étoiles d'or, joue (jamais la bouche) · `poils` sourcils et moustaches (`barbes` seules, sans `sourcil` : barbillons du danio)
`nageoires: [{ nom, attache, rayons: [[place 0-1, angle°, longueur, courbure], …], n, lobes, creux, pointe, coin, vie: [ampleur, retard au bout, retard d'un rayon à l'autre, vitesse, frémissement, phase], nu, nv }]`
- `nom` : caud, dos, anale, ventre, pect, corne, pelv (7 au plus, paires comptées deux fois). Attache : `dos: [x0, x1]`, `bas: [x0, x1]` ou `pied: [[x, y], [x, y]]`. Paires : `paire: 1, ecart, mini, decale, z, bombe`. Angles : 0 devant, 90 haut, 180 derrière.
- `raie: 1, envergure, disque` : animal plat vu de dessus.
Caractères : `AMIE` (douce, sourcils), `FIER` (ouvre ses voiles), `VIF` (rame, curieux), `SEREIN` (plane). En créer d'autres dans le lot si l'animal le demande : mêmes champs, `geste(a, G, o)` = ce qu'il fait quand on le touche.
`vivre(K, f, outils)` : ses habitudes. Reprendre celles de l'ancienne espèce (`grep -n "E.<id> = " shared/monde/aquarium/especes-*3d.js`, lire seulement ce bloc) : repos (`K.sigPret`), repas (`f.repas`, `f.repasFin`), visite (`f.vToc`…). Rend `{ avant(dt), geste(a, dt) }`.
Canaux de `a` : face (vers nous), x y z, rl roulis, pt tangage, ry tour, paup [haut, bas, penché, sourire], reg [x, y], ouvre (nageoires), bou (bouche), src (sourcils).
Outils du lot 2 : nageoire `fil: 1` (filaments) menée par `a.fil = [gauche, droite, frisson]` en radians vers l'avant, `a.filv` vitesse · `a.main = [celle qu'on voit, l'autre]`, chacune [x, y, z, présence] : le bout du filament va PILE à ce point (avec `o.dedans(point du monde)` et `main(o, partition, G, recul)` de lot-2.js) · `raye: couleur` + `rayures(g)` et `a.raye = [force, x d'où elles sont revenues]` · `a.fond` 0-1 et `a.teinte` (se fondre) · `o.fini(fn)` range ce que le geste a ajouté à la scène · `o.cadrer(x)` recul pour que x unités devant lui tiennent à l'écran · `f.corps` ses pièces (reflet) · `o.vu.stop = 1` termine le geste quand il veut · grand déplacement = NAGÉ, jamais des points reliés à vitesse constante : courbe lisse + allure simulée (pousse, file, glisse), cap = direction réelle (voir le cerceau de betta) · le corps se courbe tout seul dans les virages (`uCb`) · `place: x` dans un geste = unités libres devant lui (sinon il se retourne d'abord) · `o.degager(x, y)` les autres s'écartent · `o.monter(h)` · objet traversé = deux moitiés, `renderOrder` -20 derrière et 20 devant (voir le cerceau) · `f.hate` presse la nage et les virages (panique du poisson rouge). Dans `calme`, `a` n'a que face, y, rl, pt, src et fil.
Outils du lot 3 : lumière propre, `lumiere(g, O, ton)` peint le masque (gris = ordre d'allumage), `neon`, `brille`, `eteint` dans la fiche, `a.neon = [éclat, éteint 0-1, jusqu'où c'est allumé, ombre du corps, vitesse]` · nageoire `verre` (transparente), `bandes`, `bandeU` · `maille: [nu, nv]` corps plus léger pour un banc · `troupe(o, n, largeur)` : le meneur et ses compagnons NAGENT vers des buts (`T.va(i, but, dt, { max, cap, arr })`, puis `T.maj(dt)` ; `T.L[i].mine/reg/neon/x` = ce que fait chacun) ; dans la fiche d'adoption, les compagnons manquants sont créés puis rangés · `scene(o, h)` le plan où ça se joue · `salle(o, places)` : les amis s'écartent et regardent un geste fait seul · `mener(f, C)`, `nager(C, but, dt, q)` · `f.mene` tient la place d'un poisson mené · `f.large` recule la caméra de la fiche · `BANC` (scene-3d.js) = nombre de compagnons, chacun est un animal complet (`f.suit` = meneur). Dans un geste, ne pas donner à `v.nom` le nom d'une clé de `o.fois` (même rangement).
Outils du lot 4 : `plateau(o, { large, sol, x, haut, bas, fond })` (lot-4.js) : l'animal NAGE jusqu'à sa place, puis `S.g` compte le temps du geste. `S.piece(toile, l, h, x, y, z, ordre)`, `S.ruban(toile, n)` + `.forme(u => [x, y, z, demi-largeur])` (corde, jet, algue), `S.groupe`, `S.pied` (petit tas de sable au pied d'un objet planté), `vivante(…)` (toile repeinte pendant le geste), `S.va(x, y, côté)` (où il se tient), `S.ou` / `S.dans` (plateau ↔ monde), `S.vise(x, y, z, z1)` (le point qu'on voit pile derrière un autre). Il gère seul le sable au-dessus des boutons, le fondu si on reclique, le museau redressé vu d'en haut, et les autres poissons, qui glissent derrière la scène (mesuré : 0 % de passage à travers). À reprendre tel quel pour les lots suivants. · nageoire `motif(q, largeur, hauteur, hasard)` : points ou perles peints sur la toile, racine en bas (`semis`). · relever des taches sur une photo : voir GRAINS (ancistrus).
`f.jeu = (a, dt) => {…}` : prévu pour les scènes avec un décor ou entre poissons (étape finale) ; `f.jeu = null` pour rendre la main.

## Expressions (toutes les espèces, rien à peindre)
La bouche est dessinée par le programme du corps (`BOUCHE` dans moteur.js), la mâchoire bouge vraiment. Liste : `MINES` (content, rieur, surpris, boudeur, endormi, gourmand, savoure, souffle).
Bouche ouverte = vraie ouverture (`MACHOIRE`, sommets du museau) ; bouche ronde = deux lèvres qui s'avancent (`uO`, rayon `rond` dans la fiche). Mettre `bouche` y à la hauteur du bout du museau (milieu dos/ventre de la dernière ligne du profil), sinon elle s'ouvre mal. Barbillons au coin de la bouche. PAS de langue qui sort (refusé deux fois : pas naturel chez un poisson) ; le gourmand gobe, la bouche s'ouvre et se referme. Raie, yeux clos : cils dessinés sur la peau, tournés vers la bouche (`CILS`).
Aussi branchées : curieux (va voir un décor, ou on l'appelle), timide (touché plusieurs fois de suite), emu (ton retour après 3 jours : yeux mouillés ; la larme sur la joue est rare, une fois sur quatre), baille (va se coucher).
`f.mine("surpris", 1.2)` ou, dans un geste ou une scène, `a.mine = "surpris"`. Déjà branché : toucher (chaque caractère a les siennes), repas, visite, sieste. `sourire: 0-1` d'un caractère = son visage au repos.
Contrôle : `python3 outils/poissons/expressions.py id1,id2 sortie.png`.

## Gestes du toucher (demandé : « quelque chose d'unique à chaque poisson »)
Chaque fiche a `gestes: [{ duree, fais(a, G, o) }, …]` : 2 gestes qui n'existent chez aucune autre espèce, tirés du VRAI animal ou de sa légende, bien visibles (l'animal se déplace, laisse quelque chose derrière lui). Un différent à chaque toucher, puis celui du caractère. `lueur` = couleur de l'onde de lumière.
`o` : `boucle(a, q, rayon, o)` (lot-1.js), `o.trace`, `o.etoile`, `o.bulle`, `o.lueur(où, force)`, `o.point`, `o.rythme`, `o.fois`, `o.sens`, `o.haut`, `o.bas`. `a.prof` = se mettre de profil.
Toujours : `f.bond()` répond dans l'instant, même en plein repas, visite ou geste ; tout l'animal est touchable (`f.zone`).
**On doit comprendre l'histoire sans explication** : « il recule et revient » a été refusé (pas clair). Un objet ou un gag lisible, un début, une chute.
Objets tenus par un geste : toujours par `o.objet` ou `o.bulle(…, vy 0)`, ils s'effacent seuls si on reclique (avant, ils restaient figés en l'air).
**Jamais deux fois la même idée** (demandé : trois poissons faisaient une culbute). Un mouvement déjà pris ci-dessous est interdit aux autres, même avec d'autres couleurs. Avant d'écrire un geste : lire cette liste, choisir dans ce que fait le VRAI animal ou dans son nom, puis ajouter la ligne.
| Espèce | Gestes pris |
|---|---|
| koiciel (vieille dame) | le petit somme (ronfle une bulle, sursaute) · le souvenir (petite koï de lumière, émue) · la bulle à souhait (éclate en étoiles) |
| royal | la grande parade (voiles, tour sur lui-même) · le nid de bulles |
| clown | le jongleur (3 balles qui rebondissent sur son front, une lui retombe dessus) · le nez rouge (couine, gonfle en ballon, le soulève, éclate) |
| raieaur | la boucle d'aurore (SEULE à faire une culbute) · les vagues de lumière |
| betta | le rival dans la vitre (son reflet, il se cogne le nez) · le cerceau de lumière (numéro de dauphin : élan, deux sauts, demi-tours en nageant) |
| bettagal | la constellation qui devient couronne · la révérence sous les pétales |
| ange | la feuille (se fond entre deux feuilles, seuls les yeux) · l'auréole qui glisse |
| gourami | dessine un sourire de lumière sur la vitre · la harpe |
| rouge | le caillou oublié · le bocal invisible |
| discus | les petits collés à ses flancs · la frousse, les rayures s'effacent |
| neon | le morse (sa bande s'éteint, puis clignote : AMI ; ses amis répondent) · le retardataire (parti du mauvais côté, il rattrape la file et la pousse) |
| cardinal | le banc dessine un cœur, deux de chaque côté · l'aiguille de la boussole, puis tous au nord |
| danio | la course aller-retour à deux repères numérotés (contourner le piquet 1, puis la porte 2 et son ruban), un couloir chacun · le passage piéton (ses rayures se posent, il traverse de bande en bande) |
| rasbora | tout le banc tourne d'un coup · la pyramide d'acrobates qui s'écroule |
| galaxie | ses points s'allument un à un, sauf le dernier · la petite lune qui l'étourdit, puis se pose sur son nez |
| hachette | fend une grosse bulle en deux, puis chaque moitié en deux, toute fière · poursuit le reflet de son ventre jusque sur son nez |
| platy | la corde à sauter tenue par deux algues, il s'emmêle · le hoquet (« hic ! », une bulle), puis l'énorme |
| molly | la vitre a verdi, il y broute un hublot et nous regarde au travers · les poussières blanches sur son velours, la dernière reste sur sa nageoire |
| cory | la moustache de sable, atchoum · le coquillage à perle qui se referme à son nez |
| ancistrus | sa ventouse coincée sur la vitre, plop · sculpte un petit poisson dans une bûche |
| archer | le tir sur trois bulles, la dernière du coin de l'œil · le recul, il part en arrière |
| flowerhorn | le décorateur, la plante à gauche, à droite, remise où elle était · l'haltérophile sous sa barre à coquillages |

**Le bruit de ce qu'on voit** (demandé, 1er janv. 2027 : « toujours les bop bop fait moins naturels ») : jamais `sfx(note)` dans un geste, toujours `son("frou" | "file" | "bulle" | "bulles" | "pop" | "goutte" | "lueur" | "perle" | "tiret" | "sourire" | "coeur" | "papier" | "toc" | "couine" | "souffle" | "joie", { v, h, pan, dans })` (shared/monde/aquarium/sons-eau.js). Mesurer avec `node outils/poissons/sons.js` : aucun ne dépasse l'ancien bip. Il trouve le souffle d'eau et les attaques franches « agressants » : son modèle est la grosse bulle molle (`ronde`), graves, montée lente, rien au-dessus de 1 kHz, un seul bruit de nage pour tout un banc. Rien qui bourdonne, qui batte ou qui glisse lentement (« fait un peu peur ») ; les notes d'une suite prennent un degré `n` de la gamme de cinq notes, jamais une hauteur au hasard. Les poissons pas encore redessinés gardent leurs anciens sons (`f.gestes`). Pas de clochettes, de tambours ni d'instruments (il ne les aime pas) ; seule la harpe du gourami joue de la musique.
**Un objet qu'on traverse** (porte, cerceau) a de la profondeur : un montant devant le poisson, l'autre derrière, et il est orienté en travers de la nage, jamais à plat face à nous. Son ruban casse au premier passage.

**Rien au-dessus de la surface** (demandé, 1er janv. 2027) : « la plupart des aquariums on ne voit pas par dessus l'eau ». Pas de saut hors de l'eau.

Idées pour la suite, une par espèce (à compléter d'une deuxième, à montrer sur la pellicule) :
- Lot 5 : chirurgien, fait le mort, couché sur le côté · papillon, nage à reculons, son faux œil devant · gramma, nage la tête en bas sous un plafond imaginaire · devil, change de bleu d'un coup, presque noir, puis revient · mandarin, montée en spirale au crépuscule · perroquet, croque du corail et laisse un petit nuage de sable.
- Lot 6 : globe, se gonfle trop et flotte sans pouvoir se diriger · coffre, tourne sur place comme un petit hélicoptère · lune, prend un bain de soleil à plat en surface · napoleon, se laisse gratter la bosse · savon, mousse et glisse · ananas, lance une feuille de sa couronne.
- Lot 7 : rascasse, éventail de peintre qui s'ouvre épine par épine · volant, décolle avec ses ailes · trompette, joue trois notes en bulles · scie, coupe une algue bien droit · urano, disparaît sous le sable, seuls les yeux dépassent · limace, se colle et glisse comme sur une patinoire.
- Lot 8 : levres, défile en marchant et envoie un baiser · mainrouge, marche sur ses mains et fait coucou · lanterne, éteint tout, on ne voit que sa lampe · channa, monte respirer une gorgée d'air · kombucha, pétille et le bouchon saute · pompidou : lire sa fiche.
- Lots 9 à 14 : raie, nage en rase-mottes, le sable s'écarte · requinb, avale une grande gorgée de lumière · regalec, se tient debout comme un ruban · hippo, s'accroche par la queue et se balance · dragonf, devient une algue · meduse, pluie de lueurs · pieuvre, change de couleur puis nuage d'encre · tortue, rentre la tête · loutre, casse un coquillage sur son ventre · manchot, glisse sur le ventre · homard, bernard, crabe : troc de coquille, salut des pinces, marche de côté.
Contrôles : `gestes.py id1,id2` (pellicule) et `toucher.py id1,id2` (vrais clics, 0 perdu attendu).

## Âge et façon de vivre (demandé, 31 déc. 2026)
Chaque espèce a sa personnalité : un âge et une vie à elle, pas seulement ses gestes. En majorité adultes et jeunes adultes ; quelques jeunes, quelques vieux, par-ci par-là.
Champ `age` dans la fiche (`jeune`, `jeune adulte`, `adulte`, `ancien`), lu par le moteur (`AGES`) : vitesse, durée des siestes, regard, paupières, curiosité. Préférer un endroit : `f.aime = (t) => {…}` dans `vivre` (change t.x, t.y, t.z). Une âme (caractère) par espèce, tout en haut de sa fiche. L'âge ne change JAMAIS un poisson en bébé ni en caricature. La vie propre (où il aime être, ce qu'il fait seul, à quel moment de la journée) va dans `vivre`.
Lot 1 : koiciel ancienne · raieaur adulte · royal adulte · clown jeune adulte.
Lot 2 (fait, v2255) : betta jeune adulte, coquet, près de la vitre · bettagal adulte, posée, garde son coin · ange adulte, rêveur, près des plantes · gourami ancien, sage, touche à tout doucement · rouge jeune, étourdi, change d'idée en route · discus adulte, parent tendre, reste au milieu.
Lot 3 (fait, v2267) : neon jeune adulte, blagueur, sa bande brille et les amis répondent · cardinal adulte, tient son cap, se pose dans un rayon de lumière · danio jeune, toujours en haut, sprint le long de la vitre · rasbora adulte, chef de chorale, la vague passe de l'un à l'autre · galaxie jeune adulte, timide, en bas près des plantes, ses points s'éclairent · hachette ancienne, juste sous la surface, plane ailes ouvertes.
Lot 4 (fait, v2287) : platy jeune, sautille au ras du sable · molly adulte, maniaque de la propreté, broute · cory jeune adulte, farceur, fouille le sable · ancistrus ancien, bourru, son coin en bas · archer adulte, guette sous la surface · flowerhorn adulte, costaud au cœur tendre, vient voir qui est là.
Avant de dessiner une espèce : la mesurer sur une vraie photo de profil (hauteur du corps, début et fin de chaque nageoire, œil, en % de la longueur museau-base de la queue). L'œil est une boule de rayon 0.1 * oeilT / S : son haut doit rester sous la ligne du dos, sinon la tête a une bosse.
Gestes du toucher : SEULEMENT quand on le touche. Seul, il fait ses habitudes de `vivre` (`K.sigPret`). Ne pas mélanger les deux sans que l'utilisateur le demande.

## Mouvement (ne pas défaire)
- Chacun sa place (v2254) : `K.ecarter(dt)` (scene-3d.js), une fois par image, pour TOUTES les espèces ; rien à écrire dans une fiche. Le gabarit vient du modèle (`f.gab`). Contrôle : `voisins.py` (contact < 0,5 %, coupe 0). Vue d'ensemble (boutons cachés) : `K.bord` suit la vraie caméra.
- Bas de l'écran : jamais de `B.y0` seul pour un but près de la vitre, prendre `K.plancher(f, z)` (v2250). Joues : `joue(g, x, y, couleur, r)` sans opacité à soi (0,28, choisi le 31 déc.).
- Le cap montré passe par un ressort amorti, vitesse limite `tour` du caractère (rad/s) ; place, roulis et tangage passent par `saut()` : tout saut devient une glissade. Ne jamais écrire `f.g.position` ou `f.g.rotation` ailleurs.
- La queue et les voiles ont du volume (`VOLUME`, ou `volume: [creux, plis]` par nageoire) ; vues de dos, elles passent devant le corps ; ce qui est loin est plus sombre.
- Contrôle : `python3 outils/poissons/mouvement.py id1,id2` (0 saut attendu). `f.net = 1` = posé ailleurs exprès.

## Étapes d'un lot (viser peu d'allers-retours)
1. Lire les blocs des anciennes espèces du lot (couleurs, habitudes, taille) et connaître la vraie silhouette.
2. Écrire `lot-N.js` d'un coup, l'inclure, `node --check`, `node scripts/build-index.js`.
3. `planche.py` ; regarder la planche UNE fois, corriger tout ensemble, la relancer.
4. Supprimer les anciennes fonctions `E.<id>` et leur `memo` si rien d'autre ne s'en sert. Attention aux bébés (`bclown` se sert du memo `clown`) : `grep -n "nom(K)"` avant de couper.
5. Version (`sw.js`, `ecrans.js`), une ligne au journal, publier seulement `index.html` dans « Calmos copie », montrer la planche. Push seulement quand l'utilisateur le dit.

## Ordre
- [x] Lot 1 : koiciel, raieaur, clown, royal
- [x] **Étape A : expressions** (v2240, voir « Expressions »). Demande d'origine : aujourd'hui le sourire est PEINT sur la peau (`sourire()` dans `dessus`). Le détacher en petite bouche dessinée par un programme comme l'œil (content, rieur, surpris « o », boudeur, endormi, gourmand), placée par un champ `bouche: [x, y, taille]` ; expressions nommées `f.mine("surpris", durée)` utilisées par toucher, repas, visite, sommeil. Joue qui rosit, larme ou éclat au besoin. Rester sobre : attachant, pas dessin animé.
- [x] Lot 2 (voiles) : betta, bettagal, ange, gourami, rouge, discus
- [x] Lot 3 (petits bancs, `net: 0.5`) : neon, cardinal, danio, rasbora, galaxie, hachette
- [x] Lot 4 (eau douce) : platy, molly, cory, ancistrus, archer, flowerhorn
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
- [ ] Étape C : scènes avec les décors et entre poissons (`f.jeu`), une fois pour toutes les espèces. Y mettre le salut (demandé) : deux poissons qui se croisent se regardent et sourient, RARE, pas à chaque croisement.
- Objets d'un geste (v2288, demandé) : jamais de sable peint autour ; le pied s'efface dans le vrai sable (`S.piece` s'en charge quand `sol` est donné). Peindre les objets comme les décorations de l'app : `facettes` et `feuille` de lot-4.js (à plat, trois tons, aucun contour). Toujours les regarder aussi la NUIT et au Lagon, avec de vraies décorations à côté.
