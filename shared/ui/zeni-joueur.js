/* Le Zeni du joueur (v2045, puis v2047, demandé) : couleur, motif, antenne, accessoire, objet dans les mains, compagnon,
   effet et joues, affichés partout où Zeni apparaît
   (histoires, guide, quiz, salons, Bouchons au ponton, arcade). Zeni garde un seul dessin par endroit : ZJ.h(svg)
   recolore et habille le dessin d'origine au moment de l'afficher. Look classique (blanc, étoile dorée) = le dessin d'origine, intact.
   - zj:l = { c couleur, m motif, e antenne, h main droite, g main gauche, k compagnon, f effet, j joues, et une place par
     sorte d'accessoire : a chapeau, v visage, u cou, b corps, d dos } (dernier choix gagne). c et e = numéros (0 à 11 et 0 à 7
     dans ZPAL, la suite dans ZPLUS), le reste = identifiants. Avant le 24 déc. 2026, un seul accessoire (« a », n'importe
     lequel) et un seul objet (« h ») : propre() range les anciens looks, garde() et ancien() restent lisibles par eux.
     zj:g = éléments gagnés, achetés ou reçus (union) ; zj:bv = bravos donnés ;
     zj:vu = écran « Ton Zeni » déjà vu ; zj:inv = invitation des joueurs actuels déjà montrée.
   - LISTE : une ligne par élément à choisir (k = sa sorte, v = sa valeur dans le look, id = clé dans zj:g). par = comment il s'obtient : "offert" (dès le départ),
     "jeu" (gagné en jouant), "bulles" ou "avent" (px = prix), "passe", "pack" (vient avec un pack), "autre", "tard" (pas encore sortis).
     SORTIS = ce que les joueurs voient ; ORDRE et DATES = ce qui sort chaque samedi à 10 h, tout seul.
     ou = où il se porte : tete, yeux, bouche, cou, corps, dos, cote. fait() = progrès, but = à atteindre.
   - AMIS : compagnons = petits animaux marins de l'aquarium. Rien à gagner ici : il faut avoir l'animal dans un de ses
     aquariums (ou son inventaire), ou posséder son pack. Dessins = ceux de l'aquarium (fishSVG).
   - Écran et invitation : shared/ui/zeni-ecran.js. Dessins et couleurs : shared/ui/zeni-accessoires.js, zeni-idees.js
     et zeni-tenues-1.js, -2.js. */
