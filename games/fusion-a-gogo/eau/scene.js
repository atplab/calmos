/* Fusion à gogo, Sous l'eau (v2216) : de petites scènes au lieu du bocal ; ouvreScene("inf") = le mode infini, sans but ni fin, pour le
   meilleur score. Appelé par pPlan (../jeu.js) ; tout s'arrête quand la scène quitte la page.
   Décor : peint une seule fois dans deux images (la nuit, puis la grotte réveillée) ; seul le calque du jeu est redessiné.
   Clés : fge:p = la partie en cours { lv, … } (une seule, effacée à la fin), fge:i = la partie infinie en cours, fge:mel = il a déjà mélangé, fge:vu = il a ouvert une scène. */
let fermeScene = null; /* range la scène ouverte */
function ouvreScene(nv, jardin = 0) {
  fermeScene && fermeScene();
  univers(jardin);
  const lieu = document.querySelector(".fge"),
    $ = (i) => lieu.querySelector("." + i),
    cv = $("fg-jeu"),
    c = cv.getContext("2d"),
    fN = $("fg-nuit"),
    fV = $("fg-jour"),
    txt = $("fg-mot"),
    calme = CALME;
  let S = 1, D = 2, OX = 0, OY = 0, VL = 0, VR = 360, yL = 0; /* échelle, finesse, décalage, bords vus, hauteur de lancer */
  let E = null; /* la partie */
  const DUREE = 0.57; /* une fusion, en secondes */
  /* deux scènes : dans la première, la lumière des fusions va jusqu'aux bourgeons ; dans la seconde, il faut fabriquer des
     méduses, et leur laisser un chemin jusqu'à la lanterne */
  const SCENES = [
    { nom: "Zeni coincé", POIDS: [1, 0.7, 0.46, 0.3], debut: [[2, 84, 250], [1, 134, 250], [0, 52, 250], [3, 270, 250], [1, 316, 250], [0, 226, 250]], mot: "Zeni est coincé dans la voûte.", fin: ["Zeni est libre !", "La grotte s’est réveillée avec lui."] },
    { nom: "La lanterne", POIDS: [1, 0.72, 0.5], debut: [[2, 66, 230], [1, 104, 230], [0, 36, 240], [1, 292, 230], [4, 250, 230], [0, 326, 240]], mot: "Zeni a peur du noir.", fin: ["La lanterne brille !", "Zeni n’a plus peur du noir."] },
    /* la pieuvre : toutes les fusions la réveillent, et elle aide */
    { nom: "La pieuvre", POIDS: [1, 0.74, 0.5, 0.26], debut: [[1, 62, 250], [0, 30, 260], [2, 98, 240], [2, 262, 240], [1, 300, 250], [0, 332, 260]], mot: "Chut… une pieuvre dort dans le passage.", fin: ["Bien dormi !", "La pieuvre a ouvert le passage à Zeni."], eveil: 50 },
    /* le coffre : fabriquer les objets que montrent les cadenas */
    { nom: "Le vieux coffre", POIDS: [1, 0.72, 0.5, 0.2], debut: [[2, 62, 240], [0, 30, 250], [1, 84, 300], [1, 284, 240], [2, 322, 250], [0, 262, 260]], mot: "Un vieux coffre, et quatre cadenas.", fin: ["Le coffre est ouvert !", "Une étoile dormait dedans."], clefs: [3, 4, 4, 5] },
    /* le banc : la lumière guide les petits poissons jusqu'à la maison */
    { nom: "Le banc perdu", POIDS: [1, 0.72, 0.48, 0.24], debut: [[1, 34, 260], [2, 72, 250], [0, 108, 250], [1, 142, 250], [3, 186, 250], [0, 232, 250]], mot: "Des petits poissons sont perdus dans le noir.", fin: ["Tout le monde est rentré !", "Zeni gardait la lumière allumée."], route: 43 },
    /* l'infini : aucun but. Mêmes objets lancés, mêmes points et même grandeur de bocal qu'avant : les records se comparent */
    { nom: "Mode infini", POIDS: [1, 0.62, 0.384], debut: [], mot: "Vise ton record, tranquille." },
    /* le grand courant : il pousse tout doucement ce qui nage */
    { nom: "Le grand courant", POIDS: [1, 0.72, 0.46, 0.24], debut: [[2, 62, 250], [1, 100, 250], [0, 34, 260], [1, 262, 250], [2, 304, 250], [0, 332, 260]], mot: "Le courant pousse tes objets. Suis les points !", fin: ["La galerie est en fleurs !", "Zeni se laisse porter."], eveil: 40, eau: 56 },
    /* les huîtres : elles dorment dans la pile ; une fusion juste à côté en ouvre une, et sa perle va sur la guirlande */
    { nom: "La guirlande de perles", POIDS: [1, 0.7, 0.42, 0.2], debut: [[11, 56, 250], [1, 104, 250], [0, 26, 290], [11, 304, 250], [1, 256, 250], [0, 334, 290], [11, 180, 300], [2, 140, 300]], mot: "Des huîtres dorment. Fusionne à côté !", fin: ["La guirlande brille !", "Zeni peut commencer la fête."], perles: 8 },
    /* le récif pâle : la lumière de chaque fusion rend ses couleurs à tout ce qu'elle touche */
    { nom: "Le récif pâle", POIDS: [1, 0.72, 0.48, 0.28], debut: [[2, 66, 250], [1, 112, 250], [0, 30, 270], [1, 250, 250], [2, 296, 250], [0, 332, 270]], mot: "Le récif a perdu ses couleurs.", fin: ["Le récif revit !", "Les petits poissons sont de retour."] },
    /* la baleine : la pile repose contre son ventre, qui se soulève quand elle respire */
    { nom: "La baleine", star: "baleine", POIDS: [1, 0.72, 0.48, 0.26], debut: [[2, 60, 230], [1, 104, 240], [0, 30, 260], [1, 262, 250], [2, 306, 250], [0, 334, 270]], mot: "La baleine appelle son petit.", fin: ["Son petit l’a retrouvée !", "La baleine chante de joie."], eveil: 42 },
    /* les nouveautés d'après le 60 : suite.js */
    { nom: "Le tourbillon", POIDS: [1, 0.72, 0.48, 0.26], debut: [[2, 120, 300], [1, 100, 340], [0, 130, 350], [1, 250, 290], [2, 262, 330], [0, 236, 356]], mot: "Zeni est pris dans un tourbillon !", fin: ["L’eau est toute calme !", "Zeni a encore la tête qui tourne."], eveil: 46 },
    { nom: "La bulle géante", POIDS: [1, 0.72, 0.48, 0.24], debut: [[1, 60, 250], [2, 96, 250], [0, 32, 270], [2, 264, 250], [1, 302, 250], [0, 332, 270]], mot: "Une bulle géante ! Remplis-la.", fin: ["Tout est allumé !", "Zeni a voyagé en bulle."], voyages: 5 },
    { nom: "La marée", POIDS: [1, 0.72, 0.48, 0.28], debut: [[2, 66, 250], [1, 112, 250], [0, 34, 270], [1, 250, 250], [2, 296, 250], [0, 330, 270]], mot: "Zeni se promène en barque.", fin: ["La côte est en fleurs !", "Zeni rentre avec la marée."] },
    { nom: "Le déménagement", star: "hermite", POIDS: [1, 0.72, 0.5, 0.22], debut: [[2, 50, 250], [1, 92, 260], [0, 26, 290], [1, 262, 260], [2, 304, 250], [0, 334, 290]], mot: "L’ermite cherche une nouvelle maison.", fin: ["C’est la bonne !", "L’ermite invite tout le monde chez lui."], maisons: [2, 3, 5, 4] },
  ];
  const ETOILE = 10,
    HUITRE = 11;
  const niv = nv,
    infini = nv === "inf",
    CLE = infini ? (jardin ? "fgv:i" : "fge:i") : jardin ? "fgv:p" : "fge:p",
    NV = infini ? {} : jardin ? niveauV(nv) : niveauE(nv),
    scene = infini ? (jardin ? 32 : 5) : NV.s, /* 20 et plus : le verger (../verger/scenes.js) */
    L = { ...SCENES[infini ? 5 : scene], ...NV },
    /* à son rythme : qui lance vite trouve un niveau un peu plus long dès le départ (plus à remplir, un service de plus) ; à un rythme
       tranquille, rien ne change. Une partie reprise garde la taille qu'elle avait */
    SAUVE0 = infini ? null : st.get(CLE, null),
    TAILLE = infini ? 1 : SAUVE0 && SAUVE0.lv === niv && SAUVE0.lances > 0 ? SAUVE0.taille || 1 : tailleDe(st.get("fge:vit", 0)),
    POIDS = L.POIDS,
    LUMIERES = Math.min(16, Math.round((L.meduses || 7) * TAILLE)); /* combien de méduses rallument la lanterne */

  const ETAPES = Math.round(3 * TAILLE); /* combien de lumières pour ouvrir une fleur (niveaux 1 et 81 de l'eau, 1 et 3 du verger) */
  if (TAILLE > 1) {
    if (L.eveil) L.eveil = Math.round(L.eveil * TAILLE);
    if (L.route) L.route = Math.round(L.route * TAILLE);
    if (L.coups) L.coups = Math.round(L.coups * TAILLE);
    if (L.maisons) L.maisons = [...L.maisons, 3, 5, 4, 5, 3].slice(0, L.maisons.length + Math.round((TAILLE - 1) * 2.6));
    if (L.clefs && scene === 3) L.clefs = TAILLE > 2.2 ? [6, 5, 6, 6, 6] : TAILLE > 1.3 ? [5, 4, 5, 5, 4] : L.clefs;
    if (scene === 11) L.voyages = Math.min(8, Math.round((L.voyages || 5) * TAILLE ** 0.35));
    if (scene === 31) (L.menu = L.menu || [2, 3, 4, 2, 3, 3, 5, 2, 4, 3]), (L.services = TAILLE > 2.2 ? 4 : TAILLE > 1.3 ? 3 : 2);
    if (scene === 31) for (let i = 0, M = L.menu, n = M.length / 2; i < (TAILLE > 2.2 ? 2 : TAILLE > 1.3 ? 1 : 0); i++) L.menu = [...L.menu, ...(i ? M.slice(n) : M.slice(0, n)).reverse().map((k) => (k < 5 && TAILLE > 2.2 ? k + 1 : k))];
    if (scene === 20) L.fruits = grossit(L.fruits || [2, 3, 4], TAILLE);
    if (scene === 28) L.greffes = [...(L.greffes = L.greffes || [[2, 3], [1, 4], [3, 2], [4, 3]]), ...L.greffes.map(([a, b]) => [b, a])].slice(0, Math.min(8, Math.round(L.greffes.length * TAILLE ** 0.4))).map(([a, b], i) => (TAILLE > 2.2 && i % 4 === 1 ? [a + 1, b + 1] : [a, b]));
  }

  /* ---------- la partie ---------- */
  const tire = () => {
    if (E && L.etoiles && L.etoiles.includes(++E.tires)) return ETOILE;
    if (infini) POIDS.length = 0, POIDS.push(...Array.from({ length: 1 + Math.min(4, 2 + Math.floor((E ? E.M : 0) / 2500)) }, (_, i) => 0.62 ** i));
    /* le niveau s'étire : l'eau apporte plus souvent ce qui manque (jamais annoncé, jamais plus dur) */
    if (E && !infini && E.tard > 0 && Math.random() < 0.22 + 0.4 * cl(E.tard)) {
      const k = manque();
      if (k > 0) return k - 1;
    }
    let s = Math.random() * POIDS.reduce((a, b) => a + b);
    for (let i = 0; i < POIDS.length; i++) if ((s -= POIDS[i]) <= 0) return i;
    return 0;
  };
  /* ce qu'il faudrait fabriquer maintenant : l'envie d'un ami, un cadenas, une méduse */
  const manque = () => {
    const v = VI ? VI.veut() : 0;
    if (v) return v;
    if (scene === 13 || (jardin && AUTRES[scene].veut)) return AUTRES[scene].veut()?.k || 2;
    if (scene === 3) return Math.min(4, ...E.co.K.filter((s) => !s.pris).map((s) => s.k));
    if (scene === 1 && E.dans.length < LUMIERES) return 3;
    return 2 + (E.tires % 2);
  };
  /* où en est le but de la scène, de 0 à 1 */
  const avancee = () => (infini ? 0 : scene === 0 ? E.fleurs.reduce((a, f) => a + Math.min(1, f.n / f.st), 0) / E.fleurs.length : scene === 1 ? E.dans.length / LUMIERES : AUTRES[scene].ou());
  /* la durée : ce que rend une fusion s'ajuste un peu, sans rien dire, pour qu'un niveau tienne entre 1 min 30 et 3 min 30, qu'on soit
     rapide ou qu'on prenne son temps */
  const DUR = L.duree || 120;
  const rythme = () => {
    if (infini) return;
    const u = avancee(),
      p = E.tj / DUR;
    /* très en avance : la lumière va un peu moins loin, il faut fusionner plus près */
    E.hat = cl((u - p) * 2.4, 0, 0.42);
    /* le but a grandi pour un joueur rapide, et il joue maintenant plus tranquillement : l'eau l'aide plus tôt, sans rien annoncer */
    const v = E.lances > 14 && TAILLE > 1 ? E.tj / E.lances : 0;
    E.lent = v ? cl((0.85 - tailleDe(v) / TAILLE) * 1.2) : 0; /* 0 : son rythme habituel */
    E.tard = Math.max(0, (E.tj - DUR * (1.08 - 0.8 * E.lent)) / 30);
    E.ry = (u > p ? Math.max(0.5, 1 - (u - p) * 2.2) : 1 + (p - u) * 1.2) + E.tard * 1.3;
  };
  /* le temps joué (E.tj) n'est pas celui de l'horloge (E.t) : après douze secondes sans un seul geste, on est parti répondre au téléphone. Ce
     temps ne compte plus, le rythme reste celui d'avant, et rien d'important n'arrive à la pile avant le prochain geste (X.la()) */
  const ABSENT = 12;
  const geste = () => (E.oisif = E.parti = 0);
  const compte = (dt) => {
    if (E.but !== E.but0) (E.but0 = E.but), geste();
    E.oisif += dt;
    if (E.oisif < ABSENT) E.tj += dt;
    else if (!E.parti) (E.parti = 1), (E.tj = Math.max(0, E.tj - ABSENT + Math.min(5, E.lances ? E.tj / E.lances : 5)));
  };
  let VI = null;
  const neuve = () => {
    CORPS = [];
    /* deux longues algues retiennent la bulle, une de chaque côté ; quatre bourgeons sur chacune, de la voûte jusque sur les parois */
    const fleurs = [
      [0, 122, 33, 3], [0, 57, 56, 3], [0, 23, 122, 3], [0, 23, 182, 2],
      [1, 240, 33, 3], [1, 306, 58, 3], [1, 337, 140, 3], [1, 337, 200, 2],
    ].filter(() => scene === 0).map(([d, x, y, st]) => [d, x, MONDE.yV + y, Math.round(st * TAILLE)]).concat(scene === 21 ? FLEURS_V().map(([d, x, y, st]) => [d, x, y, st * TAILLE * (niv ? 1 : 0.9)]) : []).map(([d, x, y, st], i) => ({ d, x, y, st, i, o: 0, ouvre: 0, n: 0, m: 0, sec: 0, a: rnd(i + 3) - 0.5, col: (scene === 21 ? ["#ff86b8", "#ffc45e", "#a98bff", "#ff9d86"] : ["#ff9fc6", "#ffd08a", "#9fe8ff", "#c0a8ff"])[(i + d) % 4] }));
    E = {
      t: 0, tj: 0, oisif: 0, parti: 0, tires: 0, cad: (L.cadeaux || []).map(([x, y, k], i) => ({ x, y: MONDE.yV + Math.min(y, (yL - 46 - MONDE.yV) * 0.78), k, i, o: 0 })), raies: [...(L.raies || [])], raie: null, douce: 0, tenu: 0, suivant: 1, x: 180, but: 180, ap: 1, pret: 0, vise: 0, lances: 0, fus: [], ondes: [], pts: [], gout: [],
      chaine: 0, tch: -9, mot: 0, reserve: -1, rs: 0, gueule: 0.95, vient: [180, 500], dep: null, vague: 0, eau: 0, houle: 0, aide: 0, tour: 0, elan: 0, recu: 0, non: 0, plaine: 0, fleurs, lib: [0, 0], eveil: 0, zf: "inquiet", zt: 0, zs: [0, 0], zv: [0, 0],
      fini: 0, plein: 0, arret: 0, rep: 0, nf: 0, dit: {}, maxk: 0, entrent: [], dans: [], feu: 0, balance: 0, vb: 0, M: 0, Mv: 0, plus: [], amb: 0, sans: 0, prog: 0, cour: Math.sign(L.eau || 0),
    };
    /* quelques objets déjà là, pour que la première fusion vienne vite */
    for (const [k, x, y] of L.debut) CORPS.push(corpsNeuf(k, x, jardin ? MONDE.sol + y : y, x < 180 ? 1 : -1));
    for (const [x, y] of L.huitres || []) CORPS.push(corpsNeuf(HUITRE, x, y, 1));
    if (scene === 1) E.zf = "peur";
    E.ry = 1;
    E.tard = E.lent = 0;
    AUTRES[scene] && AUTRES[scene].neuve(L);
    jardin && AUTRES.aideNeuve();
    VI = infini
      ? null
      : faitVisites({
          c, E: () => E, yL: () => yL, dis, etincelles, lueur: (g, x, y, R) => lueurVole(g, x, y, R), niv, dur: jardin,
          sui: () => SUI,
          autre: () => (jardin && AUTRES[scene].veut && AUTRES[scene].veut() ? AUTRES[scene].veut().k : 0),
          etoile() {
            E.suivant = ETOILE;
            E.dit.etoile = 1;
          },
        }, L);
    plein(0);
    infini ? decors() : (fV.style.opacity = scene === 8 ? 1 : 0);
    if (scene === 8 && cleT) colore();
    boite.className = "fg-aide";
    dis(L.mot, 4.4);
  };
  const dis = (t, d = 3.6) => {
    txt.textContent = window.T(t);
    txt.className = "fg-mot" + (t ? " la" : "");
    E.mot = d;
  };
  const unefois = (k, t, d, ou) => {
    if (E.dit[k] || E.fini) return;
    E.dit[k] = 1;
    ou ? aide(t, d, ou) : dis(t, d);
  };
  /* un mot juste au-dessus de ce qu'il faut toucher (la bulle Réunir, ou le coquillage), dans l'eau libre : il ne cache ni Garder, ni Suivant, ni l'objet à lancer */
  const boite = $("fg-aide");
  const aide = (t, d, ou) => {
    boite.textContent = window.T(t);
    boite.className = "fg-aide la " + ou;
    E.aide = d;
  };
  const humeur = (f, d) => {
    E.zf = f;
    E.zt = d;
  };

  /* ---------- lancer, réserver, brasser ---------- */
  const borne = (k, x) => cl(x, 16 + OBJ[k].r, 344 - OBJ[k].r);
  const lache = () => {
    if (!E.pret || E.fini || E.arret) return;
    geste();
    E.dep = null;
    const b = corpsNeuf(E.tenu, borne(E.tenu, E.x), yL, E.x < 180 ? 1 : -1);
    /* au verger, le fruit se détache et tombe, sans élan ; dans l'eau, il part comme une bulle */
    b.vy = jardin ? 0 : -150;
    b.S = jardin ? [0, 0, 0] : [0.1, 0, -0.12];
    CORPS.push(b);
    E.vol = b;
    E.pret = 0;
    E.ap = 0;
    E.lances++;
    E.bout = OBJ[E.tenu].r;
    E.tenu = E.suivant;
    E.suivant = tire();
    E.but = borne(E.tenu, E.x);
    if (!jardin) E.x = E.but;
    Bruit.lache();
    if (E.lances === 9 && E.reserve < 0) unefois("res", "Touche‑le pour garder un objet pour plus tard.", 5, "res");
  };
  const reserve = () => {
    if (!E.pret || E.fini || E.arret) return;
    const k = E.reserve;
    E.reserve = E.tenu;
    if (k < 0) {
      E.tenu = E.suivant;
      E.suivant = tire();
    } else E.tenu = k;
    E.dit.res = 1;
    E.rs = 1;
    E.vient = [E.x, yL];
    E.dep = k < 0 ? null : [RES.x, RES.y + 1, 15.5 / OBJ[k].r];
    E.pret = E.ap = 0;
    E.x = E.but = borne(E.tenu, E.x);
    Bruit.note(3, 0.06);
  };
  const MINLU = Math.round(6 + 19 * TAILLE); /* jamais pleine avant vingt-cinq lancers */
  const RG = rangeur({ E: () => E, yL: () => yL, fusionne: (A, B, n) => fusionne(A, B, n) });
  const lanceVague = () => {
    if (E.houle > 0 || RG.actif() || E.fini || E.arret) return;
    if (E.vague < 1) {
      /* pas encore pleine : elle dodeline, et dit comment la remplir */
      E.non = 1;
      Bruit.note(1, 0.045);
      aide("Pas encore pleine.\nFais des fusions\nà la suite.", 3.6, "vag");
      return;
    }
    const n = RG.lance();
    if (!n) {
      E.non = 1;
      aide("Rien à réunir\npour l’instant.", 3, "vag");
      return;
    }
    E.vague = 0;
    E.lu = E.lances;
    E.aide = Math.min(E.aide, 0.01);
    E.elan = 9;
    vuMel = 1;
    st.set("fge:mel", 1);
    for (let i = 0; i < 26; i++) {
      const a = -PI / 2 - 0.35 + (Math.random() - 0.5) * 1.1,
        v = 90 + Math.random() * 210;
      E.pts.push({ x: VAG.x + (Math.random() - 0.5) * 30, y: VAG.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -Math.random() * 0.4, d: 1 + Math.random() * 0.8, r: 2 + Math.random() * 4, b: i % 2 === 0, col: "#aef4ff" });
    }
    E.houle = 3.2;
    Bruit.vague();
    E.dit.vag = 1;
  };

  /* ---------- le score du mode infini ---------- */
  const pts = $("fg-pts"),
    nb = (n) => n.toLocaleString(document.documentElement.lang === "en" ? "en" : "fr-CA");
  let rec = 0;
  const ecritScore = () => {
    if (!infini) return;
    rec = infBest("planetes");
    pts.innerHTML = `<b>${nb(Math.round(E.Mv))}</b><small>${rec ? window.T("Record {n}", { n: nb(Math.max(rec, E.M)) }) : window.T("Premier record")}</small>`;
  };
  const marque = (n, x, y) => {
    const a = E.M;
    E.M += n;
    E.plus.push({ x, y: E.chaine > 1 ? y + 26 : y, n, t: 0 });
    if (n === 400) dis(jardin ? "Super pastèque !" : "Raz-de-marée !", 3);
    if (rec && a <= rec && E.M > rec) {
      dis("Nouveau record !", 3.6);
      humeur("ok", 3);
      Bruit.fleur(4);
    }
    const i = etage(E.M);
    if (i > E.amb) {
      E.amb = i;
      decors();
      if (!(rec && a <= rec && E.M > rec)) dis(jardin ? "Une nouvelle saison !" : "L’eau change de couleur.", 3);
      Bruit.fleur(1);
    }
  };
  /* un autre décor à 1 000, 2 500, 4 500, 7 000 et 10 000 points, puis tous les 3 500. Deux images : celle qu'on voit, et la suivante qui
     se peint derrière, un morceau par image de temps */
  const etage = (M) => (M < 10000 ? [1000, 2500, 4500, 7000].filter((s) => M >= s).length : 5 + Math.floor((M - 10000) / 3500));
  const vues = [-1, -1]; /* quel décor est peint sur chaque image */
  let devantD = 0,
    peintre = null;
  const decors = (tout) => {
    if (!cleT) return;
    if (tout) (vues[0] = vues[1] = -1), (peintre = null);
    const nd = jardin ? SAISONS_I.length : INFINI.length,
      i = (E.amb = etage(E.M)) % nd,
      j = (i + 1) % nd;
    if (jardin) SAI = SAISONS[SAISONS_I[i]];
    if (vues[devantD] !== i) {
      const d = 1 - devantD;
      if (vues[d] !== i || peintre) {
        if (peintre && peintre.i === i) while (peintre) avanceDecor();
        else peintD(d, i);
      }
      devantD = d;
      fV.style.opacity = d;
    }
    if (vues[1 - devantD] !== j) {
      vues[1 - devantD] = -1;
      prochain = j;
      attente = 2; /* le temps du fondu */
    }
  };
  let prochain = -1,
    attente = 0;
  const commenceD = (d, i) => {
    const f = d ? fV : fN,
      q = Math.min(D, 2),
      k = f.getContext("2d");
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalAlpha = 1;
    k.globalCompositeOperation = "source-over";
    k.setTransform(q * S, 0, 0, q * S, OX * q, OY * q);
    peintre = { d, i, q, k, G: jardin ? peintVerger(k, VL, VR, 1, scene, SAISONS_I[i]) : peintAutre(k, VL, VR, 1, 5, INFINI[i]), e: [q * S, 1, 1] };
    vues[d] = -1;
  };
  const avanceDecor = () => {
    const p = peintre,
      a = [K, DEC, NUE];
    [K, DEC, NUE] = p.e;
    const fin = p.G.next().done;
    p.e = [K, DEC, NUE];
    [K, DEC, NUE] = a;
    if (fin) (vues[p.d] = p.i), (peintre = null);
  };
  const peintD = (d, i) => {
    commenceD(d, i);
    while (peintre) avanceDecor();
  };

  /* ---------- la fusion ---------- */
  const fusionne = (A, B, rang) => {
    A.mort = B.mort = 1;
    const k = A.k + 1,
      x = (A.x + B.x) / 2,
      y = (A.y + B.y) / 2;
    /* une chaîne : une fusion en entraîne une autre, sans nouveau lancer entre les deux */
    const suite = E.t - E.tch < 1.7 && (E.lances === E.lch || E.t - (A.ne || -9) < 1.7 || E.t - (B.ne || -9) < 1.7);
    /* rangés par la vague, ou juste après elle : une fusion comme les autres, mais pas une chaîne */
    const range = rang || E.t < (E.finRg || 0);
    if (rang) E.finRg = E.t + 1.8;
    E.chaine = suite && !range ? E.chaine + 1 : 1;
    E.lch = E.lances;
    if (E.chaine > 1) E.nbc = (E.nbc || 0) + 1;
    E.tch = E.t;
    E.nf++;
    const n = E.chaine,
      grand = k > 9;
    let N = null;
    if (!grand) {
      N = corpsNeuf(k, x, y, x < 180 ? 1 : -1);
      N.vx = (A.vx + B.vx) / 2;
      N.vy = (A.vy + B.vy) / 2;
      N.ech = Math.min(1, (OBJ[A.k].r * 0.96) / OBJ[k].r);
      N.e0 = N.ech;
      N.fz = DUREE;
      N.neuf = 1;
      N.ne = E.t;
      N.joie = 1;
      N.a = 0;
      E.maxk = Math.max(E.maxk, k);
      place(N);
    }
    E.fus.push({ A, B, N, k: A.k, t: 0, x, y, dx: A.x - x, dy: A.y - y });
    CORPS = CORPS.filter((b) => !b.mort);
    N && CORPS.push(N);
    reveilleAutour(x, y, 70);
    for (const b of CORPS) if (b !== N && Math.hypot(b.x - x, b.y - y) < b.R + 90) b.joie = 1;
    /* personne ne reste coincé : après quelques fusions sans rien réveiller, la lumière va un peu plus loin à chaque fois */
    const prog = scene === 0 ? E.fleurs.reduce((a, f) => a + f.n, 0) : scene === 8 ? E.rc.C.reduce((a, f) => a + (f.on ? 9 : f.vues || 0), 0) : scene === 7 ? E.ho || 0 : scene === 12 ? AUTRES[12].ou() : 0;
    E.sans = prog !== E.prog || ![0, 7, 8, 12].includes(scene) ? 0 : E.sans + 1;
    E.prog = prog;
    const loin = ([0, 8, 12].includes(scene) ? 1 - (E.hat || 0) : 1) * (1 + 0.3 * nuitL()) * (1 + 0.16 * cl(E.sans - 4, 0, 14)) * (1 + 0.3 * Math.min(E.tard, 2.5)),
      r = loin * (grand ? 420 : scene === 7 || CORPS.some((b) => b.k === HUITRE) ? OBJ[k].r * 1.2 + 30 : scene === 8 ? (OBJ[k].r * 1.5 + 22) * (AUTRES[8].reste() < 3 ? 1.5 : 1) : scene && scene !== 4 && scene !== 12 && scene !== 21 ? OBJ[k].r * 1.5 : OBJ[k].r * 2.05 + 36 + 10 * (n - 1)); /* sans bourgeons, sa lumière reste près de lui */
    E.ondes.push({ x, y, r, t: 0, f: grand ? 3 : k > 5 ? 2 : 1, col: OBJ[Math.min(9, k)].lueur, vu: new Set() });
    const L = grand ? 60 : 7 + k * 2;
    for (let i = 0; i < L; i++) {
      const a = Math.random() * TAU,
        v = 30 + Math.random() * 70;
      E.pts.push({ x: x + Math.cos(a) * OBJ[A.k].r * 0.7, y: y + Math.sin(a) * OBJ[A.k].r * 0.7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -0.16, d: 0.7 + Math.random() * 0.8, r: 2 + Math.random() * 4, b: i % 3 === 0, col: OBJ[Math.min(9, k)].lueur });
    }
    Bruit.fusion(A.k, rang || n);
    if (infini) marque(grand ? 400 : 2 * (k + 1) ** 2, x, y);
    if (n > 1) {
      scene !== 21 && unefois("remp", "Une chaîne !\nSa lumière la remplit.", 4.6, "vag");
      /* longue ou courte, une chaîne ne donne qu'un peu : la bulle se remplit vers le milieu du niveau, même quand on joue vite */
      E.gout.push({ x, y, t: 0, v: n > 5 ? 0.02 : 0.11 + 0.01 * n });
      E.nch = { n, x, y, t: 0 };
    }
    /* au verger, un même fruit ne sert pas à deux : la vedette d'abord, puis l'ami de passage */
    if (!jardin) VI && VI.fusion(k, x, y);
    if (jardin) {
      const g = AUTRES[scene].fusion(k, x, y, n, r, grand);
      if (!g) VI && VI.fusion(k, x, y);
      else if (N) {
        /* ce fruit-là est pour elle : une fois formé, il quitte la pile et part pour de vrai dans l'assiette, sur le dos ou dans la bulle */
        (g.k = k), (g.t = -0.95), (N.part = g);
      }
      AUTRES.aides(k, x, y);
    }
    else if (scene > 1) AUTRES[scene].fusion(k, x, y, n, r, grand);
    else if (scene) {
      if (E.nf === 2) unefois("lum", "Deux oursins font une méduse, et elle nage vers la lanterne.", 5);
    } else if (E.nf === 1) unefois("lum", L.star ? "Sa lumière réchauffe les bourgeons qui retiennent la tortue." : "Sa lumière réchauffe les bourgeons qui retiennent Zeni.", 4.8);
    if (E.nf === 6 && !scene) unefois("gros", "Plus l’objet est gros, plus sa lumière va loin.", 4.4);
    vib(8 + Math.min(n, 5) * 4);
  };
  /* une huître réveillée : elle s'ouvre, donne ce qu'elle garde, puis s'en va dans un nuage de bulles. Dans « La guirlande », c'est une perle ;
     ailleurs, c'est une étoile */
  const ouvreHuitre = (b) => {
    b.ouv = 0.001;
    b.joie = 1;
    reveille(b);
    if (jardin) return void Bruit.note(6, 0.06);
    E.ho = (E.ho || 0) + 1;
    Bruit.fleur(1 + (E.ho % 5));
    vib(12);
  };
  const huitres = (dt) => {
    for (const b of CORPS) {
      if (b.k !== HUITRE || !b.ouv) continue;
      b.ouv += dt / 0.55;
      if (jardin) {
        /* la glace a fondu : le fruit qu'elle gardait est libre */
        if (b.ouv < 1) continue;
        const N = corpsNeuf(GLACE_K, b.x, b.y, 1);
        N.joie = 1;
        N.a = b.a;
        CORPS.push(N);
        b.mort = 1;
        etincelles(b.x, b.y, 14, "#dff4ff", 90);
        reveilleAutour(b.x, b.y, 60);
        unefois("glace", "Il a fondu ! Son fruit est libre.", 3.4);
        break;
      }
      if (b.ouv > 1.5 && b.offre !== 2) {
        b.offre = 2;
        if (scene === 7) AUTRES[7].perle(b);
        else {
          const N = corpsNeuf(ETOILE, b.x, b.y + 12, 1);
          N.joie = 1;
          CORPS.push(N);
          etincelles(b.x, b.y, 12, "#ffe39a");
          unefois("etoile", jardin ? "Une fleur ! Elle va avec tout." : "Une étoile ! Elle va avec tout.", 4);
        }
      }
      if (b.ouv > 2.9) part(b), reveilleAutour(b.x, b.y, 60);
    }
    if (CORPS.some((b) => b.mort)) CORPS = CORPS.filter((b) => !b.mort);
  };
  const ouvreFleur = (f) => {
    f.ouvre = 1;
    const r = E.fleurs.filter((g) => !g.ouvre).length;
    Bruit.fleur(E.fleurs.length - r);
    const cote = !E.fleurs.some((g) => g.d === f.d && !g.ouvre);
    humeur(cote ? "ok" : "oh", cote ? 2.4 : 1.2);
    E.zv[1] += 60;
    scene === 21 && AUTRES[21].ouvre(f);
    fV.style.opacity = 1 - r / E.fleurs.length;
    if (cote && r && !jardin) dis("Une algue a lâché. Encore une !", 3.4);
    else if (r === 1) dis("Plus qu’une fleur !", 2.8);
    if (!r && scene !== 21) gagne(); /* au pré, on gagne quand la dernière fleur est posée */
  };
  /* une lumière arrive sur un bourgeon : il s'entrouvre, puis fleurit */
  const eclaire = (f, n) => {
    if (f.ouvre) return;
    f.sec = 1;
    f.n = Math.min(f.st, f.n + n);
    if (f.n >= f.st) return ouvreFleur(f);
    Bruit.note(7 + Math.round(f.n), 0.035);
    if (E.zt <= 0) humeur("haut", 0.9);
  };
  const fleurXY = (f) => [f.x, f.y];
  const gagne = () => {
    if (E.fini) return;
    if (E.lances > 15) {
      const v = E.tj / E.lances;
      st.set("fge:vit", Math.round(lerp(st.get("fge:vit", 0) || v, v, 0.6) * 100) / 100);
    }
    E.fini = 0.001;
    E.vise = 0;
    dis("", 0);
    CORPS.forEach((b) => (b.joie = 1));
    sauve();
    setTimeout(() => cv.isConnected && Bruit.libre(), 500);
  };
  /* une méduse nage vers la lanterne ; si quelque chose lui barre la route, elle attend */
  const nage = (b, h) => {
    if (b.k !== 3 || b.fz !== undefined || E.fini || E.dans.length >= LUMIERES) return;
    const dx = Z0.x - b.x,
      dy = Z0.y + 6 - b.y,
      d = Math.hypot(dx, dy) || 1;
    b.vy += PORTE * h;
    b.vx += (dx / d) * 430 * h;
    b.vy += (dy / d) * 430 * h;
  };
  const entre = (b) => {
    if (b.mort || E.dans.length >= LUMIERES) return;
    b.mort = 1;
    CORPS = CORPS.filter((q) => q !== b);
    reveilleAutour(b.x, b.y, 60);
    E.dans.push({ x: b.x - Z0.x, y: b.y - Z0.y, t: 0, a: rnd(E.dans.length + 2) * TAU });
    /* on prend son temps : elle amène sa petite sœur */
    if (E.lent > 0.2 && E.tard > 1 && E.dans.length < LUMIERES - 1) E.dans.push({ x: b.x - Z0.x + 6, y: b.y - Z0.y + 6, t: 0, a: rnd(E.dans.length + 2) * TAU });
    const n = E.dans.length;
    fV.style.opacity = n / LUMIERES;
    Bruit.fleur(n - 1);
    E.vb += (b.x < 180 ? 1 : -1) * 0.5;
    E.ondes.push({ x: Z0.x, y: Z0.y, r: 70 + n * 9, t: 0, f: 0, col: "#ffe9b0", vu: new Set() });
    humeur(n < 3 ? "oh" : n < 5 ? "n" : "ok", 1.6);
    if (n === 1) unefois("une", "Une première lueur !", 3.8);
    if (n === 4) dis(L.star ? "Il commence à y voir." : "Zeni commence à y voir.", 3);
    if (n === LUMIERES - 1) dis("Encore une !", 2.6);
    if (n === LUMIERES) gagne();
  };

  /* ---------- les trois autres scènes ----------
     neuve(L), fusion(k, x, y, n, r, grand), avance(dt), ou() = où on en est de 0 à 1, zeni(F) = sa place, fond() derrière les objets, devant() par-dessus */
  const etincelles = (x, y, n, col, v = 90) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU,
        q = v * (0.3 + Math.random() * 0.9);
      E.pts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: -Math.random() * 0.2, d: 0.9 + Math.random() * 0.9, r: 2 + Math.random() * 3.5, b: i % 3 === 0, col });
    }
  };
  /* la vedette du niveau : Zeni, ou quelqu'un d'autre (vedettes.js) */
  /* où l'on se repose à la fin : v sous la voûte, plus haut sur un petit écran pour rester au-dessus de la carte (b = ce qui pend sous soi) */
  const repos = (v, b = 26) => MONDE.yV + Math.min(v, MONDE.H - 300 - b - MONDE.yV);
  const heros = (x, y, s, f, r) => (L.star ? vedette(c, L.star, x, y, s * 1.12, f, r, E.t) : zeni(c, x, y, s, f, r));
  const unZeni = (x, y, s, r = 0, lum = 0) => {
    if (lum) halo(c, x, y, 62, "#fff3c0", lum);
    heros(x, y, s, E.fini ? "ok" : E.zf, r);
    ZL.length = 0;
  };
  /* l'ombre douce de ce qui est posé */
  const ombreG = (x, y, r) => {
    c.fillStyle = "rgba(10,34,70,.32)";
    ell(c, x, y, r, r * 0.13 + 1.6);
    c.fill();
  };
  const lueurVole = (g, X, Y, R = 13) => {
    if (g.k !== undefined && jardin && g.z) {
      /* le fruit lui-même : il s'élève un peu, puis se pose en rapetissant */
      const P = (t) => {
          const u = doux(cl(t));
          return [lerp(g.x, X, u), lerp(g.y, Y, u) - Math.sin(u * PI) * 46];
        },
        u = doux(cl(g.t));
      for (let i = 6; i > 0; i--) halo(c, ...P(g.t - i * 0.04), 18 - i * 2, "#ffe9a6", (0.7 - i * 0.1) * cl(g.t * 6));
      return dessineObjet(c, g.k, ...P(g.t), lerp(1, R / OBJ[g.k].r, u), { ...REPOS, t: E.t, joie: 1 }, lerp(g.a || 0, 0, u));
    }
    /* une petite lumière qui va de l'objet jusqu'à ce qu'elle ouvre */
    const P = (t) => {
      const u = doux(cl(t));
      return [lerp(g.x, X, u) + Math.sin(u * PI) * (g.x < X ? -26 : 26), lerp(g.y, Y, u)];
    };
    for (let i = 7; i >= 0; i--) {
      const [x, y] = P(g.t - i * 0.035);
      halo(c, x, y, 17 - i * 1.7, "#ffe9a6", (0.9 - i * 0.11) * cl(g.t * 6));
    }
    const [x, y] = P(g.t);
    rond(c, x, y, 4.4);
    c.fillStyle = "#fffbe6";
    c.fill();
  };
  /* le récif : fV commence vide ; chaque lumière y dépose un rond du décor en couleurs, au bord très doux */
  let COULEURS = null,
    TAMPON = null;
  const revele = (x, y, r) => {
    const q = COULEURS.width / innerWidth,
      z = q * S,
      R = Math.ceil(r * z),
      X = Math.round(OX * q + x * z) - R,
      Y = Math.round(OY * q + y * z) - R;
    TAMPON = TAMPON || toile(4, 4);
    TAMPON.width = TAMPON.height = 2 * R;
    const k = TAMPON.getContext("2d"),
      g = k.createRadialGradient(R, R, R * 0.3, R, R, R);
    k.drawImage(COULEURS, -X, -Y);
    k.globalCompositeOperation = "destination-in";
    g.addColorStop(0, "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    k.fillStyle = g;
    k.fillRect(0, 0, 2 * R, 2 * R);
    const v = fV.getContext("2d");
    v.setTransform(1, 0, 0, 1, 0, 0);
    v.drawImage(TAMPON, X, Y);
  };
  /* tout reprendre de zéro (début, reprise, écran tourné) : seulement ce qui est déjà réveillé */
  const colore = () => {
    const v = fV.getContext("2d");
    v.setTransform(1, 0, 0, 1, 0, 0);
    v.clearRect(0, 0, fV.width, fV.height);
    E && E.rc && E.rc.C.forEach((f) => (f.on ? revele(f.x, f.y - f.h * 0.4, 78) : f.demi && revele(f.x, f.y - f.h * 0.3, 30)));
  };
  /* la baleine respire : elle, la pile et tout ce qui la touche montent et descendent ensemble ; plus bas, l'eau ne bouge pas */
  const souffle = () => {
    if (scene !== 9) return 0;
    /* un soupir : elle se gonfle longuement, puis relâche tout */
    const s = E.bl.sp || 0,
      g = !s ? 0 : s < 1.4 ? -11 * doux(s / 1.4) : lerp(15 * Math.exp(-(s - 1.4) * 1.1) * Math.cos((s - 1.4) * 2.2), -11, 1 - doux((s - 1.4) / 0.4));
    return Math.sin(E.t * 0.98) * (calme ? 3 : 7.5) * (s ? 0.4 : 1) + g * (calme ? 0.5 : 1);
  };
  const berce = (y) => (scene === 9 ? souffle() * doux(cl((yL - 50 - y) / 170)) : 0);
  let deja = 0; /* dessineFusion a déjà décalé son dessin */
  const AUTRES = {
    /* le récif pâle */
    8: {
      neuve() {
        E.rc = { C: RECIF.slice(0, L.coraux || 8).map(([, x, y, h, col], i) => ({ x, y, h, col, i, on: 0, j: 0 })), P: [] };
      },
      ou: () => E.rc.C.filter((f) => f.on).length / E.rc.C.length,
      reste: () => E.rc.C.filter((f) => !f.on).length, /* les deux derniers : la lumière va plus loin, personne ne cherche longtemps */
      poisson(f) {
        E.rc.P.push({ x: f.x, y: f.y - 10, d: f.x < 180 ? 1 : -1, p: rnd(f.i + 3) * TAU, i: E.rc.P.length, col: ["#ffb45c", "#ff8fae", "#ffd86a"][f.i % 3], a: 0 });
      },
      fusion(k, x, y, n, r) {
        if (E.nf === 1) unefois("lum", "Ta lumière rend ses couleurs au récif.", 4.4);
      },
      onde(o, r) {
        /* la lumière s'étend : elle colorie en huit pas */
        const p = Math.floor(cl(o.t / 0.6) * 8);
        if (p > (o.pas || 0)) (o.pas = p), revele(o.x, o.y, Math.max(20, r * 1.12));
        for (const f of E.rc.C) {
          if (f.on || E.fini || (o.vu.has(f) && (f.i % 2 || TAILLE > 1.4)) || Math.hypot(f.x - o.x, f.y - f.h * 0.35 - o.y) > r + 8) continue;
          /* un corail sur deux se réveille en deux fois : d'abord un peu de couleur, puis toute sa lumière */
          if ((f.vues = (f.vues || 0) + (E.lent > 0.2 && E.tard > 0.8 ? 2 : 1)) < Math.round((f.i % 2 ? 2 : 1) * TAILLE)) {
            f.demi = 1;
            f.j = 0.6;
            o.vu.add(f);
            revele(f.x, f.y - f.h * 0.3, 30);
            Bruit.note(6, 0.035);
            continue;
          }
          f.on = 1;
          f.j = 1;
          revele(f.x, f.y - f.h * 0.4, 78);
          const q = E.rc.C.filter((g) => !g.on).length;
          Bruit.fleur(E.rc.C.length - 1 - q);
          etincelles(f.x, f.y - f.h * 0.5, 12, f.col, 60);
          humeur(q > 4 ? "oh" : "ok", 1.6);
          this.poisson(f);
          if (q === 2) unefois("deux", "Encore deux coraux !", 2.8);
          if (q === 1) dis("Encore un corail !", 2.8);
          if (!q) gagne();
        }
      },
      avance(dt) {
        const g = E.rc,
          F = E.fini;
        for (const f of g.C) f.j = Math.max(0, f.j - dt * 1.2);
        if (F && (g.tout || 0) < 10) {
          /* tout le reste se colorie, du milieu vers les bords */
          const p = Math.floor(cl((F - 0.3) / 1.4) * 10);
          if (p > (g.tout || 0)) (g.tout = p), revele(180, MONDE.yV + 120, 60 + p * (Math.max(MONDE.H, VR - VL) * 0.16));
        }
        /* les petits poissons reviennent et nagent au fond, tranquilles */
        for (const p of g.P) {
          p.a = Math.min(1, p.a + dt);
          const w = E.t * 0.32 + p.p,
            [zx, zy] = this.zeni(F),
            u = F > 1.6 ? doux((F - 1.6) / 1.6) : 0,
            b = (p.i / Math.max(1, g.P.length)) * TAU + E.t * 0.7,
            X = lerp(180 + Math.sin(w) * 128, zx + Math.cos(b) * 58, u),
            Y = lerp(lerp(MONDE.yV + 230, yL - 90, 0.5 + 0.42 * Math.sin(w * 1.7 + p.i)), zy + Math.sin(b) * 44, u),
            vx = (X - p.x) * 1.3;
          p.x += vx * dt;
          p.y += (Y - p.y) * 1.3 * dt;
          if (Math.abs(vx) > 6) p.d = vx < 0 ? -1 : 1;
        }
      },
      zeni(F) {
        const x = LOGE8.x,
          y = LOGE8.y + 7;
        if (F < 1.6) return [x, y - (F ? Math.abs(Math.sin(F * 2.8)) * 3 : 0), Math.sin(E.t * 1.2) * 0.04, 0];
        const u = doux((F - 1.6) / 2),
          Y = repos(236);
        return [x + Math.sin(u * PI) * 40, lerp(y, Y, u) + Math.sin(F * 2) * 3 * u, Math.sin(F * 2.4) * 0.12 * u, 0];
      },
      fond() {
        const g = E.rc;
        for (const f of g.C) {
          if (f.j) halo(c, f.x, f.y - f.h * 0.45, 30 + 22 * f.j, f.col, 0.8 * f.j);
          /* un corail encore pâle : une petite lueur l'indique */
          if (!f.on && !E.fini) {
            const p = 0.5 + 0.5 * Math.sin(E.t * 1.8 + f.i);
            halo(c, f.x, f.y - f.h * 0.5, 19 + 4 * p, "#ffffff", 0.2 + 0.24 * p);
          }
        }
        if (!E.fini) for (const p of g.P) this.un(p);
        if (!(E.fini >= 1.6)) {
          const [x, y, r] = this.zeni(E.fini);
          c.save();
          c.beginPath();
          c.rect(LOGE8.x - 40, LOGE8.y - 70, 80, 70 + LOGE8.r * 1.02);
          c.clip();
          unZeni(x, y, 0.7, r);
          c.restore();
        }
      },
      un(p) {
        c.globalAlpha = p.a;
        petitV(c, p.x, p.y, 0.86, p.col, p.d, Math.sin(E.t * 1.6 + p.i) * 0.14, E.t + p.i, E.fini ? "ok" : "n");
        c.globalAlpha = 1;
      },
      devant() {
        if (!E.fini) return;
        for (const p of E.rc.P) this.un(p);
        if (E.fini >= 1.6) {
          const [x, y, r] = this.zeni(E.fini);
          unZeni(x, y, lerp(0.7, 1, doux((E.fini - 1.6) / 1.4)), r, 0.5);
        }
      },
    },
    /* la baleine : chaque fusion est une note de son chant ; son petit l'entend et se rapproche */
    9: {
      neuve() {
        E.bl = { but: 0, u: 0, ch: 0, N: [], soupir: 18, sp: 0, der: 0, calme: 0, rx: 0 };
      },
      ou: () => cl(E.bl.but / L.eveil),
      fusion(k, x, y, n) {
        const b = E.bl;
        if (E.fini) return;
        b.but = Math.min(L.eveil, b.but + (0.7 + 0.28 * k + (n > 1 ? 0.35 : 0)) * E.ry);
        b.ch = 1;
        b.N.push({ t: 0, s: k % 2 ? "♪" : "♫", d: rnd(E.nf) });
        const u = b.but / L.eveil;
        fV.style.opacity = u;
        if (E.nf === 1) unefois("lum", "Chaque fusion est une note de son chant.", 4.4);
        if (u > 0.4) unefois("loin", "Là-bas, son petit l’entend !", 3.2);
        if (u > 0.82) unefois("bientot", "Il est tout près !", 3);
        if (u >= 1) gagne();
      },
      avance(dt) {
        const b = E.bl;
        b.u = vers(b.u, this.ou(), 1.1, dt);
        b.ch = Math.max(0, b.ch - dt * 1.1);
        for (const n of b.N) n.t += dt / 2.6;
        b.N = b.N.filter((n) => n.t < 1);
        /* de temps en temps, un long soupir : la pile se remet doucement en place */
        if (E.lances !== b.der) (b.der = E.lances), (b.calme = 0);
        else b.calme += dt;
        if (!E.parti) b.soupir -= dt;
        /* jamais pendant qu'on vise ou qu'on vient de lancer */
        if (!b.sp && !E.fini && E.houle <= 0 && b.soupir <= 0 && !E.vise && E.oisif < 6 && b.calme > 1.1 && !E.fus.length) {
          b.sp = 0.001;
          const v = +st.get("fge:sou", 0) || 0;
          if (v < 3) dis("La baleine soupire, et tout se replace.", 4), st.set("fge:sou", v + 1);
        }
        if (b.sp) {
          const s0 = b.sp;
          b.sp += dt;
          if (b.sp > 4.4) b.sp = 0;
          if (s0 >= 1.4 || b.sp < 1.4 || E.fini) return;
          b.soupir = 30;
          E.houle = 3.2;
          E.douce = 0.42;
          CORPS.forEach(reveille);
          /* son souffle, de sa bouche jusque sous la pile */
          for (let i = 0; i < 22; i++) E.pts.push({ x: 330 - rnd(i) * 10, y: MONDE.yV + 26 + rnd(i + 3) * 12, vx: -60 - Math.random() * 190, vy: 90 + Math.random() * 130, t: -i * 0.05, d: 1.6 + Math.random() * 0.6, r: 3 + Math.random() * 4.5, b: 1, col: "#e2fbff" });
          for (let i = 0; i < 12; i++) E.pts.push({ x: 236 + rnd(i) * 14, y: MONDE.yV - 62, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 40, t: -i * 0.07, d: 1.4, r: 2 + Math.random() * 3, b: 1, col: "#e2fbff" });
        }
      },
      zeni(F) {
        /* ce que regardent les objets : son petit */
        const [x, y] = this.petit(F);
        return [x, y, 0, 0];
      },
      petit(F) {
        const u = E.bl.u,
          y = MONDE.yV,
          x0 = lerp(58, 214, u) + Math.sin(E.t * 0.5) * 12,
          y0 = lerp(yL - 70, y + 262, u) + Math.sin(E.t * 0.9) * 6,
          s0 = lerp(0.17, 0.4, u);
        if (!F) return [x0, y0, s0];
        const v = doux(F / 2.6);
        return [lerp(x0, 188, v), lerp(y0, repos(222, 40), v) + Math.sin(F * 2) * 4 * v, lerp(s0, 0.86, v)];
      },
      bebe(F) {
        const [x, y, s] = this.petit(F);
        c.globalAlpha = F ? 1 : lerp(0.5, 0.95, cl(E.bl.u * 1.4));
        if (F) halo(c, x, y, 80, "#d8f2ff", 0.5);
        dessineObjet(c, 9, x, y, s, { ...REPOS, t: E.t * 1.6, joie: 1, vx: 20 }, Math.sin(E.t * 0.9) * 0.07 - 0.06);
        c.globalAlpha = 1;
      },
      fond() {
        const F = E.fini,
          b = E.bl,
          y = MONDE.yV;
        c.save();
        c.translate(0, souffle());
        baleineG(c, { t: E.t, f: !F && b.sp ? (b.sp < 1.5 ? "oh" : "ok") : F || b.u > 0.7 ? "ok" : b.u > 0.35 ? "n" : "inquiet", chante: b.ch, rx: -0.5, ry: 0.7 });
        c.restore();
        /* ses notes descendent jusqu'à lui */
        const [px, py] = this.petit(F);
        c.textAlign = "center";
        c.fillStyle = "#fff";
        for (const n of b.N) {
          const u = doux(n.t),
            X = lerp(334, px, u) + Math.sin(n.t * 7 + n.d * 6) * 14 * Math.sin(u * PI),
            Y = lerp(y + 40, py, u);
          c.globalAlpha = Math.sin(n.t * PI) * 0.9;
          halo(c, X, Y - 5, 17, "#fff0c0", 0.7);
          c.font = "800 19px Inter, system-ui, sans-serif";
          c.fillText(n.s, X, Y);
        }
        c.globalAlpha = 1;
        if (!F) this.bebe(0);
      },
      devant() {
        if (E.fini) this.bebe(E.fini);
      },
    },
    /* la guirlande de perles */
    7: {
      neuve(L) {
        E.hu = { n: 0, vol: [], P: Array(L.perles).fill(0), att: 1.4 };
      },
      ou: () => E.hu.n / L.perles,
      fusion() {
        if (E.nf === 2 && !E.ho) unefois("hu", "Plus près d’une huître : ta lumière doit la toucher.", 4.6);
      },
      perle(b) {
        const h = E.hu;
        if (h.n >= L.perles) return;
        h.vol.push({ x: b.x, y: b.y - 6, t: 0, i: h.n++ });
        if (h.n === 1) unefois("une", "Une perle pour la guirlande !", 3.2);
      },
      avance(dt) {
        const h = E.hu;
        for (const v of h.vol) {
          v.t += dt / 1.1;
          if (v.t < 1) continue;
          h.P[v.i] = 0.01;
          const r = h.P.filter((p) => !p).length,
            [x, y] = perleG(v.i);
          etincelles(x, y + 8, 10, "#fff0d8", 60);
          Bruit.fleur(v.i);
          humeur(r > 3 ? "oh" : "ok", 1.8);
          fV.style.opacity = 1 - r / L.perles;
          if (r === 1) dis("Encore une perle !", 2.8);
          if (!r) gagne();
        }
        h.vol = h.vol.filter((v) => v.t < 1);
        h.P = h.P.map((p) => (p ? Math.min(1, p + dt / 0.5) : 0));
        /* une autre arrive doucement d'en bas, là où il y a le plus de place : jamais plus de trois à la fois */
        const la = CORPS.filter((b) => b.k === HUITRE && b.offre !== 2).length;
        if (!E.fini && la < 3 && h.n + la < L.perles && (h.att -= dt) <= 0) {
          h.att = 2.6 + (E.hat || 0) * 10; /* très en avance : l'huître suivante prend son temps */
          let X = 180,
            B = 1e9;
          for (let x = 50; x <= 310; x += 20) {
            let b = 0;
            for (const q of CORPS) if (Math.abs(q.x - x) < q.R + 27) b = Math.max(b, q.y + q.R);
            b += Math.abs(x - E.x) < 50 ? 60 : 0;
            if (b < B - 6) (B = b), (X = x);
          }
          const N = corpsNeuf(HUITRE, X, yL - 30, 1);
          N.ech = 0.2;
          N.nait = 1;
          N.vy = -40;
          CORPS.push(N);
        }
      },
      zeni(F) {
        const x = FETE.x,
          y = FETE.y - 15;
        if (F < 1.8) return [x, y - (F ? Math.abs(Math.sin(F * 2.8)) * 4 : 0), Math.sin(E.t * 1.2) * 0.04, 0];
        const u = doux((F - 1.8) / 2.4),
          P = courbe(x, y, x + 60, y + 70, x + 70, repos(230) - 30, x, repos(236), 12),
          i = Math.min(11, Math.floor(u * 12));
        return [lerp(P[i][0], P[i + 1][0], u * 12 - i), lerp(P[i][1], P[i + 1][1], u * 12 - i) + Math.sin(F * 2) * 3 * u, Math.sin(F * 2.4) * 0.12 * u, 0];
      },
      fond() {
        const h = E.hu;
        if (!(E.fini >= 1.8)) {
          const [x, y, r] = this.zeni(E.fini);
          ombreG(x, FETE.y - 1, 14);
          unZeni(x, y, 0.74, r);
        }
        guirlandeG(c, h.P, E.t);
      },
      devant() {
        for (const v of E.hu.vol) {
          const [X, Y] = perleG(v.i),
            u = doux(v.t),
            x = lerp(v.x, X, u) + Math.sin(u * PI) * (v.x < 180 ? -20 : 20),
            y = lerp(v.y, Y + 9, u);
          halo(c, x, y, 22, "#fff2dc", 0.9);
          rond(c, x, y, lerp(7, 5.6, u));
          c.fillStyle = "#fffafc";
          c.fill();
        }
        if (E.fini >= 1.8) {
          const [x, y, r] = this.zeni(E.fini);
          unZeni(x, y, lerp(0.74, 1, doux((E.fini - 1.8) / 1.4)), r, 0.5);
        }
      },
    },
    /* le grand courant : la lumière de chaque fusion ouvre les anémones de la galerie, l'une après l'autre */
    6: {
      neuve(L) {
        E.gl = { but: 0, u: 0, vol: [], F: GALERIE.X.map((x, i) => ({ x, i, o: 0, on: 0, sec: 0, col: ["#ff9fc6", "#ffc27a", "#9fd8ff", "#c9a8ff", "#ff9fc6", "#ffc27a"][i] })) };
        if (MONDE.eau < 0) E.gl.F.reverse();
      },
      ou: () => cl(E.gl.but / L.eveil),
      fusion(k, x, y, n) {
        const g = E.gl;
        if (E.fini) return;
        g.but = Math.min(L.eveil, g.but + (0.7 + 0.28 * k + (n > 1 ? 0.35 : 0)) * E.ry);
        const q = (g.but / L.eveil) * g.F.length,
          f = g.F[Math.min(g.F.length - 1, Math.floor(q - 1e-6))];
        g.vol.push({ x, y, t: -0.3, f, q });
        if (E.nf === 1) unefois("lum", "Le courant emporte sa lumière jusqu’aux anémones.", 4.6);
      },
      avance(dt) {
        const g = E.gl;
        for (const v of g.vol) {
          v.t += dt / 1.1;
          if (v.t < 1) continue;
          v.f.sec = 1;
          g.F.forEach((f, i) => {
            if (f.on || v.q < i + 1 - 1e-6) return;
            f.on = 1;
            const r = g.F.length - 1 - i;
            Bruit.fleur(i);
            humeur(r > 3 ? "oh" : "ok", 1.6);
            etincelles(f.x, GALERIE.y - 12, 8, f.col, 50);
            fV.style.opacity = (i + 1) / g.F.length;
            if (r === 1) dis("Encore une anémone !", 2.8);
            if (!r) gagne();
          });
        }
        g.vol = g.vol.filter((v) => v.t < 1);
        g.F.forEach((f, i) => {
          f.o = vers(f.o, f.on ? 1 : 0.34 * cl((g.but / L.eveil) * g.F.length - i), 4, dt);
          f.sec = Math.max(0, f.sec - dt * 1.6);
        });
      },
      zeni(F) {
        const x0 = 180,
          y0 = GALERIE.y - 21,
          d = Math.sign(MONDE.eau) || 1;
        if (F < 1.4) return [x0 + Math.sin(E.t * 1.6) * 1.6, y0 + Math.sin(E.t * 2.1) * 1.1, d * 0.1 + Math.sin(E.t * 1.3) * 0.05, 0];
        /* il se laisse porter, fait le tour par la grotte et revient au milieu */
        const u = doux((F - 1.4) / 3.2),
          P = d > 0 ? courbe(x0, y0, 330, y0 + 60, 300, repos(330), 180, repos(230), 14) : courbe(x0, y0, 30, y0 + 60, 60, repos(330), 180, repos(230), 14),
          i = Math.min(13, Math.floor(u * 14));
        return [lerp(P[i][0], P[i + 1][0], u * 14 - i), lerp(P[i][1], P[i + 1][1], u * 14 - i) + Math.sin(F * 2) * 3 * u, Math.sin(F * 2.4) * 0.12, 0];
      },
      fond() {
        const g = E.gl,
          v = E.cour;
        /* l'algue où il se tient, dans la galerie, et deux petites aux bouts */
        algueC(c, 180 - v * 9, GALERIE.y, 40, v, E.t, 2);
        algueC(c, 164 - v * 6, GALERIE.y + 1, 26, v, E.t, 5);
        for (const f of g.F) anemoneC(c, f.x, GALERIE.y, f.o, v, E.t, f.col, f.sec);
        if (!(E.fini >= 1.4)) unZeni(...this.zeni(E.fini).slice(0, 2), 0.82, this.zeni(E.fini)[2]);
      },
      devant() {
        for (const v of E.gl.vol) if (v.t > 0) lueurVole(v, v.f.x, GALERIE.y - 12);
        if (E.fini >= 1.4) {
          const [x, y, r] = this.zeni(E.fini);
          unZeni(x, y, lerp(0.82, 1.05, doux((E.fini - 1.4) / 1.5)), r, 0.5);
        }
      },
    },
    /* l'infini : personne à aider, Zeni regarde et se réjouit */
    5: {
      neuve() {
        ecritScore();
      },
      ou: () => (E.pres > 0.5 ? 0.3 : 1),
      fusion(k) {
        if (k > 5) {
          humeur("ok", 2);
          k < 10 && E.dit["g" + k] === undefined && ((E.dit["g" + k] = 1), dis((jardin ? OBJ[k].nom : PLWN[k]) + " !", 2.6));
        }
      },
      avance(dt) {
        if (E.Mv !== E.M) {
          E.Mv = Math.abs(E.M - E.Mv) < 1 ? E.M : vers(E.Mv, E.M, 9, dt);
          ecritScore();
        }
        for (const p of E.plus) p.t += dt / 1.1;
        E.plus = E.plus.filter((p) => p.t < 1);
        if (attente > 0) (attente -= dt) <= 0 && commenceD(1 - devantD, prochain);
        else if (peintre) avanceDecor();
      },
      zeni: () => [LOGE.x, LOGE.y + 6 + Math.sin(E.t * 1.5) * 0.7, Math.sin(E.t * 1.1) * 0.04, 0],
      fond() {
        const [x, y, r] = this.zeni();
        c.save();
        c.beginPath();
        c.rect(LOGE.x - 40, LOGE.y - 60, 80, 60 + LOGE.r * 0.98);
        c.clip();
        unZeni(x, y, 0.68, r);
        c.restore();
      },
      devant() {
        this.plus();
      },
      plus() {
        for (const p of E.plus) {
          c.globalAlpha = Math.min(1, p.t * 9) * (1 - doux((p.t - 0.5) / 0.5));
          c.font = `800 ${Math.min(24, 13 + Math.sqrt(p.n) * 0.6)}px Inter, system-ui, sans-serif`;
          c.textAlign = "center";
          c.fillStyle = "#fff";
          c.shadowColor = "rgba(8,20,80,.9)";
          c.shadowBlur = 6 * D * S;
          c.fillText("+" + p.n, cl(p.x, 34, 326), p.y + 5 - p.t * 20);
          sansOmbre(c);
        }
        c.globalAlpha = 1;
      },
    },
    /* la pieuvre endormie : chaque fusion la réveille un peu, les grosses et les proches un peu plus. De temps en temps, elle étire un bras
       et réunit deux pareils */
    2: {
      neuve(L) {
        E.pv = { but: 0, rv: 0, L: L.eveil, aides: 0, choc: 0, bonnet: 0, baille: 0, lib: 0, porte: null, att: 0, rx: 0, ry: 0 };
      },
      ou: () => cl(E.pv.but / E.pv.L),
      fusion(k, x, y, n) {
        const p = E.pv,
          pres = Math.hypot(x - Z0.x, y - Z0.y) < 120;
        if (E.fini) return;
        p.but = Math.min(p.L, p.but + (0.7 + 0.28 * k + (n > 1 ? 0.35 : 0) + (pres ? 0.35 : 0)) * E.ry);
        p.choc = 1;
        const u = p.but / p.L;
        fV.style.opacity = u;
        if (E.nf === 1) unefois("lum", "Chaque fusion la réveille un peu.", 4.4);
        if (u > 0.5) unefois("moitie", "Elle entrouvre les yeux !", 3);
        if (u > 0.82) unefois("bientot", "Elle est presque réveillée.", 3);
        const s = Math.floor(u * 5 + 0.001);
        if (s > p.aides && u < 1) {
          p.aides = s;
          p.att = 0.9;
        }
        if (u >= 1) gagne();
      },
      avance(dt) {
        const p = E.pv,
          F = E.fini;
        p.rv = vers(p.rv, F ? 1 : 0.86 * (p.but / p.L), 1.6, dt);
        p.choc = Math.max(0, p.choc - dt * 2.2);
        if (p.but / p.L > 0.62 || F) p.bonnet = Math.min(1, p.bonnet + dt / 1.5);
        p.baille = F ? Math.sin(cl((F - 0.2) / 1.5) * PI) : 0;
        p.lib = F ? doux((F - 1.2) / 1.2) : 0;
        /* elle aide : le plus petit couple encore séparé */
        if (p.att > 0 && (p.att -= dt) <= 0 && !F && !p.porte) {
          let M = null;
          const C = CORPS.filter((b) => b.fz === undefined && b.age > 1 && b.ech === 1);
          for (const A of C)
            for (const B of C)
              if (A.id < B.id && A.k === B.k) {
                const d = Math.hypot(A.x - B.x, A.y - B.y) + A.k * 60;
                if (A.k < 6 && (!M || d < M[2])) M = A.y < B.y ? [A, B, d] : [B, A, d];
              }
          if (M) {
            const [A, B] = M;
            p.porte = { A, B, t: 0, x: B.x, y: B.y, bras: B.x < 180 ? 4 : 5 };
          }
        }
        const q = p.porte;
        if (!q) return;
        q.t += dt / 1.5;
        if (q.B.mort || F) return void (p.porte = null);
        if (q.t > 0.4 && !q.pris) {
          /* pris : il quitte la pile */
          q.pris = 1;
          q.x = q.B.x;
          q.y = q.B.y;
          CORPS = CORPS.filter((b) => b !== q.B);
          reveilleAutour(q.x, q.y, 60);
          Bruit.note(3, 0.05);
        }
        if (q.pris) {
          const u = doux((q.t - 0.4) / 0.6),
            A = q.A,
            d = Math.max(1, Math.hypot(q.x - A.x, q.y - A.y)),
            e = (A.R + q.B.R) * 0.55;
          q.B.x = lerp(q.x, A.x + ((q.x - A.x) / d) * e, u);
          q.B.y = lerp(q.y, A.y + ((q.y - A.y) / d) * e, u) + Math.sin(u * PI) * 22;
          q.B.vx = q.B.vy = 0;
          if (q.t >= 1) {
            p.porte = null;
            place(q.B);
            CORPS.push(q.B);
            reveille(q.B);
            if (!A.mort && A.fz === undefined) {
              unefois("bras", "Elle t’aide, en dormant.", 3);
              fusionne(A, q.B);
            }
          }
        }
      },
      zeni(F) {
        if (F < 2) return [172, MONDE.yV - 31 + Math.sin(E.t * 1.4) * 1.2, Math.sin(E.t * 1.1) * 0.05, 0];
        const u = doux((F - 2) / 3),
          L = courbe(172, MONDE.yV - 31, 182, MONDE.yV + 130, 290, Math.min(MONDE.yV + 150, repos(250)), 262, repos(250), 12),
          i = Math.min(11, Math.floor(u * 12));
        return [lerp(L[i][0], L[i + 1][0], u * 12 - i), lerp(L[i][1], L[i + 1][1], u * 12 - i) + Math.sin(F * 2) * 3 * u, Math.sin(F * 2.4) * 0.12 * u, 0];
      },
      grande() {
        const p = E.pv,
          F = E.fini,
          u = doux((F - 1.5) / 2.2),
          q = p.porte,
          x = Z0.x - 78 * u,
          y = Z0.y + (repos(Z0.y + 178 - MONDE.yV, 78) - Z0.y) * u + Math.sin(E.t * 1.7) * 4 * u,
          v = E.vol && !E.vol.mort ? E.vol : null;
        p.rx = vers(p.rx, F > 2 ? 1 : v ? cl((v.x - x) / 90, -1, 1) : 0, 5, 0.016);
        p.ry = vers(p.ry, F > 2 ? 0 : 0.6, 5, 0.016);
        c.save();
        c.translate(x, y);
        if (u) c.rotate(Math.sin(E.t * 1.4) * 0.06 * u);
        pieuvreG(c, { t: E.t, rv: p.rv, lib: p.lib, choc: Math.sin(p.choc * PI), bonnet: p.bonnet, baille: p.baille, rx: p.rx, ry: p.ry, tend: q && 1, bras: q && q.bras });
        c.restore();
      },
      fond() {
        const F = E.fini;
        if (F < 2) {
          const [x, y, r] = this.zeni(F);
          L.star || unZeni(x, y, 0.86, r);
        }
        if (!F) this.grande();
      },
      devant() {
        const F = E.fini,
          q = E.pv.porte;
        if (q) {
          /* son bras va chercher, puis ramène */
          const B = q.B,
            s = q.bras === 4 ? -1 : 1,
            u = q.pris ? 1 : doux(q.t / 0.4),
            x0 = Z0.x + s * 13,
            y0 = Z0.y + 19,
            X = lerp(x0 + s * 50, B.x, u),
            Y = lerp(y0 - 10, B.y, u),
            w = Math.sin(E.t * 3) * 6;
          if (q.pris) dessineObjet(c, B.k, B.x, B.y, B.ech, { ...REPOS, t: E.t, joie: 1 });
          brasG(c, courbe(x0, y0, x0 + s * 40, y0 + 34 + w, (x0 + X) / 2 + s * 24, (y0 + Y) / 2 + 40, X + s * OBJ[B.k].r * 0.6, Y + OBJ[B.k].r * 0.3, 12), 12.5);
        }
        if (F) {
          this.grande();
          if (F >= 2) {
            const [x, y, r] = this.zeni(F);
            L.star || unZeni(x, y, 0.98, r, 0.5);
          }
        }
      },
    },
    /* le vieux coffre : chaque cadenas montre un objet ; le fabriquer (ou plus gros) l'ouvre */
    3: {
      neuve(L) {
        accroche(L.clefs.length);
        E.co = { K: L.clefs.map((k, i) => ({ k, i, q: 0, pris: 0 })), vol: [], ouv: 0, ch: 1 };
      },
      ou: () => E.co.K.filter((s) => s.pris).length / E.co.K.length,
      place(s) {
        return MAILLES[s.i];
      },
      fusion(k, x, y) {
        if (E.fini) return;
        /* le plus gros cadenas que cet objet peut ouvrir */
        const s = E.co.K.filter((s) => !s.pris && s.k <= k + (E.lent > 0.2 && E.tard > 2.2 ? 2 : E.tard > 0.8 ? 1 : 0)).sort((a, b) => b.k - a.k)[0];
        if (s) {
          s.pris = 1;
          E.co.vol.push({ s, x, y, t: -0.35 });
        }
        if (E.nf === 1 && !s) unefois("lum", "Fabrique ce que montrent les cadenas.", 5);
      },
      avance(dt) {
        const o = E.co;
        for (const g of o.vol) {
          g.t += dt / 0.8;
          if (g.t >= 1) {
            g.s.q = 0.001;
            const [X, Y] = this.place(g.s),
              r = o.K.filter((s) => !s.q).length,
              n = o.K.length;
            etincelles(X, Y + 32, 14, "#ffe39a");
            Bruit.fleur(n - r);
            humeur("ok", 1.6);
            fV.style.opacity = 1 - r / n;
            if (r === n - 1) unefois("un", "Un cadenas de moins !", 2.8);
            if (r === 1) dis("Plus qu’un cadenas !", 2.8);
            if (!r) gagne();
          }
        }
        o.vol = o.vol.filter((g) => g.t < 1);
        for (const s of o.K) if (s.q) s.q = Math.min(1, s.q + dt / 1.3);
        if (E.fini) {
          const F = E.fini;
          o.ch = 1 - doux((F - 0.8) / 0.6);
          const a = doux((F - 1.2) / 0.9);
          if (a > 0 && !o.ouv) etincelles(COFFRE.x, COFFRE.y - 34, 26, "#ffe9a6", 130);
          o.ouv = a;
        }
      },
      zeni(F) {
        const y = MONDE.yV;
        if (F < 2.4) return [122, y + 7 - (F > 1.2 ? Math.abs(Math.sin(F * 3)) * 5 : 0), Math.sin(E.t * 1.2) * 0.03, 0];
        const u = doux((F - 2.4) / 2.2),
          L = courbe(122, y + 7, 70, y + 60, 90, repos(236) - 26, 150, repos(236), 12),
          i = Math.min(11, Math.floor(u * 12));
        return [lerp(L[i][0], L[i + 1][0], u * 12 - i), lerp(L[i][1], L[i + 1][1], u * 12 - i) + Math.sin(F * 2) * 3 * u, Math.sin(F * 2.4) * 0.12 * u, 0];
      },
      etoile(F) {
        const y = COFFRE.y - 30,
          u = doux((F - 1.7) / 1.1),
          v = doux((F - 2.8) / 1.9);
        return [lerp(COFFRE.x, 212, v) + Math.sin(v * PI) * 60, y - 34 * u + v * 226 + Math.sin(F * 2.3) * 4, 6 + 12 * u];
      },
      fond() {
        const o = E.co,
          F = E.fini,
          y = MONDE.yV;
        if (F < 2.4) {
          const [a, b, r] = this.zeni(F);
          if (!L.star) {
            ombreG(a, y + 19, 13);
            unZeni(a, b, 0.7, r);
          }
        }
        c.save();
        ombreG(COFFRE.x, COFFRE.y, 41);
        c.translate(COFFRE.x, COFFRE.y);
        c.scale(COFFRE.z, COFFRE.z);
        /* quelqu'un toque de l'intérieur : le coffre tressaute deux fois, de temps en temps */
        const q = L.star && !F ? (E.t + 5) % 7 : 9,
          h = o.vol.length && !F ? Math.sin(E.t * 40) * 0.6 : q < 0.7 ? Math.abs(Math.sin((q / 0.7) * TAU)) * 3 : 0;
        c.translate(0, q < 0.7 ? -h * 0.5 : 0);
        c.rotate(h * 0.01);
        coffreG(c, E.t, o.ouv);
        c.restore();
        if (q < 1.6) {
          c.save();
          c.globalAlpha = Math.min(1, Math.sin(cl(q / 1.6) * PI) * 1.6);
          c.font = "800 15px Inter, system-ui, sans-serif";
          c.textAlign = "center";
          c.fillStyle = "#fff";
          c.fillText(window.T("toc"), COFFRE.x - 20, COFFRE.y - 50 - q * 4);
          if (q > 0.35) c.fillText(window.T("toc"), COFFRE.x + 20, COFFRE.y - 54 - q * 4);
          c.restore();
        }
        /* un filet de lumière entre les planches : il y a quelque chose dedans */
        if (!o.ouv) halo(c, COFFRE.x, COFFRE.y - 27, 30, "#ffe9a6", 0.16 + 0.12 * Math.sin(E.t * 1.6) + 0.25 * this.ou());
        chaineG(c, o.ch);
        for (const s of o.K)
          if (s.q < 1 || o.ch > 0.999) {
            const [a, b] = this.place(s);
            c.save();
            c.translate(a, b);
            c.scale(1.2, 1.2);
            cadenasG(c, s.k, s.q, E.t, s.i, o.ch > 0.999);
            c.restore();
          }
      },
      devant() {
        const F = E.fini;
        for (const g of E.co.vol) if (g.t > 0) lueurVole(g, ...this.place(g.s).map((v, i) => v + (i ? 32 : 0)));
        if (F > 1.7) {
          const [x, y, r] = this.etoile(F);
          halo(c, x, y, 70, "#ffe9a6", 0.5);
          L.star ? vedette(c, L.star, x, y, 0.45 + 0.55 * cl((r - 6) / 12), "ok", Math.sin(F * 2.4) * 0.1, E.t) : etoile(c, x, y, r, E.t);
        }
        if (F >= 2.4 && !L.star) {
          const [x, y, r] = this.zeni(F);
          unZeni(x, y, lerp(0.7, 0.98, doux((F - 2.4) / 1.5)), r, 0.4);
        }
      },
    },
    /* le banc perdu : à chaque fusion, les petits poissons avancent sur leur route ; tout près de la lumière, ils filent */
    4: {
      neuve(L) {
        const P = [["#ffb45c"], ["#ff8fae"], ["#ffd86a"]];
        E.bn = {
          L: L.route, but: 0, u: 0, v: 0, att: null, ent: 0,
          F: Array.from({ length: 7 }, (_, i) => ({ d: -i * 11, e: [0, -15, 15, -4, -20, 11, 2][i], p: rnd(i + 7) * TAU, s: 0.78 + rnd(i + 4) * 0.16, col: P[i % 3][0], x: 0, y: 0, a: 0, f: 1 })),
        };
        for (const f of E.bn.F) [f.x, f.y] = [CHEMIN[0][0] + f.e * 0.6, CHEMIN[0][1] + rnd(f.p) * 26 - 10];
      },
      ou: () => cl(E.bn.but / E.bn.L),
      fusion(k, x, y, n, r, grand) {
        if (E.fini) return;
        const b = E.bn,
          [X, Y] = surChemin(b.u),
          pres = Math.hypot(X - x, Y - y) < r + 26 || grand;
        b.but = Math.min(b.L, b.but + (0.62 + 0.24 * k + (n > 1 ? 0.3 : 0)) * (pres ? 1.7 : 1) * E.ry);
        b.att = { x, y, t: 0, p: pres ? 1 : 0.35 };
        if (pres) Bruit.note(8, 0.035, 0.3);
        fV.style.opacity = 0.9 * (b.but / b.L);
        if (E.nf === 1) unefois("lum", "Ils suivent la lumière de tes fusions.", 4.6);
        if (E.nf === 7) unefois("pres", "Près d’eux, ta lumière les fait filer.", 4.2);
        if (b.but / b.L > 0.8) unefois("bientot", "Ils voient la maison !", 3);
        if (b.but >= b.L) gagne();
      },
      avance(dt) {
        const b = E.bn,
          F = E.fini,
          but = cl(b.but / b.L);
        const u0 = b.u;
        b.u += cl(but - b.u, 0, dt * (F ? 0.16 : 0.085)) * Math.min(1, 0.25 + (but - b.u) * 30);
        b.v = vers(b.v, (b.u - u0) / dt / 0.085, 5, dt);
        if (b.att && (b.att.t += dt / 1.3) >= 1) b.att = null;
        const fin = b.u > 0.995 ? (b.ent += dt) : 0,
          n = CHEMIN.length * 6;
        b.F.forEach((f, i) => {
          const s = lerp(0.8, 1.15, cl(b.v)),
            [x, y, a] = surChemin(b.u + (f.d * s) / n);
          let X = x - Math.sin(a) * f.e * (0.72 + 0.28 * cl(1.1 - b.v)) + Math.sin(E.t * 1.3 + f.p) * 5,
            Y = y + Math.cos(a) * f.e * (0.72 + 0.28 * cl(1.1 - b.v)) + Math.cos(E.t * 1.7 + f.p * 2) * 4;
          if (b.u * n < -f.d * s) {
            /* au départ, tous serrés contre la paroi */
            X = x + [0, -20, 17, -3, -22, 15, -4][i] + Math.sin(E.t * 1.3 + f.p) * 5;
            Y = y + [2, -7, -12, -18, -27, -31, -38][i] + Math.cos(E.t * 1.7 + f.p * 2) * 4;
          }
          if (b.att) {
            const q = Math.sin(b.att.t * PI) * b.att.p,
              dx = b.att.x - X,
              dy = b.att.y - Y,
              l = Math.hypot(dx, dy) || 1;
            X += (dx / l) * Math.min(l * 0.5, 26) * q;
            Y += (dy / l) * Math.min(l * 0.5, 26) * q;
          }
          if (F && fin > 0.3) {
            /* rentrés : ils tournent autour de Zeni, puis tous ensemble dans la grotte */
            const w = doux((fin - 0.3) / 1.4),
              q = Math.sin(E.t * 1.5 + i * 1.3) * 1.2,
              [px, py] = [[-22, -6], [-21, -19], [-12, -31], [0, -40], [12, -31], [21, -19], [22, -7]][i],
              z = 1 + 0.7 * doux((F - 3.6) / 2),
              [zx, zy] = this.zeni(F);
            X = lerp(X, zx + (L.star ? 3 : 0) * (2 - z) + px * z + q, w);
            Y = lerp(Y, zy + py * z + q * 0.6, w);
          }
          const vx = (X - f.x) * 6,
            vy = (Y - f.y) * 6;
          f.x += vx * dt;
          f.y += vy * dt;
          if (F && fin > 1.5) f.f = i === 3 ? f.f : i < 3 ? 1 : -1;
          else if (Math.abs(vx) > 9) f.f = vx < 0 ? -1 : 1;
          f.a = vers(f.a, cl(vy / 60, -0.7, 0.7), 5, dt);
        });
      },
      zeni(F) {
        const x = FOYER.x - (L.star ? 3 : 0),
          y = MONDE.yV + 12;
        if (F < 3.6) return [x, y - (F > 0.4 ? Math.abs(Math.sin(F * 2.8)) * 5 : 0), Math.sin(E.t * 1.2) * 0.04, 0];
        const u = doux((F - 3.6) / 2.4);
        return [lerp(x, 180, u), lerp(y, repos(262, 52), u) - Math.sin(u * PI) * 6, Math.sin(F * 2.4) * 0.1 * u, 0];
      },
      fond() {
        const b = E.bn;
        /* la lampe de la maison */
        halo(c, FOYER.x, FOYER.y + 2, 74 + 5 * Math.sin(E.t * 1.7), "#ffd98a", 0.42 + 0.2 * this.ou());
        if (!(E.fini >= 3.6)) {
          const [x, y, r] = this.zeni(E.fini);
          L.star || ombreG(x, MONDE.yV + 25, 14);
          if (!E.fini) unZeni(x, y, 0.72, r);
        }
        /* la route : des points de lumière, allumés jusqu'où ils sont rendus */
        const n = CHEMIN.length - 6;
        for (let i = 6; i < n; i += 3) {
          const [x, y] = CHEMIN[i],
            on = i / CHEMIN.length < b.u,
            p = 0.5 + 0.5 * Math.sin(E.t * 2 - i * 0.22);
          c.globalAlpha = E.fini ? cl(1 - E.fini) : 1;
          if (on) halo(c, x, y, 7, "#ffe9a6", 0.7);
          rond(c, x, y, on ? 1.9 : 1.6);
          c.fillStyle = on ? "#fff3c4" : `rgba(176,226,255,${0.34 + 0.34 * p})`;
          c.fill();
        }
        c.globalAlpha = 1;
      },
      devant() {
        /* les poissons passent derrière Zeni : son visage reste toujours visible */
        for (const f of E.bn.F) petitV(c, f.x, f.y, f.s * (E.fini && E.bn.ent > 0.3 ? lerp(1, 0.76, doux((E.bn.ent - 0.3) / 1.2)) + 0.34 * doux((E.fini - 3.6) / 2) : 0.94), f.col, f.f, f.a * f.f, E.t * (0.8 + 0.7 * cl(E.bn.v)) + f.p, E.fini ? "ok" : "n");
        if (E.fini) {
          const [x, y, r] = this.zeni(E.fini);
          unZeni(x, y, lerp(0.72, 0.98, doux((E.fini - 3.6) / 1.5)), r, E.fini >= 3.6 ? 0.5 : 0);
        }
      },
    },
  };

  if (scene > 9)
    Object.assign(AUTRES, (jardin ? plusDeVerger : plusDeScenes)({
      c, fV, etincelles, unZeni, repos, humeur, dis, unefois, E: () => E, yL: () => yL, quoi: () => AUTRES[scene], ombre: ombreG, oter: (b) => (CORPS = CORPS.filter((q) => q !== b)), gagne: () => gagne(), eclaire: (f, n) => eclaire(f, n), lueur: (g, x, y) => lueurVole(g, x, y), ecrit: (...a) => ecrit(...a), pos: () => ({ RES, VAG, SUI }),
      heros: (x, y, s, f, r) => (heros(x, y, s, f, r), (ZL.length = 0)), grandit: (b, d) => grandit(b, d), fond: (b) => ouvreHuitre(b), nuit: () => nuitL(), larg: () => [VL, VR], vise: () => E.vise, scene, ETAPES,
    }, L));
  /* le mode infini au verger : mêmes points, Zeni regarde depuis l'herbe */
  if (scene === 32)
    AUTRES[32] = {
      ...AUTRES[5],
      cherche: (x, y) => AUTRES.surVedette(x, y) && (() => (E.saut = 0.8)),
      avance(dt) {
        E.saut = Math.max(0, (E.saut || 0) - dt);
        AUTRES[5].avance(dt);
      },
      zeni: () => [138, MONDE.H - 58, 0, 0],
      fond() {},
      devant() {
        const [x, y] = this.zeni();
        ombreG(x, MONDE.H - 38, 26);
        unZeni(x, y - Math.abs(Math.sin((E.saut || 0) * 7.85)) * 7, 1.24, Math.sin(E.t * 1.1) * 0.03);
        this.plus();
      },
    };

  /* ---------- les surprises ---------- */
  /* les surprises rares, après 100. 1 : trois étoiles filantes traversent l'eau, et ce qu'elles touchent grandit d'un cran.
     2 : la nuit tombe un moment, tout s'illumine, et la lumière des fusions va plus loin */
  /* un objet grandit d'un cran, sur place */
  const grandit = (b, d = 3) => {
    if (b.mort || b.fz !== undefined || b.k > 8 || !CORPS.includes(b)) return 0;
    const N = corpsNeuf(b.k + 1, b.x, b.y, b.f);
    N.ech = N.e0 = OBJ[b.k].r / OBJ[b.k + 1].r;
    N.fz = DUREE * 0.6;
    N.neuf = 1;
    N.joie = 1;
    N.ne = E.t;
    b.mort = 1;
    place(N);
    CORPS = CORPS.filter((q) => q !== b);
    CORPS.push(N);
    reveilleAutour(b.x, b.y, 70);
    E.maxk = Math.max(E.maxk, N.k);
    etincelles(b.x, b.y, 22, "#ffe39a", 130);
    Bruit.fleur(d);
    return 1;
  };
  const NUIT = 24;
  const rare = (dt) => {
    let R = E.rare;
    if (!R) {
      if (!L.rare || E.rareF || E.fini || E.parti || E.tj < 34 || E.nf < 4 || E.houle > 0) return;
      const C = CORPS.filter((b) => b.k < 5 && b.fz === undefined && b.age > 2);
      if (L.rare === 1 && C.length < 3) return;
      E.rareF = 1;
      R = E.rare = { t: 0, V: [] };
      if (L.rare === 1) {
        C.sort((a, b) => a.k - b.k);
        R.V = C.slice(0, 3).map((b, i) => ({ b, t: -0.9 - i * 0.9, x: i % 2 ? -40 : 400, y: jardin ? MONDE.yV + 40 + i * 30 : MONDE.yV + 300 + i * 40 }));
        unefois("rare", "Des étoiles filantes ! Tout ce qu’elles touchent grandit.", 4.6);
      } else unefois("rare", jardin ? "La nuit lumineuse ! Tes fusions comptent plus." : "La nuit lumineuse ! Ta lumière va plus loin.", 4.6);
      Bruit.fleur(3);
    }
    if (!E.parti || L.rare === 1) R.t += dt;
    for (const v of R.V) {
      const t0 = v.t;
      v.t += dt / 1.3;
      if (t0 >= 1 || v.t < 1) continue;
      const b = v.b;
      if (b.mort || b.fz !== undefined || b.dans || !CORPS.includes(b) || E.fini) continue;
      grandit(b, 3 + R.V.indexOf(v));
    }
    if (R.t > (L.rare === 1 ? 6 : NUIT)) E.rare = null;
  };
  const nuitL = () => (E.rare && L.rare === 2 ? doux(cl(E.rare.t / 2)) * doux(cl((NUIT - E.rare.t) / 2.5)) : 0);
  const nuitFond = () => {
    const u = nuitL();
    if (!u) return;
    c.globalAlpha = 0.5 * u;
    c.fillStyle = "#0a1050";
    c.fillRect(VL, -OY / S, VR - VL, innerHeight / S + 2);
    c.globalAlpha = 1;
    for (let i = 0; i < 34; i++) {
      const x = 16 + rnd(i + 3) * 328 + Math.sin(E.t * 0.5 + i) * 9,
        y = (jardin ? yL + 20 + rnd(i + 40) * (MONDE.sol - yL) : MONDE.yV + 40 + rnd(i + 40) * (yL - MONDE.yV - 60)) + Math.cos(E.t * 0.4 + i * 2) * 8;
      halo(c, x, y, 5 + rnd(i) * 7, ["#8ff5ff", "#a9ffd8", "#d6b8ff"][i % 3], u * (0.45 + 0.35 * Math.sin(E.t * 1.6 + i * 1.7)));
    }
    for (const b of CORPS) if (b.k < OBJ.length) halo(c, b.x, b.y, b.R * 1.9 * b.ech, OBJ[b.k].lueur, 0.8 * u);
  };
  const etoilesFilantes = () => {
    if (E.rare)
      for (const v of E.rare.V) {
        if (v.t <= 0 || v.t >= 1) continue;
        for (let i = 9; i >= 0; i--) {
          const u = Math.max(0, v.t - i * 0.022),
            e = doux(u) * 0.35 + u * 0.65,
            x = lerp(v.x, v.b.x, e),
            y = lerp(v.y, v.b.y, e) - Math.sin(e * PI) * 60;
          if (i) halo(c, x, y, 13 - i, "#ffe9a6", 0.8 * (1 - i / 10));
          else halo(c, x, y, 26, "#fff3c4", 0.9), rond(c, x, y, 4.6), (c.fillStyle = "#fffdf0"), c.fill();
        }
      }
  };
  const surprises = (dt) => {
    if (E.tenu === ETOILE && E.pret) unefois("etoile", jardin ? "Une fleur ! Elle va avec tout." : "Une étoile ! Elle va avec tout.", 4);
    /* les bulles cadeaux : le premier objet qui les touche les ouvre */
    for (const g of E.cad) {
      if (g.o) {
        g.o += dt / 0.5;
        continue;
      }
      if (E.t > 5) unefois("cad", "Une bulle cadeau ! Lance quelque chose dessus.", 4.4);
      const r = OBJ[g.k].r + 9;
      for (const b of CORPS)
        if (Math.hypot(b.x - g.x, b.y - g.y) < b.R * 0.8 + r) {
          g.o = 0.01;
          const N = corpsNeuf(g.k, g.x, g.y, g.x < 180 ? 1 : -1);
          N.vy = -60;
          N.joie = 1;
          CORPS.push(N);
          etincelles(g.x, g.y, 18, "#d8f6ff", 110);
          Bruit.fleur(2);
          break;
        }
    }
    E.cad = E.cad.filter((g) => g.o < 1);
    rare(dt);
    /* une raie passe : l'eau bouge, tout se mélange doucement */
    if (E.raies.length && E.tj > E.raies[0] && E.oisif < 6 && !E.fini && E.houle <= 0 && !E.vise) {
      E.raies.shift();
      E.raie = { t: 0, d: rnd(E.raies.length + niv) < 0.5 ? 1 : -1, y: lerp(MONDE.yV + 150, yL - 90, 0.45) };
      unefois("raie", "Une raie passe, et tout bouge un peu.", 3.6);
    }
    const R = E.raie;
    if (R) {
      R.t += dt / 5.2;
      if (R.t > 0.42 && !R.fait) {
        R.fait = 1;
        if (!E.fini) {
          E.houle = 3.2;
          E.douce = 1;
          CORPS.forEach(reveille);
          Bruit.vague();
        }
      }
      if (R.t >= 1) E.raie = null;
    }
    if (E.houle <= 0) E.douce = 0;
  };
  const peinsSurprises = () => {
    const R = E.raie;
    if (R) {
      const x = lerp(-150, 510, R.t);
      c.save();
      c.translate(R.d > 0 ? x : 360 - x, R.y + Math.sin(R.t * PI * 2) * -26);
      c.rotate(R.d * (0.16 + Math.sin(R.t * 7) * 0.05));
      raieD(c, E.t, { ...REPOS, rx: R.d * 0.8 });
      c.restore();
    }
    for (const g of E.cad) {
      const r = OBJ[g.k].r + 9,
        a = 1 - g.o,
        y = g.y + Math.sin(E.t * 1.3 + g.i * 2) * 4,
        z = 1 + g.o * 0.4;
      halo(c, g.x, y, r * 2.1, "#d8f6ff", 0.5 * a);
      if (!g.o) dessineObjet(c, g.k, g.x, y, 0.82, { ...REPOS, t: E.t, joie: 1 });
      bulle(c, g.x, y, r * z, a);
    }
  };

  /* ---------- une image de temps ---------- */
  let reste = 0,
    son0 = 0;
  const vent = (b, h) => {
    const q = E.houle / 3.2,
      z = E.douce && E.douce < 1 ? E.douce : 1,
      f = Math.sin((1 - q) * TAU * 1.5) * Math.sin(q * PI);
    b.vx += f * 900 * z * h;
    b.vy += -MONDE.sens * ((jardin ? AIR.poids : PORTE) * 0.5 + Math.sin(b.x / 50 + E.t * 3) * 160) * z * Math.sin(q * PI) * h;
  };
  const coup = (A, B, v) => {
    const q = cl((v - 45) / 200);
    for (const b of [A, B])
      if (b) {
        b.choc = Math.max(b.choc, q * 1.3);
        if (q > 0.25) b.gonfle = Math.min(1, b.gonfle + q);
      }
    if (q > 0.12 && E.t - son0 > 0.07) {
      son0 = E.t;
      Bruit.pose(q, A.k);
    }
  };
  const touchZeni = (b, v, nx, ny) => {
    if (scene === 2) return void (E.pv && (E.pv.choc = Math.min(1, E.pv.choc + v * 0.004)));
    if (scene) {
      E.vb -= nx * v * 0.0016;
      if (scene === 1 && b.k === 3 && b.fz === undefined && !E.fini) E.entrent.push(b); /* au tourbillon, les méduses restent dans la ronde */
      return;
    }
    E.zv[0] -= nx * v * 0.035;
    E.zv[1] -= ny * v * 0.035;
    if (v > 70 && E.zt <= 0) humeur("oh", 0.8);
  };
  /* le vent du verger change tout doucement : tous les huit fruits il mollit, puis repart, souvent de l'autre côté, parfois plus en biais.
     Jamais pendant qu'on vise ni pendant qu'un fruit tombe : les points disent toujours vrai. [côté, force, biais] */
  const VENTS = [[1, 1, 0], [-1, 0.75, 0], [1, 2.5, 1], [-1, 0.55, 0], [-1, 2.5, 1], [1, 0.7, 0]];
  const tourne = (dt) => {
    const [d, f, p] = VENTS[Math.floor(E.lances / 8) % VENTS.length],
      but = L.eau * d * f,
      e = but - MONDE.eau;
    if (!E.vise && !E.fini && CORPS.every((b) => b.age > 1.1)) {
      if (Math.abs(e) > 1 && E.lances > 7 && Math.sign(but) !== Math.sign(MONDE.eau)) unefois("tourne", "Le vent tourne ! Suis les points.", 3.6);
      MONDE.eau += Math.sign(e) * Math.min(Math.abs(e), 85 * dt);
      E.pente = vers(E.pente || 0, p, 1.6, dt);
    }
    E.cour = vers(E.cour, cl(MONDE.eau / 46, -1.4, 1.4), 2.6, dt);
    E.souffle = (E.souffle || 0) + E.cour * dt;
  };
  const avance = (dt) => {
    E.t += dt;
    compte(dt);
    reste = Math.min(reste + dt, 0.05);
    while (reste >= PAS) {
      reste -= PAS;
      pas(PAS, E.houle > 0 && E.douce ? vent : null, coup, touchZeni, scene === 1 ? 1 : (scene < 3 || scene === 10) && !(E.fini > 0.9));
      for (const b of E.entrent.splice(0)) entre(b);
      for (const [A, B] of CONTACTS) {
        /* l'étoile devient pareille à ce qu'elle touche */
        if (!B || A.rg || B.rg || A.part || B.part || (A.k !== ETOILE && B.k !== ETOILE) || A.k === HUITRE || B.k === HUITRE || A.mort || B.mort || A.fz > 0 || B.fz > 0) continue;
        if (A.k === B.k) A.k = B.k = 2;
        else A.k === ETOILE ? (A.k = B.k) : (B.k = A.k);
        etincelles((A.x + B.x) / 2, (A.y + B.y) / 2, 14, "#ffe39a", 120);
        fusionne(A, B);
      }
      for (const [A, B] of COUPLES) if (A.k < ETOILE && !A.rg && !B.rg && !A.part && !B.part && !A.mort && !B.mort && !(A.fz > 0) && !(B.fz > 0)) fusionne(A, B);
      if (E.houle > 0) E.houle -= PAS;
    }
    surprises(dt);
    huitres(dt);
    apresPas(dt);
    RG.avance(dt);
    for (const b of CORPS) if (b.nait) (b.ech = Math.min(1, b.ech + dt * 1.3)), b.ech === 1 && (b.nait = 0);
    for (const b of CORPS)
      if (b.fz !== undefined) {
        b.fz -= dt;
        b.ech = lerp(b.e0, 1, doux(1 - b.fz / (DUREE - 0.1)));
        if (b.fz <= 0) {
          b.ech = 1;
          b.fz = undefined;
          b.neuf = 0;
          ecrase(b, 0, 1, -2.1);
        }
      }
    for (const f of E.fus) f.t += dt;
    for (const b of CORPS) {
      const g = b.part;
      if (!g || g.t < 0) continue;
      (g.x = b.x), (g.y = b.y), (g.a = b.a), (g.z = 1);
      b.mort = 1;
      reveilleAutour(b.x, b.y, 80);
      Bruit.note(5, 0.05);
    }
    if (CORPS.some((b) => b.mort && b.part)) CORPS = CORPS.filter((b) => !b.mort);
    E.fus = E.fus.filter((f) => f.t < DUREE);
    /* la lumière qui s'étend */
    for (const o of E.ondes) {
      o.t += dt;
      const r = o.r * (1 - (1 - cl(o.t / 0.6)) ** 2);
      if (scene > 1 && AUTRES[scene].onde) AUTRES[scene].onde(o, r);
      if (!jardin) for (const b of CORPS) if (b.k === HUITRE && !b.ouv && b.age > 0.3 && Math.hypot(b.x - o.x, b.y - o.y) < r + b.R * 0.5) ouvreHuitre(b);
      if (!jardin) for (const f of E.fleurs) {
        if (f.ouvre || E.fini) continue;
        const [x, y] = fleurXY(f);
        if (o.vu.has(f) || Math.hypot(x - o.x, y - o.y) > r) continue;
        o.vu.add(f);
        eclaire(f, o.f + (TAILLE > 1.4 && E.tard > 0.5 ? 2 : 0));
      }
    }
    E.ondes = E.ondes.filter((o) => o.t < 1);
    for (const f of E.fleurs) (f.m = vers(f.m, f.n, 6, dt)), (f.sec = Math.max(0, f.sec - dt * 2));
    for (const f of E.fleurs) if (f.ouvre) f.o = Math.min(1, f.o + dt / 0.9);
    if (!scene) for (const d of [0, 1]) if (!E.fleurs.some((f) => f.d === d && !f.ouvre)) E.lib[d] = Math.min(1, E.lib[d] + dt / 1.8);
    for (const p of E.pts) {
      if ((p.t += dt) < 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - 2.2 * dt;
      p.vy = p.vy * (1 - 2.2 * dt) + MONDE.sens * 26 * dt;
    }
    E.pts = E.pts.filter((p) => p.t < p.d);
    for (const g of E.gout) {
      g.t += dt / 1.05;
      if (g.t >= 1) {
        E.vague = Math.max(E.vague, Math.min(1, E.vague + g.v, (E.lances - (E.lu || 0)) / MINLU));
        E.recu = 1;
        E.elan += 3.2;
        Bruit.note(6, 0.04);
        if (E.vague >= 1) unefois("vag", jardin ? "Il est plein ! Touche‑le pour réunir les pareils." : "Elle est pleine ! Touche‑la pour réunir les pareils.", 5.4, "vag");
      }
    }
    E.gout = E.gout.filter((g) => g.t < 1);
    if (E.nch) (E.nch.t += dt) > 1.3 && (E.nch = null);
    E.eau = vers(E.eau, E.vague, 5, dt);
    /* dedans, ça tourne : un peu plus vite à chaque goutte, tout le temps quand c'est plein */
    E.elan = vers(E.elan, E.vague >= 1 ? 1.7 : 0, 1.6, dt);
    E.tour += E.elan * dt;
    E.recu = Math.max(0, E.recu - dt * 1.7);
    E.non = Math.max(0, E.non - dt * 2);
    E.plaine = E.vague >= 1 ? E.plaine + dt : 0;
    E.rs = Math.max(0, E.rs - dt * 1.15);
    /* il s'ouvre grand pour recevoir ou pour rendre, puis se referme à moitié sur ce qu'il garde */
    E.gueule = vers(E.gueule, E.rs > 0.5 ? 1.3 : E.reserve >= 0 ? 0.7 : 0.95, E.rs > 0.5 ? 13 : 6, dt);
    /* le prochain objet arrive */
    if (!E.pret && !E.fini) {
      E.ap += dt / (jardin ? 0.55 : 0.42);
      if (E.ap >= 1) E.pret = E.ap = 1;
    }
    E.x += (E.but - E.x) * (1 - Math.exp(-34 * dt));
    /* la bulle de Zeni, retenue par ses algues, bouge un peu */
    for (const i of [0, 1]) {
      E.zv[i] += (-40 * (E.zs[i] - (i ? -2 : 3.4) * (E.lib[0] - E.lib[1])) - 11 * E.zv[i]) * dt;
      E.zs[i] = cl(E.zs[i] + E.zv[i] * dt, -5, 5);
    }
    if ((E.zt -= dt) <= 0) {
      const r = scene > 1 ? 6.5 - 6 * AUTRES[scene].ou() : scene ? 6.5 - E.dans.length * 1.2 : E.fleurs.filter((g) => !g.ouvre).length;
      E.zf = scene === 1 && E.dans.length < 2 ? "peur" : E.plein > 0.3 ? "peur" : r > 4 ? (jardin ? "n" : "inquiet") : r > 2 ? "n" : "ok";
      if (E.zf !== "ok" && E.zf !== "peur" && (E.t % 4.3) < 0.13) E.zf = "c";
    }
    rythme();
    VI && VI.avance(dt);
    if (jardin && L.eau) tourne(dt);
    else if (MONDE.eau) E.cour = vers(E.cour, Math.sign(MONDE.eau), 1.2, dt);
    if (scene > 1) AUTRES[scene].avance(dt);
    if (jardin) AUTRES.aideAvance(dt);
    if (scene === 1) {
      /* la lanterne se balance à peine au bout de sa chaîne */
      E.vb += (-9 * E.balance - 1.6 * E.vb) * dt;
      E.balance = cl(E.balance + E.vb * dt, -0.12, 0.12);
      E.feu = vers(E.feu, E.dans.length / LUMIERES, 2.4, dt);
      for (const m of E.dans) m.t += dt;
    }
    if (E.mot > 0 && (E.mot -= dt) <= 0) txt.className = "fg-mot";
    if (E.aide > 0 && ((E.aide -= dt) <= 0 || E.fini)) (E.aide = 0), (boite.className = boite.className.replace("la ", ""));
    /* trop plein : la pile descend jusqu'à la ligne et y reste */
    if (!E.fini && !E.arret) {
      let bas = 0;
      if (scene === 10) for (const b of CORPS) b.age > 1.2 && b.ech === 1 && b.colle + (b.dort ? 1 : 0) > 0 && (bas = Math.max(bas, ligne() + AUTRES[10].plein(b) - 8));
      else for (const b of CORPS) if (b.age > 1.2 && b.ech === 1 && !b.dans) for (const q of b.B) bas = jardin ? Math.max(bas, ligne() * 2 - q.y + q.r) : Math.max(bas, q.y + q.r);
      E.pres = vers(E.pres || 0, cl((bas - ligne() + 70) / 70), 3, dt);
      E.plein = bas > ligne() && E.houle <= 0 ? E.plein + (E.parti ? 0 : dt) : 0;
      if (E.plein > 2.2) {
        E.arret = 1;
        infini ? finInfini() : plein(1);
      }
    }
    if (E.fini) {
      /* deux secondes et demie, pas plus : l'histoire de la fin va plus vite sous l'eau, où elle a plus à raconter */
      E.finT = (E.finT || 0) + dt;
      E.fini += dt * (jardin ? (scene === 20 || scene === 30 ? 1.8 : 1.3) : 2.1);
      if (E.finT > 2.5) termine();
    }
  };
  const ligne = () => yL + (jardin ? 46 : -46);

  /* ---------- dessin ---------- */
  const regarde = (b, X, Y, dt) => {
    const dx = X - b.x,
      dy = Y - b.y,
      d = Math.hypot(dx, dy) || 1,
      co = Math.cos(-b.a),
      si = Math.sin(-b.a);
    b.rx = vers(b.rx, ((dx * co - dy * si) / d) * b.f, 6, dt);
    b.ry = vers(b.ry, (dx * si + dy * co) / d, 6, dt);
  };
  const poseCorps = (b, e = 1) => {
    const z = (OBJ[b.k].r / 50) * b.ech * e;
    c.translate(b.x, b.y + (deja ? 0 : berce(b.y)));
    c.transform(1 + b.S[0], b.S[1], b.S[1], 1 + b.S[2], 0, 0);
    c.rotate(b.a);
    c.scale(z * b.f, z);
  };
  const etat = (b) => {
    const o = b.o || (b.o = {});
    o.t = b.t0 + E.t * (calme ? 0.3 : 1);
    o.vx = cl(b.vx, -120, 120) * b.f;
    o.vy = b.vy;
    o.k = b.cligne < 0 || b.joie > 0.97 ? 0 : 1;
    o.rx = b.rx;
    o.ry = b.ry;
    o.joie = b.joie;
    o.choc = Math.min(1, b.choc);
    o.gonfle = b.gonfle;
    if (b.k === HUITRE) {
      o.ouv = b.ouv ? cl(b.ouv) : 0;
      o.offre = b.offre || (scene === 7 ? 0 : 1);
      o.fond = b.fond || 0;
    }
    return o;
  };
  const poseSil = (b, l, e, a) => {
    const n = 3.4 * 50;
    c.save();
    poseCorps(b, e);
    c.globalAlpha = a;
    c.drawImage(silhouette(b.k, l), -n / 2, -n / 2, n, n);
    c.restore();
  };
  const dessineFusion = (f) => {
    const u = f.t / DUREE,
      O = OBJ[f.k],
      N = f.N,
      x = N ? N.x : f.x,
      y = N ? N.y : f.y,
      l = N ? OBJ[N.k].lueur : O.lueur,
      p = doux(u / 0.42), /* ils se rapprochent et deviennent lumière */
      n = doux((u - 0.3) / 0.34), /* la forme nouvelle sort */
      e = 1 - 0.78 * p,
      col = clair(l, 0.58);
    halo(c, x, y, O.r * 3.2, l, 0.75 * Math.sin(cl(u) * PI));
    if (n < 1) {
      const z = 1 - 0.34 * n,
        L = [[f.A, x + f.dx * e, y + f.dy * e], [f.B, x - f.dx * e, y - f.dy * e]];
      for (const [b, X, Y] of L) {
        b.x = X;
        b.y = Y;
        if (p < 0.7) {
          c.save();
          poseCorps(b);
          const o = etat(b);
          o.k = 0;
          o.joie = 1;
          if (O.derriere) O.derriere(c, o);
          O.corps(c, o);
          c.restore();
        }
      }
      const a = (1 - doux((n - 0.5) / 0.5)) * doux(p * 1.5);
      c.globalAlpha = a * doux((p - 0.45) / 0.4);
      pont(c, L[0][1], L[0][2], L[1][1], L[1][2], O.r * 0.62 * z, 0.2 + 0.8 * p);
      c.fillStyle = col;
      c.fill();
      c.globalAlpha = 1;
      for (const [b] of L) poseSil(b, l, z, a);
    }
    if (n > 0 && N) {
      /* la lumière prend la forme du nouvel objet, un peu trop grande, puis ses couleurs reviennent */
      const q = cl((u - 0.3) / 0.7),
        s = 0.66 + 0.34 * n + 0.08 * Math.sin(q * PI),
        v = doux((q - 0.42) / 0.5);
      if (v > 0) {
        c.save();
        poseCorps(N, s);
        const o = etat(N);
        if (OBJ[N.k].derriere) OBJ[N.k].derriere(c, o);
        OBJ[N.k].corps(c, o);
        c.restore();
      }
      if (v < 1) poseSil(N, l, s, n * (1 - v));
    }
  };
  const onde = (o) => ondeL(c, o.x, o.y, o.r, o.t);
  /* une algue : elle tient la bulle, longe la voûte et descend le long de la paroi. Libre, elle glisse et s'en va */
  const algueZ = (d) => {
    const q = E.lib[d];
    if (q >= 1) return;
    const y = MONDE.yV,
      s = d ? -1 : 1,
      X = (x) => (d ? 360 - x : x),
      T = E.t * 1.1 + d * 2,
      fin = d ? 240 : 222,
      P = [[Z0.x + E.zs[0] - s * 30, Z0.y + E.zs[1] + 19], [X(136), y + 38], [X(118), y + 33], [X(88), y + 40], [X(60), y + 53], [X(38), y + 76], [X(26), y + 106]];
    for (let v = 140; v <= fin; v += 34) P.push([X(23), y + v]);
    const L = P.map(([a, b], i) => {
      const k = i / (P.length - 1);
      return [a + Math.sin(T + i * 0.9) * 1.5 * k + s * q * q * 26 * k, b + q * q * (60 + 150 * k)];
    });
    c.globalAlpha = 1 - doux(q);
    /* ses feuilles, puis sa tige */
    for (let i = 1; i < L.length - 1; i++)
      for (const e of [-1, 1]) {
        const [a, b] = L[i],
          t = Math.atan2(L[i + 1][1] - b, L[i + 1][0] - a) + e * (0.75 + 0.14 * Math.sin(T * 1.3 + i));
        c.save();
        c.translate(a, b);
        c.rotate(t);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(6, -5.5, 15, -5, 21, 0);
        c.bezierCurveTo(15, 4, 6, 4, 0, 0);
        const g = c.createLinearGradient(0, 0, 21, 0);
        g.addColorStop(0, "#2a8f86");
        g.addColorStop(1, e > 0 ? "#8fe6b0" : "#5cc99a");
        c.fillStyle = g;
        c.fill();
        c.restore();
      }
    membre(c, L, 7.5, 4, "#3fae8c", { om: 0.3, l: 0.3 });
    c.globalAlpha = 1;
  };
  const bourgeon = (f) => {
    if (f.pris) return; /* cueillie : elle est dans le nid ou dans la couronne */
    /* une fois l'algue tombée, ses fleurs se laissent porter vers le bas, et s'effacent */
    const q = E.lib[f.d],
      a = 1 - doux((q - 0.35) / 0.65);
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= a;
    fleurZ(f, f.x + Math.sin(q * 5 + f.i) * 8 * q, f.y + q * q * 90);
    c.restore();
  };
  const fleurZ = (f, x, y) => {
    const p = 0.5 + 0.5 * Math.sin(E.t * 2 + f.i * 0.9),
      o = f.o;
    if (!f.ouvre) {
      const e = f.m / f.st,
        z = (jardin ? (f === AUTRES[21].cible() ? 1.35 + 0.95 * e : 1.15) : 1 + 0.5 * e) + 0.22 * Math.sin(f.sec * PI),
        ec = (jardin ? 0.6 : 0.5) * e,
        cy = jardin ? 3.5 * e - 5 : -5; /* ses pétales s'écartent à chaque lumière */
      halo(c, x, y, 14 + e * 12 + p * 2 + f.sec * 14, f.col, 0.42 + 0.36 * e + 0.12 * p);
      c.save();
      c.translate(x, jardin ? y - 6 * (z - 1.35) : y); /* au verger, son pied reste sur la tige */
      c.rotate(f.a + (jardin ? Math.sin(f.sec * 14) * 0.3 * f.sec : 0));
      c.scale(z, z);
      if (e > 0.2) {
        halo(c, 0, cy, 8, "#fffbe4", e);
        rond(c, 0, cy, 2.6 * e);
        c.fillStyle = "#fffbe4";
        c.fill();
      }
      for (const [d, k] of [[-1, 0.18], [1, 0.18], [0, 0]]) {
        c.save();
        c.translate(0, 6);
        c.rotate(d * ec);
        c.beginPath();
        c.moveTo(d * 1.4, -14 + (d ? 0 : 5 * e));
        c.quadraticCurveTo(d * 4 - 6, -5, 0, 1);
        c.quadraticCurveTo(d * 4 + 6, -5, d * 1.4, -14 + (d ? 0 : 5 * e));
        c.fillStyle = deg(c, -14, 2, clair(f.col, 0.55 - k), fonce(f.col, 0.24 + k));
        c.fill();
        c.restore();
      }
      c.restore();
      return;
    }
    /* il s'ouvre en fleur, et sa fleur reste allumée */
    const e = Math.min(1, o * 1.6),
      z = 5 + 11 * doux(e) * (1 + 0.25 * Math.sin(e * PI)) + p * 0.5;
    halo(c, x, y, z * 2.9, f.col, 0.75 + 0.25 * (1 - o));
    c.save();
    c.translate(x, y);
    c.rotate(f.a + (1 - e) * 1.4 + Math.sin(E.t * 0.8 + f.i) * 0.08);
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-z * 0.5, -z * 0.3, -z * 0.42, -z, 0, -z);
      c.bezierCurveTo(z * 0.42, -z, z * 0.5, -z * 0.3, 0, 0);
      c.fillStyle = deg(c, -z, 0, clair(f.col, 0.62), f.col);
      c.fill();
    }
    rond(c, 0, 0, z * 0.26);
    c.fillStyle = "#fffbe4";
    c.fill();
    c.restore();
  };
  /* où est Zeni : coincé, puis libre, il fait un tour dans la grotte avant de sortir par le haut */
  const zeniIci = () => {
    const F = E.fini;
    if (scene > 1) return AUTRES[scene].zeni(F);
    if (scene) {
      const [x, y] = [NICHE.x, NICHE.y + 7];
      if (F < 1.6) return [x, y, 0, 0];
      const u = doux((F - 1.6) / 3);
      /* il sort de sa niche, fait le tour de la lanterne et reste à côté d'elle */
      const a = -PI / 2 + u * PI * 2.35,
        q = lerp(Z0.y - y, 86, doux(u * 2.2));
      return [Z0.x + Math.cos(a) * q * (0.2 + 0.8 * doux(u * 2)), Z0.y + Math.sin(a) * q + Math.sin(F * 2) * 2 * u, Math.sin(F * 2.4) * 0.1, 0];
    }
    if (!F) return [Z0.x + E.zs[0], Z0.y + E.zs[1], 0, 1];
    if (F < 1) return [Z0.x + Math.sin(F * 22) * 2 * (1 - F), Z0.y + 6 * doux(F), 0, 1];
    const u = doux((F - 1) / 3.6),
      H = ligne(),
      L = [[Z0.x, Z0.y + 6], [96, H * 0.5], [120, H * 0.92], [252, H * 0.86], [262, H * 0.48], [180, Z0.y + 30], [180, -70]],
      n = L.length - 1,
      q = u * n,
      i = Math.min(n - 1, Math.floor(q)),
      t = q - i,
      P = (j) => L[cl(j, 0, n)],
      cr = (d) => {
        const [a, b, g, h] = [P(i - 1)[d], P(i)[d], P(i + 1)[d], P(i + 2)[d]];
        return 0.5 * (2 * b + (g - a) * t + (2 * a - 5 * b + 4 * g - h) * t * t + (3 * b - a - 3 * g + h) * t * t * t);
      };
    return [cr(0), cr(1), Math.sin(F * 3) * 0.18, 1 - doux((F - 0.95) / 0.4)];
  };
  const dessineZeni = () => {
    const [x, y, r, a] = zeniIci();
    if (scene) {
      const F = E.fini;
      if (F > 1.6) halo(c, x, y, 60, "#ffe9b0", 0.5);
      /* il tremble un peu tant qu'il fait noir */
      const p = !F && E.dans.length < 3 && !calme ? Math.sin(E.t * 34) * 0.35 : 0;
      c.save();
      if (!(F > 1.6)) {
        c.beginPath();
        if (L.star) c.arc(NICHE.x, NICHE.y, NICHE.r * 1.1, 0, TAU);
        else c.rect(NICHE.x - 40, NICHE.y - 60, 80, 60 + NICHE.r * 0.98);
        c.clip();
      }
      heros(x + p, y + 4, lerp(0.8, 0.98, doux((F - 1.6) / 1)), F ? "ok" : E.zf, r);
      c.restore();
      ZL.length = 0;
      return;
    }
    if (E.fini > 1) {
      halo(c, x, y, 70, "#fff3c0", 0.55);
      if (E.fini < 4.7 && Math.random() < 0.7) E.pts.push({ x, y: y + 10, vx: (Math.random() - 0.5) * 24, vy: 10, t: 0, d: 1.2, r: 2.5 + Math.random() * 3, col: "#ffe9a6", b: Math.random() < 0.4 });
    }
    heros(x, y + 5, 0.98, E.fini ? "ok" : E.zf, r + (E.fini ? 0 : Math.sin(E.t * 1.3) * 0.05));
    ZL.length = 0;
    if (a > 0) {
      const p = Math.sin(E.t * 2.1) * 0.015,
        z = E.fini > 0.95 ? 1 + (1 - a) * 0.3 : 1;
      c.save();
      c.globalAlpha = a;
      c.translate(x, y);
      c.scale((1 + p) * z, (1 - p) * z);
      bulle(c, 0, 0, Z0.r + 1);
      c.restore();
    }
  };
  /* la lanterne et ses petites méduses */
  const dessineLanterne = () => {
    const y0 = MONDE.yV + 52,
      L = Z0.y - y0;
    c.save();
    c.translate(Z0.x, y0);
    c.rotate(E.balance);
    /* le piton planté dans la roche, puis sa chaîne : un maillon de face, un de profil */
    rond(c, 0, -2.4, 6.4);
    chair(c, "#c98f3c", [-6.4, -8.8, 12.8, 12.8], { g: 0, om: 0.36 });
    metal(c, () => c.ellipse(0, 1.6, 3.2, 4.6, 0, 0, TAU), 2.2);
    metal(c, () => (c.moveTo(0, 3.6), c.lineTo(0, 11.4)), 3, 1);
    c.translate(0, L);
    const F = E.fini,
      sort = doux((F - 0.7) / 1.8);
    const petites = (c) => {
      for (const m of E.dans) {
        const u = doux(m.t / 0.8),
          i = E.dans.indexOf(m),
          a = m.a + m.t * (0.5 + 0.08 * i),
          q = 6 + 12 * rnd(i + 4),
          x = lerp(m.x, Math.cos(a) * q, u) + Math.cos(a) * sort * (50 + i * 12),
          y = lerp(m.y, Math.sin(a * 1.3) * q * 0.8, u) + Math.sin(a) * sort * (60 + i * 9);
        halo(c, x, y, 16 + 10 * sort, "#ffd9f0", 0.9);
        dessineObjet(c, 3, x, y, lerp(1, 0.24, u) * (1 + sort * 0.8), { ...REPOS, t: m.t + i, joie: 1 });
      }
    };
    lanterne(c, E.t, cl(E.feu + sort * 0.4), E.dans.filter((m) => m.t > 0.5).length, LUMIERES, sort > 0 ? null : (c) => {
      if (!E.dans.some((m) => m.t < 0.8)) petites(c);
    });
    if (sort > 0 || E.dans.some((m) => m.t < 0.8)) petites(c);
    if (E.feu > 0) halo(c, 0, 0, 40, "#fff3cf", 0.35 * E.feu);
    c.restore();
  };
  /* la route d'un objet lancé d'ici, jusqu'à ce qu'il touche quelque chose : [points, x, y] */
  const heurteObst = (x, y, r) => OBST.some(([x1, y1, x2, y2]) => {
    const ux = x2 - x1,
      uy = y2 - y1,
      t = cl(((x - x1) * ux + (y - y1) * uy) / (ux * ux + uy * uy));
    return Math.hypot(x - x1 - ux * t, y - y1 - uy * t) < r;
  });
  const route = (k, x) => {
    const r = OBJ[k].r * 0.86,
      h = 1 / 90,
      P = [[x, yL]];
    let y = yL,
      vx = 0,
      vy = jardin ? 0 : -150;
    for (let i = 0; i < 330; i++) {
      vy += jardin ? AIR.poids * h : -PORTE * h;
      vx += courant(x, OBJ[k].r) * 2.4 * h;
      const f = 1 - (jardin ? 0.25 * h : Math.min(0.5, (1.5 + 0.0032 * Math.hypot(vx, vy)) * h));
      vx *= f;
      vy *= f;
      x = cl(x + vx * h, 13 + r, 347 - r);
      y += vy * h;
      let t = jardin ? y > solIci(x) - r * 0.9 : y < voute(x) + r * 0.8 || Math.hypot(x - Z0.x, y - Z0.y) < Z0.r + r;
      if (!t) for (const b of CORPS) if (Math.abs(b.y - y) < b.R + r && !b.mort) for (const q of b.B) if ((q.x - x) ** 2 + (q.y - y) ** 2 < (q.r + r) ** 2) t = true;
      if (!t && OBST.length) t = heurteObst(x, y, r);
      if (t) break;
      P.push([x, y]);
    }
    return [P, x, y];
  };
  /* le courant se voit : de grandes algues qui penchent, et de longs filets de lumière qui filent */
  const eauQuiCourt = () => {
    const v = E.cour;
    for (const [x, h, s] of [[112, 150, 1], [140, 104, 4], [232, 118, 2], [262, 170, 6]]) {
      c.globalAlpha = 0.62;
      algueC(c, x - v * 30, MONDE.H - 48, h, v, E.t, s);
    }
    c.lineCap = "round";
    const y0 = MONDE.yV + 120,
      dy = yL - 60 - y0;
    for (let i = 0; i < 7; i++) {
      const u = (E.t * (0.16 + 0.03 * (i % 3)) + rnd(i + 11)) % 1,
        X = lerp(10, 350, v > 0 ? u : 1 - u),
        Y = y0 + ((i + 0.5) / 7) * dy + Math.sin(E.t * 0.5 + i * 2) * 8,
        a = Math.sin(u * PI);
      c.globalAlpha = 0.34 * a;
      c.strokeStyle = "#e2fbff";
      c.lineWidth = 2.6 - (i % 3) * 0.5;
      c.beginPath();
      for (let j = 0; j <= 14; j++) {
        const q = X - v * j * 5.4;
        if (q < 16 || q > 344) continue;
        c.lineTo(q, Y + Math.sin(q / 26 + i + E.t * 0.6) * 5);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  const visee = () => {
    if (!E.pret || E.fini) return;
    if (jardin && !L.eau) return viseeV();
    const k = E.tenu,
      r = OBJ[k].r * 0.86,
      x = borne(k, E.x);
    c.fillStyle = jardin && SAI.neige ? "#5f8fd0" : "#ffffff";
    if (L.eau) {
      /* le courant fait dévier l'objet : les points suivent sa vraie route */
      const [V, X, Y] = route(k, x),
        a = E.vise ? (jardin ? 0.85 : 0.66) : jardin ? 0.5 : 0.4;
      let d = (jardin ? (E.t * 26) % 14 : 14 - ((E.t * 26) % 14)) + OBJ[k].r + 8;
      for (let i = 1; i < V.length; i++) {
        const l = Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1]);
        d -= l;
        if (d > 0) continue;
        d += 14;
        c.globalAlpha = a * cl((V.length - i) / 5 + 0.2);
        rond(c, V[i][0], V[i][1], 2.1);
        c.fill();
      }
      if (E.vise && (jardin ? Y > yL + 60 : Y < yL - 60)) {
        c.globalAlpha = 0.34;
        dessineObjet(c, k, X, Y, 0.96, { ...REPOS, t: E.t, k: 1 });
      }
      return void (c.globalAlpha = 1);
    }
    let h = voute(x) + r * 0.8;
    if (Math.abs(Z0.x - x) < Z0.r + r) h = Math.max(h, Z0.y + Math.sqrt((Z0.r + r) ** 2 - (Z0.x - x) ** 2));
    for (const b of CORPS)
      for (const q of b.B) {
        const d = Math.abs(q.x - x),
          s = q.r + r;
        if (d < s) h = Math.max(h, q.y + Math.sqrt(s * s - d * d));
      }
    const a = E.vise ? 0.62 : 0.3;
    h += berce(h);
    for (let y = yL - OBJ[k].r - 12 - ((E.t * 26) % 15); y > h; y -= 15) {
      c.globalAlpha = a * cl((yL - OBJ[k].r - 8 - y) / 12) * cl((y - h) / 14 + 0.3);
      rond(c, x, y, 2);
      c.fill();
    }
    if (E.vise && h < yL - 60) {
      c.globalAlpha = 0.34;
      dessineObjet(c, k, x, h, 0.96, { ...REPOS, t: E.t, k: 1 });
    }
    c.globalAlpha = 1;
  };
  /* au verger, on vise vers le bas */
  const viseeV = () => {
    const k = E.tenu,
      r = OBJ[k].r * 0.86,
      x = borne(k, E.x);
    let h = solIci(x) - r * 0.9;
    for (const b of CORPS)
      for (const q of b.B) {
        const d = Math.abs(q.x - x),
          s = q.r + r;
        if (d < s) h = Math.min(h, q.y - Math.sqrt(s * s - d * d));
      }
    /* une branche ou une planche en chemin : il s'y posera */
    if (OBST.length) for (let y = yL; y < h; y += 2) if (heurteObst(x, y, r)) h = y;
    c.fillStyle = SAI.neige ? "#5f8fd0" : "#ffffff";
    for (let y = yL + OBJ[k].r + 10 + ((E.t * 26) % 15); y < h; y += 15) {
      c.globalAlpha = (E.vise ? 0.85 : 0.5) * cl((y - yL - OBJ[k].r - 6) / 12) * cl((h - y) / 14 + 0.3);
      rond(c, x, y, 2.2);
      c.fill();
    }
    if (E.vise && h > yL + 60) {
      c.globalAlpha = 0.4;
      dessineObjet(c, k, x, h, 0.96, { ...REPOS, t: E.t, k: 1 });
    }
    c.globalAlpha = 1;
  };
  const RES = { x: 52, y: 0 },
    VAG = { x: 308, y: 0 },
    SUI = { x: jardin ? 232 : 180, y: 0 };
  let vuMel = 0; /* il a déjà rangé une fois : plus besoin de la main */
  vuMel = +st.get("fge:mel", 0) || 0;
  const ecrit = (t, x, y, a) => {
    c.globalAlpha = a;
    c.font = "800 13px Inter, system-ui, sans-serif";
    c.textAlign = "center";
    c.fillStyle = "#fff";
    c.shadowColor = jardin ? (SAI.neige ? "rgba(34,70,128,1)" : "rgba(16,58,40,.9)") : "rgba(8,20,80,.85)";
    c.shadowBlur = 5 * D * S;
    c.fillText(t, x, y);
    sansOmbre(c);
    c.globalAlpha = 1;
  };
  /* la bulle Réunir : une petite grotte ronde où trois objets tournent dans l'eau. Vide, ils dorment au fond ; chaque chaîne y verse sa
     lumière ; pleine, elle brille et tourne toute seule */
  const melangeur = () => {
    const v = VAG,
      R = 27,
      pl = E.vague >= 1,
      p = pl ? 0.5 + 0.5 * Math.sin(E.t * 3) : 0,
      w = E.eau;
    halo(c, v.x, v.y - 4, 42 + w * 14 + p * 9 + E.recu * 14, "#8ff0ff", 0.16 + 0.24 * w + (pl ? 0.36 : 0) + 0.4 * E.recu);
    c.save();
    c.translate(v.x + Math.sin(E.non * 16) * 4 * E.non, v.y - 4);
    c.scale(1 + p * 0.06 + E.recu * 0.07, 1 + p * 0.06 + E.recu * 0.07);
    c.save();
    dansRond(c, 0, 0, R - 1.5);
    c.fillStyle = "rgba(10,26,92,.55)";
    c.fillRect(-R, -R, 2 * R, 2 * R);
    if (w > 0.01) {
      const h = R - w * (2 * R + 3);
      for (const [d, q, o] of [
        ["#3fa9d8", 2.1, 3],
        ["#6fdcee", 1.7, 0],
      ]) {
        c.beginPath();
        c.moveTo(-R, R);
        for (let i = -R; i <= R; i += 3) c.lineTo(i, h - o + Math.sin(i / 7 + E.t * q + o) * 2);
        c.lineTo(R, R);
        c.closePath();
        c.fillStyle = deg(c, h, R, d, mix(d, "#2a5cc0", 0.62));
        c.fill();
      }
      /* le courant qui les emporte */
      c.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        for (let k = 0; k <= 14; k++) {
          const a = E.tour + (i * TAU) / 3 + 0.5 - k * 0.09,
            r = 20 - k * 0.32;
          c[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r * 0.94);
        }
        c.lineWidth = 2.6;
        c.strokeStyle = `rgba(240,254,255,${0.75 * cl(w * 1.3 - 0.2)})`;
        c.stroke();
      }
    }
    /* trois petits objets : au fond quand c'est vide, en ronde quand l'eau les porte */
    const f = doux(cl(w * 2.2));
    [2, 1, 3].forEach((k, i) => {
      const a = E.tour + (i * TAU) / 3,
        x = lerp((i - 1) * 13.5, Math.cos(a) * 11.5, f),
        y = lerp(i === 1 ? 15.5 : 13, Math.sin(a) * 11, f);
      c.globalAlpha = lerp(0.62, 1, cl(w * 1.4));
      dessineObjet(c, k, x, y, 7.6 / OBJ[k].r, { ...REPOS, t: E.t });
    });
    c.globalAlpha = 1;
    c.restore();
    bulle(c, 0, 0, R);
    /* l'anneau dit combien il en reste */
    c.lineCap = "round";
    c.lineWidth = 3.4;
    c.strokeStyle = "rgba(200,226,255,.2)";
    c.beginPath();
    c.arc(0, 0, R + 4.5, 0, TAU);
    c.stroke();
    if (w > 0.015) {
      c.strokeStyle = pl ? "#fff3c4" : "#8ff0ff";
      c.beginPath();
      c.arc(0, 0, R + 4.5, -PI / 2, -PI / 2 + TAU * Math.min(1, w));
      c.stroke();
    }
    c.restore();
    ecrit(window.T("Réunir"), v.x, v.y + 41, pl ? 1 : 0.55);
  };
  const commandes = () => {
    if (jardin) return AUTRES.commandes();
    /* le coquillage de réserve : ce qu'il garde est posé au creux, derrière le bord du bas et sous l'ombre de la valve du haut */
    const { x, y } = RES,
      R = 34,
      k = E.reserve,
      q = k < 0 ? 0 : doux(cl((1 - E.rs) / 0.5)),
      th = E.gueule + (k < 0 ? 0.05 : 0.02) * Math.sin(E.t * 1.3),
      bord = (h, u0, u1) => {
        for (let i = 0; i <= 24; i++) {
          const u = lerp(u0, u1, i / 24),
            p = ptValve(u, 1 + 0.075 * Math.pow(Math.abs(Math.sin(u * 7 * PI)), 0.8), h);
          c.lineTo(p[0] * R, p[1] * R);
        }
      },
      niche = [0, 6.5],
      objet = () => {
        const z = 15.5 / OBJ[k].r,
          i = 1 - q,
          dx = E.vient[0] - x,
          dy = E.vient[1] - (y - 7);
        dessineObjet(c, k, i * i * dx + niche[0], i * i * dy + 2 * i * q * (dy - 26) + q * q * niche[1] + 3 * Math.sin(cl((1 - E.rs - 0.5) / 0.3) * PI), lerp(z, 1, i * i), { ...REPOS, t: E.t });
      };
    halo(c, x, y, 54, "#ffb8d8", 0.32);
    c.save();
    c.translate(x, y - 7);
    bivalve(c, {
      R, th, m: 7, t: E.t, col: "#f2a6b6", bas: "#e58fa8", int: "#ffdcec",
      dedans(c) {
        halo(c, 0, 13, 26, "#ffffff", k < 0 ? 0.75 : 0.35);
        if (k < 0) return;
        halo(c, 0, 14, 25, "#7a2f74", 0.55 * q);
      },
    });
    if (k >= 0) {
      c.save();
      c.beginPath();
      c.moveTo(-900, -900);
      c.lineTo(-900, 0);
      bord(undefined, 0.2, 0.8);
      c.lineTo(900, 0);
      c.lineTo(900, -900);
      c.closePath();
      c.clip();
      objet();
      c.restore();
      if (q > 0.6) {
        /* l'ombre de la valve du haut */
        const a = (q - 0.6) / 0.4,
          h = ptValve(0.5, 1, th)[1] * R,
          g = c.createLinearGradient(0, h, 0, h + 22);
        g.addColorStop(0, `rgba(96,30,104,${0.46 * a})`);
        g.addColorStop(1, "rgba(96,30,104,0)");
        c.save();
        c.beginPath();
        bord(th, 0.14, 0.86);
        c.lineTo(R, 40);
        c.lineTo(-R, 40);
        c.closePath();
        c.clip();
        c.fillStyle = g;
        c.fillRect(-R * 1.1, h - 4, R * 2.2, 30);
        c.restore();
      }
      c.beginPath();
      bord(undefined, 0.2, 0.8);
      c.lineJoin = c.lineCap = "round";
      c.lineWidth = 2.2;
      c.strokeStyle = "#fff0f6";
      c.stroke();
    }
    c.restore();
    ecrit(window.T("Garder"), x, y + 41, 0.86);
    melangeur();
    /* le suivant */
    if (!E.fini) {
      const k = E.suivant;
      halo(c, SUI.x, SUI.y, 34, "#bfeaff", 0.3);
      c.globalAlpha = 0.92;
      dessineObjet(c, k, SUI.x, SUI.y - 2, Math.min(0.78, 19 / OBJ[k].r), { ...REPOS, t: E.t });
      c.globalAlpha = 1;
      ecrit(window.T("Suivant"), SUI.x, SUI.y + 41, 0.7);
    }
  };
  const peins = (dt) => {
    c.setTransform(D * S, 0, 0, D * S, OX * D, OY * D);
    c.clearRect(VL, -OY / S, VR - VL, innerHeight / S + 2);
    /* poussières de lumière */
    if (jardin) AUTRES.air();
    else for (let i = 0; i < 16; i++) {
      const H = MONDE.H,
        x = 20 + rnd(i) * 320 + Math.sin(E.t * 0.3 + i * 2) * 14,
        y = H - ((E.t * (5 + rnd(i + 5) * 8) + rnd(i + 20) * H) % H);
      if (y > MONDE.yV + 60) halo(c, x, y, 4 + rnd(i + 9) * 5, i % 3 ? "#bff2ff" : "#ffe9b8", 0.45);
    }
    const [zx, zy] = zeniIci();
    nuitFond();
    if (MONDE.eau && !jardin) eauQuiCourt();
    if (jardin) AUTRES[scene].fond(), AUTRES.aideFond();
    else if (scene > 1) AUTRES[scene].fond();
    else if (scene) {
      if (!(E.fini > 1.6)) dessineZeni();
      if (!E.fini) dessineLanterne();
    } else {
      algueZ(0);
      algueZ(1);
      if (!(E.fini > 1)) dessineZeni();
    }
    /* les bourgeons et leurs fleurs restent derrière les pièces : jamais devant un visage */
    for (const f of E.fleurs) bourgeon(f);
    /* la ligne d'eau : elle n'apparaît que lorsque la pile s'en approche */
    if (E.pres > 0.04 && !E.fini) {
      c.strokeStyle = `rgba(255,214,190,${0.7 * E.pres})`;
      c.lineWidth = 2;
      c.setLineDash([1, 8]);
      c.lineCap = "round";
      c.beginPath();
      for (let x = 20; x <= 340; x += 10) c[x > 20 ? "lineTo" : "moveTo"](x, ligne() + Math.sin(x / 26 + E.t * 1.6) * 2.4);
      c.stroke();
      c.setLineDash([]);
    }
    VI && VI.fond();
    visee();
    peinsSurprises();
    /* qui regarde quoi : l'objet qui monte, sinon Zeni */
    const v = E.vol && !E.vol.mort && E.vol.age < 1.1 ? E.vol : null;
    for (const b of CORPS) {
      b.fz === undefined && regarde(b, v && v !== b ? v.x : zx, v && v !== b ? v.y : zy, dt);
      if (b.fz !== undefined || !OBJ[b.k].derriere) continue;
      c.save();
      poseCorps(b);
      OBJ[b.k].derriere(c, etat(b));
      c.restore();
    }
    RG.dessous(c);
    for (const b of CORPS) {
      if (b.fz !== undefined) continue;
      c.save();
      poseCorps(b);
      OBJ[b.k].corps(c, etat(b));
      c.restore();
    }
    RG.dessus(c, E.t, jardin);
    const souf = souffle();
    deja = 1;
    c.translate(0, souf);
    for (const f of E.fus) dessineFusion(f);
    for (const o of E.ondes) onde(o);
    c.translate(0, -souf);
    deja = 0;
    VI && VI.devant();
    etoilesFilantes();
    if (jardin) AUTRES[scene].devant(), AUTRES.aideDevant();
    else if (scene > 1) AUTRES[scene].devant();
    else if (scene) {
      if (E.fini) dessineLanterne();
      if (E.fini > 1.6) dessineZeni();
    } else if (E.fini > 1 && E.fini < 5) dessineZeni();
    for (const p of E.pts) {
      if (p.t < 0) continue;
      const a = 1 - p.t / p.d;
      p.b ? (jardin ? petaleV(c, p.x, p.y, p.r * 1.5, p.t * 4 + p.r * 9, a) : bulle(c, p.x, p.y, p.r * 1.3, a)) : halo(c, p.x, p.y, p.r * 2.6, p.col, a);
    }
    /* la houle : elle part de la bulle, puis des bandes de lumière traversent */
    if (E.houle > 0) {
      const q = 1 - E.houle / 3.2,
        a = Math.sin(q * PI);
      if (!E.douce) for (const d of [0, 0.09, 0.18]) {
        const u = cl((q - d) / 0.42);
        if (!u || u >= 1) continue;
        rond(c, VAG.x, VAG.y - 4, 27 + 560 * (1 - (1 - u) ** 2));
        c.lineWidth = 16 * (1 - u) + 4;
        c.strokeStyle = `rgba(190,246,255,${0.24 * (1 - u)})`;
        c.stroke();
      }
      c.lineCap = "round";
      c.save();
      c.beginPath();
      c.rect(14, MONDE.yV + (jardin ? 10 : 60), 332, MONDE.H);
      c.clip();
      for (let i = 0; i < 7; i++) {
        const y = jardin ? lerp(yL + 40, MONDE.sol - 20, i / 7) : MONDE.yV + 90 + i * ((ligne() - MONDE.yV - 80) / 7),
          x = 180 + Math.cos(q * TAU * 1.5) * -90 + Math.sin(i * 2) * 40;
        c.strokeStyle = `rgba(214,248,255,${0.3 * a})`;
        c.lineWidth = 5 - (i % 3);
        c.beginPath();
        for (let j = -70; j <= 70; j += 10) c[j > -70 ? "lineTo" : "moveTo"](x + j, y + Math.sin(j / 22 + E.t * 4 + i) * 6);
        c.stroke();
      }
      c.restore();
    }
    commandes();
    /* l'objet tenu */
    if (!E.fini) {
      const k = E.tenu,
        u = doux(E.ap),
        x = borne(k, E.x),
        O = E.dep || [SUI.x, SUI.y, 0.7],
        X = lerp(O[0], x, u),
        Y = lerp(O[1], yL, u);
      halo(c, x, yL, OBJ[k].r * 2.1, "#ffffff", 0.3 * u);
      if (jardin) AUTRES.pend(k, x, E.dep && E.ap < 1 ? [X, Y, lerp(O[2], 1, u)] : 0);
      else dessineObjet(c, k, X, Y, lerp(O[2], 1, u), { ...REPOS, t: E.t, ry: MONDE.sens, vx: (E.but - E.x) * 8, k: 1 }, cl((E.but - E.x) * 0.012, -0.3, 0.3));
    }
    /* la lumière d'une chaîne coule jusque dans la bulle, avec sa traînée */
    for (const g of E.gout) {
      const P = (t) => {
          const u = doux(cl(t));
          return [lerp(g.x, VAG.x, u) + Math.sin(u * PI) * (g.x < 200 ? 46 : -46), lerp(g.y, VAG.y - 4, u)];
        },
        a = cl(g.t * 6);
      c.lineCap = "butt";
      for (let i = 9; i > 0; i--) {
        const [x0, y0] = P(g.t - i * 0.03),
          [x1, y1] = P(g.t - (i - 1) * 0.03);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.lineWidth = 7 * (1 - i / 10) + 1;
        c.strokeStyle = `rgba(174,244,255,${0.6 * a * (1 - i / 10)})`;
        c.stroke();
      }
      const [x, y] = P(g.t);
      halo(c, x, y, 24, "#8ff0ff", 0.95 * a);
      rond(c, x, y, 5);
      c.fillStyle = "#f2feff";
      c.fill();
    }
    /* pleine pour la première fois : une main montre de la toucher */
    if (!vuMel && E.plaine > 0.9 && !E.fini && !E.arret && !P) {
      const q = (E.plaine - 0.9) % 1.8;
      doigt(c, VAG.x + 4, VAG.y + 2 - 10 * (1 - doux(cl(q < 0.9 ? q / 0.45 : (1.8 - q) / 0.5))), q > 0.4 && q < 0.95 ? 1 : 0.3, cl((E.plaine - 0.9) * 2));
    }
    /* même geste pour le coquillage, tant que son mot est là */
    if (E.aide > 0 && E.reserve < 0 && boite.className.includes("res") && !E.fini && !P) {
      const q = E.aide % 1.8;
      doigt(c, RES.x + 4, RES.y + 4 - 10 * (1 - doux(cl(q < 0.9 ? q / 0.45 : (1.8 - q) / 0.5))), q > 0.4 && q < 0.95 ? 1 : 0.3, cl(E.aide * 3));
    }
    if (E.nch && !(E.fini > 0.5)) {
      const u = E.nch.t / 1.3;
      c.globalAlpha = Math.min(1, u * 8) * (1 - doux((u - 0.55) / 0.45));
      c.font = "800 17px Inter, system-ui, sans-serif";
      c.textAlign = "center";
      c.fillStyle = "#fff";
      c.shadowColor = "rgba(8,24,84,.75)";
      c.shadowBlur = 6 * D * S;
      const mot = window.T("Chaîne de {n}", { n: E.nch.n }),
        w = c.measureText(mot).width / 2 + 13,
        X = cl(E.nch.x, 24 + w, 336 - w),
        Y = (jardin ? cl(E.nch.y, yL + 70, MONDE.sol) : cl(E.nch.y, MONDE.yV + 90, yL - 30)) - 26 - u * 12;
      sansOmbre(c);
      /* sur une pastille, pour qu'il se lise par-dessus tous les objets */
      c.beginPath();
      c.roundRect(X - w, Y - 19, 2 * w, 27, 13.5);
      c.fillStyle = "rgba(14,28,88,.72)";
      c.fill();
      c.fillStyle = "#fff";
      c.fillText(mot, X, Y);
      c.globalAlpha = 1;
    }
  };

  /* ---------- taille de l'écran ---------- */
  let cleT = "";
  /* la place vraiment libre : sous la barre du haut, au-dessus de la barre de navigation d'Android */
  const marges = () => {
    const e = document.createElement("div");
    e.style.cssText = "position:fixed;left:0;bottom:0;width:1px;visibility:hidden;height:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))";
    lieu.append(e);
    const b = e.getBoundingClientRect().height || 0,
      t = document.querySelector("#app .top");
    e.remove();
    return [t ? t.getBoundingClientRect().bottom : 56, b];
  };
  const taille = () => {
    const w = innerWidth,
      h = innerHeight,
      [tete, pied] = marges(),
      cle = [w, h, Math.round(tete), Math.round(pied)].join("x");
    if (cle === cleT || !w || !h) return;
    cleT = cle;
    /* deux lignes de texte tiennent entre la barre et la voûte. L'infini a la même grandeur de grotte sur tous les appareils */
    let haut = 0;
    const HI = infini ? (jardin ? 716 : 686) : 640;
    for (let i = 0; i < 3; i++) {
      S = Math.min(w / 360, (h - haut - pied) / HI);
      haut = Math.max(0, tete + 50 - (MONDE.yV - 20) * S);
    }
    S = Math.min(w / 360, (h - haut - pied) / HI);
    D = Math.min(2.5, devicePixelRatio || 1);
    const H = Math.min(infini ? HI : 820, (h - haut - pied) / S);
    OX = (w - 360 * S) / 2;
    OY = haut + (h - haut - pied - H * S) / 2;
    VL = -OX / S;
    VR = 360 - VL;
    txt.style.top = tete + 2 + "px";
    if (infini) {
      const y = OY + (MONDE.yV - 24) * S;
      pts.style.top = y - 50 + "px";
      txt.style.top = y - 20 + "px";
      txt.style.width = 236 * S + "px";
    }
    lieu.style.background = jardin ? (SAI.sol || ["#7cc36a"])[0] : "";
    ROUTE = L.chemin || 0;
    FETE.n = L.perles || 6;
    MONDE.H = H;
    if (jardin) {
      const s0 = MONDE.sol;
      if (!infini) SAI = SAISONS[L.saison || 0];
      poseVerger(H, scene);
      poseObstacle(scene, L.cote || 1);
      if (E) {
        /* l'écran a tourné : la pile et les boutons suivent le sol */
        for (const b of CORPS) (b.y += MONDE.sol - s0), (b.py = b.y), place(b);
        scene === 21 && FLEURS_V().forEach(([, x, y], i) => ((E.fleurs[i].x = x), (E.fleurs[i].y = y)));
      }
    } else [poseGrotte, poseGrotte, posePieuvre, poseCoffre, poseBanc, poseInfini, poseCourant, poseHuitres, poseRecif, poseBaleine, poseTourbillon, poseBulle, poseMaree, poseErmite][scene](H, scene);
    if (!jardin) OBST = [];
    MONDE.nage = scene === 1 ? nage : null;
    MONDE.force && (scene < 10 || jardin) && (MONDE.force = null);
    MONDE.eau = L.eau || 0;
    yL = jardin ? BRANCHE.y + 56 : H - 134;
    RES.y = VAG.y = SUI.y = H - 58;
    boite.style.cssText = `--g:${OX + 14 * S}px;--d:${w - OX - 346 * S}px;--q:${30 * S}px;bottom:${h - OY - (jardin ? H - 107 : yL - 40) * S}px;max-width:${168 * S}px;font-size:${Math.min(18, 14.4 * S)}px`;
    reglage(S * D);
    cv.width = Math.round(w * D);
    cv.height = Math.round(h * D);
    for (const [f, e] of [[fN, 0], [fV, 1]]) {
      const q = Math.min(D, 2);
      f.width = Math.round(w * q);
      f.height = Math.round(h * q);
      if (infini) continue;
      const k = f.getContext("2d");
      k.setTransform(q * S, 0, 0, q * S, OX * q, OY * q);
      K = q * S;
      if (jardin) {
        for (const _ of peintVerger(k, VL, VR, e, scene, L.saison || 0));
        K = S * D;
        continue;
      }
      if (scene > 1) for (const _ of peintAutre(k, VL, VR, e, scene));
      else (scene ? peintLanterne : peintGrotte)(k, VL, VR, e, scene);
      K = S * D;
      if (L.air) {
        /* la couleur de l'eau change d'un niveau à l'autre */
        k.globalCompositeOperation = "soft-light";
        const g = k.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, al(L.air, 0.62));
        g.addColorStop(1, al(L.air, 0.3));
        k.fillStyle = g;
        k.fillRect(VL, -OY / S, VR - VL, h / S);
        k.globalCompositeOperation = "source-over";
      }
      if (L.teinte) {
        /* un autre coin de mer : toutes les couleurs tournent ensemble */
        const T = toile(f.width, f.height);
        T.getContext("2d").drawImage(f, 0, 0);
        k.save();
        k.setTransform(1, 0, 0, 1, 0, 0);
        k.filter = `hue-rotate(${L.teinte}deg) saturate(1.04) brightness(1.06)`;
        k.drawImage(T, 0, 0);
        k.restore();
      }
      if (!e) {
        /* l'ombre : tout est assoupi, sauf autour de Zeni */
        k.globalCompositeOperation = "multiply";
        const y = Math.max(Z0.y, MONDE.yV),
          g = k.createRadialGradient(scene === 4 ? FOYER.x : 180, y + 20, 30, 180, y + 120, H * 0.72),
          O = scene > 1 ? GROTTES[scene].omb : scene ? ["#c4c8ff", "#a6a8ee", "#7a7ccc"] : ["#ffffff", "#c6cff6", "#949ce2"];
        O.forEach((q, i) => g.addColorStop([0, 0.35, 1][i], q));
        k.fillStyle = g;
        k.fillRect(VL, -OY / S, VR - VL, h / S);
        k.globalCompositeOperation = "source-over";
      }
    }
    if (scene === 8) {
      /* fV vient d'être peint en couleurs : on le garde à part, puis fN en devient la version pâle */
      COULEURS = toile(fV.width, fV.height);
      COULEURS.getContext("2d").drawImage(fV, 0, 0);
      const k = fN.getContext("2d");
      k.setTransform(1, 0, 0, 1, 0, 0);
      /* l'eau et la roche gardent leur lumière, à peine plus douces ; seuls les coraux et leur gazon sont vraiment pâles */
      k.drawImage(COULEURS, 0, 0);
      const T = toile(fV.width, fV.height),
        t = T.getContext("2d"),
        z = (S * fV.width) / innerWidth,
        ox = (OX * fV.width) / innerWidth,
        oy = (OY * fV.width) / innerWidth;
      t.filter = "saturate(.16) brightness(1.3)";
      t.drawImage(COULEURS, 0, 0);
      t.filter = "none";
      const M = toile(fV.width, fV.height),
        m = M.getContext("2d");
      m.setTransform(z, 0, 0, z, ox, oy);
      for (const [, x, y, H8] of RECIF) {
        const g = m.createRadialGradient(x, y - H8 * 0.42, H8 * 0.35, x, y - H8 * 0.42, H8 * 0.95);
        g.addColorStop(0, "rgba(0,0,0,.92)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        m.fillStyle = g;
        m.fillRect(x - 90, y - 130, 180, 200);
      }
      t.globalCompositeOperation = "destination-in";
      t.drawImage(M, 0, 0);
      k.drawImage(T, 0, 0);
      colore();
    }
    if (E) CORPS.forEach(reveille);
    if (infini && E) decors(1);
    prepare();
  };

  /* ---------- toucher, souris, clavier (shared/input) ---------- */
  const monde = (e) => [(e.clientX - OX) / S, (e.clientY - OY) / S];
  let P = null;
  const vif = () => cv.isConnected && !E.arret,
    bouton = (x, y) => (Math.hypot(x - RES.x, y - RES.y) < 40 ? "res" : Math.hypot(x - VAG.x, y - VAG.y) < 40 ? "vag" : jardin && AUTRES.cherche(x, y) ? "but" : ""),
    stops = [
      Input.sur(
        "toucher",
        (q, { evt: e }) => {
          if (!vif() || P || e.button > 0) return;
          geste();
          const t = e.target;
          if (t && t.closest && (t.closest("button,a,input,.top,.ttov,.skw,.nav,nav,dialog,[role=dialog]") || !(t === document.body || t === document.documentElement || t.closest("#app")))) return;
          e.preventDefault();
          /* la fin se regarde, ou se passe d'un toucher */
          if (E.fini) return void (E.finT > 0.8 && termine());
          const [x, y] = monde(e),
            s = e.pointerType === "mouse";
          P = { id: e.pointerId, x, y, b: bouton(x, y), x0: E.but, la: s || plTap() };
          if (!P.b) {
            E.vise = 1;
            if (P.la) E.but = borne(E.tenu, x);
          }
        },
        { cible: document, capture: !0, actif: vif },
      ),
      Input.sur(
        ["glisser", "survoler", "lacher"],
        (q, { evt: e }) => {
          if (!cv.isConnected) return;
          if (P) geste();
          const [x, y] = monde(e);
          if ("lacher" !== q) {
            if (!P) return void (e.pointerType === "mouse" && !E.fini && !E.arret && (E.but = borne(E.tenu, x)));
            if (e.pointerId !== P.id) return;
            /* parti d'une fleur ou de la vedette, mais le doigt glisse : il vise, comme partout ailleurs */
            if (P.b === "but" && Math.hypot(x - P.x, y - P.y) > 9) (P.b = ""), (P.x = x), (E.vise = 1);
            if (P.b) return;
            if (P.la) return void (E.but = borne(E.tenu, x));
            /* l'objet suit le doigt, un peu plus vite : on atteint les deux bords sans traverser l'écran */
            const v = P.x0 + (x - P.x) * 1.15;
            E.but = borne(E.tenu, v);
            if (v !== E.but) P.x0 += E.but - v;
            return;
          }
          if (!P || e.pointerId !== P.id) return;
          const b = P.b;
          P = null;
          E.vise = 0;
          if (e.type === "pointercancel" || !vif()) return;
          if (b) return void (bouton(x, y) === b && (b === "res" ? reserve() : b === "but" ? AUTRES.cherche(x, y)() : lanceVague()));
          E.x = E.but;
          lache();
        },
        { cible: document, annulation: !0 },
      ),
      Input.sur(
        ["bougerGauche", "bougerDroite", "sauter", "valider", "descendre", "monter", "garder", "melanger"],
        (q, { evt: e }) => {
          if (!vif()) return;
          geste();
          if (E.fini) return void ("valider" === q && E.finT > 0.8 && (e.preventDefault(), termine()));
          "bougerGauche" === q || "bougerDroite" === q
            ? (E.but = borne(E.tenu, E.but + ("bougerGauche" === q ? -16 : 16)))
            : "garder" === q
              ? reserve()
              : "melanger" === q
                ? lanceVague()
                : ((E.x = E.but), lache());
          e.preventDefault();
        },
        { sources: ["clavier"], touches: { g: "garder", G: "garder", m: "melanger", M: "melanger", ArrowUp: "sauter" }, actif: vif },
      ),
    ];

  /* ---------- trop plein, indice ---------- */
  const plein = (o) => {
    const e = $("ttov");
    e.hidden = !o;
    e.classList.toggle("on", !!o);
  };
  act.plCont = () => {
    if (!cv.isConnected || !E.arret || infini || !spend(1)) return;
    /* on libère la place du bas : ce qui dépasse redevient des bulles et s'en va */
    const y = ligne() + MONDE.sens * 90;
    for (const b of CORPS) if (jardin ? b.y - b.R * 0.6 < y : b.y + b.R * 0.6 > y) part(b);
    CORPS = CORPS.filter((b) => !b.mort);
    CORPS.forEach(reveille);
    E.arret = E.plein = 0;
    plein(0);
    sauve();
  };
  act.plRe = () => {
    if (!cv.isConnected) return;
    if (infini && !E.clos && E.M) infSave("planetes", E.M); /* une partie laissée pour une neuve compte aussi */
    neuve();
    sauve();
  };
  /* ---------- le mode infini : le score, le record, les décors, la fin ---------- */
  const carte = (t, p, b) => {
    $("ttov").innerHTML = `<div><b>${window.T(t)}</b><p>${p}</p>${b}</div>`;
    plein(1);
  };
  const bout = (a, t, x = "") => `<button class="btn${x}" data-a="${a}">${window.T(t)}</button>`;
  const finInfini = () => {
    const n = E.M,
      neuf = infSave("planetes", n);
    E.clos = 1;
    st.set(CLE, null);
    carte("Fin de partie", neuf ? window.T("Score : {n} pts · nouveau record !", { n }) : window.T("Score : {n} pts · record : {r} pts", { n, r: infBest("planetes") }), bout("plRe", "Rejouer"));
  };
  /* il revient : sa partie l'attend, ou il en commence une neuve */
  const revient = () => {
    E.arret = 1;
    carte("Ta partie t’attend", window.T("Score : {n} pts", { n: E.M }), bout("fgSuite", "Continuer") + bout("plRe", "Nouvelle partie", " alt"));
  };
  act.fgSuite = () => {
    if (!cv.isConnected || !infini || E.clos) return;
    E.arret = 0;
    plein(0);
  };
  const part = (b) => {
    b.mort = 1;
    for (let i = 0; i < 9; i++) E.pts.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, t: 0, d: 1.2, r: 3 + Math.random() * 5, b: 1, col: "#bfeaff" });
  };
  act.hint = () => {
    if (!cv.isConnected || E.fini || E.arret || !CORPS.length) return;
    if (!spend(PXI)) return;
    CORPS.filter((b) => b.fz === undefined && b.k < ETOILE)
      .sort((a, b) => a.k - b.k || (a.y - b.y) * MONDE.sens)
      .slice(0, 3)
      .forEach(part);
    CORPS = CORPS.filter((b) => !b.mort);
    CORPS.forEach(reveille);
    dis(jardin ? "Un coup de vent emporte les trois plus petits fruits." : "Un courant emporte les trois plus petits objets.", 3.4);
    sauve();
  };
  /* les messages de l'app (#m : pas assez de bulles, niveau passé…) prennent la place de la phrase du jeu */
  const m = document.getElementById("m");
  if (m)
    new MutationObserver(() => {
      const t = m.textContent;
      if (!t || !E || !cv.isConnected) return;
      txt.textContent = t;
      txt.className = "fg-mot la";
      E.mot = 4;
    }).observe(m, { childList: true, characterData: true, subtree: true });

  /* ---------- la partie en cours, gardée d'une fois à l'autre ---------- */
  const n1 = (v) => Math.round(v * 10) / 10;
  const sauve = () => {
    if (!E || E.clos) return;
    const e = { lv: niv, taille: TAILLE };
    if (E.fini) e.fini = 1;
    else {
      e.o = CORPS.filter((b) => !b.part).map((b) => [b.k, n1(b.x), n1(b.y), Math.round(b.a * 100) / 100, b.f]);
      for (const k of ["tenu", "suivant", "reserve", "lances", "tires", "nf", "nbc", "lu", "dit"]) e[k] = E[k];
      e.vague = Math.round(E.vague * 100) / 100;
      e.t = n1(E.t);
      e.tj = n1(E.tj);
      e.H = Math.round(MONDE.H);
      if (jardin) e.sol = Math.round(MONDE.sol);
      e.cad = E.cad.map((g) => g.i);
      e.raies = E.raies;
      e.rare = E.rareF;
      if (VI) e.v = VI.garde();
      if (scene === 0) e.s = E.fleurs.map((f) => (f.ouvre ? -1 : f.n));
      else if (scene === 1) e.s = E.dans.length;
      else if (scene === 2) e.s = [E.pv.but, E.pv.aides];
      else if (infini) e.s = E.M;
      else if (scene === 6) e.s = E.gl.but;
      else if (scene === 7) e.s = E.hu.n;
      else if (scene === 8) e.s = E.rc.C.map((f) => (f.on ? 1 : -(f.vues || 0)));
      else if (scene === 9) e.s = E.bl.but;
      else if (scene === 3) e.s = E.co.K.map((s) => (s.pris ? 1 : 0));
      else if (scene === 10) e.s = E.tb.but;
      else if (scene === 11) e.s = E.bg.n;
      else if (scene === 12) e.s = E.ma.F.map((f) => (f.on ? ETAPES : f.n));
      else if (scene === 13) e.s = E.he.K.map((s) => (s.pris ? 1 : 0));
      else if (jardin) e.s = AUTRES[scene].garde();
      else e.s = E.bn.but;
    }
    st.set(CLE, e);
  };
  const reprend = (e) => {
    if (!e || e.lv !== niv) return;
    if (e.fini) return gagne();
    try {
      if (!Array.isArray(e.o) || !(e.lances > 0)) return;
      CORPS = e.o.filter((q) => OBJ[q[0]]).map(([k, x, y, a, f]) => Object.assign(corpsNeuf(k, x, jardin ? Math.max(y + (e.sol ? MONDE.sol - e.sol : 0), ligne() + 6) : Math.min(y, ligne() - 6), f), { a, age: 2, joie: 0 }));
      CORPS.forEach(place);
      for (const k of ["tenu", "suivant", "reserve", "lances", "tires", "nf", "nbc", "lu", "vague", "t", "tj"]) if (typeof e[k] === "number") E[k] = e[k];
      if (typeof e.tj !== "number") E.tj = E.t;
      E.dit = e.dit || {};
      E.eau = E.vague;
      E.cad = E.cad.filter((g) => e.cad.includes(g.i));
      E.raies = e.raies || [];
      E.rareF = e.rare;
      E.tch = -9;
      VI && VI.reprend(e.v);
      let u = 0;
      if (jardin && !infini) u = AUTRES[scene].rends(e.s);
      else if (scene === 0) {
        E.fleurs.forEach((f, i) => {
          if (e.s[i] < 0) (f.ouvre = 1), (f.o = 1), (f.n = f.m = f.st);
          else f.n = f.m = e.s[i];
        });
        for (const d of [0, 1]) if (!E.fleurs.some((f) => f.d === d && !f.ouvre)) E.lib[d] = 1;
        u = E.fleurs.filter((f) => f.ouvre).length / E.fleurs.length;
      } else if (scene === 1) {
        for (let i = 0; i < e.s; i++) E.dans.push({ x: 0, y: 0, t: 1, a: rnd(i + 2) * TAU });
        u = e.s / LUMIERES;
        E.feu = u;
      } else if (scene === 2) {
        [E.pv.but, E.pv.aides] = e.s;
        u = E.pv.but / E.pv.L;
        E.pv.rv = 0.86 * u;
      } else if (scene === 3) {
        E.co.K.forEach((s, i) => e.s[i] && (s.pris = s.q = 1));
        u = AUTRES[3].ou();
      } else if (infini) {
        E.M = E.Mv = +e.s || 0;
        decors();
        ecritScore();
        revient();
        return;
      } else if (scene === 8) {
        E.rc.C.forEach((f, i) => (e.s[i] === 0.5 || e.s[i] < 0 ? ((f.demi = 1), (f.vues = Math.max(1, -e.s[i]))) : e.s[i] && ((f.on = 1), AUTRES[8].poisson(f))));
        colore();
        u = 1;
      } else if (scene === 10) {
        E.tb.but = e.s;
        E.tb.u = u = e.s / L.eveil;
      } else if (scene === 11) {
        E.bg.n = e.s;
        E.bg.L = E.bg.L.map((_, i) => (i < e.s ? 1 : 0));
        u = AUTRES[11].ou();
      } else if (scene === 12) {
        E.ma.F.forEach((f, i) => ((f.n = e.s[i]), (f.on = f.n >= ETAPES ? 1 : 0)));
        u = AUTRES[12].ou();
      } else if (scene === 13) {
        E.he.K.splice(e.s.length);
        E.he.K.forEach((s, i) => e.s[i] && ((s.pris = 1), (COQUE.k = s.k)));
        u = AUTRES[13].ou();
      } else if (scene === 9) {
        E.bl.but = e.s;
        E.bl.u = u = e.s / L.eveil;
      } else if (scene === 7) {
        E.hu.n = e.s;
        E.hu.P = E.hu.P.map((_, i) => (i < e.s ? 1 : 0));
        u = e.s / L.perles;
      } else if (scene === 6) {
        E.gl.but = e.s;
        const n = Math.floor((e.s / L.eveil) * 6 + 1e-6);
        E.gl.F.forEach((f, i) => i < n && (f.on = f.o = 1));
        u = n / 6;
      } else {
        E.bn.but = e.s;
        u = E.bn.but / E.bn.L;
        E.bn.u = Math.max(0, u - 0.04);
      }
      fV.style.opacity = u;
      if (avancee() >= 1) gagne();
      dis("", 0);
    } catch (_) {
      neuve(); /* une sauvegarde abîmée ne bloque jamais le niveau */
    }
  };

  /* ---------- la fin ---------- */
  const termine = () => {
    if (E.clos || !cv.isConnected) return;
    E.clos = 1;
    st.set(CLE, null);
    const cl0 = jardin ? "fgv:" : "fge:";
    st.set(cl0 + "vu", 1);
    if (niv >= NLM) st.set(cl0 + "n", Math.max(st.get(cl0 + "n", 0) || 0, niv + 1)); /* au-delà de ce que garde la synchro niveau par niveau */
    const j = ALL.find((x) => "planetes" === x.id);
    if (j) {
      window.PLW0 = window.PLW0 || j.w;
      j.w = L.fin.map((t) => window.T(t).replace(/ ([!?])/g, "\u00a0$1")).join(" ");
    }
    ferme();
    win();
  };

  /* ---------- boucle : arrêtée dès que la scène quitte la page ---------- */
  let der = 0,
    garde = 0;
  const image = (n) => {
    if (fermeScene !== ferme) return;
    if (!cv.isConnected) return ferme();
    requestAnimationFrame(image);
    const dt = Math.min(0.034, (n - der) / 1000 || 0.016);
    der = n;
    outils();
    appelle();
    if (!E.arret) avance(dt);
    if (fermeScene !== ferme) return;
    peins(dt);
    if (!E.arret && !E.fini && (garde += dt) > 2.5 && E.lances) (garde = 0), sauve();
  };
  const cache = () => document.hidden && sauve();
  const ferme = () => {
    if (fermeScene !== ferme) return;
    if (E.lances || E.fini) sauve();
    fermeScene = null;
    stops.forEach((f) => f());
    removeEventListener("resize", retaille);
    document.removeEventListener("visibilitychange", cache);
    univers(0);
    rends();
  };
  let zt = 0;
  const retaille = () => {
    clearTimeout(zt);
    zt = setTimeout(() => fermeScene === ferme && cv.isConnected && (outils(), taille()), 60);
  };
  fermeScene = ferme;
  addEventListener("resize", retaille);
  document.addEventListener("visibilitychange", cache);
  outils();
  taille();
  neuve();
  Bruit.branche();
  const debute = () => {
    if (fermeScene !== ferme) return;
    outils();
    if (cv.isConnected) taille();
    reprend(st.get(CLE, null));
    peins(0);
    lieu.classList.add("la");
    requestAnimationFrame(image);
  };
  zeniPret().then(debute, debute);
  /* pour le tutoriel (tuto.js) et les essais */
  window.__FGE = {
    get E() { return E; }, murs: () => PAROIS.concat(OBST), get corps() { return CORPS; }, niv, scene, jardin, avance, peins, lache, reserve, lanceVague, borne, fusionne, gagne, termine, sauve,
    vi: () => VI && VI.etat(), L, arrive: route, get eau() { return MONDE.eau; }, ou: () => avancee(), ecran: (x, y) => [OX + x * S, OY + y * S], get yL() { return yL; }, vif: () => vif() && !E.fini,
  };
}
