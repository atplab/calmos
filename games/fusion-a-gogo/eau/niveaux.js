/* Les niveaux de Sous l'eau : 1 à 20 ici, 21 à 60 dans SUITE, puis sans fin, fabriqués par graine (niveauE).
   s = la scène (0 Zeni coincé, 1 la lanterne, 2 la pieuvre, 3 le vieux coffre, 4 le banc perdu, 6 le courant, 7 les huîtres, 8 le récif pâle, 9 la baleine ;
   après 60 : 10 le tourbillon, 11 la bulle géante, 12 la marée, 13 l'ermite qui déménage).
   Ils changent par la scène et les surprises, jamais par la difficulté :
   etoiles = à quels lancers une étoile arrive (elle va avec tout) ; cadeaux = [x, hauteur, objet], dans une bulle à toucher ;
   star = la vedette quand ce n'est pas Zeni (Zeni est dans la moitié des niveaux) ;
   raies = à quelles secondes une raie passe et mélange tout doucement ; air = la couleur de l'eau ; chemin = une autre route pour les petits poissons ;
   eau = le courant, vers la droite ou la gauche ; huitres = où dorment des huîtres à étoile */
const NIVEAUX = [
  { s: 0 },
  { s: 1, star: "hermite", nom: "Le bernard-l’ermite", mot: "Ici, quelqu’un a peur du noir.", fin: ["La lanterne brille !", "Le bernard-l’ermite sort de sa cachette."] },
  { s: 2, mot: "Une pieuvre dort devant Zeni." },
  { s: 3, star: "crabe", nom: "Le petit crabe", mot: "Toc, toc ! Quelqu’un est enfermé.", fin: ["C’était un petit crabe !", "Il s’était endormi dans le coffre."] },
  { s: 4, mot: "Zeni attend les petits poissons." },
  { s: 0, star: "tortue", nom: "La petite tortue", mot: "Une petite tortue est coincée.", fin: ["La tortue est libre !", "Elle part explorer la grotte."], etoiles: [3, 15, 28], air: "#ffb48a", debut: [[3, 88, 250], [0, 128, 250], [1, 46, 250], [2, 266, 250], [0, 304, 250], [1, 330, 270]] },
  { s: 3, mot: "Zeni a trouvé un coffre fermé.", clefs: [4, 3, 5, 3], cadeaux: [[92, 250, 3]], air: "#c9a0ff" },
  { s: 1, mot: "Zeni a peur du noir.", cadeaux: [[84, 230, 2], [280, 290, 2]], air: "#ff9fc0", debut: [[1, 50, 230], [2, 86, 230], [0, 116, 240], [0, 250, 230], [2, 292, 230], [1, 328, 240]] },
  { s: 4, star: "grandmere", nom: "Le banc et sa grand-mère", mot: "Leur grand-mère les attend.", fin: ["Tout le monde est rentré !", "Leur grand-mère avait laissé la lumière."], chemin: 1, raies: [24, 70], air: "#7fe8d0" },
  { s: 2, star: "pieuvre", nom: "La pieuvre dormeuse", mot: "Elle a une fête, et elle dort !", fin: ["Bien dormi !", "La pieuvre file à sa fête."], etoiles: [4, 16, 27], air: "#ffbe8a", debut: [[2, 60, 250], [0, 30, 260], [1, 96, 240], [0, 256, 240], [3, 298, 250], [1, 334, 260]] },
  { s: 0, mot: "Les algues ont rattrapé Zeni.", raies: [22, 66], air: "#8fe0c8", debut: [[2, 48, 250], [0, 84, 250], [1, 120, 250], [1, 236, 250], [3, 278, 250], [0, 322, 250]] },
  { s: 1, star: "hermite", nom: "Le bernard-l’ermite", mot: "Il fait encore noir chez lui.", fin: ["Voilà, il fait clair !", "Le bernard-l’ermite peut enfin lire."], etoiles: [3, 14, 26], air: "#ffcf7a", debut: [[0, 34, 230], [2, 78, 230], [1, 116, 240], [2, 256, 230], [0, 292, 230], [1, 326, 240]] },
  { s: 3, mot: "Zeni a trouvé un autre coffre.", raies: [20, 64], air: "#8fe89a", clefs: [3, 3, 4, 5], debut: [[1, 58, 240], [2, 30, 260], [0, 86, 290], [2, 290, 240], [0, 326, 250], [1, 262, 270]] },
  { s: 4, star: "grandmere", nom: "Le banc et sa grand-mère", mot: "Ils se sont encore égarés.", fin: ["Les voilà !", "Leur grand-mère les a tous recomptés."], cadeaux: [[250, 250, 3]], air: "#d2a0ff", debut: [[0, 32, 260], [1, 60, 250], [3, 104, 250], [0, 146, 250], [2, 184, 250], [1, 226, 250]] },
  { s: 2, star: "pieuvre", nom: "La pieuvre dormeuse", mot: "Une petite sieste, juste ici.", fin: ["Quelle belle sieste !", "La pieuvre s’étire et repart nager."], cadeaux: [[70, 260, 2], [290, 300, 3]], air: "#9fc4ff", debut: [[0, 40, 250], [3, 78, 250], [1, 112, 260], [1, 252, 250], [2, 290, 240], [0, 328, 260]] },
  { s: 0, star: "tortue", nom: "La petite tortue", mot: "Encore toi, petite tortue !", fin: ["Libre, encore une fois !", "Elle promet de faire attention."], cadeaux: [[100, 280, 3]], etoiles: [12, 26], air: "#e0a8ff" },
  { s: 4, mot: "La nuit, tout se ressemble.", chemin: 1, etoiles: [3, 15, 28], air: "#ffb48a" },
  { s: 3, star: "crabe", nom: "Le petit crabe", mot: "Toc, toc ! Encore lui ?", fin: ["Oui, encore le petit crabe !", "Il aime bien les coffres, finalement."], etoiles: [5, 18], clefs: [3, 4, 4, 5], air: "#ffcf8a", debut: [[0, 32, 250], [2, 66, 240], [0, 92, 290], [1, 268, 270], [2, 300, 240], [1, 332, 260]] },
  { s: 1, mot: "La lanterne s’est éteinte.", raies: [26, 72], cadeaux: [[112, 320, 3]], air: "#8fd8ff" },
  { s: 2, mot: "La grande sieste avant la fête.", fin: ["Tout le monde est réveillé !", "La pieuvre invite Zeni à sa fête."], etoiles: [3, 14, 25], cadeaux: [[80, 280, 3]], raies: [40], air: "#ff9fd0" },
];
/* ce que disent les niveaux après le 20 : [phrase du début, titre de fin, phrase de fin], pour Zeni (z) ou pour la vedette de la scène */
const DITS = {
  0: {
    z: [["Zeni s’est endormi dans les algues.", "Zeni est libre !", "Il a fait un drôle de rêve."], ["Zeni voulait voir plus haut.", "Zeni est libre !", "La vue était très belle."], ["Les algues ont rattrapé Zeni.", "Zeni est libre !", "La grotte s’est réveillée avec lui."]],
    v: [["La tortue jouait à cache-cache.", "La tortue est libre !", "C’est elle qui a gagné."], ["Une petite tortue est coincée.", "La tortue est libre !", "Elle part explorer la grotte."], ["Encore toi, petite tortue !", "Libre, encore une fois !", "Elle promet de faire attention."]],
  },
  1: {
    z: [["Zeni a perdu son livre dans le noir.", "Voilà, il fait clair !", "Le livre était juste à côté."], ["La lanterne s’est éteinte.", "La lanterne brille !", "Zeni n’a plus peur du noir."], ["Zeni n’ose pas s’endormir.", "La lanterne brille !", "Avec une veilleuse, c’est mieux."]],
    v: [["Il cherche quelque chose dans le noir.", "La lanterne brille !", "C’était sa coquille du dimanche."], ["Il fait encore noir chez lui.", "Voilà, il fait clair !", "Le bernard-l’ermite peut enfin lire."], ["Ici, quelqu’un a peur du noir.", "La lanterne brille !", "Le bernard-l’ermite sort de sa cachette."]],
  },
  2: {
    z: [["La pieuvre ronfle tout doucement.", "Bien dormi !", "La pieuvre a ouvert le passage à Zeni."], ["Zeni attend que la pieuvre se réveille.", "Bonjour, la pieuvre !", "Elle fait un câlin à huit bras."], ["Une pieuvre dort devant Zeni.", "Bien dormi !", "La pieuvre invite Zeni à sa fête."]],
    v: [["Encore cinq minutes, dit la pieuvre.", "Elle est bien reposée !", "La pieuvre cherche son bonnet."], ["Une petite sieste, juste ici.", "Quelle belle sieste !", "La pieuvre s’étire et repart nager."], ["Elle a une fête, et elle dort !", "Bien dormi !", "La pieuvre file à sa fête."]],
  },
  3: {
    z: [["Zeni a trouvé un coffre fermé.", "Le coffre est ouvert !", "Une étoile dormait dedans."], ["Ce coffre a l’air très vieux.", "Le coffre est ouvert !", "Il gardait une étoile."], ["Encore un coffre pour Zeni !", "Le coffre est ouvert !", "Zeni garde l’étoile pour la nuit."]],
    v: [["Toc, toc ! C’est bien fermé.", "Bonjour, petit crabe !", "Il gardait la place au chaud."], ["Toc, toc ! Encore lui ?", "Oui, encore le petit crabe !", "Il aime bien les coffres, finalement."], ["Toc, toc ! Quelqu’un est enfermé.", "C’était un petit crabe !", "Il s’était endormi dans le coffre."]],
  },
  4: {
    z: [["Les petits poissons cherchent Zeni.", "Tout le monde est rentré !", "Zeni gardait la lumière allumée."], ["La nuit, tout se ressemble.", "Tout le monde est là !", "Zeni leur raconte une histoire."], ["Zeni attend les petits poissons.", "Tout le monde est rentré !", "Ils avaient beaucoup à raconter."]],
    v: [["Les petits ont vu un raccourci.", "Tout le monde est là !", "Le raccourci était un détour."], ["Ils se sont encore égarés.", "Les voilà !", "Leur grand-mère les a tous recomptés."], ["Leur grand-mère les attend.", "Tout le monde est rentré !", "Leur grand-mère avait laissé la lumière."]],
  },
  6: {
    z: [["Le courant a emporté les fleurs.", "Elles sont revenues !", "Zeni les a toutes comptées."], ["Zeni se tient bien à son algue.", "La galerie est en fleurs !", "Zeni se laisse porter."], ["Le courant est de retour.", "Que de couleurs !", "Zeni fait un tour de manège."]],
    v: [["Le courant est revenu chez lui.", "La galerie est en fleurs !", "L’hippocampe se laisse porter."], ["Il trouve sa galerie un peu triste.", "Que de couleurs !", "L’hippocampe danse dans le courant."], ["L’hippocampe s’accroche à son algue.", "La galerie est en fleurs !", "Il invite tous ses voisins."]],
  },
  7: {
    z: [["Zeni prépare une fête.", "La guirlande brille !", "Zeni peut commencer la fête."], ["Il manque des perles à la guirlande.", "Quelle belle guirlande !", "Les huîtres sont invitées."], ["Chut… les huîtres dorment encore.", "La guirlande brille !", "Zeni leur dit merci tout bas."]],
    v: [["C’est bientôt la fête, ici.", "La guirlande brille !", "La fête peut commencer."], ["Une guirlande, et pas une perle !", "Quelle belle guirlande !", "Tout le monde est invité."], ["Les huîtres ont les perles.", "La guirlande brille !", "On la voit de très loin."]],
  },
  8: {
    z: [["Le récif a perdu ses couleurs.", "Le récif revit !", "Les petits poissons sont de retour."], ["Zeni trouve le récif bien pâle.", "Que de couleurs !", "Zeni ne sait plus où regarder."], ["Un autre récif s’est éteint.", "Le récif revit !", "Zeni promet de revenir le voir."]],
    v: [["Sa maison a perdu ses couleurs.", "Le récif revit !", "Le poisson-clown a retrouvé sa maison."], ["Le poisson-clown attend ses voisins.", "Que de couleurs !", "Ses voisins sont tous revenus."], ["Tout est pâle, par ici.", "Le récif revit !", "Le poisson-clown fait la visite."]],
  },
  9: {
    v: [["La baleine appelle son petit.", "Son petit l’a retrouvée !", "La baleine chante de joie."], ["Le petit s’est encore éloigné.", "Les voilà réunis !", "Il avait suivi une étoile de mer."], ["Son petit joue trop loin.", "Son petit est revenu !", "Il a entendu toute la chanson."]],
  },
  10: {
    z: [["Zeni a encore pris le manège.", "L’eau est toute calme !", "Zeni a la tête qui tourne."], ["Ça tourne, ça tourne !", "L’eau est toute calme !", "Zeni en redemande."], ["Zeni voulait essayer le tourbillon.", "Tout est redevenu calme !", "Zeni marche un peu de travers."]],
    v: [["La tortue a pris le manège.", "L’eau est toute calme !", "La tortue en redemande."], ["Un petit tour, et puis s’en va ?", "L’eau est toute calme !", "La tortue a la tête qui tourne."], ["La tortue tourne, tourne, tourne.", "Tout est redevenu calme !", "Elle nage un peu de travers."]],
  },
  11: {
    z: [["Une bulle géante ! Remplis-la.", "Tout est allumé !", "Zeni a voyagé en bulle."], ["Les bulles sont de retour.", "Tout est allumé !", "On y voit comme en plein jour."], ["Zeni compte les bulles.", "Quelle belle lumière !", "Zeni en a compté beaucoup."]],
    v: [["Le poisson-clown adore les bulles.", "Tout est allumé !", "Il est monté dans la dernière."], ["Encore des bulles géantes !", "Quelle belle lumière !", "Le poisson-clown fait la fête."], ["Il n’ose pas monter dedans.", "Tout est allumé !", "Finalement, il a fait le tour."]],
  },
  12: {
    z: [["Zeni se promène en barque.", "La côte est en fleurs !", "Zeni rentre avec la marée."], ["Le soleil se couche sur la mer.", "La côte est en fleurs !", "Zeni reste encore un peu."], ["La mer monte, la mer descend.", "Que de couleurs !", "Zeni s’est presque endormi."]],
    v: [["Le petit crabe a pris la barque.", "La côte est en fleurs !", "Le petit crabe rentre à quai."], ["Le crabe attend la marée.", "Que de couleurs !", "La marée l’a ramené chez lui."], ["Une balade en mer, tranquille.", "La côte est en fleurs !", "Le petit crabe reviendra demain."]],
  },
  13: {
    v: [["L’ermite cherche une nouvelle maison.", "C’est la bonne !", "L’ermite invite tout le monde chez lui."], ["Sa maison est devenue trop petite.", "Il est bien, là !", "L’ermite a déjà accroché un cadre."], ["L’ermite déménage encore.", "C’est la bonne !", "Jusqu’à la prochaine, bien sûr."]],
  },
};
const STARS = { 0: "tortue", 1: "hermite", 2: "pieuvre", 3: "crabe", 4: "grandmere", 6: "hippocampe", 7: "tortue", 8: "clown", 9: "baleine", 10: "tortue", 11: "clown", 12: "crabe", 13: "hermite" };
/* les objets déjà là au début : six, bien étalés ; d'un niveau à l'autre, pas les mêmes */
const DEPARTS = [
  [[2, 62, 250], [1, 104, 250], [0, 30, 268], [1, 254, 250], [2, 298, 250], [0, 332, 268]],
  [[1, 58, 250], [0, 94, 262], [2, 34, 290], [2, 266, 250], [1, 308, 250], [0, 336, 290]],
  [[3, 72, 250], [0, 118, 262], [1, 32, 270], [0, 246, 262], [1, 280, 250], [2, 322, 262]],
  [[0, 30, 260], [2, 70, 250], [0, 112, 262], [1, 250, 250], [3, 292, 250], [1, 334, 290]],
  [[1, 40, 250], [1, 118, 262], [2, 80, 250], [0, 240, 262], [2, 280, 250], [1, 324, 256]],
];
const AIRS = ["", "#ffb48a", "#8fe0c8", "#c9a0ff", "#ffcf8a", "#9fc4ff", "#ff9fc0", "#8fe89a", "#e0a8ff", "#8fd8ff"];
/* 21 à 60 : [scène, z (Zeni) ou v (la vedette), ce qui change]. Une vague tous les dix niveaux : la nouveauté seule, en une minute
   environ, puis des scènes un peu plus remplies, puis deux idées ensemble ; jamais plus dur d'une vague à l'autre */