const ZJ = (() => {
  const n0 = (v) => Math.max(0, Math.floor(+v) || 0);
  const lg = (k) => {
    const v = st.get(k, []);
    return Array.isArray(v) ? v.length : 0;
  };
  const mer = () => lg("pe:seen");
  const quiz = () => lg("qz:ok");
  const calme = () => n0((st.get("zn:st", null) || {}).n);
  const aqua = () => n0(window.AQXP && AQXP.niveau().L);
  const canal = () => n0(st.get("cn:lv", 1)) - 1;
  const mots = () => n0(st.get("wd:fin", 0));
  const manches = () => n0(st.get("cc:mc", 0));
  const galac = () => n0(st.get("gf:lv", 0));
  const neige = () => n0(st.get("nb:lv", 1)) - 1;
  const cailloux = () => Object.values(st.get("rc:niv", null) || {}).filter((x) => +x > 0).length;
  /* seulement les jeux à niveaux : pas les espèces, les réponses du quiz, les coups, les séances ni les parties */
  const PASNIV = ["peche", "quiz", "scrabble", "medit", "carcache", "wordle", "billard", "airhockey"];
  /* pjJeux relit toutes les sauvegardes : gardé un instant, plusieurs buts le demandent à la suite */
  let PJ = null,
    pjT = 0;
  const jeux = () => {
    const t = Date.now();
    if (!PJ || t - pjT > 800) (PJ = "function" == typeof pjJeux ? pjJeux() : []), (pjT = t);
    return PJ;
  };
  const niveaux = () => jeux().reduce((a, x) => a + (PASNIV.includes(x[0]) ? 0 : x[1]), 0);
  /* un seul jeu ; Fusion à gogo additionne ses quatre modes */
  const nivJeu = (id) => jeux().reduce((a, x) => a + (x[0] === id || ("planetes" === id && /^pl(orb|eau|noel)$/.test(x[0])) ? x[1] : 0), 0);
  /* bravos donnés aux autres joueurs : le profil n'en garde que les plus récents, zj:bv se souvient du total */
  const bravosProfil = () => {
    const me = st.get("soc:me", null) || {};
    return Object.keys(me.bv || {}).length + Object.values(me.va || {}).reduce((a, v) => a + String(v).length, 0);
  };
  const bravos = () => Math.max(n0(st.get("zj:bv", 0)), bravosProfil());
  /* Regarde bien : ses deux modes (c = Cherche et trouve, d = Différences) ont chacun leur suite de niveaux */
  const regarde = (m) => Math.max(0, n0(((st.get("p:ctm", null) || {}).n || {})[m]) - 1);
  /* façons de gagner : [texte, progrès] ; toute autre clé = l'id d'un jeu à niveaux.
     Pas de but lié à l’histoire : elle est fermée (shared/monde/histoire/reconstruction.js), il serait impossible. */
  const COND = {
    tous: ["{n} niveaux réussis, tous jeux réunis", niveaux],
    aqua: ["Palier {n} de l’aquarium", aqua],
    medit: ["{n} moments de calme dans Détente", calme],
    mot: ["{n} mots du jour terminés", mots],
    peche: ["{n} espèces à la pêche", mer],
    quiz: ["{n} bonnes réponses au quiz", quiz],
    manche: ["{n} manches de Carcaché", manches],
    billard: ["{n} victoires au billard", () => nivJeu("billard")],
    hockey: ["{n} adversaires battus au air hockey", () => nivJeu("airhockey")],
    bravo: ["{n} bravos donnés à d’autres joueurs", bravos],
    galac: ["Niveau {n} de Galacfish", galac],
    neige: ["{n} niveaux de Boule de neige", neige],
    ricochets: ["{n} niveaux de Ricochets", cailloux],
    canal: ["{n} niveaux de Bouchons au ponton", canal],
    colorie: ["{n} dessins finis en Coloriage", () => nivJeu("colorie")],
    /* la salle d'arcade garde ses niveaux à part, pas dans pjJeux (seul le Casse-briques y est) */
    recif: ["{n} niveaux de Récif appétissant", () => n0(st.get("zr:lv", 0))],
    garde: ["{n} niveaux d’Attaque marine", () => n0(st.get("zg:best", 0))],
    /* tirage.js garde les 100 dernières bouteilles ouvertes : but de 100 au plus */
    bouteille: ["{n} bouteilles à la mer ouvertes", () => ((st.get("ct:e", null) || {}).o || []).length],
    /* zj:kq = cartes prises au kiosque depuis la v2114 (shared/cartes/echanges.js) */
    kiosque: ["{n} cartes prises au kiosque de Zeni", () => n0(st.get("zj:kq", 0))],
    cherche: ["{n} niveaux de Cherche et trouve", () => regarde("c")],
    differences: ["{n} niveaux de Différences", () => regarde("d")],
    /* cadeau : à tous dès sa date de sortie */
    lune: ["Cadeau du Nouvel An lunaire", () => 1],
  };
  /* autres sortes que les accessoires : clé « c_cerise », « e_lune »… ; couleurs et antennes ont un numéro, à la suite de ZPAL */
  const val = (k, id) =>
    "number" == typeof id ? id : "c" === k ? ZPAL.corps.length + ZPLUS.couleurs.findIndex((x) => x.id === id) : "e" === k ? ZPAL.etoiles.length + ZPLUS.antennes.findIndex((x) => x.id === id) : id;
  /* où se porte un accessoire → sa place dans le look ; l'ordre va de l'arrière vers l'avant pour les dessins de devant (h) */
  const LIEU = { yeux: "v", bouche: "v", cote: "v", corps: "b", cou: "u", dos: "d", tete: "a" },
    ACC = ["a", "v", "u", "b", "d"],
    DEVANT = ["v", "b", "u", "d", "a"];
  /* une ligne : sorte, id, nom, façon, nombre, endroit (accessoires). Façons : "offert", une clé de COND ou un jeu,
     "bulles" (nombre = prix), "avent" (case du 24 décembre, sinon ce prix), "passe" (palier de l’aquarium, avec la clé de Zeni : aquarium/cle-de-zeni.js ; montré verrouillé sans elle ; 1 = dès l'achat),
     "pack" (nombre = le pack ; montré quand il est en vente), "autre" (but à coder à sa sortie, écrit à côté), "tard" (mis de côté par lui). */
  const x_ = (k, id, n, t, but, ou) => {
    const o = { k: "a" === k ? LIEU[ou] : k, v: val(k, id), id: "a" === k ? id : k + "_" + id, n, cle: t };
    ou && (o.ou = ou);
    if ("passe" === t) return Object.assign(o, { par: t, but, t: 1 === but ? "Dès l’achat de la clé de Zeni" : "Palier {n}, avec la clé de Zeni", fait: aqua });
    if ("pack" === t) return Object.assign(o, { par: t, pk: but });
    if (["offert", "autre", "tard"].includes(t)) return Object.assign(o, { par: t });
    if ("bulles" === t || "avent" === t) return Object.assign(o, { par: t, px: but });
    const c = COND[t];
    return Object.assign(o, { par: "jeu", but, t: c ? c[0] : "{n} niveaux dans {x}", fait: c ? c[1] : () => nivJeu(t) }, c ? {} : { jeu: t });
  };
  /* le même compteur pour les récompenses de la maison (games/demenagement/quetes.js) : { t phrase, fait, jeu } */
  const compte = (t) => (COND[t] ? { t: COND[t][0], fait: COND[t][1] } : { t: "{n} niveaux dans {x}", fait: () => nivJeu(t), jeu: t });
  /* Conditions choisies par lui le 22 déc. 2026 (page « Débloquer les objets de Zeni »). Un nombre plus grand que ce que
     le jeu permet est ramené au maximum, avec le sien à côté. Sans ligne ici : toujours offert (Blanc, étoile dorée). */
  const LISTE = [
    x_("a", "noeud", "Nœud", "offert", 0, "tete"),
    x_("a", "lunettes", "Lunettes", "offert", 0, "yeux"),
    x_("a", "echarpe", "Écharpe", "hockey", 20, "cou"), /* 30 ; 20 adversaires */
    x_("a", "fleur", "Fleur", "aqua", 2, "tete"),
    x_("a", "casquette", "Casquette", "croises", 50, "tete"),
    x_("a", "coquillage", "Coquillage", "sudoku", 15, "tete"),
    x_("a", "tuque", "Tuque", "avent", 300, "tete"),
    x_("a", "beret", "Béret", "caches", 50, "tete"),
    x_("a", "casque", "Casque audio", "tard", 0, "tete"),
    x_("a", "chantier", "Casque de chantier", "phrase", 30, "tete"),
    x_("a", "bandana", "Bandana", "tous", 210, "tete"),
    x_("a", "fleurs", "Couronne de fleurs", "aqua", 5, "tete"),
    x_("a", "plongee", "Masque de plongée", "peche", 150, "yeux"),
    x_("a", "papillon", "Nœud papillon", "quiz", 30, "cou"),
    x_("a", "perles", "Collier de perles", "nono", 10, "cou"),
    x_("a", "nuit", "Bonnet de nuit", "solitaire", 20, "tete"),
    x_("a", "oreilles", "Boucles d’oreilles", "bulles", 50, "cote"),
    x_("a", "helice", "Casquette à hélice", "hoho", 10, "tete"),
    x_("a", "monocle", "Monocle", "draughts", 5, "yeux"),
    x_("a", "chat", "Oreilles de chat", "demenage", 22, "tete"), /* 30 ; 22 niveaux */
    x_("a", "moustache", "Moustache", "kiosque", 5, "bouche"),
    x_("a", "fete", "Chapeau de fête", "bulles", 350, "tete"),
    x_("a", "bandeau", "Bandeau de sport", "tous", 200, "tete"),
    x_("a", "soleil", "Lunettes de soleil", "aqua", 18, "yeux"),
    x_("a", "clown", "Nez rouge", "neige", 10, "bouche"),
    x_("a", "hautforme", "Haut-de-forme", "billard", 15, "tete"),
    x_("a", "coeurlun", "Lunettes cœur", "aqua", 22, "yeux"),
    x_("a", "aureole", "Auréole", "aqua", 44, "tete"),
    x_("a", "couronne", "Couronne", "aqua", 50, "tete"), /* 100 ; niveau 50 au plus */
    x_("a", "paille", "Chapeau de paille", "aqua", 4, "tete"),
    x_("a", "toque", "Toque de chef", "cuisine", 20, "tete"),
    x_("a", "cire", "Ciré jaune", "tard", 0, "tete"),
    x_("a", "pull", "Pull tricoté", "tard", 0, "corps"),
    x_("a", "magicien", "Chapeau de magicien", "tard", 0, "tete"),
    x_("a", "ailes", "Ailes de papillon", "passe", 13, "dos"),
    x_("a", "astronaute", "Casque d’astronaute", "passe", 35, "tete"),
    x_("a", "scaphandre", "Scaphandre en cuivre", "peche", 60, "tete"),
    x_("a", "sirene", "Queue de sirène", "aqua", 25, "corps"),
    x_("c", 1, "Menthe", "tous", 20),
    x_("c", 2, "Abricot", "offert"),
    x_("c", 3, "Ciel", "offert"),
    x_("c", 4, "Rose", "tous", 5),
    x_("c", 5, "Miel", "tous", 10),
    x_("c", 7, "Lagon", "tous", 15),
    x_("c", "lavande", "Lavande", "offert"),
    x_("c", "cerise", "Cerise", "tous", 50),
    x_("c", "ocean", "Océan", "aqua", 5),
    x_("c", "foret", "Forêt", "mot", 10),
    x_("c", "citron", "Citron", "quiz", 200),
    x_("c", "chocolat", "Chocolat", "cherche", 20),
    x_("c", "mandarine", "Mandarine", "tous", 200),
    x_("c", "barbe", "Barbe à papa", "tous", 500),
    x_("c", "nuit", "Nuit étoilée", "galac", 50),
    x_("c", "couchant", "Coucher de soleil", "planetes", 50),
    x_("c", "aurore", "Aurore boréale", "passe", 40), /* palier choisi par moi */
    x_("c", "arcenciel", "Arc-en-ciel", "passe", 50),
    x_("c", "or", "Or", "tous", 1000),
    x_("m", "pois", "Pois", "tous", 60),
    x_("m", "rayures", "Rayures", "canal", 100),
    x_("m", "vagues", "Vagues", "ricochets", 5),
    x_("m", "ecailles", "Écailles", "peche", 35),
    x_("m", "panda", "Panda", "manche", 50),
    x_("m", "koi", "Carpe koï", "aqua", 15),
    x_("m", "constellation", "Constellation", "garde", 20),
    x_("m", "coeurs", "Petits cœurs", "recif", 7),
    x_("e", 1, "Étoile rose", "tous", 10),
    x_("e", 2, "Étoile turquoise", "tous", 30),
    x_("e", 3, "Étoile verte", "tous", 70),
    x_("e", 4, "Étoile violette", "tous", 90),
    x_("e", 5, "Étoile orange", "tous", 130),
    x_("e", 6, "Étoile argentée", "passe", 10), /* palier choisi par moi */
    x_("e", 7, "Étoile rouge", "tous", 220),
    x_("e", "lune", "Lune", "medit", 10),
    x_("e", "coeur", "Cœur", "demenage", 22), /* 30 ; 22 niveaux */
    x_("e", "goutte", "Goutte", "canal", 150),
    x_("e", "cerisier", "Fleur de cerisier", "passe", 25),
    x_("e", "flocon", "Flocon", "neige", 15),
    x_("e", "soleil", "Soleil", "mots", 50),
    x_("e", "lanterne", "Lanterne en papier", "tard"), /* à partir du 1er février, il décidera */
    x_("e", "champignon", "Champignon", "differences", 50),
    x_("e", "planete", "Planète", "planetes", 100),
    x_("e", "perle", "Perle", "peche", 100),
    x_("e", "bulle", "Bulle irisée", "tous", 300),
    x_("e", "cristal", "Cristal", "aqua", 50),
    x_("h", "choco", "Chocolat chaud", "bulles", 250),
    x_("h", "bouquet", "Bouquet", "bravo", 20),
    x_("h", "livre", "Livre d’histoires", "tard"),
    x_("h", "ukulele", "Ukulélé", "tard"),
    x_("h", "canne", "Canne à pêche", "peche", 200),
    x_("h", "parapluie", "Parapluie", "memo", 30), /* 50 ; 30 niveaux */
    x_("f", "bulles", "Bulles", "aqua", 7),
    x_("f", "petales", "Pétales", "aqua", 29),
    x_("f", "lucioles", "Lucioles", "tournade", 40), /* 50 ; 40 niveaux */
    x_("f", "poussiere", "Poussière d’étoiles", "tous", 600),
    x_("j", "roses", "Joues roses", "offert"),
    x_("j", "coeurs", "Petits cœurs", "aqua", 3),
    x_("j", "etoiles", "Petites étoiles", "quiz", 200),
    x_("j", "chat", "Moustaches de chat", "demenage", 15),
  ].concat(
    /* les 72 pièces des « Nouvelles tenues de Zeni » (zeni-tenues-1.js), conditions choisies par lui le 24 déc. 2026.
       neuf : inconnues des versions d'avant (voir ancien) */
    [
      x_("e", "cle", "Clé étoile", "passe", 1),
      x_("e", "lumiere", "Perle de lumière", "passe", 33),
      x_("e", "bougie", "Bougie étoilée", "cuisine", 10),
      x_("a", "diademe", "Diadème du gardien", "passe", 5, "tete"),
      x_("a", "phare", "Petit phare", "canal", 50, "tete"),
      x_("a", "crete", "Casque à crête de corail", "passe", 19, "tete"),
      x_("a", "zenpaille", "Chapeau de paille au lotus", "aqua", 24, "tete"),
      x_("a", "ombrelle", "Méduse lumineuse", "passe", 39, "tete"),
      x_("a", "pieuvre", "Pieuvre en chapeau", "passe", 48, "tete"),
      x_("a", "croissant", "Diadème de lune", "tard", 0, "tete"), /* paliers gratuits de la suite de l'aquarium, qu'il code */
      x_("a", "manchot", "Capuche de manchot", "pack", "polaire", "tete"),
      x_("a", "dragon", "Tête de dragon", "lune", 1, "tete"),
      x_("a", "petales", "Couronne de pétales", "medit", 15, "tete"),
      x_("a", "enseigne", "Enseigne lumineuse", "brick", 20, "tete"),
      x_("a", "creme", "Crème et cerise", "cuisine", 25, "tete"),
      x_("a", "aviateur", "Bonnet d’aviateur", "demenage", 10, "tete"),
      x_("a", "ecran", "Écran d’arcade", "brick", 35, "yeux"),
      x_("a", "lunetoile", "Lunettes étoiles", "tous", 120, "yeux"),
      x_("a", "carnaval", "Masque de carnaval", "bulles", 300, "yeux"),
      x_("a", "cacheoeil", "Cache-œil coquillage", "peche", 80, "yeux"),
      x_("a", "dentelle", "Collerette de dentelle", "aqua", 35, "cou"),
      x_("a", "collier", "Collier de coquillages", "aqua", 41, "cou"),
      x_("a", "tricot", "Écharpe tricotée", "bulles", 250, "cou"),
      x_("a", "echvent", "Écharpe au vent", "demenage", 5, "cou"),
      x_("a", "serrure", "Habit à serrure", "passe", 20, "corps"),
      x_("a", "cuirasse", "Cuirasse à écailles", "passe", 16, "corps"),
      x_("a", "veste", "Veste à vagues", "passe", 27, "corps"),
      x_("a", "abysses", "Robe des profondeurs", "passe", 37, "corps"),
      x_("a", "jupe", "Jupe d’algues", "passe", 43, "corps"),
      x_("a", "nebuleuse", "Habit de nébuleuse", "tard", 0, "corps"), /* passe, suite de l'aquarium */
      x_("a", "costume", "Costume de manchot", "pack", "polaire", "corps"),
      x_("a", "habitdor", "Habit d’écailles dorées", "lune", 1, "corps"),
      x_("a", "lotus", "Assis dans un lotus", "medit", 40, "corps"),
      x_("a", "pupitre", "Pupitre de jeu", "brick", 50, "corps"),
      x_("a", "caissette", "Caissette plissée", "cuisine", 30, "corps"),
      x_("a", "avion", "Avion en carton", "demenage", 18, "corps"),
      x_("a", "capenuit", "Cape de nuit", "passe", 30, "dos"),
      x_("a", "capeaqua", "Cape turquoise", "aqua", 12, "dos"),
      x_("a", "corail", "Éventail de corail", "passe", 46, "dos"),
      x_("a", "galaxie", "Cape de galaxie", "tard", 0, "dos"), /* passe, suite de l'aquarium */
      x_("a", "queue", "Queue de dragon", "lune", 1, "dos"),
      x_("a", "corolle", "Grands pétales", "medit", 30, "dos"),
      x_("h", "cle", "Grande clé", "passe", 1),
      x_("h", "trident", "Trident", "aqua", 14),
      x_("h", "carpes", "Carpes au vent", "aqua", 21),
      x_("h", "poisson", "Poisson frais", "pack", "polaire"),
      x_("h", "lanterne", "Lanterne sur sa perche", "lune", 1),
      x_("h", "bouteille", "Bouteille à la mer", "bouteille", 30),
      x_("h", "moulin", "Moulin à vent", "tournade", 20),
      x_("h", "glace", "Glace deux boules", "cuisine", 15),
      x_("h", "bouclier", "Bouclier de mosaïque", "aqua", 11),
      x_("h", "ballon", "Ballon poisson", "bulles", 200),
      x_("h", "doudou", "Doudou baleine", "bravo", 10),
      x_("h", "lampe", "Lanterne marine", "maze", 25),
      x_("f", "plancton", "Plancton lumineux", "aqua", 31),
      x_("f", "anneau", "Anneau de planète", "tard"), /* passe, suite de l'aquarium */
      x_("f", "libellule", "Libellule", "medit", 20),
      x_("f", "confettis", "Confettis", "quiz", 100),
      x_("f", "notes", "Notes de musique", "tard"),
      x_("f", "neige", "Flocons qui tombent", "bulles", 400),
      x_("f", "coeurs", "Cœurs qui montent", "bravo", 30),
      x_("f", "arcenciel", "Arc-en-ciel et nuages", "colorie", 15),
      x_("f", "papillons", "Papillons", "flow", 30),
      x_("j", "spirales", "Spirales", "offert"),
      x_("j", "fleurs", "Petites fleurs", "aqua", 6),
      x_("j", "paillette", "Paillettes", "bulles", 100),
      x_("j", "vagues", "Vagues peintes", "ricochets", 10),
      x_("j", "peinture", "Taches de peinture", "colorie", 20),
      x_("m", "clown", "Poisson-clown", "peche", 120),
      x_("m", "pasteque", "Pastèque", "bulles", 500),
      x_("m", "nuages", "Ciel et nuages", "tous", 150),
      x_("m", "fleurs", "Fleurs des champs", "mots", 25),
    ].map((x) => Object.assign(x, { neuf: 1 })),
  );
  /* Sorties : seuls ces éléments (et les compagnons) existent pour les joueurs ; les autres attendent leur tour,
     cachés et sans annonce. Pour une nouvelle sortie, ajouter les id ici. Ceux du passe se voient dans « Chez Zeni », verrouillés (enPasse). */
  const SORTIS = new Set(
    (
      "c_1 c_2 c_3 c_4 c_5 c_7 c_lavande c_cerise c_ocean c_foret c_citron c_barbe c_or " +
      "m_koi m_pois m_rayures e_1 e_2 e_3 e_4 e_5 e_7 e_goutte e_flocon e_soleil " +
      "noeud lunettes sirene soleil tuque beret h_bouquet h_choco h_canne h_parapluie f_bulles f_petales f_lucioles j_roses"
    ).split(" "),
  );
  /* Sorties du samedi, 10 h heure de l'Est (demandé le 24 déc. 2026) : chaque pièce apparaît toute seule à sa date, sans
     nouvelle version. ORDRE = l'ordre de sortie ; DATES = [jour, combien de pièces de la suite]. Pour changer le rythme,
     ne changer que DATES, et les lignes de NV (shared/ui/semaine.js). Le 26 déc. : seulement des pièces déjà codées avant. */
  const ORDRE = (
    /* 26 déc. : fin d'année */
    "fete hautforme monocle nuit c_nuit e_lune f_poussiere j_etoiles m_constellation oreilles perles papillon echarpe couronne e_cristal " +
    /* 2 janv. : hiver et cirque */
    "tricot f_neige h_lampe f_confettis carnaval h_ballon j_paillette j_spirales j_peinture clown c_mandarine m_coeurs bandeau casquette j_coeurs " +
    /* 9 janv. : arcade et cuisine */
    "enseigne ecran pupitre lunetoile creme caissette e_bougie h_glace h_doudou toque helice coeurlun c_chocolat e_planete chat " +
    /* 16 janv. : sous la mer */
    "capeaqua dentelle h_trident h_bouclier f_plancton collier cacheoeil h_bouteille j_vagues scaphandre plongee coquillage e_perle m_ecailles m_vagues " +
    /* 23 janv. : jardin */
    "zenpaille petales lotus corolle h_carpes f_libellule f_papillons m_fleurs j_fleurs m_pasteque fleur fleurs paille bandana m_panda e_champignon " +
    /* 30 janv. : dans le ciel */
    "phare aviateur echvent avion h_moulin f_arcenciel f_coeurs m_nuages m_clown aureole chantier moustache c_couchant e_bulle e_coeur j_chat " +
    /* 6 févr. : Nouvel An lunaire */
    "dragon habitdor queue h_lanterne"
  ).split(" ");
  const DATES = [
    ["2026-12-26", 15],
    ["2027-01-02", 15],
    ["2027-01-09", 15],
    ["2027-01-16", 15],
    ["2027-01-23", 16],
    ["2027-01-30", 16],
    ["2027-02-06", 4],
  ];
  /* 10 h à Toronto = 15 h UTC en heure normale, 14 h en heure avancée (14 mars au 6 nov. 2027) */
  const QUAND = {};
  DATES.reduce((i, [j, n]) => (ORDRE.slice(i, i + n).forEach((id) => (QUAND[id] = Date.parse(j + (j >= "2027-03-14" && j < "2027-11-07" ? "T14:00:00Z" : "T15:00:00Z")))), i + n), 0);
  /* dans une copie d'essai (artifact), Chez Zeni permet de regarder un autre samedi : zj:jour */
  const maintenant = () => (true === window.__artf && +st.get("zj:jour", 0)) || Date.now();
  const sorti = (x) => SORTIS.has(x.id) || (!!QUAND[x.id] && !["autre", "tard"].includes(x.par) && maintenant() >= QUAND[x.id]);
  /* objets de la clé de Zeni : visibles et essayables dans « Chez Zeni », gagnés seulement avec elle (verifier) */
  /* achats fermés (ACHATS_OUVERTS, produits.js) : cachés à ceux qui n'ont pas la clé, sauf les pièces déjà à eux */
  const enPasse = (k) => LISTE.filter((x) => "passe" === x.par && (!k || k === x.k) && (ACHATS_OUVERTS || (window.CLEZ && CLEZ.aLui()) || a(x.id)));
  /* objets d'un pack (aquarium/polaire.js) : visibles quand il est en vente ou acheté, au joueur dès qu'il a le pack */
  const packA = (k) => !!(window.aqPkHas && aqPkHas(k));
  const enPack = (k) => LISTE.filter((x) => "pack" === x.par && (!k || k === x.k) && (packA(x.pk) || !!(window.pkOpen && pkOpen(x.pk))));
  const duPack = (pk) => LISTE.filter((x) => "pack" === x.par && pk === x.pk);
  const de = (id) => LISTE.find((x) => x.id === id);
  /* élément choisi dans un look : item("c", 14) ; rien pour Blanc et l’étoile dorée, toujours offerts */
  const item = (k, v) => LISTE.find((x) => x.k === ("g" === k ? "h" : k) && x.v === v);

  /* ---------- compagnons (v2047, demandé : un animal marin débloqué, ou d'un pack, et assez petit) ----------
     [id de l'espèce, pose, x, y, largeur, hauteur du dessin dans le cadre de fishSVG]. Pose : "s" = debout sur le sol,
     "f" = flotte sans bulle (tous les nageurs, demandé), "b" = dans une bulle (seulement ceux du sol, quand Zeni voyage sur son étoile : rien sous leurs pattes). Les grands (raies, béluga, lamantin, manchot empereur) restent dans l'aquarium. */
  const AMIS = [
    ["hippo", "f", 33, -1, 29, 51],
    ["loutre", "s", 3, 10, 81, 30],
    ["tortue", "s", 9, 4, 74, 40, [10, 4, 73, 48]],
    ["axolotl", "s", 2, 5, 81, 38],
    ["meduse", "f", 28, 0, 27, 49],
    ["seiche", "f", 13, 14, 70, 26],
    ["phoque", "s", 6, 12, 78, 32],
    ["bebeping", "s", 26, 2, 33, 48],
    ["crabe", "s", 7, 3, 70, 34],
    ["bernard", "s", 4, 1, 72, 39],
    ["crevette", "s", 3, 11, 82, 27],
    ["homard", "s", 4, 4, 74, 38, [5, 1, 67, 48]],
    ["bclown", "f", 4, 2, 66, 42],
    ["bglobe", "f", 10, 8, 62, 40],
    ["bhippo", "f", 30, -4, 38, 60],
    ["braie", "f", 0, 11, 77, 28],
    ["filou", "s", 2, 2, 62, 46],
  ];
  /* crustacés : l'aquarium ne les ajoute à FISH qu'avec leur pack (copie de CRU de boutique-v2.js) */
  const CRU = { crabe: ["Crabe", "#e05a2a", "#fbe8d8"], crevette: ["Crevette nettoyeuse", "#ffc890", "#d8302a"], bernard: ["Bernard-l'ermite", "#f2e6d0", "#d83a24"], homard: ["Homard", "#6b5228", "#d8582a"] };
  /* Filou, le bernard-l'ermite du mode histoire : un ami depuis la fin de l'aventure (aventure/compagnon-filou.js). Pas un animal
     de l'aquarium. Avant cette fin, il n'est montré nulle part ici, pour garder la surprise */
  const FIL = { id: "filou", n: "Filou", hist: 1 };
  const espece = (id) => {
    if ("filou" === id) return FIL;
    const f = ("undefined" != typeof FISH && FISH.find((x) => x.id === id)) || (window.PKFISH || []).find((x) => x.id === id);
    if (f && !CRU[id]) return f;
    const c = CRU[id];
    return c ? { id, n: c[0], sh: "zv_" + id, b: c[1], f: c[2], pk: "crustaces" } : null;
  };
  /* achats fermés : les compagnons d'un pack sont cachés à ceux qui ne l'ont pas */
  const amis = () => AMIS.filter((x) => espece(x[0]) && ("filou" !== x[0] || aAmi("filou")) && (ACHATS_OUVERTS || !espece(x[0]).pk || aAmi(x[0]))).map((x) => ({ k: "k", v: x[0], id: "k_" + x[0], n: espece(x[0]).n, pk: espece(x[0]).pk || "", niv: "undefined" != typeof AQPAL ? AQPAL.indexOf(x[0]) + 1 : 0 }));
  const aAmi = (id) => {
    if ("filou" === id) return !!(window.FILOU && FILOU.a());
    if (UNL()) return true;
    const e = espece(id);
    if (!e) return false;
    if (e.pk && window.aqPkHas && aqPkHas(e.pk)) return true;
    return ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"].some((k) => {
      const q = st.get(k, null);
      return !!(q && q.f && q.f[id]);
    });
  };
  /* dessins refaits pour la pose au sol (v2056) : la tortue pose ses nageoires, le homard se voit de côté */
  const HOMARD = `<svg viewBox="0 -8 84 64" aria-hidden="true"><defs><radialGradient id="zjhm" cx=".42" cy=".25" r=".85"><stop offset="0" stop-color="#c98a48"/><stop offset=".55" stop-color="#8f5a2a"/><stop offset="1" stop-color="#5a3516"/></radialGradient></defs><g stroke-linecap="round" stroke-linejoin="round"><path d="M56 16Q66 4 54 5T30 7M57 17Q74 8 77 13" stroke="#e8603a" stroke-width="1.1" fill="none"/><path d="M52 24Q60 22 62 17" stroke="#5a3516" stroke-width="3.4" fill="none"/><path d="M60 18.4C58.6 13.4 62 9.4 67 9.2C70.6 9 73.4 10.6 75 13.2C71.6 12.4 69 13 67.6 14.6C70 15 72.4 14.8 74.6 14.6C73.4 18.8 63 22.8 60 18.4Z" fill="#7a4a22"/><g stroke="#7a3f1c" stroke-width="2" fill="none"><path d="M39 28L36 35L38 41.4M45 29L44 35.6L46.6 41.4M51 28L52 35L55.4 41.4"/></g><g stroke="#a3582a" stroke-width="2.2" fill="none"><path d="M36 28L31.6 35L32.6 41.4M42 29L40 35.6L42 41.4M48 29L48.4 35.6L51.4 41.4"/></g><path d="M14 27C9 25.6 5 27 4.4 30.4C7 31 8.4 31.4 10 31.4C7.4 33 6.4 35.4 7.4 38C10 37.4 12 36.4 13 35C13 37.2 14 39 16.4 39.6C18.4 36.6 19 31.6 17 28Z" fill="url(#zjhm)" stroke="#4a2c12" stroke-width=".7"/><g fill="url(#zjhm)" stroke="#4a2c12" stroke-width=".8"><ellipse cx="17" cy="27.6" rx="4.6" ry="4.6"/><ellipse cx="21.4" cy="25.2" rx="5" ry="5.6"/><ellipse cx="26.2" cy="23.4" rx="5.2" ry="6.6"/><ellipse cx="31.4" cy="22.4" rx="5.4" ry="7.4"/></g><path d="M30.6 21.8C31 15.6 38 12.4 45.6 13C50.6 13.4 54.6 15 58.6 18.8C57.4 20 56.8 21 56.4 22.8C55 28 47.6 30.6 40.6 30C34.4 29.6 30.4 27 30.6 21.8Z" fill="url(#zjhm)" stroke="#4a2c12" stroke-width=".8"/><path d="M41.6 14.4Q37.6 21.6 41.4 29" stroke="#4a2c12" stroke-width=".8" fill="none" opacity=".7"/><path d="M35 17.6Q40 14.6 47 15" stroke="#ffd9a4" stroke-width="1.6" fill="none" opacity=".6"/><path d="M47 25.4Q50.4 27 53 25" stroke="#4a2c12" stroke-width=".8" fill="none"/><path d="M50 27Q56 33 61 30.4" stroke="#7a4722" stroke-width="4" fill="none"/><path d="M59.4 31.6C57.6 25.4 61 20.2 67 20C72.4 19.8 76.6 22.4 78 26.4C73.6 25 70.4 25.6 68.6 27.4C71.6 28.2 74.8 28 77.6 28C75.4 34.4 63.4 38 59.4 31.6Z" fill="url(#zjhm)" stroke="#4a2c12" stroke-width=".8"/><path d="M71 20.8Q76 22.6 78 26.4Q75 25.4 72.6 25.6ZM72.4 28.1Q75 28.2 77.6 28Q76.4 31.2 73.4 33Z" fill="#e0703a"/><path d="M62 25Q63.6 22.4 67 22" stroke="#ffd9a4" stroke-width="1.4" fill="none" opacity=".7"/></g><circle cx="52.6" cy="14.6" r="3.2" fill="#0b0d16"/><circle cx="52.9" cy="14.9" r="2.1" fill="#1c2236"/><ellipse cx="53.7" cy="13.5" rx="1.1" ry=".9" fill="#fff"/></svg>`;
  const auSol = {
    homard: () => HOMARD,
    tortue: (s) => {
      const g = (/id="(ZoToP\w*)"/.exec(s) || [])[1],
        P = (d, o) => `<path d="${d}" fill="url(#${g})" stroke="#3f7a22" stroke-width=".6" stroke-linejoin="round"${o || ""}/>`;
      return s
        .replace(/<g class="zvRip".*?<\/g>/gs, "")
        .replace(/<g class="zvW[^"]*">/, (m) => m + P("M58 30C62 33 66 38 67.4 42.4C67.6 44 65.6 44 63.6 43.4C58.6 41.8 54.6 37 53 31Z", ' opacity=".75"') + P("M27 31C26.6 36 24.6 40 21.4 43C19.6 44 18.8 43 19.2 41.4C20.2 37.6 20.6 34 20.6 31Z", ' opacity=".75"'))
        .replace(/<\/g><\/svg>$/, P("M46 30.6C49 29.6 52.6 30 54 31.6C54 36 56.4 39.8 60 42.4C61.4 43.8 60.4 44.4 58.6 44.2C51.4 43.4 46 38 46 30.6Z") + P("M18.6 30.6C21 29.8 24.6 30.4 25.4 32C24.4 37 20.6 41.4 14 43.8C12 44.4 11 43.6 12 42.2C15.4 38.6 17.6 34.6 18.6 30.6Z") + '<path d="M49 33Q50 38 54 41.4" stroke="#a8e080" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/></g></svg>');
    },
  };
  const DAMI = {};
  /* à gauche de Zeni, tourné vers lui ; dessin gardé en mémoire (fishSVG change ses identifiants à chaque appel) */
  function dessinAmi(id, vol) {
    const cle = id + (vol ? "+" : "");
    if (DAMI[cle]) return DAMI[cle];
    const q = AMIS.find((x) => x[0] === id),
      e = q && espece(id);
    if (!e) return "";
    const pose0 = q[1],
      pose = vol && "s" === pose0 ? "b" : pose0,
      [bx, by, bw, bh] = "b" === pose && q[6] ? q[6] : q.slice(2, 6),
      z = "f" === pose ? Math.min(23 / bw, 29 / bh) : "s" === pose ? Math.min(26 / bw, 20 / bh) : Math.min(22.5 / bw, 20 / bh, 23.6 / Math.hypot(bw, bh)),
      cx = "f" === pose ? Math.min(-29, -18 - (bw * z) / 2) : "s" === pose ? -19.2 - (bw * z) / 2 : -31.5,
      cy = "f" === pose ? -25 : "s" === pose ? 0.6 - (bh * z) / 2 : -33,
      x = cx - (bx + bw / 2) * z,
      y = cy - (by + bh / 2) * z;
    let s = "";
    try {
      s = e.hist ? FILOU.svg() : fishSVG(e);
      "s" === pose && auSol[id] && (s = auSol[id](s));
    } catch (x) {}
    if (!s) return "";
    s = s.replace(/<svg viewBox="([^"]+)"[^>]*>/, (m, v) => {
      const V = v.split(/[\s,]+/).map(Number);
      return `<svg x="${(x + V[0] * z).toFixed(2)}" y="${(y + V[1] * z).toFixed(2)}" width="${(V[2] * z).toFixed(2)}" height="${(V[3] * z).toFixed(2)}" viewBox="${v}" overflow="visible">`;
    });
    if ("f" === pose) return (DAMI[cle] = `<g class="zj-ami">${vol ? "" : `<ellipse cx="${cx.toFixed(1)}" cy=".4" rx="6" ry="1.2" fill="#000" opacity=".12"/>`}<g class="zj-mo">${s}</g></g>`);
    return (DAMI[cle] =
      "s" === pose
        ? `<g class="zj-ami"><ellipse cx="${cx.toFixed(1)}" cy=".4" rx="${((bw * z) / 2.4).toFixed(1)}" ry="1.6" fill="#000" opacity=".16"/>${s}</g>`
        : `<g class="zj-ami zj-mo"><circle cx="-31.5" cy="-33" r="13" fill="#d8f4ff" fill-opacity=".5"/>${s}<circle cx="-31.5" cy="-33" r="13" fill="none" stroke="#f2fcff" stroke-width="1.1"/><path d="M-41.4 -37.6A10.9 10.9 0 0 1 -35.6 -43.1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/></g>`);
  }

  /* ---------- le look ---------- */
  const NC = ZPAL.corps.length,
    NE = ZPAL.etoiles.length;
  /* ukulélé et livre : tenus à deux mains */
  const DEUX = ["livre", "ukulele"];
  const propre = (l) => {
    l = l && "object" == typeof l ? l : {};
    const c = n0(l.c),
      e = n0(l.e),
      ch = (k) => (item(k, l[k]) ? l[k] : ""),
      r = { c: c < NC + ZPLUS.couleurs.length ? c : 0, m: ch("m"), e: e < NE + ZPLUS.antennes.length ? e : 0, a: ch("a"), v: ch("v"), u: ch("u"), b: ch("b"), d: ch("d"), h: ch("h"), g: ch("g"), k: AMIS.some((x) => x[0] === l.k) ? l.k : "", f: ch("f"), j: ch("j") };
    /* ancien look : son seul accessoire était dans « a », peu importe où il se porte */
    const p = l.a && !r.a && ACC.find((k) => item(k, l.a));
    p && !r[p] && (r[p] = l.a);
    DEUX.includes(r.g) && ((r.h = r.g), (r.g = ""));
    (DEUX.includes(r.h) || r.g === r.h) && (r.g = "");
    return r;
  };
  const look = () => propre(st.get("zj:l", null));
  const CLES = ["c", "e", "m", "k", "f", "j", "h", "g"].concat(ACC);
  const classique = (l) => CLES.every((k) => !l[k]);
  /* En ligne : « j7.1.tuque », puis main droite, compagnon, motif, effet et joues s'il y en a (l'accessoire peut être de
     n'importe quelle place, comme avant). Deux accessoires ou plus, ou un objet dans la main gauche : la suite ORD2 s'ajoute,
     que les versions d'avant ne savent pas lire ; le profil publie donc aussi ancien(), son résumé pour elles. */
  const ORD = ["a", "h", "k", "m", "f", "j"],
    ORD2 = ["v", "u", "b", "d", "g"];
  const pid = (l = look()) => {
    const A = ACC.filter((k) => l[k]),
      court = A.length < 2 && !l.g,
      s = "j" + l.c + "." + l.e + "." + ORD.map((k) => ("a" === k && court ? l[A[0]] : l[k]) || "").join(".");
    return (court ? s : s + "." + ORD2.map((k) => l[k] || "").join(".")).replace(/\.{2,}$/, ".");
  };
  /* 112 caractères = la limite de l'annuaire des pseudos (120) : garder des identifiants de 9 lettres au plus (a-z) */
  const FORME = /^j(\d{1,2})\.(\d{1,2})\.([a-z.]{0,112})$/;
  const lire = (s) => {
    const m = FORME.exec(String(s || ""));
    if (!m) return null;
    const v = m[3].split("."),
      l = { c: +m[1], e: +m[2] },
      T = v.length > ORD.length ? ORD.concat(ORD2) : ORD;
    if (v.length > ORD.length + ORD2.length) return null;
    T.forEach((k, i) => (l[k] = v[i] || ""));
    const p = propre(l);
    return ["c", "e"].concat(T).every((k) => p[k] === l[k] || ("a" === k && T === ORD && ACC.some((q) => p[q] === l.a))) ? p : null;
  };
  /* le même look, réduit à ce que les versions d'avant le 24 déc. 2026 savent dessiner */
  const ancien = (l = look()) => {
    const o = propre(l);
    CLES.forEach((k) => (item(k, o[k]) || {}).neuf && (o[k] = "c" === k || "e" === k ? 0 : ""));
    "filou" === o.k && (o.k = ""); /* elles ne le connaissent pas, et liraient tout le look comme illisible */
    o.h = o.h || o.g;
    o.g = "";
    ACC.filter((k) => o[k]).slice(1).forEach((k) => (o[k] = ""));
    return pid(o);
  };
  /* look à garder dans zj:l : « a » porte aussi le premier ancien accessoire, pour un autre appareil pas encore à jour */
  const garde = (l) => {
    const o = propre(l);
    o.a || (o.a = ACC.map((k) => o[k]).find((v) => v && !(de(v) || {}).neuf) || "");
    return o;
  };
  /* couleurs d'un look, pour les dessins faits à la main (canvas, pixel) : s = dégradé, clair = mains, corps = contour */
  const BLANC = { s: ["#ffffff", "#f7f7fb", "#cfd3e2"], clair: "#f6f6fa", corps: "#cbd0e0" }; /* couleur 0 (v2050, demandé) */
  const teinte = (l = look()) => {
    const x = l.c ? ZPLUS.couleurs[l.c - NC] : BLANC;
    return x || { s: ["#ffffff", ZPAL.clair[l.c], ZPAL.corps[l.c]], clair: ZPAL.clair[l.c], corps: ZPAL.corps[l.c] };
  };
  const eclat = (l = look()) => (l.e < NE ? ZPAL.etoiles[l.e] : [ZPLUS.antennes[l.e - NE].t, ZPLUS.antennes[l.e - NE].px]);

  /* ---------- accessoires gagnés ---------- */
  const gagnes = () => {
    const g = st.get("zj:g", []);
    return Array.isArray(g) ? g : [];
  };
  const avance = (x) => {
    try {
      return Math.min(x.but, n0(x.fait()));
    } catch (e) {
      return 0;
    }
  };
  const a = (id) => {
    const x = de(id);
    return !id || (!!x && ("offert" === x.par || UNL() || gagnes().includes(id) || ("pack" === x.par && packA(x.pk))));
  };
  /* note les accessoires dont le but est atteint ; renvoie les nouveaux */
  const verifier = () => {
    const g = gagnes(),
      cle = !!st.get("pk:cle_zeni", 0),
      nv = LISTE.filter((x) => ("passe" === x.par ? cle : "jeu" === x.par && sorti(x)) && !g.includes(x.id) && avance(x) >= x.but).map((x) => x.id);
    nv.length && st.set("zj:g", g.concat(nv));
    return nv;
  };
  const visibles = (k) => LISTE.filter((x) => (!k || k === x.k) && sorti(x));
  /* reçu (calendrier) ou acheté ; renvoie faux s'il l'avait déjà */
  const donner = (id) => {
    const g = gagnes();
    if (g.includes(id)) return false;
    st.set("zj:g", g.concat([id]));
    return true;
  };
  /* prix en bulles, 0 si pas à vendre : la tuque de l'avent ne se vend qu'à partir du 25 décembre */
  const prix = (x) => {
    if (!x || !x.px || a(x.id)) return 0;
    const d = new Date();
    return "avent" === x.par && 11 === d.getMonth() && d.getDate() <= 24 ? 0 : x.px;
  };
  const acheter = (x) => {
    const p = prix(x);
    return !!p && sorti(x) && fl >= p && spend(p) && donner(x.id);
  };
  /* le joueur peut-il porter cette valeur ? */
  const ok = (k, v) => {
    if ("k" === k) return !v || aAmi(v);
    const x = item(k, v);
    return !x || a(x.id);
  };

  /* ---------- habiller un dessin ----------
     o.look = un autre look ; o.sans = ce qu'on laisse de côté, par endroit (« tete » : le casque de chantier ; « cou » et
     « corps » : l'écharpe du conte de Noël, le costume de l'animateur) ou par sorte (« main », « ami », « effet »).
     Mêmes choix = même texte : les écrans qui comparent leur HTML ne se redessinent pas pour rien. */
  const RET = /<circle cx="4" cy="-55" r="9" fill="url\(#\w+\)"\/>/g,
    REP = /<polygon (class="et" )?points="([^"]+)" fill="url\(#[\w-]+\)" stroke="#ffc83d" stroke-width="1\.(2|4|6)" stroke-linejoin="round"\/>/g,
    REF = /<g fill="#efb63e">.*?<\/g>/g,
    CORPS = "M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z",
    REC = /<path d="M0 -39C10 -39 15\.5 -29[^"]*" fill="url\(#([\w-]+)\)"\/>/,
    CLIP = `<clipPath id="zjcl"><path d="${CORPS}"/></clipPath>`,
    MAIN = /(<circle (?:class="h[lr]" )?cx="-?1[\d.]+" cy="-?[\d.]+" r="4\.6" )fill="#(?:f6f6fa|ece6ff)" stroke="#(?:cbd0e0|b9acec)"/g;
  /* dessin d'une pièce, d'une même forme pour les anciennes (texte) et les nouvelles (zeni-tenues) */
  const effet = (l) => (l.f ? ("string" == typeof ZPLUS.effets[l.f] ? { d: ZPLUS.effets[l.f] } : ZPLUS.effets[l.f]) : {});
  /* accessoires portés, sauf aux endroits laissés de côté : [{ x, N dessin riche ou null }], du fond vers l'avant */
  const portes = (l, sans = "") =>
    DEVANT.map((k) => l[k] && item(k, l[k]))
      .filter((x) => x && !sans.includes(x.ou))
      .map((x) => ({ x, N: ZPLUS.accessoires[x.id] || null }));
  /* objets tenus et place des mains, [gauche, droite]. Un objet passe de l'autre côté en miroir ; mains vides : le vêtement
     peut les placer (pupitre, avion). Renvoie { d dessin, m mains, g, h : tient quelque chose à gauche, à droite } */
  const REPOS = [-14.8, 14.8];
  function tenue(l, P) {
    const v = (P.find((p) => p.N && p.N.mains) || { N: {} }).N.mains || [],
      deux = l.h && ZPLUS.poses[l.h];
    const cote = (k, i) => {
      const o = l[k] && ZPLUS.mains[l[k]];
      if (!o) return { d: "", m: (deux && deux[i]) || v[i] || [REPOS[i], -10] };
      const plat = "string" == typeof o,
        inv = !deux && !!(!plat && o.g) !== ("g" === k),
        m = (deux && deux[i]) || (!plat && o.m) || [inv ? -REPOS[i] : REPOS[i], -10],
        d = plat ? o : o.d;
      return { d: inv ? `<g transform="scale(-1 1)">${d}</g>` : d, m: inv ? [-m[0], m[1]] : m };
    };
    const G = cote("g", 0),
      D = cote("h", 1);
    return { d: G.d + D.d, m: [G.m, D.m], g: !!G.d, h: !!D.d };
  }
  /* le compagnon est à gauche ; il passe à droite si seule la main gauche est prise, et s'écarte de ce qui est large */
  const placeAmi = (l, d, gauche, droite) => {
    if (!d) return "";
    if (gauche && !droite) return `<g transform="scale(-1 1)">${d}</g>`;
    const e = Math.min(18, Math.max(gauche ? 17 : 0, ...portes(l).map((p) => (p.N && p.N.bb && "tete" !== p.x.ou ? -22 - p.N.bb[0] : 0))));
    return e > 0 ? `<g transform="translate(${-e} 0)">${d}</g>` : d;
  };
  const h = (s, o = {}) => {
    const l = o.look ? propre(o.look) : look(),
      sans = o.sans || "";
    const pub = !!s && s.includes("qzf-c0"); /* Zeni du public (games/quiz/plateau.js) : ses dégradés sont ailleurs dans la page */
    if (!s || (classique(l) && !pub)) return s;
    const X = l.c >= NC || pub ? teinte(l) : null,
      C = l.c ? ZPAL.corps[l.c] : BLANC.corps,
      L = ZPAL.clair[l.c],
      M = l.m ? ZPLUS.motifs[l.m] : null,
      P = portes(l, sans),
      EF = sans.includes("effet") ? {} : effet(l),
      quart = s.includes('cx="-9.2" cy="-22.4"'),
      /* bras le long du corps : la seule pose où Zeni peut tenir quelque chose */
      pose = !sans.includes("main") && s.includes('cx="14.8" cy="-10"') && s.includes('cx="-14.8" cy="-10"'),
      TN = pose ? tenue(l, P) : { d: "", m: null };
    const morceau = (k) => P.map((p) => (p.N && p.N[k]) || "").join("");
    /* visage de trois quarts (prologue, livre) : lunettes, nez, joues et yeux de panda suivent le visage */
    const visage = (d, z = 0.68) => (quart ? `<g transform="translate(-5.8 0) scale(${z} 1)">${d}</g>` : d);
    let der = "";
    if (l.c && !X) {
      /* un dégradé par couleur : deux Zeni différents dans la même page ne se partagent pas le même identifiant */
      const ids = new Set([...s.matchAll(/<\w+Gradient id="([\w-]+)"/g)].map((m) => m[1]));
      s = s
        .replace(/id="([\w-]+)"/g, (m, i) => (ids.has(i) ? `id="${i}_${l.c}"` : m))
        .replace(/url\(#([\w-]+)\)/g, (m, i) => (ids.has(i) ? `url(#${i}_${l.c})` : m))
        .replace(/stop-color="#f7f7fb"/g, `stop-color="${L}"`)
        .replace(/stop-color="#cfd3e2"/g, `stop-color="${C}"`)
        .replace(/fill="#f6f6fa" stroke="#cbd0e0"/g, `fill="${L}" stroke="${C}"`);
    }
    if (X) {
      const m = REC.exec(s),
        n = X.s.length,
        st0 = X.s.map((c, i) => `<stop offset="${3 === n && !X.lin ? [0, 0.55, 1][i] : +(i / (n - 1)).toFixed(2)}" stop-color="${c}"/>`).join(""),
        id = "zjc" + l.c;
      m && (s = s.split(`url(#${m[1]})`).join(`url(#${id})`));
      der += X.lin ? `<linearGradient id="${id}" x1=".2" y1="0" x2=".6" y2="1">${st0}</linearGradient>` : `<radialGradient id="${id}" cx=".36" cy=".26" r=".98">${st0}</radialGradient>`;
    }
    const mn = (M && M.mains) || (X && [X.clair, X.corps]);
    mn && (s = s.replace(MAIN, `$1fill="${mn[0]}" stroke="${mn[1]}"`).replace(/fill="#f6f6fa" stroke="#cbd0e0"/g, `fill="${mn[0]}" stroke="${mn[1]}"`));
    /* corps foncé ou taches de panda : le tour des yeux et la bouche passent en clair */
    if ((X && X.sombre) || (M && M.vis)) {
      s = s
        .replace(/<ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="#(4a4290|3a3478)"\/>/g, (m, a1, b1, r1, r2) => `<ellipse cx="${a1}" cy="${b1}" rx="${(+r1 + 1.1).toFixed(1)}" ry="${(+r2 + 1).toFixed(1)}" fill="#fff"/>${m}`)
        .replace(/stroke="#4a4290"/g, 'stroke="#f6f2ff"');
      X && X.sombre && (s = s.replace(/"#7a6cc0"/g, '"#f6f2ff"'));
    }
    if (l.e && l.e < NE) {
      const E = ZPAL.etoiles[l.e];
      s = s
        .replace(
          RET,
          `<radialGradient id="zjg${l.e}"><stop offset="0" stop-color="${E[0]}" stop-opacity=".85"/><stop offset="1" stop-color="${E[0]}" stop-opacity="0"/></radialGradient><circle cx="4" cy="-55" r="9" fill="url(#zjg${l.e})"/>`,
        )
        .replace(
          REP,
          `<radialGradient id="zjs${l.e}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></radialGradient><polygon $1points="$2" fill="url(#zjs${l.e})" stroke="${E[1]}" stroke-width="1.$3" stroke-linejoin="round"/>`,
        );
    } else if (l.e) {
      /* un autre objet que l'étoile : posé au même endroit, plus petit quand l'antenne retombe */
      const O = ZPLUS.antennes[l.e - NE];
      s = s
        .replace(RET, `<radialGradient id="zjg${l.e}"><stop offset="0" stop-color="${O.t}" stop-opacity=".7"/><stop offset="1" stop-color="${O.t}" stop-opacity="0"/></radialGradient><circle cx="4" cy="-55" r="11.5" fill="url(#zjg${l.e})"/>`)
        .replace(REP, (m, et, p, ep) => {
          const q = p.trim().split(/\s+/).map((v) => v.split(",").map(Number)),
            mx = q.reduce((t, v) => t + v[0], 0) / q.length,
            my = q.reduce((t, v) => t + v[1], 0) / q.length,
            z = "2" === ep ? 0.84 : 1;
          return `<g${et ? ' class="et"' : ""} transform="translate(${mx.toFixed(2)} ${my.toFixed(2)}) scale(${z}) translate(-4 55)">${O.d}</g>`;
        });
    }
    /* derrière le corps, puis motif et vêtement coupés au bord du corps. Ce qui est dans le dos (cape, arc-en-ciel) passe
       aussi derrière l'antenne, quand le dessin en a une */
    const TIGE = /<path d="M1 -38Q[^"]*" stroke="#a79bdc"/,
      ami = l.k && !sans.includes("ami") ? placeAmi(l, dessinAmi(l.k, s.includes('class="gy"')), TN.g, TN.h) : "",
      dos = (EF.der || "") + P.filter((p) => "dos" === p.x.ou).map((p) => (p.N && p.N.der) || "").join("") + (o.nu ? "" : P.map((p) => (ZFOND[p.x.id] ? ZFOND[p.x.id]() : "")).join(""));
    TIGE.test(s) ? dos && (s = s.replace(TIGE, (m) => dos + m)) : (der += dos);
    der += P.filter((p) => "dos" !== p.x.ou).map((p) => (p.N && p.N.der) || "").join("") + ((M && M.der) || "") + ami;
    let sur = M ? (M.vis ? visage(M.d) : M.d).replace(/PALE/g, l.c ? "#fff" : "#ab97ee") : "";
    X && "nuit" === X.id && (sur = [[-9, -33, 1.2], [-2, -36, 0.8], [7, -33.6, 1], [12.6, -27, 0.9], [-13, -24, 0.8], [-11.6, -9, 1], [-3, -5, 0.8], [6, -7, 1.1], [11.6, -11.6, 0.8]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fff6c8"/>`).join("") + sur);
    (der || sur) && (s = s.replace(REC, (m) => der + m + (sur ? CLIP + `<g clip-path="url(#zjcl)">${sur}</g>` : "")));
    /* devant : joues à la place des taches de rousseur, vêtement, accessoires, objets tenus (sous les mains), effet */
    const sous = morceau("sous");
    let av = sous ? CLIP + `<g clip-path="url(#zjcl)">${sous}</g>` : "";
    o.nu ||
      P.forEach(({ x, N }) => {
        const d = N ? N.d : ZACC[x.id](X ? X.corps : C);
        av += "yeux" === x.ou ? visage(d) : "bouche" === x.ou ? visage(d, 0.8) : d;
      });
    TN.d && (av += `<g class="bb">${TN.d}</g>`);
    av += EF.d || "";
    if (av || l.j) {
      const jo = l.j ? visage(X && X.sombre ? ZPLUS.joues[l.j].replace(/#7a6cc0/g, "#f6f2ff") : ZPLUS.joues[l.j]) : "";
      s = s.replace(REF, (m) => (l.j ? jo : m) + av);
    }
    /* les mains vont là où les objets se tiennent */
    TN.m && [["-14.8", TN.m[0]], ["14.8", TN.m[1]]].forEach(([x, m]) => (+x === m[0] && -10 === m[1]) || (s = s.split(`cx="${x}" cy="-10"`).join(`cx="${m[0]}" cy="${m[1]}"`)));
    return s;
  };

  /* ---------- habits dessinés sur un canvas (péniche du ponton) : lit le SVG des dessins ---------- */
  const PLAT = { "url(#zjcui)": "#d08a4e", "url(#zjiri)": "#e6e0ff" };
  /* boîte [x0, y0, x1, y1] de tout ce qu'il porte, à partir de b ; les anciens dessins larges ont leur boîte ici */
  const LARGE = { ailes: [-35, -48, 35, 2], sirene: [-35, -26, 35, 4] };
  const boite = (l, b) => {
    const T = tenue(l, portes(l)),
      plus = (q) => q && (b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]);
    portes(l).forEach((p) => plus((p.N && p.N.bb) || LARGE[p.x.id]));
    plus(effet(l).bb);
    ["g", "h"].forEach((k) => {
      const o = l[k] && ZPLUS.mains[l[k]],
        q = o && (o.bb || [2, -44, 40, 2]),
        inv = o && !!o.g !== ("g" === k);
      plus(q && (inv ? [-q[2], q[1], -q[0], q[3]] : q));
    });
    if (l.k) {
      const m = /^<g transform="(scale|translate)\((-?[\d.]+)/.exec(placeAmi(l, "<g/>", T.g, T.h));
      plus(m && "scale" === m[1] ? [18, -48, 46, 3] : [-46 + (m ? +m[2] : 0), -48, -18, 3]);
    }
    return b;
  };
  const vb = (b) => `${+b[0].toFixed(1)} ${+b[1].toFixed(1)} ${+(b[2] - b[0]).toFixed(1)} ${+(b[3] - b[1]).toFixed(1)}`;
  /* pièces d'avant le 24 déc. 2026, un seul objet, à droite : mêmes cadres qu'avant */
  const simple = (l) => !l.g && ["f", "h"].concat(ACC).every((k) => !(item(k, l[k]) || {}).neuf);
  /* cadre plus large quand Zeni a un compagnon, un objet, un effet ou une pièce large ; "" = celui du dessin */
  const cadre = (l = look()) => {
    const b = boite(l, [-20, -64, 20, 2]);
    if (!l.k && !l.f && !l.h && b[0] >= -24 && b[1] >= -64 && b[2] <= 24) return "";
    return vb(boite(l, [-46, -68, 42, 5]));
  };
  /* photo de profil (avatars.js), dans un rond : son ami plus grand et devant lui, à gauche, et un cadre où l'objet tenu,
     la queue ou les ailes tiennent aussi */
  const photo = (g, l = look()) => {
    const q = l.k && AMIS.find((x) => x[0] === l.k),
      large = l.h || "ailes" === l.d || "sirene" === l.b;
    let v = q ? (large ? [-53, -74, 43, 22] : [-53.5, -65, 26.5, 15]) : large ? [-29, -66, 45, 8] : l.f ? [-36, -66, 36, 6] : [-33, -64, 33, 2];
    let a = "";
    const cote = q && l.g && !l.h ? -1 : 1;
    if (!simple(l)) {
      /* un carré autour de tout, élargi pour que les coins restent dans le rond */
      const b = boite(Object.assign({}, l, { k: "" }), [-24, -62, 24, 2]);
      q && (cote < 0 ? (b[2] = Math.max(b[2], 46)) : (b[0] = Math.min(b[0], -46)));
      const w = Math.max(b[2] - b[0], b[3] - b[1]) * 1.16,
        x = (b[0] + b[2]) / 2,
        y = (b[1] + b[3]) / 2;
      v = [x - w / 2, y - w / 2, x + w / 2, y + w / 2];
    }
    if (q) {
      const vol = "f" === q[1],
        w = vol ? q[4] * Math.min(23 / q[4], 29 / q[5]) : 0,
        z = vol ? 1.35 : 1.5,
        x = vol ? -15 - (Math.min(-29, -18 - w / 2) + w / 2) * z : 21.8;
      a = `<g transform="translate(${x.toFixed(1)} ${vol ? 11.8 : 1.1}) scale(${z})">${dessinAmi(l.k, vol)}</g>`;
      cote < 0 && (a = `<g transform="scale(-1 1)">${a}</g>`);
    }
    return h(g, { look: l, sans: "ami" })
      .replace(/<svg viewBox="[^"]+"/, `<svg class="avz" viewBox="${vb(v)}"`)
      .replace(/<\/svg>$/, a + "</svg>");
  };
  const NOEUDS = {};
  /* un dégradé devient sa couleur du milieu : assez pour un Zeni de cette taille */
  const uni = (n, c) => {
    const m = /^url\(#([\w-]+)\)$/.exec(c || "");
    if (!m || PLAT[c]) return PLAT[c] || c;
    const S = [...n.ownerDocument.querySelectorAll(`[id="${m[1]}"] stop`)],
      s = S[Math.floor(S.length / 2)];
    return (PLAT[c] = (s && s.getAttribute("stop-color")) || "#c9cbd8");
  };
  function peindre(g, n) {
    const at = (k, d) => (n.hasAttribute(k) ? n.getAttribute(k) : d),
      num = (k) => +at(k, 0);
    g.save();
    for (const [, f, v] of at("transform", "").matchAll(/(\w+)\(([^)]*)\)/g)) {
      const q = v.trim().split(/[\s,]+/).map(Number);
      "translate" === f ? g.translate(q[0], q[1] || 0) : "scale" === f ? g.scale(q[0], q.length > 1 ? q[1] : q[0]) : "rotate" === f && (g.translate(q[1] || 0, q[2] || 0), g.rotate((q[0] * Math.PI) / 180), g.translate(-q[1] || 0, -q[2] || 0));
    }
    if (n.hasAttribute("clip-path")) g.clip(new Path2D(CORPS));
    g.globalAlpha *= +at("opacity", 1);
    for (const k of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"]) n.hasAttribute(k) && (g.__z = Object.assign({}, g.__z, { [k]: at(k) }));
    const Z = g.__z || {};
    let p = null;
    if (/Gradient$|^clipPath$/.test(n.nodeName)) return g.restore();
    if ("path" === n.nodeName) p = new Path2D(at("d", ""));
    else if ("polygon" === n.nodeName) p = new Path2D("M" + at("points", "").trim().split(/\s+/).join("L") + "Z");
    else if ("circle" === n.nodeName || "ellipse" === n.nodeName)
      (p = new Path2D()).ellipse(num("cx"), num("cy"), num("circle" === n.nodeName ? "r" : "rx"), num("circle" === n.nodeName ? "r" : "ry"), 0, 0, 7);
    else if ("rect" === n.nodeName) {
      p = new Path2D();
      p.roundRect ? p.roundRect(num("x"), num("y"), num("width"), num("height"), num("rx")) : p.rect(num("x"), num("y"), num("width"), num("height"));
    }
    if (p) {
      if ("none" !== Z.fill) {
        const b = g.globalAlpha;
        g.globalAlpha = b * +at("fill-opacity", 1);
        g.fillStyle = PLAT[Z.fill] || uni(n, Z.fill) || "#000";
        g.fill(p, at("fill-rule", "nonzero"));
        g.globalAlpha = b;
      }
      if (Z.stroke && "none" !== Z.stroke) {
        g.strokeStyle = uni(n, Z.stroke);
        g.lineWidth = +(Z["stroke-width"] || 1);
        g.lineCap = Z["stroke-linecap"] || "butt";
        g.lineJoin = Z["stroke-linejoin"] || "miter";
        g.setLineDash(at("stroke-dasharray", "").split(/[\s,]+/).map(Number).filter((v) => v > 0));
        g.stroke(p);
        g.setLineDash([]);
      }
    }
    for (const c of n.children) {
      const z = g.__z;
      peindre(g, c);
      g.__z = z;
    }
    g.restore();
  }
  /* vrai si canvas() dessine lui-même les mains (par-dessus ce qu'il tient) */
  const mainsPrises = (l = look()) => !!(l.h || l.g || portes(l).some((p) => p.N && p.N.mains));
  /* quand = "der" (derrière le corps), "sur" (motif, sur le corps), "av" (joues, vêtement, accessoires, objets tenus) */
  const canvas = (g, l = look(), quand = "av") => {
    try {
      const M = ZPLUS.motifs[l.m],
        clip = (d) => (d ? `<g clip-path="x">${d}</g>` : ""),
        T1 = teinte(l),
        k = quand + pid(l);
      if (!(k in NOEUDS)) {
        const P = portes(l),
          tout = (c) => P.map((p) => (p.N && p.N[c]) || "").join("");
        let d = "";
        if ("der" === quand) d = P.map((p) => (ZFOND[p.x.id] ? ZFOND[p.x.id]() : "")).join("") + tout("der") + ((M && M.der) || "");
        else if ("sur" === quand) d = clip(M ? M.d.replace(/PALE/g, l.c ? "#fff" : "#ab97ee") : "");
        else {
          const TN = tenue(l, P),
            c = (M && M.mains) || (l.c ? [T1.clair, T1.corps] : ["#f6f6fa", "#cbd0e0"]);
          d = (l.j ? ZPLUS.joues[l.j] : "") + clip(tout("sous")) + P.map((p) => (p.N ? p.N.d : ZACC[p.x.id](T1.corps))).join("");
          mainsPrises(l) && (d += TN.d + TN.m.map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="4.6" fill="${c[0]}" stroke="${c[1]}" stroke-width="1"/>`).join(""));
        }
        NOEUDS[k] = d && new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${d}</svg>`, "image/svg+xml").documentElement;
      }
      if (!NOEUDS[k]) return;
      g.__z = null;
      peindre(g, NOEUDS[k]);
      g.__z = null;
    } catch (e) {}
  };

  return {
    enPasse, enPack, duPack, LISTE, ACC, CLES, DEUX, de, item, ok, amis, espece, visibles, sorti, SORTIS, ORDRE, DATES, QUAND, maintenant, donner, prix, acheter, bravos, bravosProfil,
    compte, look, propre, garde, classique, pid, lire, ancien, teinte, eclat, a, avance, verifier, gagnes, h, boite, cadre, photo, canvas, mainsPrises,
  };
})();
window.ZJ = ZJ;
