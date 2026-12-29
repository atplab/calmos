/* Ricochets : mode Niveaux. 100 niveaux = 10 lieux × 10 (RC_LIEUX, lieux.js) ; tous les lieux sont construits.
 *
 * RC_NIVEAUX[i] = { id (1..100), lieu, n (1..10 dans le lieu), nom, pierres (lancers disponibles),
 *   obj: { rebonds?, distance? (dans un même lancer), portes? (toutes les paires de bouées), cibles? (toutes, dans
 *          l'ordre), nenuphars? (nombre de nénuphars différents touchés), vagues? (vaguelettes différentes qui ont
 *          soulevé la pierre), feuilles? (grandes feuilles différentes touchées) } ; portes, cibles, nénuphars, vagues et
 *          feuilles s'additionnent d'un lancer à l'autre ; fumerolles? (traversées), ilots? (touchés), glaces? (plaques
 *          où la pierre a glissé), idem,
 *   objets: [[type, x, z, rayon, angle, force]] avec type "b" bouée (par paires : une porte), "c" cible flottante (dans
 *          l'ordre de la liste), "n" nénuphar (relance la pierre), "r" rocher qui affleure (arrête la pierre),
 *          "v" vaguelettes (crique : rayon = demi-longueur de la crête, angle = sens de la crête ; soulèvent la pierre),
 *          "k" courant (fjord : rayon = demi-largeur de la bande, angle = sens du courant, force en m/s ; dévie la
 *          pierre à chaque contact ; rivière : toujours vers la droite, angle 0, et toute la rivière file doucement,
 *          RC_LIEUX[i].courant), "f" grande feuille (automne : relance la pierre, moins fort qu'un nénuphar),
 *          "u" fumerolle (volcan : rayon ; son souffle soulève la pierre qui la traverse ou y touche l'eau),
 *          "i" îlot de sable (lagune : rayon, angle = sens de l'îlot allongé ; la pierre y ricoche, ou y glisse et s'y
 *          pose), "g" plaque de glace (lac gelé : rayon ; la pierre glisse loin dessus puis repart sur l'eau),
 *   etoiles: { l: [lancers max pour 2★, pour 3★], r?: [ou rebonds dans un lancer pour 2★, pour 3★] },
 *   pierre?: pierre du lieu (RC_PIERRES) gagnée à la première réussite }
 * Pour ajouter un lieu : le décrire dans RC_LIEUX (pret: 1), écrire sa variante de décor dans rendu.js, puis ses
 * 10 niveaux ici (id = (lieu - 1) * 10 + n).
 * Écrans : carte des lieux → chemin des 10 niveaux → jeu → fin (réussite avec étoiles, ou « encore une fois »).
 * Sauvegarde : rc:niv = { id: étoiles }, rc:inv = { type: 1 }, rc:jrn = [{ t, n, l, niv, d }], rc:reg.pierre.
 * Récompense : 6 bulles (et 6 fragments de nacre) par niveau, à la première réussite seulement.
 * Mode illimité de l'application (UNL()) : tous les lieux construits et tous les niveaux sont ouverts.
 * Heure : chaque niveau a son moment, de l'aube (niveau 1) à la nuit (niveau 10) (heureDe ; passage doux par
 *   RICO.momentNiveau) ; en quittant le jeu, on revient au réglage du joueur.
 * Niveaux sans fin : un lieu fini (10 niveaux réussis) propose des niveaux tirés au hasard (genere(lieu, k), graine fixe
 *   pour un k donné : rejouer = même niveau), chacun vérifié avant d'être proposé par des lancers simulés au galet
 *   (faisable()) ; 2 bulles par niveau réussi ; rc:inf = { lieu: niveaux sans fin réussis }.
 * Ricochets libres : un lieu fini peut être choisi pour les Ricochets libres (bouton carte dans la barre du haut ;
 *   rc:reg.libre = lieu ; Zeni toujours).
 * Caméra : pendant le vol, elle suit la pierre (derrière, un peu au-dessus, toujours de face), puis revient ; elle
 * reste à RC_LIEUX[i].recul m de la rive d'en face (par défaut 45 m pour un décor peint, 18 m sinon).
 * window.RCNIV : état et repères à l'écran pour le tutoriel (tuto.js).
 */