const SUITE = [
  [6, "v", { eveil: 34, mot: "Le courant pousse tes objets. Suis les points !", air: "" }],
  [3, "z", { clefs: [3, 4, 4] }],
  [6, "z", { eau: -56, eveil: 38, etoiles: [6, 18] }],
  [2, "v", { cadeaux: [[90, 270, 2], [276, 300, 3]] }],
  [0, "z", { eau: 46, etoiles: [5, 17] }],
  [4, "v", { chemin: 1, raies: [26, 70] }],
  [6, "v", { eveil: 44, cadeaux: [[250, 280, 3]], etoiles: [12] }],
  [1, "z", { etoiles: [4, 15, 27] }],
  [6, "z", { eau: -56, eveil: 46, raies: [30], etoiles: [8, 20] }],
  [2, "z", { eau: 52, eveil: 62, etoiles: [4, 14, 24], cadeaux: [[96, 290, 3]] }],
  [7, "z", { mot: "Des huîtres dorment. Fusionne à côté !", air: "" }],
  [4, "z", { cadeaux: [[80, 280, 3]], etoiles: [10] }],
  [7, "v", { star: "tortue", perles: 10 }],
  [0, "v", { huitres: [[180, 300]], etoiles: [14] }],
  [6, "v", { eveil: 42, huitres: [[70, 300]] }],
  [7, "z", { perles: 10, etoiles: [7, 19] }],
  [2, "v", { huitres: [[60, 300], [300, 300]], raies: [38] }],
  [7, "v", { star: "hermite", perles: 10, cadeaux: [[180, 330, 3]], raies: [42] }],
  [3, "z", { huitres: [[56, 310]], clefs: [4, 3, 5, 4] }],
  [7, "z", { eau: 50, perles: 10, etoiles: [5, 16, 26] }],
  [8, "v", { coraux: 6, mot: "Le récif a perdu ses couleurs.", air: "" }],
  [1, "v", { cadeaux: [[84, 270, 2], [278, 310, 2]], etoiles: [12] }],
  [8, "z", { etoiles: [9, 21] }],
  [6, "z", { eau: -56, eveil: 42, huitres: [[300, 300]] }],
  [3, "v", { clefs: [3, 4, 5, 4], raies: [24, 66], etoiles: [16] }],
  [8, "v", { cadeaux: [[86, 300, 3]], etoiles: [15] }],
  [7, "z", { perles: 10, raies: [36] }],
  [8, "z", { huitres: [[60, 320], [304, 330]], raies: [40] }],
  [0, "z", { eau: -46, huitres: [[180, 310]], etoiles: [10] }],
  [8, "v", { eau: 50, etoiles: [13], huitres: [[180, 330]] }],
  [9, "v", { eveil: 36, air: "" }],
  [4, "z", { huitres: [[260, 300]], chemin: 1 }],
  [9, "v", { eveil: 42, etoiles: [6, 18] }],
  [8, "z", { cadeaux: [[180, 300, 3]], etoiles: [12] }],
  [2, "z", { eveil: 46, etoiles: [7, 19], huitres: [[70, 310]] }],
  [9, "v", { eveil: 44, huitres: [[96, 300], [280, 310]] }],
  [3, "z", { eau: 44, clefs: [4, 4, 5, 3], etoiles: [9, 22] }],
  [6, "z", { eau: 56, eveil: 44, cadeaux: [[90, 300, 3]] }],
  [7, "z", { perles: 10, etoiles: [6, 17], cadeaux: [[180, 330, 2]] }],
  [9, "v", { eau: 48, eveil: 60, huitres: [[90, 310], [284, 320]], etoiles: [5, 14, 24], mot: "La baleine, le courant et les huîtres !" }],
];
const NIVS = new Map();
function monte(n, [s, q, m]) {
  const T = DITS[s][q] || DITS[s].v,
    d = T[(Math.floor(n / 10) + n) % T.length],
    N = { s, mot: d[0], fin: [d[1], d[2]], debut: s === 7 || s > 9 ? undefined : DEPARTS[(n * 3 + Math.floor(n / 10)) % DEPARTS.length], air: AIRS[(n * 7) % AIRS.length], ...m };
  if (q === "v" || s === 9 || s === 13) N.star = m.star || STARS[s];
  if (!N.debut) delete N.debut;
  return N;
}
/* après 60 : le même niveau n pour tout le monde. Chaque dizaine a son ambiance (teinte) et sa scène d'accueil ; elle finit par un mélange de
   deux idées. Jamais deux fois de suite la même scène ; Zeni dans un peu plus de la moitié */
