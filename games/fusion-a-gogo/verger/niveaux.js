/* Les niveaux de Fruits : 1 à 20 ici, puis sans fin, fabriqués par graine (niveauV). Même esprit que ../eau/niveaux.js : une saison et une
   nouveauté tous les dix niveaux, jamais plus dur ; Zeni dans la moitié environ.
   s = la scène (20 le hérisson, 21 les fleurs, 22 le hamac, 23 le jus, 24 les abeilles, 25 la pluie, 26 le vent, 27 la neige, 28 la greffe,
   29 les lucioles, 30 la montgolfière, 31 le pique-nique, 33 la branche, 34 la balançoire) ; star = la vedette quand ce n'est pas Zeni ; fruits, menu, greffes = ce qu'il faut
   fabriquer ; eveil = ce qu'il faut de fusions ; etoiles = à quels lancers une fleur arrive ; eau = le vent ; abeilles, nuage = ils viennent aider */
const PAS_V = [
  [[2, 66, -30], [1, 108, -30], [0, 40, -40], [1, 256, -30], [2, 296, -30], [0, 326, -40]],
  [[1, 60, -30], [0, 98, -40], [2, 34, -60], [2, 262, -30], [1, 306, -30], [0, 332, -50]],
  [[3, 74, -30], [0, 118, -40], [1, 36, -40], [0, 246, -40], [1, 282, -30], [2, 324, -40]],
  [[0, 34, -40], [2, 74, -30], [0, 116, -40], [1, 252, -30], [3, 294, -30], [1, 334, -60]],
  [[1, 42, -40], [1, 122, -40], [2, 82, -30], [0, 242, -40], [2, 282, -30], [1, 326, -40]],
];
const VERGER = [
  { s: 21, mot: "Zeni aimerait une couronne de fleurs.", fin: ["Le verger est en fleurs !", "Zeni ne quitte plus sa couronne."], duree: 112 },
  { s: 20, fruits: [3, 4, 2, 4, 3, 5, 3], mot: "Le hérisson fait ses provisions.", fin: ["Son dos est bien plein !", "Le hérisson rentre à petits pas."], duree: 117 },
  { s: 21, star: "oiseau", mot: "La mésange veut fleurir son nid.", fin: ["Que de fleurs !", "Son nid sent très bon."], etoiles: [8], duree: 122 },
  { s: 20, fruits: [4, 3, 5, 2, 4, 3, 4], mot: "Le hérisson invite toute sa famille.", fin: ["Quel festin !", "Il en a même mis de côté."], etoiles: [6, 18], duree: 127 },
  { s: 30, mot: "Zeni veut voir le verger d’en haut.", fin: ["Bon voyage !", "D’en haut, le verger est tout petit."] },
  { s: 31, star: "lapin", menu: [3, 2, 4, 3, 2, 4, 3, 5, 2, 3], mot: "Le lapin prépare un pique-nique.", fin: ["À table !", "Le lapin a pensé à tout le monde."] },
  { s: 21, mot: "Sa couronne a perdu ses fleurs.", fin: ["La voilà toute neuve !", "Zeni la gardera pour dormir."], etoiles: [7] },
  { s: 30, star: "ecureuil", mot: "L’écureuil rêve de voler.", fin: ["Il vole !", "L’écureuil salue ses noisettes."], etoiles: [9] },
  { s: 20, fruits: [3, 5, 4, 2, 4, 3, 4], mot: "Le hérisson a encore un petit creux.", fin: ["Le voilà bien chargé !", "Il ne passe plus dans sa porte."] },
  { s: 31, menu: [2, 4, 3, 2, 3, 4, 3, 2, 4, 3], mot: "Zeni invite tout le verger.", fin: ["Tout est prêt !", "Il ne manque plus que les amis."], etoiles: [6, 18] },
  { s: 30, mot: "Zeni a trouvé un ballon tout plat.", fin: ["Il est tout rond !", "Zeni part voir la rivière."] },
  { s: 31, star: "herisson", menu: [3, 4, 2, 3, 4, 2, 3, 4, 3, 4], mot: "Le hérisson reçoit des amis.", fin: ["C’est servi !", "Il a piqué une fraise au passage."] },
  { s: 21, star: "oiseau", mot: "La mésange refait son nid.", fin: ["Que de fleurs !", "Ses voisins sont un peu jaloux."], etoiles: [9] },
  { s: 33, mot: "La vieille branche se réveille.", fin: ["Elle est en fleurs !", "Zeni lui a dit bonjour."] },
  { s: 30, star: "lapin", mot: "Le lapin a rendez-vous de l’autre côté.", fin: ["Bon vent !", "Le lapin sera juste à l’heure."], etoiles: [8, 20] },
  { s: 34, star: "lapin", mot: "Le lapin a pendu une balançoire.", fin: ["Elle est prête !", "Le lapin fait le premier tour."] },
  { s: 31, menu: [3, 2, 4, 3, 4, 2, 3, 4, 2, 3], mot: "Une grande nappe, et rien dessus !", fin: ["Quelle belle table !", "Zeni goûte à tout, pour vérifier."], etoiles: [10] },
  { s: 20, fruits: [3, 5, 4, 2, 4, 3, 4], mot: "Le hérisson part en voyage.", fin: ["Il est prêt !", "Il revient dimanche."], etoiles: [7, 19] },
  { s: 31, star: "ecureuil", menu: [3, 4, 3, 2, 4, 3, 2, 4, 5, 2], mot: "L’écureuil a tout mangé hier.", fin: ["C’est réparé !", "Cette fois, il partage."] },
  { s: 30, mot: "Zeni suit les hirondelles.", fin: ["Le voilà parti !", "Les hirondelles l’attendaient."], etoiles: [6, 17] },
];
/* ce que disent les niveaux après le 20 : [phrase du début, titre de fin, phrase de fin], pour Zeni (z) ou pour la vedette de la scène (v) */
const DITS_V = {
  20: { v: [["Le hérisson fait ses provisions.", "Son dos est bien plein !", "Le hérisson rentre à petits pas."], ["Le hérisson a encore un petit creux.", "Le voilà bien chargé !", "Il ne passe plus dans sa porte."], ["Le hérisson reçoit sa grand-mère.", "Quel festin !", "Sa grand-mère en redemande."]] },
  21: {
    z: [["Zeni aimerait une couronne de fleurs.", "Que de fleurs !", "Zeni ne quitte plus sa couronne."], ["Sa couronne a perdu ses fleurs.", "La voilà toute neuve !", "Zeni la gardera pour dormir."], ["Zeni veut une couronne plus haute.", "Elle est magnifique !", "Un papillon s’est posé dessus."]],
    v: [["La mésange refait son nid.", "Que de fleurs !", "Ses voisins sont un peu jaloux."], ["Le vent a défait le nid.", "Il est encore plus beau !", "La mésange chante toute la journée."], ["Bientôt des petits, chez la mésange !", "Le nid est prêt !", "Il ne reste qu’à attendre."]],
  },
  22: {
    z: [["Zeni voudrait faire la sieste.", "Chut… Zeni dort.", "Le verger s’est endormi avec lui."], ["Zeni a couru toute la journée.", "Chut… Zeni dort.", "Il sourit dans son sommeil."], ["C’est l’heure de la sieste.", "Bonne nuit, Zeni.", "Les lucioles veillent sur lui."]],
    v: [["Le hérisson n’arrive pas à dormir.", "Chut… il dort.", "Il ronfle à peine."], ["Le hérisson a trop mangé.", "Chut… il dort.", "Il rêve déjà du goûter."], ["Berce doucement le hérisson.", "Bonne nuit, petit hérisson.", "Les étoiles se sont levées."]],
  },
  23: {
    z: [["Zeni offre du jus à ses amis.", "Tout le monde est servi !", "Zeni a bu le dernier verre."], ["Il fait chaud, et Zeni a soif.", "Santé !", "C’était un mélange tout neuf."], ["Zeni ouvre un petit bar à jus.", "Les verres sont pleins !", "Il a déjà des habitués."]],
    v: [["Le lapin a invité ses cousins.", "Tout le monde est servi !", "Ils sont venus à vingt-deux."], ["Le lapin cherche une nouvelle recette.", "C’est la bonne !", "Un peu de tout, et une paille."], ["Le lapin a couru, il a soif.", "Santé !", "Il repart en sautant."]],
  },
  24: {
    z: [["Zeni aimerait un peu de miel.", "Que de miel !", "Zeni en met partout."], ["Zeni garde la ruche aujourd’hui.", "La ruche est pleine !", "Les abeilles lui disent merci."], ["Les abeilles cherchent des fleurs.", "Que de miel !", "Zeni leur montre le chemin."]],
    v: [["Au travail, petite abeille !", "La ruche est pleine !", "La petite abeille peut se reposer."], ["La reine a commandé du miel.", "Que de miel !", "La reine est très contente."], ["Toute la ruche est réveillée.", "La ruche est pleine !", "Elles dansent pour fêter ça."]],
  },
  25: {
    z: [["Zeni a sorti son parapluie.", "Un arc-en-ciel !", "Zeni fait un vœu."], ["Le ciel est tout gris.", "Un arc-en-ciel !", "La pluie a rincé le verger."], ["Zeni attend le retour du soleil.", "Que de couleurs !", "Il saute dans les flaques."]],
    v: [["La grenouille adore ce temps.", "Un arc-en-ciel !", "La grenouille voulait que ça dure."], ["Il pleut, dit la grenouille, enfin !", "Que de couleurs !", "Elle chante sous sa feuille."], ["La grenouille compte les gouttes.", "Un arc-en-ciel !", "Elle s’est arrêtée à mille."]],
  },
  26: {
    z: [["Zeni prépare un grand saut.", "Et hop, dans les feuilles !", "On recommence ?"], ["Le vent joue avec les fruits.", "Et hop, dans les feuilles !", "Zeni en a jusque dans les poches."], ["Le verger perd ses feuilles.", "Quel beau tas !", "Zeni ne veut plus en sortir."]],
    v: [["L’écureuil veut un lit moelleux.", "Et hop, dans les feuilles !", "Il y fait déjà la sieste."], ["L’écureuil a perdu une noisette.", "Quel beau tas !", "Elle était tout au fond."], ["L’écureuil prépare l’hiver.", "Et hop, dans les feuilles !", "L’hiver peut bien attendre."]],
  },
  27: {
    z: [["Zeni fait un bonhomme de neige.", "Il est magnifique !", "Zeni lui a prêté son chapeau."], ["La première neige est tombée.", "Quel beau bonhomme !", "Zeni l’appelle Flocon."], ["Zeni voudrait un ami de neige.", "Bonjour, toi !", "Ils ont le même sourire."]],
    v: [["Le lapin roule des boules de neige.", "Il est magnifique !", "Le lapin surveille la carotte."], ["Tout est blanc, ce matin.", "Quel beau bonhomme !", "Le lapin lui raconte sa journée."], ["Le lapin joue dehors.", "Bonjour, toi !", "Il lui a mis une écharpe."]],
  },
  28: {
    z: [["Zeni veut inventer un fruit.", "Que de surprises !", "Zeni cherche encore leurs noms."], ["Et si on mélangeait deux fruits ?", "Quel drôle d’arbre !", "Zeni en a goûté un. Miam !"], ["Le petit arbre attend une idée.", "Que de surprises !", "Zeni en plantera d’autres."]],
    v: [["Le lapin s’est fait jardinier.", "Quel drôle d’arbre !", "Le lapin espérait une carotte."], ["Le lapin a une idée bizarre.", "Que de surprises !", "C’était une très bonne idée."], ["Deux fruits, une surprise !", "Quel drôle d’arbre !", "Le lapin en est très fier."]],
  },
  29: {
    z: [["Il fait nuit dans le verger.", "Tout est allumé !", "Zeni n’a plus sommeil."], ["Zeni prépare le bal des lucioles.", "Que le bal commence !", "Zeni danse avec tout le monde."], ["Les lampions sont éteints.", "Tout est allumé !", "On dirait des étoiles."]],
    v: [["Le hérisson ne retrouve plus sa porte.", "Tout est allumé !", "Elle était juste derrière lui."], ["C’est l’anniversaire du hérisson.", "Que la fête commence !", "Les lucioles sont venues en avance."], ["Le hérisson sort la nuit.", "Tout est allumé !", "Il dit merci aux lucioles."]],
  },
  30: {
    z: [["Zeni veut voir le verger d’en haut.", "Bon voyage !", "D’en haut, le verger est tout petit."], ["Zeni a trouvé un ballon tout plat.", "Il est tout rond !", "Zeni part voir la rivière."], ["Zeni suit les hirondelles.", "Le voilà parti !", "Les hirondelles l’attendaient."]],
    v: [["L’écureuil rêve de voler.", "Il vole !", "L’écureuil salue ses noisettes."], ["Le grand voyage de l’écureuil.", "Bon vent !", "Il a promis une carte postale."], ["L’écureuil a le mal des hauteurs.", "Il vole !", "Finalement, il adore ça."]],
  },
  31: {
    z: [["Zeni invite tout le verger.", "Tout est prêt !", "Il ne manque plus que les amis."], ["Une grande nappe, et rien dessus !", "Quelle belle table !", "Zeni goûte à tout, pour vérifier."], ["C’est l’heure du goûter.", "À table !", "Zeni a gardé la meilleure place."]],
    v: [["Le lapin prépare un pique-nique.", "À table !", "Le lapin a pensé à tout le monde."], ["Le lapin fête ses voisins.", "Quelle belle table !", "Il reste même du dessert."], ["Le lapin a oublié les fruits.", "C’est réparé !", "Personne n’a rien vu."]],
  },
  33: {
    z: [["La vieille branche se réveille.", "Elle est en fleurs !", "Zeni lui a dit bonjour."], ["Zeni a trouvé une étagère à fruits.", "Que de fleurs !", "C’était une branche."], ["Cette branche plie, mais elle tient bon.", "Elle est magnifique !", "Zeni l’a remerciée."]],
    v: [["La mésange cherche un perchoir.", "Elle est en fleurs !", "La mésange a la plus belle vue."], ["Une branche toute nue, quel dommage !", "Que de fleurs !", "La mésange y chante déjà."]],
  },
  34: {
    z: [["Zeni a pendu une balançoire.", "Elle est prête !", "Zeni fait le premier tour."], ["Une planche, deux cordes, et des fruits.", "Que de fleurs !", "Zeni attend son tour."]],
    v: [["Le lapin a pendu une balançoire.", "Elle est prête !", "Le lapin fait le premier tour."], ["Le lapin aime que ça penche.", "Que de fleurs !", "Il en veut une plus haute."]],
  },
};
const STARS_V = { 20: "herisson", 21: "oiseau", 22: "herisson", 23: "lapin", 24: "abeille", 25: "grenouille", 26: "ecureuil", 27: "lapin", 28: "lapin", 29: "herisson", 30: "ecureuil", 31: "lapin", 33: "oiseau", 34: "lapin" };
/* la phrase du premier niveau de chaque dizaine : elle présente la nouveauté */
const NEUF_V = { 22: "Zeni voudrait faire la sieste.", 23: "Zeni offre du jus à ses amis.", 24: "Les abeilles sont réveillées !", 25: "Voilà la pluie !", 26: "Le vent pousse tes fruits. Suis les points !", 27: "Il a neigé ! Des fruits dorment dans la glace.", 28: "Deux fruits différents, une surprise !", 29: "Chut… voilà les lucioles." };
const NIVS_V = new Map();
const accueilV = (d) => (d < 10 ? d + 20 : [30, 23, 26, 21, 28, 24, 31, 29, 25, 20, 27, 22][d % 12]); /* 21 hamac, 31 jus, 41 abeilles, 51 pluie, 61 vent, 71 neige, 81 greffe, 91 lucioles ; après 100, tout se mélange */
function dizaineV(d) {
  const R = [accueilV(d)],
    a = accueilV(d + 1),
    P = [20, 21, 30, 31, 22, 23, 24, 25, 26, 27, 28, 29].filter((s) => s > 29 || s < 22 || s <= d + 20);
  for (let i = 1; i < 10; i++) {
    /* la nouveauté revient deux fois dans sa vague, pour qu'on la connaisse */
    if (d < 10 && (i === 3 || i === 7)) {
      R.push(R[0]);
      continue;
    }
    const C = P.filter((s) => s !== R[i - 1] && s !== R[i - 2] && s !== R[i - 3] && !(d < 10 && s === R[0]) && !(i === 9 && s === a));
    R.push(C[Math.floor(rnd(d * 29 + i * 6.1) * C.length)]);
  }
  /* deux niveaux par dizaine changent la forme du jeu : la branche et la balançoire */
  (R[2] = d % 2 ? 34 : 33), (R[5] = d % 2 ? 33 : 34);
  return R;
}
/* ce qu'il faut fabriquer : n fruits de 2 à 5, jamais deux fois le même de suite */
const listeV = (n, r, min = 2) => {
  const T = [];
  for (let i = 0; i < n; i++) {
    let k = min + Math.floor(r(20 + i) * (6 - min));
    if (k === T[i - 1]) k = k === 5 ? min : k + 1;
    T.push(k);
  }
  return T;
};
/* un fruit donné quitte la pile : on compte ce qu'il a coûté (un cran de plus = le double), pour que tous les niveaux durent pareil */
const sommeV = (T, max) => {
  const S = () => T.reduce((a, k) => a + 2 ** k, 0);
  let i = 0;
  while (S() > max) T[T.indexOf(Math.max(...T))]--;
  while (S() < max * 0.86 && i++ < 40) T[T.indexOf(Math.min(...T))]++;
  /* jamais deux pareils de suite, quand on peut */
  for (let j = 1; j < T.length; j++) if (T[j] === T[j - 1]) { const q = T.findIndex((k, m) => m > j && k !== T[j]); q > 0 && ([T[j], T[q]] = [T[q], T[j]]); }
  return T;
};
/* pour qui joue vite : plus de fruits, et un peu plus gros, jamais plus gros qu'une pomme */
const grossit = (T, f) => {
  const M = [...T, 4, 3, 5].slice(0, T.length + Math.round((f - 1) * 1.6)),
    but = 84 * f;
  for (let i = 0; i < 60 && M.reduce((a, k) => a + 2 ** k, 0) < but; i++) {
    const m = Math.min(...M);
    if (m > 4) break;
    M[M.indexOf(m)]++;
  }
  return M;
};
/* les coups prévus, mesurés avec un joueur tranquille simulé (l'ami de passage s'en sert), et ce que demande chaque scène */
const COUPS_V = { 20: 43, 21: 48, 22: 37, 23: 41, 24: 38, 25: 40, 26: 41, 27: 38, 28: 48, 29: 42, 30: 43, 31: 42, 33: 42, 34: 42 };
const EVEIL_V = { 22: 40, 23: 43, 24: 44, 25: 43, 26: 43, 27: 45, 29: 44, 30: 40, 33: 42, 34: 42 };
function niveauV(n) {
  let N = NIVS_V.get(n);
  if (N) return N;
  const d = Math.floor(n / 10),
    p = n % 10,
    r = (i) => rnd(n * 11.3 + i * 4.7);
  if (n < 20) N = { ...VERGER[n] };
  else {
    const s = dizaineV(d)[p],
      z = s !== 20 && (!p || r(1) < 0.6),
      T = DITS_V[s][z ? "z" : "v"],
      t = T[(d + n) % T.length];
    N = { s, mot: t[0], fin: [t[1], t[2]] };
    if (!z) N.star = STARS_V[s];
    if (!p && d < 10) N.mot = NEUF_V[s];
    N.fruits = sommeV(listeV(7, r), 84);
    N.menu = sommeV(listeV(10, r), 96);
    N.greffes = Array.from({ length: 6 }, (_, i) => {
      const a = (p < 3 ? 3 : 2) + Math.floor(r(30 + i) * 2);
      return [a, [2, 3, 4].filter((k) => k !== a)[Math.floor(r(40 + i) * 2)]];
    });
    N.graine = n;
    N.cote = r(18) < 0.5 ? -1 : 1;
    /* les surprises : une fleur ou deux, le vent en automne, un glaçon en hiver, les abeilles ou le nuage en visite ; au dixième, un mélange */
    if (p && r(3) < 0.62) N.etoiles = [6 + Math.floor(r(4) * 4), 18 + Math.floor(r(5) * 5)];
    const sa = saisonV(n, s),
      e = r(10) < 0.5 ? -1 : 1;
    if (s === 26) N.eau = 46 * e;
    else if (sa === 6 && p && r(11) < 0.4 && s !== 22) N.eau = 40 * e;
    if (sa === 7 && s !== 22) N.glace = s === 27 ? 3 : r(12) < 0.6 ? 2 : 0;
    const v = r(13);
    if (d > 3 && p > 1 && s !== 24 && s !== 25 && sa !== 7) p === 9 || v < 0.16 ? (N.abeilles = 1) : d > 4 && v < 0.32 && (N.nuage = 1);
    /* après 100, de temps en temps, une surprise rare : 1 les étoiles filantes, 2 la nuit lumineuse (../eau/scene.js) */
    if (n > 99 && p && r(15) < 0.17) N.rare = r(16) < 0.5 ? 1 : 2;
  }
  N = { POIDS: [1, 0.72, 0.48, 0.24], ...N };
  if (N.s === 20) N.star = "herisson";
  N.saison = saisonV(n, N.s);
  N.duree = N.duree || DUREES[p];
  N.eveil = N.eveil || Math.round((EVEIL_V[N.s] || 36) * (0.94 + 0.02 * p));
  N.verres = p < 4 ? 4 : 5;
  N.cases = 16;
  N.debut = (N.s === 27 ? PAS_V[2] : PAS_V[n < 20 ? (n < 4 ? 0 : n % 5) : (n * 3 + d) % 5]).map((q) => [...q]);
  /* la branche : rien dessous au départ, on ne pourrait pas l'atteindre ; deux fruits y sont déjà posés */
  if (N.s === 33) N.debut = [[2, 48, -176], [0, 82, -186], [1, 214, -30], [2, 256, -30], [0, 296, -40], [1, 328, -40]].map(([k, x, y]) => [k, N.cote < 0 ? 360 - x : x, y]);
  /* les glaçons, au milieu, là où tout le monde les voit */
  if (N.glace) N.debut = N.debut.concat([[11, 182, -30], [11, 150, -84], [11, 214, -88]].slice(0, N.glace));
  /* la mésange l'hiver, un papillon de nuit la nuit ; et les abeilles ne sortent ni dans la neige, ni la nuit */
  N.autres = [N.saison === 7 ? "oiseau" : N.saison === 9 ? "papillonN" : "papillon"];
  if (N.saison === 7 || N.saison === 9) N.abeilles = 0;
  N.coups = Math.round((COUPS_V[N.s] || 43) * (0.94 + 0.014 * p));
  N.envies = ENVIES_V;
  NIVS_V.set(n, N);
  return N;
}
/* le mode infini fait le tour des saisons ; la nuit vient en dernier */
const SAISONS_I = [0, 1, 4, 3, 6, 7, 8, 5, 2, 9];