(() => {
  "use strict";
  const b = (x, z) => ["b", x, z, 0.24, 0],
    c = (x, z, r) => ["c", x, z, r || 1.5, 0],
    n = (x, z, r, a) => ["n", x, z, r || 0.8, a == null ? (x * 7.3 + z * 3.1) % 6.28 : a],
    r = (x, z, s, a) => ["r", x, z, s || 1, a == null ? (x * 2.7 + z) % 3.14 : a],
    v = (x, z, l, a) => ["v", x, z, l || 2.5, a || 0],
    k = (x, z, w, a, f) => ["k", x, z, w || 2.5, a || 0, f || 1.5],
    f = (x, z, t, a) => ["f", x, z, t || 0.85, a == null ? (x * 5.1 + z * 1.7) % 6.28 : a],
    fu = (x, z, t) => ["u", x, z, t || 1, 0],
    il = (x, z, t, a) => ["i", x, z, t || 2, a || 0],
    gl = (x, z, t) => ["g", x, z, t || 2.5, 0];
  const L1 = [
    { nom: "Premiers ricochets", pierres: 5, obj: { rebonds: 2 }, etoiles: { l: [3, 1] } },
    { nom: "Un peu plus loin", pierres: 5, obj: { distance: 15 }, etoiles: { l: [3, 1] } },
    { nom: "Les deux bouées", pierres: 5, obj: { portes: 1 }, objets: [b(-1.5, 13), b(1.5, 13)], etoiles: { l: [3, 1] } },
    { nom: "Quatre rebonds", pierres: 5, obj: { rebonds: 4 }, etoiles: { l: [3, 2], r: [6, 8] }, pierre: "dore" },
    { nom: "Les couronnes", pierres: 6, obj: { cibles: 2 }, objets: [c(0.4, 9, 1.6), c(-1, 16, 1.7)], etoiles: { l: [3, 2] } },
    { nom: "Slalom", pierres: 6, obj: { portes: 2 }, objets: [b(-2.6, 10), b(-0.3, 10), b(0.6, 19), b(3, 19)], etoiles: { l: [3, 2] } },
    { nom: "Vers le large", pierres: 5, obj: { distance: 30 }, etoiles: { l: [3, 1] }, pierre: "ardoise" },
    { nom: "Trois couronnes", pierres: 7, obj: { cibles: 3 }, objets: [c(-1.2, 8, 1.5), c(1.4, 15, 1.6), c(-0.5, 23, 1.8)], etoiles: { l: [4, 3] } },
    { nom: "Six rebonds", pierres: 6, obj: { rebonds: 6, portes: 1 }, objets: [b(-1.6, 20), b(1.6, 20)], etoiles: { l: [3, 2], r: [8, 10] } },
    { nom: "Le grand tour", pierres: 7, obj: { cibles: 2, distance: 35 }, objets: [c(0, 12, 1.6), c(1.4, 26, 1.8)], etoiles: { l: [4, 3] } },
  ];
  const L2 = [
    { nom: "Le premier nénuphar", pierres: 5, obj: { nenuphars: 1 }, objets: [n(0.3, 9, 0.85), n(-2, 13, 0.75), n(2.4, 15, 0.75)], etoiles: { l: [3, 1] } },
    { nom: "Sauts de nénuphar", pierres: 5, obj: { rebonds: 4 }, objets: [n(0, 8, 0.85), n(-1.5, 14, 0.8), n(1.8, 19, 0.8)], etoiles: { l: [3, 2], r: [6, 8] } },
    { nom: "Deux nénuphars", pierres: 6, obj: { nenuphars: 2 }, objets: [n(-0.5, 8, 0.85), n(1, 13, 0.8), n(-1.2, 18, 0.8), n(1.5, 23, 0.75)], etoiles: { l: [3, 2] } },
    { nom: "Couronnes de l’étang", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.8, 10, 1.4), n(0.6, 14, 0.8), c(1.2, 19, 1.5)], etoiles: { l: [3, 2] }, pierre: "vert" },
    { nom: "La porte des saules", pierres: 6, obj: { portes: 1, nenuphars: 1 }, objets: [b(-1.4, 11), b(1.4, 11), n(0, 17, 0.85), n(2, 21, 0.75)], etoiles: { l: [3, 2] } },
    { nom: "Au bout de l’étang", pierres: 5, obj: { distance: 20 }, objets: [n(0, 10, 0.85), n(0.8, 17, 0.8), n(-1, 23, 0.75)], etoiles: { l: [3, 1] } },
    { nom: "Trois couronnes vertes", pierres: 7, obj: { cibles: 3 }, objets: [c(1, 8, 1.3), n(-0.3, 11, 0.75), c(-1.3, 14, 1.4), c(0.8, 20, 1.5)], etoiles: { l: [4, 3] } },
    { nom: "Le chemin des fleurs", pierres: 6, obj: { nenuphars: 3 }, objets: [n(-0.6, 7.5, 0.8), n(0.8, 11, 0.75), n(-1, 15, 0.75), n(1.2, 19, 0.75), n(-0.4, 24, 0.7)], etoiles: { l: [3, 2] }, pierre: "mousse" },
    { nom: "Sept rebonds", pierres: 6, obj: { rebonds: 7 }, objets: [n(0.5, 12, 0.8), n(-1.5, 18, 0.75), n(1.5, 25, 0.75)], etoiles: { l: [3, 2], r: [9, 11] } },
    { nom: "Le bouquet", pierres: 7, obj: { cibles: 2, nenuphars: 2 }, objets: [n(0, 8, 0.8), c(-1.4, 12, 1.4), n(1.3, 15, 0.75), n(-0.8, 20, 0.75), c(1, 24, 1.5)], etoiles: { l: [4, 3] } },
  ];
  const L3 = [
    { nom: "Les premiers rochers", pierres: 5, obj: { rebonds: 3 }, objets: [r(-2.6, 14, 1), r(3, 20, 1.2)], etoiles: { l: [3, 1] } },
    { nom: "Entre les rochers", pierres: 5, obj: { portes: 1 }, objets: [r(-3.6, 12, 1.1), b(-1.3, 15), b(1.3, 15), r(3.3, 17, 1)], etoiles: { l: [3, 1] } },
    { nom: "Eau claire", pierres: 5, obj: { distance: 30 }, objets: [r(0.6, 16, 0.9), r(-3, 24, 1.3), r(4, 28, 1.2)], etoiles: { l: [3, 1] } },
    { nom: "Couronnes de pierre", pierres: 6, obj: { cibles: 2 }, objets: [r(-0.9, 9, 0.8), c(1.4, 12, 1.5), r(2.1, 19, 1), c(-1.2, 22, 1.6)], etoiles: { l: [3, 2] }, pierre: "quartz" },
    { nom: "Six rebonds clairs", pierres: 6, obj: { rebonds: 6 }, objets: [r(-1.9, 18, 1), r(2.3, 26, 1.2), r(-0.3, 34, 1.3)], etoiles: { l: [3, 2], r: [8, 10] } },
    { nom: "Le col", pierres: 6, obj: { portes: 2 }, objets: [b(-2.4, 11), b(-0.2, 11), r(1.6, 14, 0.9), b(0.6, 20), b(2.8, 20)], etoiles: { l: [3, 2] } },
    { nom: "Trois couronnes d’altitude", pierres: 7, obj: { cibles: 3 }, objets: [c(0, 9, 1.4), r(-2.1, 12, 1), c(-1.5, 16, 1.5), r(1.7, 19, 1), c(1, 24, 1.6)], etoiles: { l: [4, 3] } },
    { nom: "Vers les sommets", pierres: 6, obj: { distance: 45 }, objets: [r(-1.6, 25, 1.1), r(2.6, 35, 1.3)], etoiles: { l: [3, 1] }, pierre: "granit" },
    { nom: "Huit rebonds", pierres: 7, obj: { rebonds: 8, portes: 1 }, objets: [b(-1.5, 24), b(1.5, 24), r(-3, 14, 1), r(3.5, 30, 1.2)], etoiles: { l: [3, 2], r: [10, 12] } },
    { nom: "Le grand lac", pierres: 8, obj: { cibles: 3, distance: 40 }, objets: [c(-1, 10, 1.4), r(1.6, 15, 1), c(1.2, 19, 1.5), c(-0.8, 28, 1.7), r(-2.6, 33, 1.2)], etoiles: { l: [4, 3] } },
  ];
  // Crique : eau claire, rochers calcaires ; nouveauté = vaguelettes qui soulèvent la pierre
  const L4 = [
    { nom: "L’eau claire", pierres: 5, obj: { rebonds: 3 }, objets: [r(-3.2, 15, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "La première vague", pierres: 5, obj: { vagues: 1 }, objets: [v(0, 10, 3)], etoiles: { l: [3, 1] } },
    { nom: "Les rochers blancs", pierres: 5, obj: { portes: 1 }, objets: [r(-2.8, 11, 1), b(-1.2, 14), b(1.2, 14), r(2.9, 18, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "Vers la mer", pierres: 6, obj: { distance: 32 }, objets: [v(0, 14, 3.2), r(-3.2, 24, 1.2)], etoiles: { l: [3, 1] }, pierre: "calcaire" },
    { nom: "Deux vagues", pierres: 6, obj: { vagues: 2 }, objets: [v(-0.4, 9, 2.6), v(0.4, 17, 3, 0.12)], etoiles: { l: [3, 2] } },
    { nom: "Couronnes turquoise", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.9, 10, 1.5), v(0, 15, 3), c(1.1, 21, 1.6)], etoiles: { l: [3, 2] } },
    { nom: "Sept rebonds", pierres: 6, obj: { rebonds: 7 }, objets: [v(0, 11, 3.2), v(0.3, 21, 3.4, -0.1)], etoiles: { l: [3, 2], r: [9, 11] }, pierre: "mer" },
    { nom: "Le passage", pierres: 7, obj: { portes: 2 }, objets: [b(-2.2, 10), b(0, 10), r(1.9, 13, 0.9), b(-0.4, 19), b(1.8, 19), v(0.5, 24, 3)], etoiles: { l: [3, 2] } },
    { nom: "Trois couronnes blanches", pierres: 7, obj: { cibles: 3 }, objets: [c(0.8, 8, 1.4), r(-2.4, 12, 1), c(-1, 14, 1.5), v(0, 19, 3), c(1, 25, 1.6)], etoiles: { l: [4, 3] } },
    { nom: "Le bout de la calanque", pierres: 8, obj: { cibles: 2, vagues: 2 }, objets: [v(0, 10, 3), c(-0.8, 16, 1.5), v(0.3, 23, 3.2), c(1, 30, 1.7), r(-2.8, 27, 1.2)], etoiles: { l: [4, 3] } },
  ];
  // Fjord : eau sombre et profonde ; nouveauté = courant qui dévie la pierre à chaque contact
  const L5 = [
    { nom: "Le grand silence", pierres: 5, obj: { distance: 28 }, objets: [r(3.2, 20, 1.2)], etoiles: { l: [3, 1] } },
    { nom: "Le courant", pierres: 5, obj: { cibles: 1 }, objets: [k(0, 12, 4, 0, 1.4), c(2.6, 21, 1.8)], etoiles: { l: [3, 1] } },
    { nom: "Contre le courant", pierres: 6, obj: { portes: 1 }, objets: [k(0, 12, 4, 0, 1.5), b(-2.6, 20), b(-0.2, 20)], etoiles: { l: [3, 1] } },
    { nom: "Six rebonds", pierres: 6, obj: { rebonds: 6 }, objets: [k(0, 16, 3, 0, 1.2), r(3, 22, 1.2)], etoiles: { l: [3, 2], r: [8, 10] }, pierre: "gneiss" },
    { nom: "Les deux rives", pierres: 7, obj: { portes: 2 }, objets: [b(-2.2, 9), b(0, 9), k(0, 14, 3.5, 0, 1.5), b(1.2, 20), b(3.4, 20)], etoiles: { l: [3, 2] } },
    { nom: "Couronnes du fjord", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.8, 10, 1.5), k(0, 15, 3.5, 3.1416, 1.5), c(-2.6, 22, 1.7), r(1.8, 18, 1)], etoiles: { l: [3, 2] } },
    { nom: "Au fond du fjord", pierres: 6, obj: { distance: 42 }, objets: [k(0, 18, 3, 0, 1.4), k(0, 32, 3, 3.1416, 1.4)], etoiles: { l: [3, 1] }, pierre: "schiste" },
    { nom: "Trois couronnes", pierres: 7, obj: { cibles: 3 }, objets: [c(0, 8, 1.4), k(0, 12, 3, 0, 1.5), c(1.9, 16.5, 1.5), r(-1.9, 19, 1), c(0.4, 24, 1.6)], etoiles: { l: [4, 3] } },
    { nom: "Le long courant", pierres: 7, obj: { rebonds: 7, portes: 1 }, objets: [k(0, 14, 4, 0, 1.2), b(-1.3, 26), b(1.7, 26), r(-3, 20, 1.1)], etoiles: { l: [3, 2], r: [9, 11] } },
    { nom: "Les cascades", pierres: 8, obj: { cibles: 3, distance: 35 }, objets: [c(-0.6, 9, 1.4), k(0, 14, 3.5, 0, 1.5), c(1.6, 19, 1.5), k(0, 25, 3.5, 3.1416, 1.5), c(-0.4, 30, 1.7), r(2.6, 27, 1.2)], etoiles: { l: [4, 3] } },
  ];
  // Lac d'automne : feuilles qui tombent ; nouveauté = grandes feuilles qui relancent la pierre (moins qu'un nénuphar)
  const L6 = [
    { nom: "Feuilles d’or", pierres: 5, obj: { rebonds: 3 }, etoiles: { l: [3, 1] } },
    { nom: "La grande feuille", pierres: 5, obj: { feuilles: 1 }, objets: [f(0.2, 9, 0.95), f(-1.9, 13, 0.85), f(2.1, 15, 0.85)], etoiles: { l: [3, 1] } },
    { nom: "Deux feuilles", pierres: 6, obj: { feuilles: 2 }, objets: [f(-0.4, 8, 0.9), f(0.9, 13, 0.85), f(-1, 18, 0.85), f(1.3, 22, 0.8)], etoiles: { l: [3, 2] } },
    { nom: "La porte des érables", pierres: 6, obj: { portes: 1, feuilles: 1 }, objets: [b(-1.3, 11), b(1.3, 11), f(0, 16, 0.9), f(1.8, 20, 0.8)], etoiles: { l: [3, 2] }, pierre: "jaspe" },
    { nom: "Au fil des feuilles", pierres: 5, obj: { distance: 25 }, objets: [f(0, 9, 0.9), f(0.6, 16, 0.85), f(-0.6, 22, 0.85)], etoiles: { l: [3, 1] } },
    { nom: "Couronnes d’automne", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.9, 10, 1.4), f(0.5, 14, 0.85), c(1.1, 19, 1.5)], etoiles: { l: [3, 2] } },
    { nom: "Le chemin doré", pierres: 6, obj: { feuilles: 3 }, objets: [f(-0.5, 7.5, 0.85), f(0.8, 11, 0.8), f(-0.9, 15, 0.8), f(1, 19, 0.8), f(-0.3, 24, 0.75)], etoiles: { l: [3, 2] }, pierre: "gres" },
    { nom: "Huit rebonds", pierres: 6, obj: { rebonds: 8 }, objets: [f(0.4, 12, 0.85), f(-1.2, 18, 0.8), f(1.2, 24, 0.8)], etoiles: { l: [3, 2], r: [10, 12] } },
    { nom: "Trois couronnes rousses", pierres: 7, obj: { cibles: 3 }, objets: [c(0.9, 8, 1.3), f(-0.3, 11, 0.8), c(-1.2, 14, 1.4), f(0.6, 18, 0.8), c(0.7, 21, 1.5)], etoiles: { l: [4, 3] } },
    { nom: "Le bouquet d’automne", pierres: 8, obj: { cibles: 2, feuilles: 2, distance: 28 }, objets: [f(0, 8, 0.85), c(-1.3, 12, 1.4), f(1.2, 15, 0.8), f(-0.8, 20, 0.8), c(1, 25, 1.5)], etoiles: { l: [4, 3] } },
  ];
  // Rivière lente : la rivière file toujours vers la droite ; nouveauté = courant de rivière (veines plus fortes)
  const L7 = [
    { nom: "Au fil de l’eau", pierres: 5, obj: { rebonds: 3 }, objets: [k(0, 11, 3.5, 0, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "La couronne en aval", pierres: 5, obj: { cibles: 1 }, objets: [k(0, 10, 3.5, 0, 1.3), c(2.8, 16, 1.8)], etoiles: { l: [3, 1] } },
    { nom: "Les bouées du gué", pierres: 5, obj: { portes: 1 }, objets: [b(-0.6, 13), b(1.8, 13)], etoiles: { l: [3, 1] } },
    { nom: "Cinq rebonds", pierres: 6, obj: { rebonds: 5 }, objets: [k(0, 13, 3.5, 0, 1.1), r(-3, 15, 1.1)], etoiles: { l: [3, 2], r: [7, 9] }, pierre: "riviere" },
    { nom: "Remonter le courant", pierres: 6, obj: { portes: 1 }, objets: [k(0, 11, 3.5, 0, 1.4), b(-2.8, 17), b(-0.5, 17)], etoiles: { l: [3, 1] } },
    { nom: "Couronnes de la rivière", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.6, 9, 1.5), k(0, 13, 3, 0, 1.2), c(1.6, 18, 1.6)], etoiles: { l: [3, 2] } },
    { nom: "Vers l’autre rive", pierres: 6, obj: { distance: 22 }, objets: [k(0, 10, 3, 0, 1.2), k(0, 19, 3, 0, 1.4)], etoiles: { l: [3, 1] }, pierre: "silex" },
    { nom: "Entre les galets", pierres: 7, obj: { portes: 2 }, objets: [b(-2.4, 9), b(-0.2, 9), r(1.8, 12, 0.9), b(0.4, 17), b(2.8, 17)], etoiles: { l: [3, 2] } },
    { nom: "Le long courant", pierres: 7, obj: { rebonds: 6, portes: 1 }, objets: [k(0, 14, 5, 0, 1), b(-0.2, 21), b(2.4, 21), r(-2.6, 17, 1)], etoiles: { l: [3, 2], r: [8, 10] } },
    { nom: "Le grand méandre", pierres: 8, obj: { cibles: 3, distance: 20 }, objets: [c(0, 8, 1.4), k(0, 11, 3, 0, 1.4), c(2, 15, 1.5), r(-1.6, 18, 1), c(0.6, 22, 1.6)], etoiles: { l: [4, 3] } },
  ];
  // Lac volcanique : sable noir, eau sombre ; nouveauté = fumerolles dont le souffle soulève la pierre
  const L8 = [
    { nom: "Sable noir", pierres: 5, obj: { rebonds: 3 }, objets: [r(3, 16, 1.2)], etoiles: { l: [3, 1] } },
    { nom: "Le souffle", pierres: 5, obj: { fumerolles: 1 }, objets: [fu(0, 10, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "Deux souffles", pierres: 6, obj: { fumerolles: 2 }, objets: [fu(-0.6, 9, 1), fu(0.6, 17, 1.1)], etoiles: { l: [3, 2] } },
    { nom: "La porte de lave", pierres: 6, obj: { portes: 1 }, objets: [r(-3, 11, 1.1), b(-1.2, 14), b(1.2, 14), fu(0, 20, 1)], etoiles: { l: [3, 1] }, pierre: "ponce" },
    { nom: "Porté par la vapeur", pierres: 6, obj: { distance: 28 }, objets: [fu(0, 12, 1.2), fu(0.4, 21, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "Couronnes fumantes", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.8, 10, 1.5), fu(0.2, 15, 1), c(1, 21, 1.6)], etoiles: { l: [3, 2] } },
    { nom: "Sept rebonds", pierres: 6, obj: { rebonds: 7 }, objets: [fu(0, 11, 1.1), fu(-0.3, 19, 1)], etoiles: { l: [3, 2], r: [9, 11] }, pierre: "obsidienne" },
    { nom: "Le chemin des fumerolles", pierres: 7, obj: { fumerolles: 3 }, objets: [fu(-0.5, 8, 1), fu(0.6, 13, 1), fu(-0.4, 18, 1), fu(0.5, 24, 1)], etoiles: { l: [3, 2] } },
    { nom: "Entre les coulées", pierres: 7, obj: { portes: 2 }, objets: [b(-2.2, 9), b(0, 9), r(1.9, 12, 0.9), fu(-0.2, 15, 1), b(-0.4, 20), b(1.8, 20)], etoiles: { l: [3, 2] } },
    { nom: "Le cratère", pierres: 8, obj: { cibles: 3, fumerolles: 2 }, objets: [fu(0, 8, 1), c(-1, 12, 1.4), fu(1, 16, 1), c(1, 20, 1.5), c(-0.5, 26, 1.6)], etoiles: { l: [4, 3] } },
  ];
  // Lagune : eau turquoise et claire ; nouveauté = îlots de sable (la pierre y ricoche, ou y glisse et s'y pose)
  const L9 = [
    { nom: "Eau turquoise", pierres: 5, obj: { rebonds: 4 }, etoiles: { l: [3, 1] } },
    { nom: "Le premier îlot", pierres: 5, obj: { ilots: 1 }, objets: [il(0.3, 12, 2)], etoiles: { l: [3, 1] } },
    { nom: "Deux îlots", pierres: 6, obj: { ilots: 2 }, objets: [il(-1.2, 10, 1.8, 0.3), il(1.4, 17, 2, -0.2)], etoiles: { l: [3, 2] } },
    { nom: "La passe", pierres: 6, obj: { portes: 1 }, objets: [il(-3.4, 12, 2, 0.5), b(-1.1, 15), b(1.1, 15), il(3.6, 16, 2, -0.4)], etoiles: { l: [3, 1] }, pierre: "blanc" },
    { nom: "Au large", pierres: 6, obj: { distance: 35 }, objets: [il(-3, 18, 1.8, 0.2)], etoiles: { l: [3, 1] } },
    { nom: "Couronnes du lagon", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.8, 11, 1.5), il(0.6, 17, 1.8, 0.4), c(1, 24, 1.7)], etoiles: { l: [3, 2] } },
    { nom: "Huit rebonds", pierres: 6, obj: { rebonds: 8 }, objets: [il(-3.2, 16, 2, 0.6), il(3.4, 24, 2, -0.5)], etoiles: { l: [3, 2], r: [10, 12] }, pierre: "calcedoine" },
    { nom: "D’îlot en îlot", pierres: 7, obj: { ilots: 3 }, objets: [il(-0.8, 9, 1.6, 0.4), il(0.9, 15, 1.7, -0.3), il(-0.6, 21, 1.8, 0.2), il(1, 28, 2, -0.2)], etoiles: { l: [3, 2] } },
    { nom: "Le récif", pierres: 7, obj: { portes: 2 }, objets: [b(-2.4, 10), b(-0.2, 10), il(1.9, 13, 1.6, 0.3), b(0.2, 21), b(2.6, 21)], etoiles: { l: [3, 2] } },
    { nom: "Le grand lagon", pierres: 8, obj: { cibles: 3, distance: 40 }, objets: [c(0, 10, 1.5), il(-2.2, 15, 1.8, 0.4), c(1.3, 19, 1.5), c(-0.5, 28, 1.7)], etoiles: { l: [4, 3] } },
  ];
  // Lac gelé au crépuscule : neige, aurore ; nouveauté = plaques de glace où la pierre glisse loin
  const L10 = [
    { nom: "Le premier gel", pierres: 5, obj: { rebonds: 3 }, objets: [r(-3, 15, 1.1)], etoiles: { l: [3, 1] } },
    { nom: "La plaque de glace", pierres: 5, obj: { glaces: 1 }, objets: [gl(0, 11, 3)], etoiles: { l: [3, 1] } },
    { nom: "Glisser loin", pierres: 5, obj: { distance: 30 }, objets: [gl(0, 12, 3.5)], etoiles: { l: [3, 1] } },
    { nom: "La porte du givre", pierres: 6, obj: { portes: 1 }, objets: [gl(0, 9, 3), b(-1.3, 18), b(1.3, 18)], etoiles: { l: [3, 1] }, pierre: "givre" },
    { nom: "Deux plaques", pierres: 6, obj: { glaces: 2 }, objets: [gl(-0.6, 9, 2.6), gl(0.7, 18, 2.8)], etoiles: { l: [3, 2] } },
    { nom: "Couronnes d’hiver", pierres: 6, obj: { cibles: 2 }, objets: [c(-0.8, 10, 1.5), gl(0.4, 15, 2.6), c(0.8, 22, 1.6)], etoiles: { l: [3, 2] } },
    { nom: "Sept rebonds", pierres: 6, obj: { rebonds: 7 }, objets: [gl(-3.2, 14, 2.4), r(3, 20, 1.1)], etoiles: { l: [3, 2], r: [9, 11] }, pierre: "labradorite" },
    { nom: "Le chemin gelé", pierres: 7, obj: { glaces: 3 }, objets: [gl(-0.5, 8, 2.2), gl(0.6, 14, 2.4), gl(-0.3, 20, 2.5)], etoiles: { l: [3, 2] } },
    { nom: "Entre les glaces", pierres: 7, obj: { portes: 2 }, objets: [b(-2.4, 9), b(-0.2, 9), gl(1.5, 13, 2.2), b(0.3, 19), b(2.6, 19), r(-2.8, 15, 1)], etoiles: { l: [3, 2] } },
    { nom: "L’aurore", pierres: 8, obj: { cibles: 3, glaces: 2 }, objets: [gl(0, 8, 2.4), c(-1, 12, 1.4), gl(1, 16, 2.4), c(1.2, 21, 1.5), c(-0.4, 27, 1.7)], etoiles: { l: [4, 3] } },
  ];
  [L1, L2, L3, L4, L5, L6, L7, L8, L9, L10].forEach((liste, i) => liste.forEach((v, k) => RC_NIVEAUX.push({ id: i * 10 + k + 1, lieu: i + 1, n: k + 1, objets: [], ...v })));

  const ID = "ricochets",
    TYPES = { b: 1, c: 2, n: 3, r: 4, v: 5, k: 6, f: 7, u: 8, i: 9, g: 10 };
  const $id = (i) => document.getElementById(i);
  const ev = (nom, f) => {
    if (N.sim) return;
    try {
      RCA.evenement(nom, f);
    } catch (e) {}
  };
  const lieuDe = (id) => RC_LIEUX.find((l) => l.id === id);
  const nivDe = (id) => RC_NIVEAUX.find((v) => v.id === id);
  const sv = () => RICO.sauve.get("niveaux");
  const etoilesLieu = (l) => RC_NIVEAUX.filter((v) => v.lieu === l).reduce((s, v) => s + (sv()[v.id] || 0), 0);
  const fini = (l) => {
    const L = RC_NIVEAUX.filter((v) => v.lieu === l);
    return L.length === 10 && L.every((v) => sv()[v.id]);
  };
  // mode illimité de l'application (UNL) : tous les lieux construits et tous leurs niveaux sont ouverts
  const illimite = () => typeof UNL === "function" && !!UNL();
  // le lieu suivant s'ouvre après 5 niveaux réussis du lieu d'avant
  const cinq = (l) => RC_NIVEAUX.filter((v) => v.lieu === l && sv()[v.id]).length >= 5;
  const lieuOuvert = (l) => !!lieuDe(l) && lieuDe(l).pret && (l === 1 || cinq(l - 1) || illimite());
  const nivOuvert = (v) => v.n === 1 || !!sv()[v.id - 1] || illimite();
  // pierres lançables : le galet et les pierres de CE lieu déjà trouvées (chaque monde a ses pierres)
  const possede = (l) => {
    const inv = RICO.sauve.get("inventaire"),
      lieu = l || N.lieu;
    return ["galet", ...Object.keys(RC_PIERRES).filter((t) => inv[t] && RC_PIERRES[t].lieu === lieu)];
  };
  // pierre choisie, gardée pour chaque lieu (rc:reg.pierres = { lieu: type })
  const choixDe = (l) => {
    const c = (RICO.sauve.get("reglages").pierres || {})[l];
    return possede(l).includes(c) ? c : "galet";
  };

  // ---------- état ----------
  const N = {
    vue: "carte", // carte | chemin | jeu | fin
    lieu: 1,
    v: null, // niveau en cours
    reste: 0,
    lances: 0,
    meilleur: 0,
    rebOK: 0,
    distOK: 0,
    portes: new Set(),
    cible: 0,
    nenu: new Set(),
    vagues: new Set(),
    feuilles: new Set(),
    fumes: new Set(),
    ilots: new Set(),
    glaces: new Set(),
    sim: 0, // essais simulés (vérification des niveaux) : pas de fin de niveau
    fin: null,
    attente: 0,
    choix: "galet",
    vus: {}, // éléments déjà présentés ce niveau
  };
  const CF = { k: 0, pos: [0, 1.6, 0], yaw: 0, pitch: -0.1, dir: [0, 1] };
  const E = RICO.ecrans.niveaux;
  const CAMS = { carte: { yaw: -0.2, pitch: -0.06 }, chemin: { yaw: 0.06, pitch: -0.05 }, jeu: { yaw: 0, pitch: -0.105 } };
  const camVue = () => Object.assign(E.cam, CAMS[N.vue === "fin" ? "jeu" : N.vue] || CAMS.carte);

  // ---------- objets du niveau → rendu ----------
  function poserObjets() {
    const J = RICO.jeu,
      O = (N.v && N.v.objets) || [];
    J.o.fill(0);
    J.s.fill(0);
    O.slice(0, 12).forEach((o, i) => {
      J.o.set([o[1], o[2], o[3], TYPES[o[0]]], i * 4);
      J.s.set([0, 0, o[4] || 0, o[5] || 0], i * 4);
    });
    J.n = Math.min(12, O.length);
    etats();
  }
  // état de chaque objet : 0 normal, 1 prochain (lueur douce), 2 fait
  function etats() {
    const J = RICO.jeu,
      O = (N.v && N.v.objets) || [];
    let ic = 0,
      ib = 0;
    O.slice(0, 12).forEach((o, i) => {
      let e = 0;
      if (o[0] === "c") e = ic < N.cible ? 2 : ic === N.cible ? 1 : 0, ic++;
      else if (o[0] === "b") e = N.portes.has(ib >> 1) ? 2 : 1, ib++;
      else if (o[0] === "n") e = N.v.obj.nenuphars && !N.nenu.has(i) ? 1 : 0;
      else if (o[0] === "v") e = N.v.obj.vagues && !N.vagues.has(i) ? 1 : N.vagues.has(i) ? 2 : 0;
      else if (o[0] === "f") e = N.v.obj.feuilles && !N.feuilles.has(i) ? 1 : 0;
      else if (o[0] === "u") e = N.v.obj.fumerolles && !N.fumes.has(i) ? 1 : N.fumes.has(i) ? 2 : 0;
      else if (o[0] === "i") e = N.v.obj.ilots && !N.ilots.has(i) ? 1 : N.ilots.has(i) ? 2 : 0;
      else if (o[0] === "g") e = N.v.obj.glaces && !N.glaces.has(i) ? 1 : N.glaces.has(i) ? 2 : 0;
      J.s[i * 4] = e;
    });
  }
  const objetsDe = (t) => ((N.v && N.v.objets) || []).map((o, i) => ({ o, i })).filter((x) => x.o[0] === t && x.i < 12);
  const portes = () => {
    const B = objetsDe("b"),
      P = [];
    for (let k = 0; k + 1 < B.length; k += 2) P.push([B[k].o, B[k + 1].o]);
    return P;
  };

  // ---------- accroches du jeu ----------
  const A = RICO.accroches,
    actif = () => RICO.etat.mode === "niveaux" && N.vue === "jeu" && !!N.v;
  A.prochainePierre = () => (RICO.etat.mode === "niveaux" && N.v ? N.choix : null);
  A.avantLancer = () => {
    if (RICO.etat.mode !== "niveaux") return !0;
    if (!actif() || N.reste <= 0 || CF.k > 0.06 || N.attente) return !1;
    N.reste--;
    N.lances++;
    horsOrdre = 0;
    hudNiv();
    return !0;
  };
  A.surface = (x, z) => {
    if (!actif()) return null;
    for (const { o, i } of objetsDe("n"))
      if (Math.hypot(x - o[1], z - o[2]) < o[3] * 0.95) {
        RICO.jeu.s[i * 4 + 1] = RICO.temps();
        RICO.onde(o[1], o[2], 0.5);
        if (N.v.obj.nenuphars && !N.nenu.has(i)) N.nenu.add(i), etats(), hudNiv(1);
        return "nenuphar";
      }
    // grandes feuilles (les lobes laissent des creux : un peu plus petites que leur rayon)
    for (const { o, i } of objetsDe("f"))
      if (Math.hypot(x - o[1], z - o[2]) < o[3] * 0.82) {
        RICO.jeu.s[i * 4 + 1] = RICO.temps();
        RICO.onde(o[1], o[2], 0.45);
        if (!N.feuilles.has(i)) N.feuilles.add(i), etats(), N.v.obj.feuilles && hudNiv(1);
        return "feuille";
      }
    // îlots de sable (allongés, comme ilotD() du shader) et plaques de glace : sols durs au ras de l'eau
    for (const { o, i } of objetsDe("i")) {
      const [lx, lz] = local(o, x, z);
      if (Math.hypot(lx / 1.35, lz / 0.8) < o[3] * 0.95) return toucher("ilots", i, "ilots"), "sable";
    }
    for (const { o, i } of objetsDe("g")) if (Math.hypot(x - o[1], z - o[2]) < o[3] * 0.93) return toucher("glaces", i, "glaces"), "glace";
    // fumerolles : l'eau qui bouillonne au-dessus
    for (const { o, i } of objetsDe("u"))
      if (Math.hypot(x - o[1], z - o[2]) < o[3] * 1.1) {
        RICO.onde(o[1], o[2], 0.4);
        return toucher("fumes", i, "fumerolles"), "souffle";
      }
    // vaguelettes : la bande de la crête
    for (const { o, i } of objetsDe("v")) {
      const [lx, lz] = local(o, x, z);
      if (Math.abs(lx) < o[3] && Math.abs(lz) < 1.1) {
        RICO.jeu.s[i * 4 + 1] = RICO.temps();
        if (!N.vagues.has(i)) N.vagues.add(i), etats(), N.v.obj.vagues && hudNiv(1);
        return "vague";
      }
    }
    return null;
  };
  // un objet touché : il s'éclaire (une fois par seconde au plus : la pierre peut glisser dessus) et compte s'il le faut
  function toucher(ens, i, obj) {
    const S = RICO.jeu.s,
      t = RICO.temps();
    if (!(t - S[i * 4 + 1] < 1)) S[i * 4 + 1] = t;
    if (!N[ens].has(i)) N[ens].add(i), etats(), N.v.obj[obj] && (hudNiv(1), ev("cible", 0.5));
  }
  // coordonnées dans le repère d'un objet tourné (x le long de la crête ou du courant, z en travers)
  const local = (o, x, z) => {
    const a = o[4] || 0,
      dx = x - o[1],
      dz = z - o[2];
    return [Math.cos(a) * dx + Math.sin(a) * dz, -Math.sin(a) * dx + Math.cos(a) * dz];
  };
  // courant : vitesse de l'eau dans la bande (plus faible sur les bords)
  A.courant = (x, z) => {
    if (!actif()) return null;
    // rivière : toute l'eau file doucement (RC_LIEUX[i].courant), plus fort dans les veines de courant
    const fond = lieuDe(N.v.lieu).courant || null;
    for (const { o } of objetsDe("k")) {
      const [lx, lz] = local(o, x, z),
        w = o[3];
      if (Math.abs(lz) < w + 0.5 && Math.abs(lx) < 30) {
        const k = (o[5] || 1.5) * Math.min(1, (w + 0.5 - Math.abs(lz)) / 1);
        return fond ? [Math.max(fond[0], Math.cos(o[4] || 0) * k), fond[1] + Math.sin(o[4] || 0) * k] : [Math.cos(o[4] || 0) * k, Math.sin(o[4] || 0) * k];
      }
    }
    return fond;
  };
  // couronnes : tout contact avec l'eau compte (rebond, glissade, dernier plongeon), dans l'ordre
  let horsOrdre = 0;
  function couronne(x, z) {
    const C = objetsDe("c"),
      c = C[N.cible];
    if (c && Math.hypot(x - c.o[1], z - c.o[2]) < c.o[3]) {
      N.cible++;
      RICO.jeu.s[c.i * 4 + 1] = RICO.temps();
      RICO.onde(c.o[1], c.o[2], 0.7);
      etats();
      hudNiv(1);
      ev("cible", 0.8);
      return;
    }
    // une couronne plus loin dans l'ordre : on le dit doucement, une fois par lancer
    if (!horsOrdre && !N.sim && C.slice(N.cible + 1).some((k) => Math.hypot(x - k.o[1], z - k.o[2]) < k.o[3])) {
      horsOrdre = 1;
      RICO.toast("D’abord la couronne qui brille ✨");
    }
  }
  A.rebond = (rb) => actif() && couronne(rb.x, rb.z);
  A.heurte = (p) => {
    if (!actif()) return !1;
    for (const { o, i } of objetsDe("r")) {
      const s = o[3],
        an = RICO.jeu.s[i * 4 + 2],
        dx = p[0] - o[1],
        dz = p[2] - o[2],
        lx = Math.cos(an) * dx + Math.sin(an) * dz,
        lz = -Math.sin(an) * dx + Math.cos(an) * dz,
        ly = (p[1] + 0.16 * s) / (0.62 * s);
      if ((lx / s) ** 2 + (lz / (0.85 * s)) ** 2 + ly * ly < 1.08) return !0;
    }
    for (const { o } of objetsDe("b")) if (Math.hypot(p[0] - o[1], p[1] - 0.1, p[2] - o[2]) < o[3] + 0.05) return !0;
    return !1;
  };
  // portes : le segment parcouru coupe la ligne entre les deux bouées
  const coupe = (a, b, p, q) => {
    const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    return d(p, q, a) * d(p, q, b) < 0 && d(a, b, p) * d(a, b, q) < 0;
  };
  A.deplace = (a, p) => {
    if (!actif()) return;
    // fumerolles : le souffle chaud pousse la pierre vers le haut quand elle traverse la colonne de vapeur
    if (p[1] < 6)
      for (const { o, i } of objetsDe("u")) {
        const d = Math.hypot(p[0] - o[1], p[2] - o[2]);
        if (d > o[3] * 1.8) continue;
        const P = RICO.pierre(),
          sp = Math.hypot(P.v[0], P.v[1], P.v[2]) || 1,
          dt = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) / sp,
          k = Math.exp(-((d / o[3]) ** 2)) * Math.exp(-Math.max(0, p[1]) / 2.4);
        P.v[1] += 15 * k * dt;
        if (k > 0.25 && P.s === "vol") toucher("fumes", i, "fumerolles");
      }
    if (p[1] > 3) return;
    if (p[1] < 0.03) couronne(p[0], p[2]);
    portes().forEach(([u, w], k) => {
      if (N.portes.has(k) || !coupe([a[0], a[2]], [p[0], p[2]], [u[1], u[2]], [w[1], w[2]])) return;
      N.portes.add(k);
      etats();
      hudNiv(1);
      ev("cible", 0.6);
    });
  };
  A.finLancer = (f) => {
    if (!actif()) return;
    N.meilleur = Math.max(N.meilleur, f.rebonds);
    const o = N.v.obj;
    if (o.rebonds && f.rebonds >= o.rebonds) N.rebOK = 1;
    if (o.distance && f.distance >= o.distance) N.distOK = 1;
    hudNiv(1);
    if (reussi()) attendre(reussite, 1300);
    else if (N.reste <= 0) attendre(echec, 1500);
  };
  const reussi = () => {
    const o = N.v.obj;
    return (
      (!o.rebonds || N.rebOK) &&
      (!o.distance || N.distOK) &&
      (!o.portes || N.portes.size >= portes().length) &&
      (!o.cibles || N.cible >= objetsDe("c").length) &&
      (!o.nenuphars || N.nenu.size >= o.nenuphars) &&
      (!o.vagues || N.vagues.size >= o.vagues) &&
      (!o.feuilles || N.feuilles.size >= o.feuilles) &&
      (!o.fumerolles || N.fumes.size >= o.fumerolles) &&
      (!o.ilots || N.ilots.size >= o.ilots) &&
      (!o.glaces || N.glaces.size >= o.glaces)
    );
  };
  function attendre(f, ms) {
    if (N.sim) return;
    N.attente = 1;
    setTimeout(() => {
      N.attente = 0;
      RICO.etat.mode === "niveaux" && N.vue === "jeu" && f();
    }, ms);
  }

  // ---------- caméra qui suit la pierre ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  A.image = (dt) => {
    if (RICO.etat.mode !== "niveaux") return (CF.k = 0);
    const P = RICO.pierre(),
      cam = RICO.cam,
      suit = N.v && (N.vue === "jeu" || N.vue === "fin") && /^(vol|glisse|flotte|coule)$/.test(P.s);
    if (suit) {
      const vh = Math.hypot(P.v[0], P.v[2]);
      if (vh > 0.6) CF.dir = [P.v[0] / vh, P.v[2] / vh];
      const d = CF.dir;
      const Lc = RICO.lieuActuel();
      let cible = [P.p[0] - d[0] * 4.2, Math.max(1.05, 1.2 + Math.max(P.p[1], 0) * 0.35), Math.max(0, P.p[2] - d[1] * 4.2)],
        rc = Math.hypot(cible[0], cible[2]),
        rmax = RICO.rivLoin(Math.atan2(cible[0], cible[2])) - (Lc.recul != null ? Lc.recul : Lc.peint ? 45 : 18);
      // la caméra reste loin de la rive d'en face (petit étang : on ne colle pas aux roseaux ; décor peint : on ne
      // s'approche pas assez pour voir les touches de peinture grossies)
      if (rc > rmax) (cible[0] *= rmax / rc), (cible[2] *= rmax / rc);
      const k = CF.k < 0.02 ? 1 : 1 - Math.exp(-dt * 4);
      for (let i = 0; i < 3; i++) CF.pos[i] = lerp(CF.pos[i], cible[i], k);
      CF.yaw = lerp(CF.yaw, Math.atan2(d[0], d[1]) * 0.7, k);
      CF.pitch = lerp(CF.pitch, Math.max(-0.32, Math.min(-0.04, Math.atan2(-CF.pos[1], 9))), k);
    }
    CF.k += ((suit ? 1 : 0) - CF.k) * (1 - Math.exp(-dt * (suit ? 2.2 : 1.9)));
    if (CF.k < 0.002) return CF.k && camRepos();
    const e = CF.k * CF.k * (3 - 2 * CF.k);
    cam.pos[0] = lerp(0, CF.pos[0], e);
    cam.pos[1] = lerp(1.6, CF.pos[1], e);
    cam.pos[2] = lerp(0, CF.pos[2], e);
    cam.yaw = lerp(cam.yaw, CF.yaw, e);
    cam.pitch = lerp(cam.pitch, CF.pitch, e);
    RICO.matCam();
  };
  function camRepos() {
    CF.k = 0;
    const cam = RICO.cam;
    cam.pos[0] = 0;
    cam.pos[1] = 1.6;
    cam.pos[2] = 0;
    RICO.matCam();
  }

  // ---------- écrans ----------
  const ICO = {
    etoile: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    retour: '<path d="M15 5l-7 7 7 7"/>',
    cadenas: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    carte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  };
  const svg = (k, c) => `<svg class="${c || "rcIc"}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
  const etoiles = (k, c) => `<span class="${c || "rcEt"}" aria-label="${k} étoile${k > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => `<i class="${i < k ? "on" : ""}">${svg("etoile", "rcEi")}</i>`).join("")}</span>`;
  const plu = (k, m) => k + " " + m + (k > 1 ? (/eau$/.test(m) ? "x" : "s") : "");
  // texte de l'objectif (et sa progression)
  function objTexte(v, court) {
    const o = v.obj,
      t = [],
      ok = (b) => (b ? '<i class="rcOk">✓</i>' : "");
    if (o.rebonds) t.push(`${ok(N.v === v && N.rebOK)}${plu(o.rebonds, "rebond")}`);
    if (o.distance) t.push(`${ok(N.v === v && N.distOK)}${o.distance} m`);
    if (o.portes) {
      const k = v.objets.filter((x) => x[0] === "b").length >> 1;
      t.push(N.v === v && !court ? `${ok(N.portes.size >= k)}Bouées ${N.portes.size}/${k}` : k > 1 ? `Passe entre ${k} paires de bouées` : "Passe entre les bouées");
    }
    if (o.cibles) {
      const k = v.objets.filter((x) => x[0] === "c").length;
      t.push(N.v === v && !court ? `${ok(N.cible >= k)}Couronnes ${N.cible}/${k}` : `${plu(k, "couronne")}${k > 1 ? " dans l’ordre" : ""}`);
    }
    if (o.nenuphars) t.push(N.v === v && !court ? `${ok(N.nenu.size >= o.nenuphars)}Nénuphars ${N.nenu.size}/${o.nenuphars}` : `${plu(o.nenuphars, "nénuphar")} à toucher`);
    if (o.vagues) t.push(N.v === v && !court ? `${ok(N.vagues.size >= o.vagues)}Vagues ${N.vagues.size}/${o.vagues}` : o.vagues > 1 ? `Surfe sur ${o.vagues} vagues` : "Surfe sur une vague");
    if (o.feuilles) t.push(N.v === v && !court ? `${ok(N.feuilles.size >= o.feuilles)}Feuilles ${N.feuilles.size}/${o.feuilles}` : `${plu(o.feuilles, "feuille")} à toucher`);
    if (o.fumerolles)
      t.push(N.v === v && !court ? `${ok(N.fumes.size >= o.fumerolles)}Fumerolles ${N.fumes.size}/${o.fumerolles}` : `Traverse ${o.fumerolles > 1 ? o.fumerolles + " fumerolles" : "une fumerolle"}`);
    if (o.ilots) t.push(N.v === v && !court ? `${ok(N.ilots.size >= o.ilots)}Îlots ${N.ilots.size}/${o.ilots}` : `${o.ilots > 1 ? o.ilots + " îlots" : "Un îlot"} à toucher`);
    if (o.glaces) t.push(N.v === v && !court ? `${ok(N.glaces.size >= o.glaces)}Glace ${N.glaces.size}/${o.glaces}` : `Glisse sur ${o.glaces > 1 ? o.glaces + " plaques" : "une plaque"} de glace`);
    return t.join(" · ");
  }
  const vig = (L) => `<svg viewBox="0 0 100 100" aria-hidden="true">${L.vignette}</svg>`;

  // carte des lieux : des îles reliées par un chemin de pierres
  function carteHTML() {
    const pay = innerWidth > innerHeight * 1.15,
      W = pay ? 700 : 320,
      H = pay ? 290 : 520,
      pts = RC_LIEUX.map((L, i) => {
        if (pay) {
          const row = i < 5 ? 0 : 1,
            k = row ? 9 - i : i;
          return [70 + k * 140, 70 + row * 150 + (k % 2 ? 14 : -8)];
        }
        return [i % 2 ? 228 : 92, 44 + i * 48];
      });
    const chemin = pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ");
    const iles = RC_LIEUX.map((L, i) => {
      const [x, y] = pts[i],
        ouv = lieuOuvert(L.id),
        et = L.pret ? etoilesLieu(L.id) : 0,
        cls = !L.pret ? " rcBient" : ouv ? (N.lieu === L.id ? " rcIci" : "") : " rcFerme";
      return `<button class="rcIle${cls}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%;--c:${L.couleur}" data-a="rcLieu" data-v="${L.id}" aria-label="${esc(L.nom)}${!L.pret ? " (bientôt)" : ouv ? ", " + et + " étoiles sur 30" : " (fermé)"}"${ouv ? "" : ' aria-disabled="true"'}><span class="rcVg">${vig(L)}${!ouv && L.pret ? `<span class="rcCad">${svg("cadenas")}</span>` : ""}</span><b>${esc(L.court)}</b><small>${!L.pret ? "Bientôt" : ouv ? `${svg("etoile", "rcEi")}${et}/30` : "Fini le lieu d’avant"}</small></button>`;
    }).join("");
    return `<div class="rcCarte rcMap${pay ? " pay" : ""}" id="rcMap"><h2>Les lieux</h2><div class="rcMapZ" style="aspect-ratio:${W}/${H};width:min(100%,calc((calc(100dvh / var(--zp, 1)) - ${pay ? 230 : 250}px) * ${(W / H).toFixed(3)}))"><svg class="rcMapF" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${chemin}"/></svg>${iles}</div></div>`;
  }
  // chemin des 10 niveaux du lieu
  function cheminHTML() {
    const L = lieuDe(N.lieu),
      V = RC_NIVEAUX.filter((v) => v.lieu === N.lieu),
      s = sv(),
      prochain = V.find((v) => !s[v.id] && nivOuvert(v)),
      W = 500,
      H = 170,
      pts = V.map((v, i) => {
        const row = i < 5 ? 0 : 1,
          k = row ? 9 - i : i;
        return [50 + k * 100, 44 + row * 86 + (k % 2 ? 8 : -6)];
      });
    const chemin = pts.map((p, i) => (i ? (i === 5 ? "C" + (p[0] + 70) + " " + (pts[4][1] + 10) + " " + (p[0] + 70) + " " + (p[1] - 10) + " " : "L") : "M") + p[0] + " " + p[1]).join(" ");
    const btns = V.map((v, i) => {
      const [x, y] = pts[i],
        ouv = nivOuvert(v),
        e = s[v.id] || 0,
        cls = !ouv ? " rcFerme" : v === prochain ? " rcProch" : e ? " rcFait" : "";
      return `<button class="rcNv${cls}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%" data-a="rcNiv" data-v="${v.id}" aria-label="Niveau ${v.n} : ${esc(v.nom)}${ouv ? "" : " (fermé)"}"${ouv ? "" : ' aria-disabled="true"'}><span class="rcNvP">${ouv ? v.n : svg("cadenas")}</span>${ouv && e ? etoiles(e, "rcEt rcEtP") : ""}</button>`;
    }).join("");
    const inf = (st.get("rc:inf", {}) || {})[N.lieu] || 0,
      sansFin = fini(N.lieu)
        ? `<div class="rcInf"><button class="rcGo" data-a="rcInf">Niveaux sans fin</button><small>${inf ? plu(inf, "niveau") + " sans fin réussi" + (inf > 1 ? "s" : "") : "De nouveaux niveaux, sans fin, dans ce lieu"}</small></div>`
        : "";
    return `<div class="rcCarte rcChem" id="rcChem" style="--c:${L.couleur}"><div class="rcChH"><button class="rcBk" data-a="rcCarteL" aria-label="Retour à la carte des lieux">${svg("retour")}${svg("carte")}</button><h2>${esc(L.nom)}</h2><span class="rcChS">${svg("etoile", "rcEi")}${etoilesLieu(N.lieu)}/30</span></div><div class="rcChZ" style="aspect-ratio:${W}/${H}"><svg class="rcMapF" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${chemin}"/></svg>${btns}</div>${prochain ? `<p class="rcChO">Niveau ${prochain.n} : ${objTexte(prochain, 1)}</p>` : `<p class="rcChO">Tous les niveaux sont réussis 🌿</p>`}${sansFin}</div>`;
  }
  function finHTML() {
    const f = N.fin,
      v = N.v,
      suiv = v.aleatoire ? null : nivDe(v.id + 1),
      ok = v.aleatoire || (suiv && suiv.lieu === v.lieu);
    if (!f.ok)
      return `<div class="rcCarte rcFin"><h2>Plus de pierres</h2><p>Ce n’est rien : recommence quand tu veux.</p><p class="rcFinO">${objTexte(v)}</p><div class="rcFinB"><button class="rcGo" data-a="rcRejouer">Recommencer</button><button class="rcRet" data-a="rcChemin">Le chemin</button></div></div>`;
    const P = f.pierre && RC_PIERRES[f.pierre];
    return `<div class="rcCarte rcFin"><h2>Niveau réussi !</h2>${etoiles(f.etoiles, "rcEt rcEtG")}<p class="rcFinS">${f.etoiles < 3 ? (v.etoiles.r ? "Moins de pierres ou plus de rebonds : plus d’étoiles." : "Avec moins de pierres : plus d’étoiles.") : "Parfait !"}</p>${f.bulles != null ? `<p class="rcFinG">${f.bulles ? "+" + f.bulles + " bulles 🫧" : "Mode calme : pas de bulles"}</p>` : ""}${P ? `<div class="rcNP"><span class="rcPc" style="--p:${col(P)}"></span><div><b>Nouvelle pierre !</b><span>${esc(P.n)} : ${esc(P.txt || "")}</span></div></div>` : ""}<div class="rcFinB">${ok ? `<button class="rcGo" data-a="rcSuivant">Niveau suivant</button>` : fini(v.lieu) && lieuDe(v.lieu + 1) ? `<button class="rcGo" data-a="rcCarteL">${lieuDe(v.lieu + 1).pret ? "Lieu suivant" : "La carte"}</button>` : ""}<button class="rcRet" data-a="rcRejouer">Rejouer</button><button class="rcRet" data-a="rcChemin">Le chemin</button></div></div>`;
  }
  const col = (P) => `rgb(${P.col.map((x) => Math.round(Math.min(1, x * 1.15) * 255)).join(",")})`;
  E.panneau = () => (N.vue === "carte" ? carteHTML() : N.vue === "chemin" ? cheminHTML() : N.vue === "fin" && N.fin ? finHTML() : "");
  function afficher() {
    const p = $id("rcPan");
    if (!p || RICO.etat.mode !== "niveaux") return;
    p.innerHTML = E.panneau();
    // petit écran : la carte défile, le lieu où il est rendu se voit
    requestAnimationFrame(() => {
      const ici = document.querySelector("#rcMap .rcIci"),
        cad = ici && ici.closest("#rcMap");
      if (cad && cad.scrollHeight > cad.clientHeight + 2) cad.scrollTop = ici.offsetTop - cad.clientHeight / 2;
    });
    p.classList.toggle("on", !!p.innerHTML);
    p.classList.toggle("rcPanH", N.vue === "carte");
    document.body.classList.toggle("rcNivJeu", N.vue === "jeu");
    N.vue !== "jeu" && $id("rcHud") && $id("rcHud").classList.remove("on");
    camVue();
    hudNiv();
  }

  // ---------- jeu : objectif, pierres restantes, choix de la pierre ----------
  function dom() {
    const l = $id("rcL");
    if (!l || $id("rcNvH")) return;
    l.insertAdjacentHTML(
      "beforeend",
      `<div class="rcNvH" id="rcNvH"><button class="rcBk" data-a="rcChemin" aria-label="Revenir au chemin des niveaux">${svg("retour")}</button><div class="rcObj" id="rcObj" aria-live="polite"></div><div class="rcRes" id="rcRes"></div></div><div class="rcPie" id="rcPie"></div><div class="rcFiche" id="rcFiche" aria-live="polite"></div>`,
    );
  }
  // ---------- fiche d'une pierre (doigt maintenu sur son rond) : son effet, comparé aux autres pierres ----------
  const CRIT = [
    ["Rebonds", (e) => 0.5 + 0.5 * (e.plat || 0), "plat"],
    ["Distance", (e) => 0.5 + 0.5 * (e.lourd || 0), "lourd"],
    ["Flotte", (e) => e.flotte || 0, "flotte"],
  ];
  function ficheHTML(t) {
    const P = RC_PIERRES[t],
      e = P.effet || {},
      L = possede(),
      autres = L.filter((x) => x !== t),
      lignes = CRIT.filter(([, , k]) => k !== "flotte" || L.some((x) => (RC_PIERRES[x].effet || {}).flotte))
        .map(([nom, f, k]) => {
          const v = f(e),
            marques = autres.map((x) => `<i style="left:${Math.round(f(RC_PIERRES[x].effet || {}) * 100)}%;--p:${col(RC_PIERRES[x])}" title="${esc(RC_PIERRES[x].n)}"></i>`).join("");
          return `<li><span>${nom}</span><b class="rcJg"><u style="width:${Math.max(4, Math.round(v * 100))}%;"></u>${marques}</b></li>`;
        })
        .join("");
    // ce qu'elle a de spécial par rapport aux autres pierres de ta poche
    const mieux = CRIT.filter(([, f, k]) => (e[k] || 0) > 0 && autres.every((x) => f(RC_PIERRES[x].effet || {}) < f(e))).map(([nom]) => nom.toLowerCase());
    const note = !autres.length
      ? ""
      : t === "galet"
        ? "La plus simple : aucun effet."
        : mieux.length
          ? `La meilleure de ta poche pour : ${mieux.join(", ")}.`
          : "D’autres pierres de ta poche font mieux, mais elle a son style.";
    return `<b class="rcFiN"><span class="rcPc" style="--p:${col(P)}"></span>${esc(P.n)}</b><p>${esc(P.txt || "")}</p><ul class="rcFiL">${lignes}</ul>${note ? `<p class="rcFiC">${note}</p>` : ""}<small>Les petits ronds : tes autres pierres.</small>`;
  }
  let ficheT = 0,
    ficheV = 0,
    ficheArr = [];
  const ficheCacher = () => {
    clearTimeout(ficheT);
    const f = $id("rcFiche");
    f && f.classList.remove("on");
    if (ficheV) setTimeout(() => (ficheV = 0), 350); // le clic qui suit le lâcher ne change pas la pierre
  };
  function ficheBrancher() {
    const pi = $id("rcPie");
    if (!pi || ficheArr.length) return;
    ficheArr.push(
      Input.sur(
        ["toucher"],
        (a, info) => {
          const b = info.cible && info.cible.closest && info.cible.closest(".rcPc");
          if (!b) return;
          clearTimeout(ficheT);
          ficheT = setTimeout(() => {
            const f = $id("rcFiche");
            if (!f || !RC_PIERRES[b.dataset.v]) return;
            f.innerHTML = ficheHTML(b.dataset.v);
            f.classList.add("on");
            ficheV = 1;
            ev("pierre", 0.3);
          }, 420);
        },
        { cible: pi },
      ),
      Input.sur(["lacher"], ficheCacher, { annulation: !0 }),
      Input.sur(["glisser"], (a, info) => {
        // le doigt quitte la pierre avant l'ouverture : pas de fiche
        if (!ficheV && !(info.cible && info.cible.closest && info.cible.closest(".rcPc"))) clearTimeout(ficheT);
      }),
    );
  }
  const ficheDebrancher = () => {
    ficheArr.forEach((f) => f());
    ficheArr = [];
    ficheCacher();
    ficheV = 0;
  };
  let flashT = 0;
  function hudNiv(flash) {
    const h = $id("rcNvH"),
      pi = $id("rcPie");
    if (!h) return;
    const on = RICO.etat.mode === "niveaux" && N.vue === "jeu" && !!N.v;
    h.classList.toggle("on", on);
    pi && pi.classList.toggle("on", on && possede().length > 1 && RICO.phase() === "main");
    if (!on) return;
    $id("rcObj").innerHTML = `<small>${N.v.aleatoire ? "Sans fin · " + N.v.k : "Niveau " + N.v.n}</small>${objTexte(N.v)}`;
    $id("rcRes").innerHTML = Array.from({ length: N.v.pierres }, (_, i) => `<i class="${i < N.reste ? "on" : ""}"></i>`).join("");
    $id("rcRes").setAttribute("aria-label", plu(N.reste, "pierre") + " " + (N.reste > 1 ? "restantes" : "restante"));
    if (flash) {
      const o = $id("rcObj");
      o.classList.remove("fl");
      void o.offsetWidth;
      o.classList.add("fl");
      clearTimeout(flashT);
      flashT = setTimeout(() => o.classList.remove("fl"), 900);
    }
    if (pi) {
      const P = possede(),
        cle = P.join(",") + "|" + N.choix;
      if (pi.dataset.k !== cle)
        (pi.dataset.k = cle),
          (pi.innerHTML =
            `<b>${esc(RC_PIERRES[N.choix].n)}</b>` +
            P.map((t) => `<button class="rcPc${t === N.choix ? " on" : ""}" style="--p:${col(RC_PIERRES[t])}" data-a="rcPierre" data-v="${t}" aria-label="${esc(RC_PIERRES[t].n)}${t === N.choix ? " (choisie)" : ""}" aria-pressed="${t === N.choix}"></button>`).join(""));
    }
  }
  setInterval(() => RICO.etat.mode === "niveaux" && N.vue === "jeu" && hudNiv(), 400);

  // moment du niveau : de l'aube (niveau 1) à la nuit (niveau 10) ; niveaux sans fin : tiré avec le niveau
  const heureDe = (v) => (v.heure != null ? v.heure : 6.9 + ((v.n - 1) * (22.6 - 6.9)) / 9);
  function jouer(id) {
    const v = typeof id === "object" ? id : nivDe(id);
    if (!v || (!v.aleatoire && !nivOuvert(v)) || !lieuOuvert(v.lieu)) return;
    const go = () => {
      Object.assign(N, { vue: "jeu", v, reste: v.pierres, lances: 0, meilleur: 0, rebOK: 0, distOK: 0, cible: 0, fin: null, attente: 0 });
      N.portes = new Set();
      N.nenu = new Set();
      N.vagues = new Set();
      N.feuilles = new Set();
      N.fumes = new Set();
      N.ilots = new Set();
      N.glaces = new Set();
      N.lieu = v.lieu;
      N.choix = choixDe(v.lieu);
      camRepos();
      poserObjets();
      afficher();
      RICO.nouvelleMain();
      RICO.momentNiveau(heureDe(v));
    };
    // lieu peint : chaque niveau a son décor (graine = id du niveau), peint derrière le fondu
    const g = lieuDe(v.lieu).peint ? v.graine || v.id : null;
    if (RICO.lieuActuel().id !== v.lieu || (g != null && RICO.graine() !== g)) RICO.lieu(v.lieu, { obj: 1, graine: g }).then((ok) => ok && go());
    else go();
  }
  function reussite() {
    const v = N.v,
      s = sv(),
      e = v.etoiles,
      k = 1 + (N.lances <= e.l[0] || (e.r && N.meilleur >= e.r[0]) ? 1 : 0) + (N.lances <= e.l[1] || (e.r && N.meilleur >= e.r[1]) ? 1 : 0),
      prem = v.aleatoire ? !v.fait : !s[v.id],
      gain = v.aleatoire ? 4 : v.id <= 4 ? 2 : v.n >= 9 ? 4 : 3; // 2 aux 4 premiers niveaux, 4 aux 2 derniers de chaque lieu et en sans fin, 3 sinon
    if (v.aleatoire) {
      // niveau sans fin : compté une fois
      if (prem) {
        v.fait = 1;
        const inf = st.get("rc:inf", {}) || {};
        inf[v.lieu] = Math.max(inf[v.lieu] || 0, v.k);
        st.set("rc:inf", inf);
      }
    } else {
      s[v.id] = Math.max(s[v.id] || 0, k);
      RICO.sauve.set("niveaux", s);
    }
    let bulles = null,
      pierre = null;
    if (prem) {
      bulles = typeof dmR === "function" ? dmR(ID, gain) : gain;
      try {
        fl += bulles;
        st.set("fl", fl);
        styGain(gain);
      } catch (x) {}
      if (v.pierre && !RICO.sauve.get("inventaire")[v.pierre]) {
        pierre = v.pierre;
        const inv = RICO.sauve.get("inventaire"),
          j = RICO.sauve.get("journal");
        inv[pierre] = 1;
        RICO.sauve.set("inventaire", inv);
        j.push({ t: pierre, n: 1, l: v.lieu, niv: v.id, d: Date.now() });
        RICO.sauve.set("journal", j);
        setTimeout(() => ev("pierre", 1), 900);
        RICO.toast(`Nouvelle pierre ! <b>${esc(RC_PIERRES[pierre].n)}</b>`);
      }
    }
    for (let i = 0; i < k; i++) setTimeout(() => ev("etoile", (i + 1) / 3), 250 + i * 280);
    N.fin = { ok: 1, etoiles: k, bulles, pierre };
    N.vue = "fin";
    afficher();
  }
  function echec() {
    N.fin = { ok: 0 };
    N.vue = "fin";
    afficher();
  }
  function vers(vue) {
    N.vue = vue;
    if (vue !== "jeu" && vue !== "fin") (N.v = null), (RICO.jeu.n = 0), RICO.momentNiveau(null);
    camRepos();
    afficher();
  }

  // ---------- entrée et sortie du mode ----------
  let rs = null;
  E.pret = 1;
  E.lancer = () => RICO.etat.mode === "niveaux" && N.vue === "jeu" && !!N.v && N.reste > 0;
  E.entrer = () => {
    const rg = RICO.sauve.get("reglages");
    N.vue = "carte";
    N.v = null;
    N.lieu = RICO.lieuActuel().id;
    N.choix = choixDe(N.lieu);
    RICO.jeu.n = 0;
    // le programme avec les objets se compile d'abord en arrière-plan : la carte s'affiche sans attendre
    const l0 = N.lieu;
    RICO.compiler(l0, 1).then(() => RICO.etat.mode === "niveaux" && RICO.lieuActuel().id === l0 && RICO.lieu(l0, { obj: 1, direct: 1, graine: RICO.graine() }));
    // puis, si le navigateur compile sans bloquer, les autres lieux ouverts, un par un : prêts quand on les choisit
    if (RICO.parallele()) {
      const L = RC_LIEUX.filter((x) => x.pret && x.id !== l0 && lieuOuvert(x.id)).map((x) => x.id);
      const suite = () => L.length && RICO.etat.mode === "niveaux" && RICO.compiler(L.shift(), 1).then(() => setTimeout(suite, 200));
      setTimeout(suite, 1500);
    }
    document.body.classList.add("rcNiv");
    dom();
    ficheBrancher();
    camVue();
    rs = () => (N.vue === "carte" || N.vue === "chemin") && afficher();
    addEventListener("resize", rs);
    setTimeout(hudNiv, 0);
  };
  E.sortir = () => {
    N.vue = "carte";
    N.v = null;
    RICO.jeu.n = 0;
    camRepos();
    document.body.classList.remove("rcNiv", "rcNivJeu");
    rs && removeEventListener("resize", rs);
    ficheDebrancher();
    const h = $id("rcNvH"),
      p = $id("rcPie");
    h && h.classList.remove("on");
    p && p.classList.remove("on");
    $id("rcPan") && $id("rcPan").classList.remove("rcPanH");
    RICO.momentNiveau(null);
    RICO.lieu(lieuLibre(), { obj: 0 });
    setTimeout(majLibre, 0);
  };

  Object.assign(act, {
    rcLieu: (v) => {
      const id = +v,
        L = lieuDe(id);
      if (!L) return;
      if (!L.pret) return RICO.toast(`${esc(L.nom)} : bientôt`);
      if (!lieuOuvert(id)) return RICO.toast("Réussis d’abord 5 niveaux du lieu d’avant");
      N.lieu = id;
      if (RICO.lieuActuel().id !== id) {
        const p = $id("rcPan");
        p && p.classList.remove("on");
        // lieu peint : on peint tout de suite le décor du prochain niveau (pas de seconde peinture en le lançant)
        const V = RC_NIVEAUX.filter((v) => v.lieu === id),
          pro = V.find((v) => !sv()[v.id] && nivOuvert(v)) || V[0];
        RICO.lieu(id, { obj: 1, graine: L.peint && pro ? pro.id : undefined }).then(() => N.vue === "carte" && N.lieu === id && vers("chemin"));
      } else vers("chemin");
    },
    rcCarteL: () => vers("carte"),
    rcChemin: () => vers("chemin"),
    rcNiv: (v) => jouer(+v),
    rcRejouer: () => N.v && jouer(N.v.aleatoire ? N.v : N.v.id),
    rcSuivant: () => N.v && (N.v.aleatoire ? jouer(sansFin(N.v.lieu, N.v.k + 1)) : jouer(N.v.id + 1)),
    rcInf: () => fini(N.lieu) && jouer(sansFin(N.lieu, ((st.get("rc:inf", {}) || {})[N.lieu] || 0) + 1)),
    rcLibL: () => {
      const p = $id("rcPan");
      if (!p || RICO.etat.mode !== "libre") return;
      if (p.classList.contains("on")) return p.classList.remove("on");
      const ici = RICO.lieuActuel().id;
      p.innerHTML = `<div class="rcCarte rcLibs"><h2>Où lancer ?</h2><div class="rcLbG">${mondesLibres()
        .map((id) => {
          const L = lieuDe(id);
          return `<button class="rcLbI${id === ici ? " on" : ""}" data-a="rcLibre" data-v="${id}" aria-label="${esc(L.nom)}"><span class="rcVg">${vig(L)}</span><b>${esc(L.court)}</b></button>`;
        })
        .join("")}</div><button class="rcRet" data-a="rcLibL">Fermer</button></div>`;
      p.classList.add("on");
    },
    rcLibre: (v) => {
      const id = +v,
        p = $id("rcPan");
      p && p.classList.remove("on");
      if (!mondesLibres().includes(id) || RICO.etat.mode !== "libre") return;
      const rg = RICO.sauve.get("reglages");
      rg.libre = id;
      RICO.sauve.set("reglages", rg);
      RICO.lieu(id, { obj: 0 });
    },
    rcPierre: (t) => {
      if (ficheV) return;
      if (!RC_PIERRES[t] || !possede().includes(t) || t === N.choix) return;
      N.choix = t;
      const rg = RICO.sauve.get("reglages");
      rg.pierres = { ...(rg.pierres || {}), [N.lieu]: t };
      RICO.sauve.set("reglages", rg);
      RICO.phase() === "main" && RICO.nouvelleMain();
      hudNiv();
    },
  });

  function essaiN(fn, garder) {
    const S = { ...N, portes: new Set(N.portes), nenu: new Set(N.nenu), vagues: new Set(N.vagues), feuilles: new Set(N.feuilles), fumes: new Set(N.fumes), ilots: new Set(N.ilots), glaces: new Set(N.glaces) },
      js = RICO.jeu.s.slice();
    N.sim = 1;
    try {
      return fn();
    } finally {
      if (!garder) Object.assign(N, S), RICO.jeu.s.set(js);
      N.sim = 0;
    }
  }
  // ---------- niveaux sans fin (tirés au hasard, vérifiés par simulation) ----------
  const LETTRE = { bouee: "b", cible: "c", rocher: "r", nenuphar: "n", vague: "v", courant: "k", feuille: "f", fumerolle: "u", ilot: "i", glace: "g" },
    SPEC = { n: "nenuphars", v: "vagues", f: "feuilles", u: "fumerolles", i: "ilots", g: "glaces" },
    NOMS = ["Eau calme", "Le grand large", "Petit détour", "Les reflets", "Doucement", "Le long du rivage", "Les ronds dans l’eau", "Un peu plus loin", "Le chemin clair", "Entre deux rives", "La pierre sage", "Au fil du jour"],
    HEURES = [6.9, 8.5, 10.5, 13, 15.6, 17.4, 18.3, 19.6, 21.2, 22.6];
  const hasard = (g) => {
    let x = (g >>> 0) % 2147483646 || 1;
    return () => (x = (x * 16807) % 2147483647) / 2147483647;
  };
  function genere(lieu, k, essai) {
    const r = hasard(lieu * 7919 + k * 104729 + (essai || 0) * 15485863 + 11),
      L = lieuDe(lieu),
      T0 = (L.objets || []).map((o) => LETTRE[o]).filter(Boolean),
      sp = T0.find((t) => SPEC[t]),
      diff = Math.min(1, k / 12),
      zmax = L.decor === "riviere" ? 24 : 26,
      O = [],
      obj = {},
      libre = (x, z, d) => O.every((o) => Math.hypot(o[1] - x, o[2] - z) > d),
      rnd = (a, b) => a + (b - a) * r(),
      sgn = () => (r() < 0.5 ? -1 : 1);
    // objectifs : un, parfois deux (un peu plus souvent avec le temps)
    const choix = [];
    T0.includes("c") && choix.push("cibles");
    T0.includes("b") && choix.push("portes");
    sp && choix.push("special", "special");
    choix.push("rebonds", "distance");
    const nObj = 1 + (r() < 0.3 + 0.4 * diff ? 1 : 0),
      pris = [];
    while (pris.length < nObj) {
      const c = choix[(r() * choix.length) | 0];
      pris.includes(c) || pris.push(c);
    }
    // courant de la rivière ou du fjord : une veine
    if (T0.includes("k")) {
      const a = L.decor === "riviere" ? 0 : r() < 0.5 ? 0 : 3.1416;
      O.push(["k", 0, Math.round(rnd(10, 16)), rnd(3, 4), a, rnd(1.1, 1.4)]);
    }
    // l'élément propre au lieu (aussi en décor quand il n'est pas l'objectif)
    if (sp && (pris.includes("special") || r() < 0.6)) {
      const besoin = 1 + Math.floor(r() * (1 + 2 * diff)),
        n = Math.min(4, besoin + (r() < 0.5 ? 1 : 0)),
        R = { n: 0.8, v: 3, f: 0.85, u: 1, i: 1.8, g: 2.6 }[sp];
      let z = rnd(8, 10);
      for (let i = 0; i < n && z < zmax; i++) {
        const x = sgn() * rnd(0.2, 1.1);
        O.push([sp, +x.toFixed(2), +z.toFixed(1), R * rnd(0.9, 1.1), sp === "i" ? rnd(-0.5, 0.5) : sp === "v" ? rnd(-0.12, 0.12) : sp === "n" || sp === "f" ? r() * 6.28 : 0, 0]);
        z += sp === "v" || sp === "g" ? rnd(7, 9) : rnd(5, 7);
      }
      if (pris.includes("special")) obj[SPEC[sp]] = Math.min(besoin, O.filter((o) => o[0] === sp).length);
    }
    if (pris.includes("cibles")) {
      const n = 1 + Math.floor(r() * (1 + 2 * diff));
      let z = rnd(8, 10);
      for (let i = 0; i < n; i++) {
        let x = sgn() * rnd(0.3, 1.5);
        for (let t = 0; t < 6 && !libre(x, z, 1.8); t++) x = sgn() * rnd(0.3, 1.6);
        O.push(["c", +x.toFixed(2), +z.toFixed(1), rnd(1.4, 1.7), 0]);
        z += rnd(5.5, 7.5);
      }
      obj.cibles = n;
    }
    if (pris.includes("portes")) {
      const n = 1 + (r() < 0.3 + 0.5 * diff ? 1 : 0);
      let z = rnd(10, 13);
      for (let i = 0; i < n; i++) {
        const c = sgn() * rnd(0, 1),
          g = rnd(1.1, 1.35);
        O.push(["b", +(c - g).toFixed(2), +z.toFixed(1), 0.24, 0], ["b", +(c + g).toFixed(2), +z.toFixed(1), 0.24, 0]);
        z += rnd(7, 9);
      }
      obj.portes = n;
    }
    if (pris.includes("rebonds")) obj.rebonds = 3 + Math.floor(r() * (2 + 4 * diff));
    if (pris.includes("distance")) obj.distance = Math.min(zmax + 4, Math.round(16 + r() * (8 + 10 * diff)));
    // un ou deux rochers sur les côtés
    if (T0.includes("r"))
      for (let i = 0, n = Math.floor(r() * 3); i < n && O.length < 12; i++) {
        const x = sgn() * rnd(2.6, 3.6),
          z = rnd(12, zmax);
        libre(x, z, 2.2) && O.push(["r", +x.toFixed(2), +z.toFixed(1), rnd(0.9, 1.2), r() * 3.14]);
      }
    const nb = Object.keys(obj).length,
      dur = (obj.cibles || 0) > 2 || (obj.portes || 0) > 1;
    return {
      id: "inf-" + lieu + "-" + k,
      aleatoire: 1,
      k,
      lieu,
      n: k,
      nom: NOMS[(r() * NOMS.length) | 0],
      pierres: 5 + nb + (dur ? 1 : 0),
      obj,
      objets: O.slice(0, 12),
      etoiles: obj.rebonds ? { l: [3, 2], r: [obj.rebonds + 2, obj.rebonds + 4] } : { l: [3, nb > 1 || dur ? 2 : 1] },
      graine: 5000 + lieu * 100 + k,
      heure: HEURES[(r() * HEURES.length) | 0],
    };
  }
  // le niveau peut-il être réussi ? (galet, lancers simulés, hasard rejoué à l'identique ; aucun effet visible)
  function faisable(v) {
    const S = { ...N, portes: new Set(N.portes), nenu: new Set(N.nenu), vagues: new Set(N.vagues), feuilles: new Set(N.feuilles), fumes: new Set(N.fumes), ilots: new Set(N.ilots), glaces: new Set(N.glaces) },
      J = RICO.jeu,
      jo = J.o.slice(),
      js = J.s.slice(),
      jn = J.n,
      MR = Math.random,
      D = Math.PI / 180,
      C = [];
    for (const vit of [10, 13, 16, 19]) for (let c = -0.3; c <= 0.301; c += 0.06) C.push({ vitesse: vit, elev: 2 * D, cap: c, sp: 0.85, tilt: 4 * D });
    let s = 7,
      ok = !1;
    Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    Object.assign(N, { vue: "jeu", v, reste: v.pierres, lances: 0, meilleur: 0, rebOK: 0, distOK: 0, cible: 0, attente: 0, choix: "galet" });
    ["portes", "nenu", "vagues", "feuilles", "fumes", "ilots", "glaces"].forEach((k) => (N[k] = new Set()));
    CF.k = 0;
    try {
      poserObjets();
      for (let k = 0; k < v.pierres && !ok; k++) {
        let best = null;
        C.forEach((l, i) => {
          s = 99 + i;
          const e = essaiN(() => (RICO.simuler(l) ? (reussi() ? 1000 : 0) + RCNIV.progres() : -1));
          e > -1 && (!best || e > best.sc) && (best = { sc: e, i });
        });
        if (!best) break;
        s = 99 + best.i;
        ok = essaiN(() => (RICO.simuler(C[best.i]), reussi()), !0);
      }
    } finally {
      Math.random = MR;
      Object.assign(N, S);
      J.o.set(jo);
      J.s.set(js);
      J.n = jn;
      N.sim = 0;
      RICO.nouvelleMain();
    }
    return ok;
  }
  // niveau sans fin numéro k du lieu : le premier tirage qui se réussit (sinon un objectif simple)
  const SF = {};
  function sansFin(lieu, k) {
    const cle = lieu + ":" + k;
    if (SF[cle]) return SF[cle];
    let v = null;
    for (let e = 0; e < 8; e++) {
      v = genere(lieu, k, e);
      if (faisable(v)) break;
      v = null;
    }
    v = v || { ...genere(lieu, k, 0), obj: { rebonds: 3 }, etoiles: { l: [3, 1] } };
    return (SF[cle] = v);
  }
  // ---------- Ricochets libres : les lieux finis ----------
  const mondesLibres = () => [1, ...RC_LIEUX.filter((L) => L.id > 1 && L.pret && (fini(L.id) || illimite())).map((L) => L.id)];
  const lieuLibre = () => {
    const l = RICO.sauve.get("reglages").libre;
    return mondesLibres().includes(l) ? l : 1;
  };
  function majLibre() {
    const tr = document.querySelector(".rcTop .tr");
    if (!tr) return;
    let b = $id("rcLib");
    if (!b) {
      tr.insertAdjacentHTML("afterbegin", `<button class="rcRg" id="rcLib" data-a="rcLibL" aria-label="Changer de lieu">${svg("carte")}</button>`);
      b = $id("rcLib");
    }
    b.hidden = RICO.etat.mode !== "libre" || mondesLibres().length < 2;
  }
  A.ouvrir = () => {
    majLibre();
    const l = lieuLibre();
    l !== 1 && RICO.lieu(l, { obj: 0 });
  };
  const chMode = A.changerMode;
  A.changerMode = (m, a) => {
    chMode(m, a);
    majLibre();
    const p = $id("rcPan");
    a === "libre" && p && p.querySelector(".rcLibs") && p.classList.remove("on");
  };

  // repères pour le tutoriel
  const ecr = (o) => RICO.ecran([o[1], o[0] === "b" ? 0.15 : 0, o[2]]);
  window.RCNIV = {
    vue: () => N.vue,
    mondesLibres: () => mondesLibres(),
    niveau: () => N.v,
    reste: () => N.reste,
    lances: () => N.lances,
    a: (t) => objetsDe(t).length > 0,
    objet: (t, k) => {
      const x = objetsDe(t)[k || 0];
      return x ? ecr(x.o) : null;
    },
    porte: (k) => {
      const p = portes()[k || 0];
      if (!p) return null;
      const a = ecr(p[0]),
        b2 = ecr(p[1]);
      return a && b2 ? [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2] : null;
    },
    prochaineCible: () => {
      const x = objetsDe("c")[N.cible];
      return x ? ecr(x.o) : null;
    },
    portes: () => N.portes.size,
    cibles: () => N.cible,
    nenuphars: () => N.nenu.size,
    vagues: () => N.vagues.size,
    feuilles: () => N.feuilles.size,
    fumerolles: () => N.fumes.size,
    ilots: () => N.ilots.size,
    glaces: () => N.glaces.size,
    // progrès de l'objectif (tests : choisir le meilleur lancer)
    progres: () => N.rebOK + N.distOK + N.portes.size + N.cible + N.nenu.size + N.vagues.size + N.feuilles.size + N.fumes.size + N.ilots.size + N.glaces.size,
    reussi: () => !!N.v && reussi(),
    // vérification des niveaux (tests) : fn() lance des pierres simulées ; garder = ne pas remettre l'état d'avant
    essai: (fn, garder) => essaiN(fn, garder),
    sansFin: (l, k) => sansFin(l, k),
    possede,
    choix: () => N.choix,
    camRepos: () => CF.k < 0.06,
    fiche: () => !!document.querySelector("#rcFiche.on"),
  };
})();