const TEINTES = [0, 34, -34, 18, -52, 26, 24, -20, 30, -10, 14]; /* de l’émeraude au violet : plus loin, la mer devient rouge */
const accueil = (d) => (d < 10 ? d + 4 : [8, 11, 2, 7, 12, 9, 3, 10, 0, 6, 13, 4, 1][d % 13]); /* 61 tourbillon, 71 bulle géante, 81 marée, 91 déménagement ; après 100, tout se mélange */
function dizaine(d) {
  /* les dix scènes de la dizaine d (6 = niveaux 61 à 70) ; la dernière précède l'accueil de la suivante : jamais la même */
  const R = [accueil(d)],
    a = accueil(d + 1),
    P = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13].filter((s) => s < 10 || s <= d + 4);
  for (let i = 1; i < 10; i++) {
    /* la nouveauté de la vague revient deux fois, pour qu'on la connaisse */
    if (d < 10 && (i === 4 || i === 7)) {
      R.push(R[0]);
      continue;
    }
    const C = P.filter((s) => s !== R[i - 1] && s !== R[i - 2] && s !== R[i - 3] && !(d < 10 && (i < 7 ? i !== 4 : 0) && s === R[0]) && !(i === 9 && (s === a || s === 1)));
    R.push(C[Math.floor(rnd(d * 31 + i * 7.3) * C.length)]);
  }
  return R;
}
/* la durée visée, en secondes pour un joueur tranquille : une vague tous les dix niveaux, entre 1 min 30 et 3 min 30 pour tout le monde
   (scene.js, rythme) ; et les amis de passage (visites.js), jamais celui qui est déjà la vedette */
const DUREES = [112, 117, 122, 127, 132, 137, 142, 148, 154, 162];
/* v = combien de secondes il met d'habitude entre deux lancers (0 = on ne sait pas encore) */
const tailleDe = (v) => (v > 0 ? cl(108 / (45 * v), 1, 3) : 1);
/* les coups prévus, mesurés avec un joueur tranquille simulé, par scène ; un peu plus à la fin de chaque dizaine. L'ami de passage s'en sert */
const COUPS = { 0: 48, 1: 41, 2: 44, 3: 43, 4: 40, 6: 43, 7: 42, 8: 46, 9: 44, 10: 42, 11: 62, 12: 46, 13: 42 };
const coupsPrevus = (n, N) => Math.round((COUPS[N.s] || 44) * (0.92 + 0.018 * (n % 10)));
const PASSANTS = ["tortue", "hippocampe", "clown", "grandmere"];
function habille(n, N) {
  const p = n % 10,
    P = PASSANTS.filter((q) => q !== N.star && !(q === "tortue" && N.s === 0) && !(q === "clown" && N.s === 8) && !(q === "hippocampe" && N.s === 6)),
    i = n * 7 + Math.floor(n / 10) * 3;
  N.duree = N.duree || DUREES[p];
  N.coups = N.coups || coupsPrevus(n, N);
  /* un peu plus à faire dans chaque scène, une fois le premier niveau passé */
  if (N.s === 1) N.meduses = p ? 11 : 10;
  if (N.s === 3) N.clefs = p < 3 ? [4, 5, 4, 5] : p < 7 ? [5, 4, 5, 5] : [5, 5, 4, 5];
  if (N.s === 7) N.perles = p ? 16 : 14;
  if (N.s === 9) N.eveil = Math.round(N.eveil * 1.2);
  if (N.s === 10) N.eveil = Math.round(N.eveil * 1.15);
  if (N.s === 8) N.coraux = 8;
  N.petit = N.s === 1;
  N.autres = n < 1 ? ["hippocampe"] : P.slice().reverse();
  return N;
}
function niveauE(n) {
  let N = NIVS.get(n);
  if (N) return N;
  if (n < 20) N = NIVEAUX[n];
  else if (n < 60) N = monte(n, SUITE[n - 20]);
  else {
    const d = Math.floor(n / 10),
      p = n % 10,
      s = dizaine(d)[p],
      r = (i) => rnd(n * 13.7 + i * 5.1),
      l = p === 0 ? 0 : p === 9 ? 1 : 0.3 + 0.07 * p, /* la vague : doux, un peu plus rempli, puis le mélange */
      m = { eveil: Math.round(lerp(35, s === 2 ? 60 : 56, l)), route: Math.round(lerp(35, 44, l)), perles: p ? 10 : 8, coraux: 8, meduses: p ? 7 : 6, clefs: [[3, 4, 4], [4, 3, 5, 4], [3, 4, 5, 4], [4, 4, 5, 3]][p ? 1 + Math.floor(r(1) * 3) : 0], chemin: r(2) < 0.5 ? 0 : 1, voyages: p < 4 ? 4 : 5, maisons: p ? [[3, 2, 4, 5, 3, 4, 5], [2, 4, 3, 5, 4, 3, 5], [3, 4, 2, 5, 4, 3, 5], [4, 2, 3, 5, 4, 3, 5]][Math.floor(r(14) * 4)] : [2, 4, 3, 5, 4, 5] };
    if (p) {
      /* une ou deux surprises */
      if (r(3) < 0.62) m.etoiles = [5 + Math.floor(r(4) * 4), 17 + Math.floor(r(5) * 5)];
      const q = r(6);
      if (q < 0.34) m.cadeaux = [[70 + Math.floor(r(7) * 220), 280 + Math.floor(r(8) * 40), 2 + Math.floor(r(9) * 2)]];
      else if (q < 0.6 && s !== 9) m.raies = [24 + Math.floor(r(7) * 16)];
      else if (s !== 7 && s < 10) m.huitres = [[r(7) < 0.5 ? 66 : 294, 310]];
    }
    /* le courant : toujours dans sa scène, au dixième, et de temps en temps ailleurs (jamais contre les méduses de la lanterne) */
    const e = r(10) < 0.5 ? -1 : 1;
    if (s === 6) m.eau = 56 * e;
    else if (s !== 1 && s < 10 && (p === 9 || (p && r(11) < 0.16))) m.eau = 48 * e;
    if (p === 9) {
      m.etoiles = [4, 14, 24];
      if (s !== 7 && s < 10) m.huitres = [[180, 320]];
    }
    N = monte(n, [s, (!p && d < 9) || r(12) < 0.62 ? "z" : "v", m]);
    if (s === 7 && N.star) N.star = ["tortue", "hermite", "crabe", "clown"][Math.floor(r(13) * 4)];
    if (!p) N.mot = { 6: "Zeni est pris dans un tourbillon !", 7: "Une bulle géante ! Remplis-la.", 8: "Zeni se promène en barque.", 9: "L’ermite cherche une nouvelle maison." }[d] || "Un nouveau coin de mer !";
    /* après 100, de temps en temps, une surprise rare : 1 la pluie d'étoiles, 2 la nuit lumineuse (scene.js, surprises) */
    if (n > 99 && p && r(15) < 0.17) N.rare = r(16) < 0.5 ? 1 : 2;
    N.teinte = TEINTES[d % TEINTES.length];
    N.air = p % 3 === 2 ? N.air : "";
  }
  NIVS.set(n, habille(n, N));
  return N;
}
