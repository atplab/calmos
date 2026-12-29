/* Ricochets (id « ricochets ») : des pierres qui rebondissent sur un lac, vu de face depuis la berge.
 *
 * Fichiers du jeu (games/ricochets/) :
 *   lieux.js       RC_LIEUX (les 10 lieux, données lues par le rendu) et RC_PIERRES (pierres des lieux)
 *   rendu.js       moteur WebGL (RCRendu) : eau, ciel, décor, pierre, gouttes ; aucune librairie ; un shader par lieu
 *   jeu.js         ce fichier : état partagé, lobby, modes, physique, sauvegarde, accroches, changement de lieu
 *   niveaux.js     mode Niveaux : RC_NIVEAUX, carte des lieux, chemin des niveaux, objectifs, étoiles, caméra qui suit
 *   empilement.js  mode Empilement : pierres empilées en équilibre sur la berge (RICO.pile, dessinées par rendu.js)
 *   cabane.js      mode Cabane : l'intérieur de la cabane, la fenêtre sur le lac, l'étagère des pierres, le carnet
 *   musique.js     RCA : sons du jeu, ambiance de chaque lieu selon l'heure, musique propre au lieu (rcMu, rcMus(on))
 *   tuto.js        tutoriel de Zeni (TJ.ajouter("ricochets", …))
 *   apparence.css  interface posée sur le lac
 * Ouverture : act.open("ricochets") → rcOuvrir(). Une seule scène de lac ; le jeu s'ouvre sur Ricochets libres.
 *
 * ===== Structure pour la suite =====
 * window.RICO (état partagé et API) :
 *   RICO.etat        { mode, repli, lancers (cette session), vol (pierre en l'air), dernier {rebonds, distance} }
 *   RICO.ecrans      un écran par mode, RC_ECRANS[id] = { nom, court, ico, pret, lancer, cam {yaw, pitch},
 *                  entrer(), sortir(), panneau() → HTML de la carte du centre (modes pas encore prêts) }.
 *                  Modes : "libre", "niveaux", "empilement", "cabane" (tous prêts).
 *                  lancer peut être une fonction (vrai = une pierre en main, prête à partir).
 *   RC_NIVEAUX     tableau des niveaux, rempli par niveaux.js (voir l'en-tête de ce fichier).
 *   RICO.accroches   fonctions appelées par le jeu, vides par défaut ; les étapes suivantes les remplacent :
 *                    avantLancer(l)  l = {vitesse, elev, cap, sp, tilt} ; renvoyer false pour refuser
 *                    rebond(r)       r = {n, x, z, force, qualite, surface?}
 *                    finLancer(f)    f = {rebonds, distance, pierre, heurt}
 *                    changerMode(nouveau, ancien)
 *                    image(dt)       à chaque image, après la caméra de base : peut déplacer RICO.cam puis appeler RICO.matCam()
 *                    surface(x, z)   à chaque contact avec l'eau : "nenuphar" = rebond relancé, "feuille" = relancé un
 *                                    peu moins fort, "vague" = la vaguelette soulève la pierre, "souffle" = une
 *                                    fumerolle la soulève (plus fort), "sable" = îlot (elle ricoche sur le sable ou y
 *                                    glisse et s'y pose), "glace" = plaque de glace (elle glisse loin dessus, puis
 *                                    repart sur l'eau si elle va encore vite), sinon null ; pendant une glissade sur
 *                                    le sable ou la glace, surface() est rappelée pour savoir si elle en sort
 *                    courant(x, z)   vitesse de l'eau [vx, vz] en ce point (m/s), ou null : chaque contact dévie la
 *                                    pierre, et elle dérive quand elle glisse ou flotte
 *                    heurte(p)       pendant le vol : vrai = la pierre touche un obstacle (rocher) et s'arrête
 *                    deplace(a, b)   pendant le vol : la pierre va de a à b ([x, y, z]) (portes entre deux bouées…) ;
 *                                    b est la position de la pierre : on peut la relever (îlot), RICO.pierre().v
 *                                    peut être poussée (souffle d'une fumerolle)
 *                    prochainePierre()  type de RC_PIERRES pour la prochaine pierre en main (null = pierre au hasard)
 *   Lieux : RICO.lieu(id, {obj, direct, graine}) passe à un autre lieu (fondu, trajet en barque) ; RICO.lieuActuel() ;
 *           graine = décor peint d'un lieu « peint » (peinture.js) : un décor stable par niveau ; RICO.graine() ;
 *           RICO.rive(x), RICO.rivLoin(az) (mêmes formules que le shader ; lieux à falaises : distance de la paroi ;
 *           rivière : berge d'en face droite, z = rive.d[0]). RICO.jeu = objets des niveaux envoyés au
 *           rendu ({o, s, n}, voir rendu.js). Pierres : RICO.fairePierre(type), RICO.nouvelleMain().
 *           Effets des pierres (RC_PIERRES[t].effet) : plat = plus de rebonds, lourd = plus loin, flotte = reste un
 *           instant à la surface ; les pierres du mode libre n'en ont pas. RC_LIEUX[i].puissance règle la portée.
 *   RICO.sauve       get(nom) / set(nom, valeur) sur les clés rc: (SV ci-dessous) : records, réglages,
 *                  inventaire, niveaux réussis (et étoiles), journal des pierres, record d'empilement.
 *   RICO.mode(id), RICO.lancer(l), RICO.pierreEcran(), RICO.heure(h|null), RICO.qualite(q|null), RICO.perf(),
 *   RICO.simuler(l) (tests : un lancer joué d'un coup, avec RCNIV.essai pour vérifier les niveaux)
 * Lac volcanique : le volcan se réveille doucement toutes les 80 s environ (éruption() : intensité 0,12 au repos, 1 au
 *         plus fort, montée et descente sur plusieurs secondes ; mode calme = panache fixe, pas de houle). Pendant un
 *         réveil, une houle arrive du large (houle(x, z), mêmes crêtes que le shader) : une crête soulève la pierre
 *         comme une vaguelette. RICO.volcan() = intensité.
 * Surfaces du décor (surfDecor) : houle du volcan, glace du lac gelé au loin ; valables dans tous les modes.
 * Courant de fond d'un lieu (RC_LIEUX[i].courant, rivière) : aussi en Ricochets libres.
 * Heure : RICO.momentNiveau(h) passe doucement à l'heure h (mode Niveaux : de l'aube au niveau 1 à la nuit au 10),
 *         null = revenir au réglage du joueur. accroches.ouvrir() : appelée à l'ouverture du jeu (lieu des Ricochets
 *         libres choisi par niveaux.js).
 * Audio : RCA.evenement(nom, force) avec nom = lancer | rebond | plouf | record | mode | vague | feuille | souffle |
 *         sable | glace | pose | eruption (début d'un réveil du volcan) (+ cible | nenuphar | etoile | pierre par niveaux.js) ; RCA.ambiance(lieu, mode, meteo) (lieu = "lac" à Zeni, sinon la clé du lieu) ;
 *         RCA.stabilite(x) pendant le vol (x = 0..1). Sons, ambiance et musique : musique.js (rcMu), qui lit
 *         RICO.ciel().e (hauteur du soleil), RICO.pierre(), RICO.cam, RICO.rebonds() et RICO.volcan().
 */
const RC_NIVEAUX = [];
(() => {
  "use strict";
  const ID = "ricochets";
  // ---------- sauvegarde (stockage habituel de Calmos, clés rc:) ----------
  const SV = {
    records: ["rc:rec", { r: 0, d: 0, n: 0 }],
    reglages: ["rc:reg", { repli: 0, moment: "auto" }],
    inventaire: ["rc:inv", {}],
    niveaux: ["rc:niv", {}], // { idNiveau: étoiles 1..3 }
    journal: ["rc:jrn", []], // pierres trouvées : [{ t: type, n: nombre }]
    empilement: ["rc:emp", 0],
  };
  const sauve = {
    get: (k) => {
      const s = SV[k];
      if (!s) return null;
      const v = st.get(s[0], null);
      return v == null ? JSON.parse(JSON.stringify(s[1])) : v;
    },
    set: (k, v) => SV[k] && st.set(SV[k][0], v),
  };

  // ---------- écrans (un par mode) ----------
  const ICO = {
    libre:
      '<ellipse cx="6" cy="17.5" rx="3.6" ry="1.5"/><path d="M9.5 15.5q2.5-6 5.5 0q1.8-3.6 3.6 0q1-2 2 0"/>',
    niveaux: '<path d="M5 21V4M5 4h11l-2 3.5 2 3.5H5"/>',
    empilement:
      '<ellipse cx="12" cy="19" rx="7" ry="2.2"/><ellipse cx="12" cy="14.2" rx="5" ry="1.9"/><ellipse cx="12" cy="9.8" rx="3.4" ry="1.6"/><ellipse cx="12" cy="6.1" rx="2" ry="1.1"/>',
    cabane: '<path d="M3 11.5l9-7 9 7M6 9.8V20h12V9.8M10 20v-5h4v5"/>',
    auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    aube: '<path d="M3 18h18M6 14.5a6 6 0 0 1 12 0M12 4v3M4.6 8l2 1.6M19.4 8l-2 1.6"/>',
    jour: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    soir: '<path d="M3 18h18M7 14.5a5 5 0 0 1 10 0M12 11V5M9 8l3 3 3-3"/>',
    nuit: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    regles: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V5.5M9 8h7M9 12h5"/>',
    repli: '<path d="M6 15l6-6 6 6"/>',
    sac: '<path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/>',
    livre: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V5.5"/>',
    reglage:
      '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  };
  const ico = (k, c) =>
    `<svg class="${c || "rcIc"}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k] || ""}</svg>`;
  const bientot = (k, titre, txt) =>
    `<div class="rcCarte"><div class="rcCi">${ico(k, "rcCic")}</div><h2>${titre}</h2><p>${txt}</p><b class="rcBt">Bientôt</b><button class="rcRet" data-a="rcMode" data-v="libre">Revenir aux ricochets</button></div>`;
  const RC_ECRANS = {
    libre: {
      nom: "Ricochets",
      court: "Ricochets",
      ico: "libre",
      pret: 1,
      lancer: 1,
      cam: { yaw: 0, pitch: -0.105 },
    },
    niveaux: {
      nom: "Niveaux",
      court: "Niveaux",
      ico: "niveaux",
      cam: { yaw: -0.2, pitch: -0.06 },
      panneau: () => bientot("niveaux", "Niveaux", "Des défis au fil du lac, à ton rythme."),
    },
    empilement: {
      nom: "Empilement",
      court: "Empilement",
      ico: "empilement",
      cam: { yaw: -0.64, pitch: -0.2 },
      panneau: () => bientot("empilement", "Empilement", "Empile des galets sur le ponton, tout doucement."),
    },
    cabane: {
      nom: "Cabane",
      court: "Cabane",
      ico: "cabane",
      cam: { yaw: 0.9, pitch: -0.05 },
      panneau: () =>
        `<div class="rcCarte"><div class="rcCi">${ico("cabane", "rcCic")}</div><h2>La cabane</h2><ul class="rcLis">${[
          ["sac", "Inventaire"],
          ["livre", "Journal des pierres"],
          ["reglage", "Réglages"],
        ]
          .map(([k, n]) => `<li>${ico(k)}<span>${n}</span><em>Bientôt</em></li>`)
          .join(
            "",
          )}</ul><button class="rcRet" data-a="rcMode" data-v="libre">Revenir aux ricochets</button></div>`,
    },
  };
  const MODES = ["libre", "niveaux", "empilement", "cabane"];
  const accroches = {
    avantLancer: () => !0,
    rebond: () => {},
    finLancer: () => {},
    changerMode: () => {},
    image: () => {},
    surface: () => null,
    heurte: () => !1,
    deplace: () => {},
    prochainePierre: () => null,
    courant: () => null,
    ouvrir: () => {},
  };
  const lanceOk = () => {
    const l = (RC_ECRANS[etat.mode] || {}).lancer;
    return typeof l === "function" ? !!l() : !!l;
  };

  // ---------- pierres ----------
  const PIERRES = [
    { t: "dore", n: "Galet doré", col: [0.62, 0.47, 0.27] },
    { t: "ardoise", n: "Ardoise", col: [0.37, 0.39, 0.43] },
    { t: "vert", n: "Galet vert", col: [0.25, 0.32, 0.26] },
    { t: "granit", n: "Granit rose", col: [0.6, 0.44, 0.39] },
    { t: "quartz", n: "Quartz", col: [0.8, 0.78, 0.73] },
    { t: "basalte", n: "Basalte", col: [0.22, 0.22, 0.24] },
  ];
  const nouvellePierre = () => {
    const p = PIERRES[Math.floor(Math.random() * PIERRES.length)],
      k = 0.9 + Math.random() * 0.22;
    return {
      ...p,
      asp: (RC_PIERRES[p.t] || RC_PIERRES.galet).asp,
      rad: [0.066 * k, 0.021 * (0.9 + Math.random() * 0.25), 0.054 * k],
      graine: Math.random() * 50,
    };
  };
  // pierre d'un lieu (RC_PIERRES) : couleur, forme et petit effet
  const fairePierre = (t) => {
    const d = RC_PIERRES[t] || RC_PIERRES.galet,
      f = d.forme,
      k = 0.95 + Math.random() * 0.1;
    return {
      t,
      n: d.n,
      col: d.col,
      asp: d.asp || RC_PIERRES.galet.asp,
      effet: d.effet || {},
      rad: [0.066 * k * f[0], 0.021 * f[1], 0.054 * k * f[2]],
      graine: Math.random() * 50,
    };
  };

  // ---------- lieu ----------
  let LIEU = RC_LIEUX[0],
    GRAINE = null, // graine du décor peint (lieux « peint » : un décor stable par niveau)
    OBJ = 0, // shader avec les objets des niveaux
    FADE = 0;
  const JEU = { o: new Float32Array(48), s: new Float32Array(48), n: 0 };
  // pierres de l'Empilement (remplies par empilement.js, 8 vec4 par pierre, voir FSE dans rendu.js ; e s'agrandit au besoin)
  const PILE = { n: 0, e: new Float32Array(32 * 32) };
  const a_ = (k) => (LIEU.elements || []).includes(k);

  // ---------- état ----------
  const etat = { mode: "libre", repli: 0, lancers: 0, vol: !1, dernier: null };
  let R = null, // moteur de rendu
    CV = null,
    RAF = 0,
    ARR = [],
    IV = 0,
    T = 0, // temps du jeu (s)
    TP = 0, // dernier performance.now()
    W = 1,
    H = 1,
    DPR = 1,
    Q = 0.85, // qualité (part de la résolution)
    QF = null, // qualité forcée (tests)
    HF = null, // heure forcée (moment choisi ou tests)
    HV = null; // heure affichée pendant le passage doux d'un moment à l'autre
  const cam = {
    yaw: 0,
    pitch: -0.105,
    fov: 1,
    zoom: 0,
    pos: [0, 1.6, 0],
    m: new Float32Array(9),
    tan: 0.55,
  };
  let LIB = []; // libellules
  const P = {
    s: "main", // main | vol | glisse | coule | fini
    pierre: nouvellePierre(),
    p: [0, 0, 0],
    v: [0, 0, 0],
    tilt: 0,
    spin: 0,
    sp: 0,
    phi: 0,
    reb: 0,
    o: [0, 0],
    mouil: 0,
    tf: 0, // instant de la fin
    ta: 0, // arrivée de la nouvelle pierre en main
    g: null, // geste en cours
  };
  const ONDES = new Float32Array(64);
  let iOnde = 0;
  let SIM = 0; // lancer simulé (tests, niveaux sans fin) : ni ondes, ni sons, ni records
  // physique en pas fixes de 1/240 s, comme RICO.simuler (vérification des niveaux) : le même geste donne le même
  // lancer quelle que soit la vitesse d'affichage (30, 60 ou 120 images/s)
  const PAS = 1 / 240;
  let RESTE = 0;
  const onde = (x, z, a, dt) => {
    if (SIM) return;
    const i = iOnde++ % 16;
    ONDES.set([x, z, T + (dt || 0), a], i * 4);
  };
  const MAXP = 700,
    PB = new Float32Array(MAXP * 5),
    PARTS = [];
  let CRN = 0; // 1 pendant qu'on crée la couronne de la fin
  const goutte = (x, y, z, vx, vy, vz, s, a, vie) => {
    PARTS.length < MAXP && PARTS.push({ x, y, z, vx, vy, vz, s, a, vie, t: 0, c: CRN });
  };
  const BAT = new Float32Array(12),
    OIS = new Float32Array(16);
  const bateaux = [
    { az: -0.17, v: 0.0016, d: 170, s: 3.2 },
    { az: 0.13, v: -0.0011, d: 210, s: 2.8 },
    { az: 0.62, v: 0.0009, d: 150, s: 3.6 },
  ];
  let oiseaux = [],
    oisT = 4,
    FEU = [], // feuilles qui tombent (météo « feuilles »)
    FLO = []; // flocons (météo « neige »)
  // une feuille qui tombe devant la caméra, hors du cadre au départ ; h = teinte (0 rouge … 1 jaune)
  const feuille = (haut) => {
    const m = cam.m,
      d = 3 + Math.random() * 20,
      l = (Math.random() - 0.5) * (0.4 + d * 0.9);
    return {
      p: [
        cam.pos[0] + m[6] * d + m[0] * l,
        haut ? 9 + Math.random() * 5 : 0.6 + Math.random() * 9,
        cam.pos[2] + m[8] * d + m[2] * l,
      ],
      vy: -(0.45 + Math.random() * 0.4),
      ph: Math.random() * 6.28,
      h: Math.random() * 0.98,
      t: 0,
      eau: 0,
    };
  };
  // un flocon autour de la caméra (2 à 26 m devant), en haut au départ, sauf au tout début
  const flocon = (haut) => {
    const m = cam.m,
      d = 1.5 + Math.pow(Math.random(), 0.7) * 24,
      l = (Math.random() - 0.5) * (0.6 + d * 1.3);
    return {
      p: [
        cam.pos[0] + m[6] * d + m[0] * l,
        haut ? cam.pos[1] + 5 + Math.random() * 4 : Math.random() * 9,
        cam.pos[2] + m[8] * d + m[2] * l,
      ],
      vy: -(0.45 + Math.random() * 0.45),
      ph: Math.random() * 6.28,
      s: 0.014 + Math.random() * 0.022,
      a: 0.55 + Math.random() * 0.4,
    };
  };
  const calme = () => {
    try {
      return !!(window.CALM && CALM()) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return !1;
    }
  };

  // ---------- ciel selon l'heure réelle ----------
  const K = [
    // e (degrés) : zénith, horizon, soleil, ambiance, brume, eau profonde, fond du lac
    [
      -12,
      [0.03, 0.05, 0.13],
      [0.1, 0.14, 0.25],
      [0.62, 0.7, 0.88],
      [0.13, 0.16, 0.25],
      [0.1, 0.13, 0.22],
      [0.015, 0.035, 0.07],
      [0.09, 0.1, 0.12],
    ],
    [
      -4,
      [0.1, 0.14, 0.32],
      [0.6, 0.4, 0.43],
      [0.95, 0.5, 0.35],
      [0.2, 0.19, 0.27],
      [0.45, 0.36, 0.42],
      [0.04, 0.08, 0.13],
      [0.2, 0.18, 0.18],
    ],
    [
      3,
      [0.25, 0.38, 0.66],
      [1.0, 0.68, 0.44],
      [1.35, 0.78, 0.42],
      [0.36, 0.33, 0.37],
      [0.86, 0.68, 0.56],
      [0.05, 0.13, 0.19],
      [0.4, 0.33, 0.25],
    ],
    [
      15,
      [0.14, 0.36, 0.76],
      [0.64, 0.76, 0.9],
      [1.25, 1.12, 0.95],
      [0.42, 0.48, 0.58],
      [0.66, 0.75, 0.85],
      [0.03, 0.14, 0.24],
      [0.45, 0.39, 0.3],
    ],
    [
      55,
      [0.1, 0.3, 0.72],
      [0.56, 0.72, 0.9],
      [1.35, 1.28, 1.15],
      [0.45, 0.52, 0.63],
      [0.62, 0.72, 0.86],
      [0.03, 0.15, 0.27],
      [0.48, 0.42, 0.32],
    ],
  ];
  const lerp = (a, b, t) => a + (b - a) * t,
    lv = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)),
    sat = (x) => Math.max(0, Math.min(1, x)),
    lisse = (a, b, x) => {
      const t = sat((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
  const CIEL = {};
  let cielT = -99;
  const MOMENTS = {
      auto: [null, "Heure réelle"],
      aube: [6.9, "Aube"],
      jour: [15.6, "Jour"],
      soir: [18.3, "Soir"],
      nuit: [22.6, "Nuit"],
    },
    ORDRE_M = ["auto", "aube", "jour", "soir", "nuit"];
  const heureReelle = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  };
  let passage = null;
  function versHeure(h) {
    const de = HV != null ? HV : HF != null ? HF : heureReelle(),
      vers = h != null ? h : heureReelle();
    passage = { de, d: (vers - de + 24) % 24, t: 0, fin: h };
  }
  function calculerCiel() {
    const d = new Date(),
      h = (HV != null ? HV : HF != null ? HF : heureReelle()) % 24,
      e = 55 * Math.sin((Math.PI * (h - 6.5)) / 12),
      az = ((((h - 6.5) / 12) % 2) - 0.5) * 0.55;
    let i = 0;
    while (i < K.length - 2 && e > K[i + 1][0]) i++;
    const a = K[i],
      b = K[i + 1],
      t = sat((e - a[0]) / (b[0] - a[0]));
    const nuit = lisse(-3, -10, e),
      er = (Math.max(e, -6) * Math.PI) / 180;
    let sun = [Math.sin(az) * Math.cos(er), Math.sin(er), Math.cos(az) * Math.cos(er)];
    // la nuit, la lune éclaire le lac (en face, assez haute)
    if (nuit > 0.5) sun = [Math.sin(0.22) * Math.cos(0.3), Math.sin(0.3), Math.cos(0.22) * Math.cos(0.3)];
    const jour = Math.floor(d.getTime() / 864e5);
    Object.assign(CIEL, {
      zen: lv(a[1], b[1], t),
      hor: lv(a[2], b[2], t),
      sunC: lv(a[3], b[3], t).map((x) => x * (nuit > 0.5 ? 0.8 : 1) * (e < -3 && nuit <= 0.5 ? 0.35 : 1)),
      amb: lv(a[4], b[4], t),
      fog: lv(a[5], b[5], t),
      deep: lv(a[6], b[6], t),
      bot: lv(a[7], b[7], t),
      sun,
      nuit,
      astre: nuit > 0.5 ? 1 : 0,
      nuage: 0.25 + 0.4 * ((((Math.sin(jour * 12.9898) * 43758.5453) % 1) + 1) % 1),
      expo: 1 + nuit * 0.35,
      e,
      lieu: e < -6 ? "nuit" : e < 4 ? (h < 12 ? "aube" : "crepuscule") : "jour",
    });
    cielT = T;
  }

  // ---------- caméra ----------
  function majCam(dt) {
    const E = RC_ECRANS[etat.mode] || RC_ECRANS.libre;
    let ty = E.cam.yaw,
      tp = E.cam.pitch,
      tz = 0;
    // en vol, la caméra accompagne un peu la pierre (et serre le cadre quand elle file au loin)
    if (etat.mode === "libre" && (P.s === "vol" || P.s === "glisse" || P.s === "coule")) {
      const dz = Math.max(1, P.p[2]);
      ty += Math.atan2(P.p[0], dz) * 0.45;
      tz = lisse(8, 45, dz);
    }
    const k = 1 - Math.exp(-dt * 2.2);
    cam.yaw += (ty - cam.yaw) * k;
    cam.pitch += (tp - cam.pitch) * k;
    cam.zoom += (tz - cam.zoom) * (1 - Math.exp(-dt * 1.2));
    const fov = ((W / H < 1 ? 58 : 44) - 14 * cam.zoom) * (Math.PI / 180);
    cam.tan = Math.tan(fov / 2);
    matCam();
  }
  // matrice de la caméra (droite, haut, avant) d'après yaw et pitch
  function matCam() {
    const cy = Math.cos(cam.yaw),
      sy = Math.sin(cam.yaw),
      cp = Math.cos(cam.pitch),
      sp = Math.sin(cam.pitch);
    const f = [sy * cp, sp, cy * cp],
      r = [cy, 0, -sy],
      u = [-sp * sy, cp, -sp * cy];
    cam.m.set([...r, ...u, ...f]);
  }
  // point du monde → écran (px CSS)
  function ecran(p) {
    const m = cam.m,
      d = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
    const x = d[0] * m[0] + d[1] * m[1] + d[2] * m[2],
      y = d[0] * m[3] + d[1] * m[4] + d[2] * m[5],
      z = d[0] * m[6] + d[1] * m[7] + d[2] * m[8];
    if (z < 0.05) return null;
    return [W / 2 + (x / (z * cam.tan)) * (H / 2), H / 2 - (y / (z * cam.tan)) * (H / 2)];
  }
  const horizonY = () => H / 2 - (Math.tan(-cam.pitch) / cam.tan) * (H / 2);
  // la pierre en main : en bas à droite du cadre, dans le repère de la caméra
  function mainMonde(ox, oy) {
    const m = cam.m,
      pay = W / H > 1,
      l = [(pay ? 0.24 : 0.13) + (ox || 0), (pay ? -0.24 : -0.4) + (oy || 0), pay ? 1.15 : 1.05];
    return [0, 1, 2].map((i) => cam.pos[i] + m[i] * l[0] + m[3 + i] * l[1] + m[6 + i] * l[2]);
  }

  // ---------- physique ----------
  const GR = 9.81,
    DEG = Math.PI / 180;
  function lancer(l) {
    if (P.s !== "main" || !lanceOk() || FADE) return !1;
    if (accroches.avantLancer(l) === !1) return !1;
    const p = mainMonde(),
      ch = Math.cos(l.elev),
      ef = P.pierre.effet || {},
      vit = l.vitesse * (1 + 0.1 * (ef.lourd || 0)) * (LIEU.puissance || 1);
    P.p = p;
    P.v = [Math.sin(l.cap) * ch * vit, Math.sin(l.elev) * vit, Math.cos(l.cap) * ch * vit];
    P.flotte0 = 0;
    P.heurt = 0;
    P.sol = null;
    P.pose = 0;
    P.sp = sat(l.sp);
    P.spin = 12 + 34 * P.sp;
    P.tilt = l.tilt;
    P.phi = 0;
    P.mauvais = 0;
    P.reb = 0;
    P.o = [p[0], p[2]];
    P.mouil = 0;
    P.s = "vol";
    P.tl = T;
    P.g = null;
    etat.vol = !0;
    if (SIM) return !0;
    etat.lancers++;
    const r = sauve.get("records");
    r.n = (r.n || 0) + 1;
    sauve.set("records", r);
    try {
      RCA.evenement("lancer", sat(l.vitesse / 22));
    } catch (e) {}
    aide();
    hud(1);
    return !0;
  }
  // geste → lancer : vitesse = puissance, sens = direction, hauteur du lâcher = angle (bas et rasant = idéal)
  // Points du doigt avec l'heure de l'événement (pas celle où on le traite) et tous les points intermédiaires
  // (getCoalescedEvents) : une image lente ne fausse plus la vitesse. Vitesse et direction = droite ajustée sur
  // 90 ms (moindres carrés), sur le moment le plus rapide des 220 dernières ms : le coup de poignet compte, pas le
  // doigt qui ralentit ou tourne juste avant de lâcher. Aucun hasard : le même geste donne le même lancer.
  const pente = (L, j, k) => {
    let mt = 0, mx = 0, my = 0;
    for (let i = j; i <= k; i++) ((mt += L[i].t), (mx += L[i].x), (my += L[i].y));
    const n = k - j + 1;
    ((mt /= n), (mx /= n), (my /= n));
    let tt = 0, tx = 0, ty = 0;
    for (let i = j; i <= k; i++) {
      const d = L[i].t - mt;
      ((tt += d * d), (tx += d * (L[i].x - mx)), (ty += d * (L[i].y - my)));
    }
    return tt > 0 ? [(tx / tt) * 1000, (ty / tt) * 1000] : null;
  };
  function vitesseGeste(L) {
    const fin = L[L.length - 1];
    let best = null;
    for (let k = L.length - 1; k > 0 && fin.t - L[k].t <= 220; k--) {
      let j = k;
      while (j > 0 && L[k].t - L[j - 1].t <= 90) j--;
      if (L[k].t - L[j].t < 30) continue;
      const v = pente(L, j, k);
      if (v && (!best || v[0] * v[0] + v[1] * v[1] > best[0] * best[0] + best[1] * best[1])) best = v;
    }
    if (best) return best;
    // trop peu de points (geste très court) : deux points, comme avant
    let i = L.length - 1;
    while (i > 0 && fin.t - L[i - 1].t < 110) i--;
    const a = L[Math.max(0, i - 1)],
      dt = Math.max(16, fin.t - a.t) / 1000;
    return [(fin.x - a.x) / dt, (fin.y - a.y) / dt];
  }
  function geste(G) {
    const L = G.pts,
      fin = L[L.length - 1];
    if (L.length < 2 || fin.y - L[0].y > -22) return null; // pas assez vers le lac : la pierre reste en main
    const [vx, vy] = vitesseGeste(L);
    if (vy > -120) return null;
    // droiture : chemin mesuré sur des points espacés d'au moins 8 px (les petits tremblements ne comptent pas)
    let chemin = 0,
      q = L[0];
    for (let k = 1; k < L.length; k++) {
      const d = Math.hypot(L[k].x - q.x, L[k].y - q.y);
      if (d >= 8 || k === L.length - 1) ((chemin += d), (q = L[k]));
    }
    const tot = Math.hypot(fin.x - L[0].x, fin.y - L[0].y),
      droit = sat(tot / Math.max(1, chemin)),
      vn = Math.hypot(vx, vy) / H,
      // vn = moment le plus rapide du geste (plus haut que l'ancienne moyenne de fin de geste) : échelle recalée pour
      // garder la même force qu'avant pour un geste ordinaire
      pw = sat((vn - 0.5) / 4.8),
      hY = horizonY(),
      h = (fin.y - hY) / Math.max(40, H - hY);
    return {
      vitesse: 6 + 16 * Math.pow(pw, 0.9),
      elev: Math.max(-2, Math.min(38, (0.55 - h) * 46)) * DEG,
      cap: Math.max(-0.42, Math.min(0.42, Math.atan2(vx, -vy) * 0.55)) + cam.yaw,
      sp: pw * (0.35 + 0.65 * droit * droit),
      tilt: (3 + (1 - droit) * 9) * DEG,
    };
  }
  // ligne de la berge et rive d'en face : mêmes formules que le shader (données du lieu)
  const rive = (x) => {
    const f = LIEU.rive.forme,
      c = (x - f[9]) / f[10];
    return (
      f[0] +
      f[1] * Math.sin(x * f[2] + f[3]) +
      f[4] * Math.sin(x * f[5] + f[6]) +
      f[7] * x * x +
      f[8] * Math.exp(-c * c)
    );
  };
  const rivLoin = (az) => {
    // rivière : la berge d'en face est droite (z = d) ; comme rivLoin() du shader
    if (LIEU.decor === "riviere") return LIEU.rive.d[0] / Math.max(Math.cos(az), 0.1);
    const d = LIEU.rive.d[0] + LIEU.rive.d[1] * RCRendu.bruit((az / (2 * Math.PI)) * 2, 0.31, 0),
      F = LIEU.falaise;
    if (!F) return d;
    // falaises (crique, fjord) : paroi la plus proche possible (plan moyen moins le relief), comme falT() du shader
    const sn = Math.abs(Math.sin(az)),
      c = Math.cos(az),
      den = sn - F[1] * c,
      r = den > 1e-4 ? (F[0] - F[5] * 1.13 - F[6]) / den : Infinity;
    return r * c < F[2] ? Math.min(d, r) : d;
  };
  // houle d'une éruption : des crêtes parallèles qui arrivent du large vers la plage (comme eau() du shader)
  const houle = (x, z) =>
    !SIM &&
    LIEU.decor === "volcan" &&
    ERU > 0.4 &&
    z > 3 &&
    Math.sin(z * 0.55 + T * 1.6 + 0.25 * Math.sin(x * 0.21 + T * 0.3)) > 0.5;
  // lac gelé : au loin, le lac est pris par la glace (même limite que DECOR_GIVRE dans rendu.js)
  const glaceLoin = (x, z) => {
    const az = Math.atan2(x, z);
    return Math.hypot(x, z) > rivLoin(az) - 118 + 14 * Math.sin(az * 3.1 + 1) + 7 * Math.sin(az * 7.3 + 2);
  };
  const surfDecor = (x, z) =>
    LIEU.decor === "givre" && glaceLoin(x, z) ? "glace" : houle(x, z) ? "vague" : null;
  const surf = (x, z) => accroches.surface(x, z) || surfDecor(x, z);
  const courantEn = (x, z) => accroches.courant(x, z) || LIEU.courant || null;
  function impact() {
    if (P.p[2] < rive(P.p[0])) return ((P.v = [0, 0, 0]), (P.p[1] = 0.02), finir());
    const sf = surf(P.p[0], P.p[2]),
      cu = courantEn(P.p[0], P.p[2]);
    if (sf === "nenuphar") return relance();
    if (sf === "feuille") return relance(0.72);
    if (sf === "sable" || sf === "glace") return surSol(sf);
    // le courant dévie un peu la pierre à chaque contact (il change sa direction, sans lui donner d'élan)
    if (cu) {
      const h0 = Math.hypot(P.v[0], P.v[2]);
      P.v[0] += cu[0] * 1.35;
      P.v[2] += cu[1] * 1.35;
      const h1 = Math.hypot(P.v[0], P.v[2]);
      if (h1 > h0 && h1) ((P.v[0] *= h0 / h1), (P.v[2] *= h0 / h1));
    }
    const v = P.v,
      ef = P.pierre.effet || {},
      plat = ef.plat || 0,
      vh = Math.hypot(v[0], v[2]),
      beta = Math.atan2(-v[1], vh) / DEG,
      alpha = P.tilt / DEG + beta,
      q = Math.exp(-Math.pow((alpha - 20) / (12 * (1 + 0.5 * plat)), 2)),
      vmin = 2.2 + 2.2 * (1 - q),
      force = sat(Math.hypot(vh * 0.25, v[1]) / 5);
    P.mouil = 1;
    // contact raide (lancer doux, ou lâché un peu haut) : un petit rebond qui freine fort au lieu de couler d'un coup
    // (avant : 0 rebond sous ~9 m/s, puis 5 ou 6 juste au-dessus) ; un lancer vraiment mauvais (très raide) ne fait
    // que ce rebond-là, puis coule au contact suivant
    const raide = sat(Math.max(beta - 24, alpha - 30) / 14);
    if (P.mauvais || beta > 40 || alpha > 48 || vh < vmin) {
      // une vaguelette soulève encore une pierre qui arrive assez vite et pas trop raide
      if (sf === "vague" && vh > 1.6 && beta < 30) return soulever(force);
      if (sf === "souffle" && vh > 1 && beta < 45) return soulever(force, "souffle");
      // la pierre ne rebondit plus : elle glisse un peu si elle arrive à plat, puis coule
      if (beta < 12 && vh > 1) return ((P.s = "glisse"), (P.p[1] = 0.004), (P.v[1] = 0), (P.gt = 0));
      return couler(force);
    }
    P.reb++;
    raide > 0.6 && (P.mauvais = 1);
    const sp = P.sp,
      nvh =
        vh *
        (1 - (0.1 + 0.18 * (1 - q) + 0.06 * (1 - sp)) * (1 - 0.35 * plat) * (1 - 0.15 * (ef.lourd || 0))) *
        (1 - 0.75 * raide),
      k = nvh / vh;
    P.v = [v[0] * k, vh * (0.085 + 0.1 * q) * (0.75 + 0.25 * sp), v[2] * k];
    P.p[1] = 0.001;
    // une pierre qui tourne peu vacille (précession, sans hasard : le même geste donne le même lancer)
    P.tilt = Math.max(-5, Math.min(40, P.tilt / DEG + (1 - sp) * Math.sin(P.reb * 2.39 + P.phi) * 3 + 1)) * DEG;
    P.sp *= 0.94;
    P.spin *= 0.95;
    if (sf === "vague") ((P.v[1] += 0.75), (P.tilt = Math.min(P.tilt, 14 * DEG)));
    if (sf === "souffle") ((P.v[1] += 1.1), (P.tilt = Math.min(P.tilt, 12 * DEG)));
    onde(P.p[0], P.p[2], 0.25 + 0.75 * force);
    eclabousse(P.p, v, force, 0);
    try {
      RCA.evenement("rebond", force);
    } catch (e) {}
    accroches.rebond({
      n: P.reb,
      x: P.p[0],
      z: P.p[2],
      force,
      qualite: q,
      surface: sf || undefined,
    });
  }
  // une vaguelette soulève la pierre : un petit rebond de plus, même si elle allait couler
  // (nom = "souffle" : le souffle chaud d'une fumerolle, un peu plus fort)
  function soulever(force, nom) {
    const v = P.v,
      so = nom === "souffle";
    P.reb++;
    P.v = [
      v[0] * (so ? 0.95 : 0.9),
      (so ? 1.7 : 1.15) + Math.hypot(v[0], v[2]) * 0.05,
      v[2] * (so ? 0.95 : 0.9),
    ];
    P.p[1] = 0.002;
    P.tilt = 8 * DEG;
    P.mouil = 1;
    onde(P.p[0], P.p[2], 0.45);
    eclabousse(P.p, v, 0.3, 0);
    try {
      RCA.evenement(nom || "vague", 0.5);
    } catch (e) {}
    accroches.rebond({
      n: P.reb,
      x: P.p[0],
      z: P.p[2],
      force: Math.max(0.3, force),
      qualite: 0.8,
      surface: nom || "vague",
    });
  }
  // un nénuphar relance la pierre : rebond haut et sans perte, la pierre se redresse
  // une grande feuille (f < 1) relance moins fort et freine un peu
  function relance(f) {
    const v = P.v,
      vh = Math.max(Math.hypot(v[0], v[2]), f ? 4 * f : 4),
      k = (vh * (f ? 0.93 : 0.98)) / (Math.hypot(v[0], v[2]) || 1);
    P.reb++;
    P.v = [v[0] * k || 0, f ? Math.max(1.9 * f, vh * 0.2 * f) : Math.max(1.9, vh * 0.2), v[2] * k || vh];
    P.p[1] = 0.04;
    P.tilt = 6 * DEG;
    P.mauvais = 0;
    P.sp = Math.max(P.sp, 0.6);
    P.mouil = 1;
    onde(P.p[0], P.p[2], 0.6);
    eclabousse(P.p, v, 0.35, 0);
    try {
      RCA.evenement(f ? "feuille" : "nenuphar", 0.7);
    } catch (e) {}
    accroches.rebond({
      n: P.reb,
      x: P.p[0],
      z: P.p[2],
      force: 0.6,
      qualite: 1,
      surface: f ? "feuille" : "nenuphar",
    });
  }
  // la pierre touche un sol dur au ras de l'eau : îlot de sable ou plaque de glace
  function surSol(sf) {
    const v = P.v,
      vh = Math.hypot(v[0], v[2]),
      beta = Math.atan2(-v[1], vh) / DEG,
      force = sat(Math.hypot(vh * 0.25, v[1]) / 5),
      bond = (k, vy) => {
        P.reb++;
        P.v = [v[0] * k, vy, v[2] * k];
        P.p[1] = 0.02;
        P.tilt = 8 * DEG;
        poussiere(sf, force);
        try {
          RCA.evenement(sf, force);
        } catch (e) {}
        accroches.rebond({
          n: P.reb,
          x: P.p[0],
          z: P.p[2],
          force,
          qualite: 0.7,
          surface: sf,
        });
      };
    P.mouil = sf === "glace" ? 0.25 : 1;
    if (sf === "sable") {
      // sable mouillé : elle ricoche si elle arrive vite et à plat, sinon elle glisse et s'y pose
      if (vh > 5 && beta < 20) return bond(0.72, 0.45 + vh * 0.06);
    } else if (beta > 28 && vh > 2) return bond(0.8, Math.min(3, -v[1] * 0.35));
    P.s = "glisse";
    P.sol = sf;
    P.p[1] = 0.02;
    P.v[1] = 0;
    P.gt = 0;
    poussiere(sf, force * 0.6);
    try {
      RCA.evenement(sf, force * 0.6);
    } catch (e) {}
  }
  // petite poussière de sable ou de givre (gouttes claires)
  function poussiere(sf, f) {
    for (let i = 0; i < 6 + 10 * f; i++) {
      const a = Math.random() * 6.283;
      goutte(
        P.p[0],
        0.02,
        P.p[2],
        Math.cos(a) * 0.5,
        0.4 + Math.random() * 0.8,
        Math.sin(a) * 0.5,
        0.006 + Math.random() * 0.008,
        sf === "glace" ? 0.7 : 0.5,
        0.8,
      );
    }
  }
  // la pierre s'arrête sur le sable ou la glace : elle reste posée (visible) jusqu'à la pierre suivante
  function poser() {
    P.v = [0, 0, 0];
    P.pose = 1;
    try {
      RCA.evenement("pose", 0.4);
    } catch (e) {}
    finir();
  }
  function couler(force) {
    const fl = (P.pierre.effet || {}).flotte || 0;
    if (fl && !P.flotte0 && P.s !== "coule") {
      // pierre légère : elle reste un instant à la surface, puis coule
      P.flotte0 = 1;
      P.s = "flotte";
      P.ft = T;
      P.p[1] = 0.004;
      P.v = [P.v[0] * 0.35, 0, P.v[2] * 0.35];
      onde(P.p[0], P.p[2], 0.5);
      eclabousse(P.p, P.v, 0.3, 0);
      return;
    }
    P.s = "coule";
    P.v = [P.v[0] * 0.15, -0.5, P.v[2] * 0.15];
    onde(P.p[0], P.p[2], 1.1);
    onde(P.p[0], P.p[2], 0.45, 0.35);
    eclabousse(P.p, P.v, Math.max(0.55, force), 1);
    try {
      RCA.evenement("plouf", force);
    } catch (e) {}
  }
  function eclabousse(p, v, f, couronne) {
    const vh = Math.hypot(v[0], v[2]) || 1,
      dx = v[0] / vh,
      dz = v[2] / vh;
    const n = Math.round(10 + 26 * f);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        r = 0.3 + Math.random() * 1.2;
      goutte(
        p[0],
        0.01,
        p[2],
        Math.cos(a) * r * 0.7 + dx * vh * 0.12,
        0.8 + Math.random() * 2.2 * (0.4 + f),
        Math.sin(a) * r * 0.7 + dz * vh * 0.12,
        0.008 + Math.random() * 0.016,
        0.85,
        1.4,
      );
    }
    if (!couronne) return;
    // couronne d'eau et petit jet central, comme une vraie éclaboussure
    CRN = 1;
    for (let i = 0; i < 90; i++) {
      const a = (i / 44) * Math.PI * 2 + Math.random() * 0.1,
        r = 0.6 + Math.random() * 0.5;
      goutte(
        p[0] + Math.cos(a) * 0.06,
        0.01,
        p[2] + Math.sin(a) * 0.06,
        Math.cos(a) * r,
        1.4 + Math.random() * 1.6,
        Math.sin(a) * r,
        0.03 + Math.random() * 0.03,
        0.55,
        1,
      );
    }
    for (let i = 0; i < 16; i++)
      goutte(
        p[0] + (Math.random() - 0.5) * 0.03,
        0.02,
        p[2] + (Math.random() - 0.5) * 0.03,
        (Math.random() - 0.5) * 0.35,
        2.4 + Math.random() * 1.8,
        (Math.random() - 0.5) * 0.35,
        0.014 + Math.random() * 0.016,
        0.9,
        1.6,
      );
    CRN = 0;
  }
  function physique(dt) {
    const v = P.v,
      p = P.p;
    const a = P.s === "vol" || P.s === "glisse" ? [p[0], p[1], p[2]] : null;
    if (P.s === "vol") {
      v[1] -= GR * dt;
      p[0] += v[0] * dt;
      p[1] += v[1] * dt;
      p[2] += v[2] * dt;
      P.phi += P.spin * dt;
      if (accroches.heurte(p)) return heurt();
      if (p[1] <= 0.012 && v[1] < 0) impact();
      try {
        RCA.stabilite(P.sp);
      } catch (e) {}
    } else if (P.s === "glisse") {
      // sur la glace, elle file loin ; sur le sable, elle s'arrête vite
      const vh = Math.hypot(v[0], v[2]),
        fr = P.sol === "glace" ? 0.55 : P.sol === "sable" ? 11 : 9,
        nv = Math.max(0, vh - fr * (1 - 0.25 * ((P.pierre.effet || {}).lourd || 0)) * dt),
        k = vh ? nv / vh : 0;
      v[0] *= k;
      v[2] *= k;
      const cu = P.sol ? null : courantEn(p[0], p[2]);
      if (cu) ((v[0] += cu[0] * dt * 2.5), (v[2] += cu[1] * dt * 2.5));
      p[0] += v[0] * dt;
      p[2] += v[2] * dt;
      P.phi += P.spin * dt * (P.sol === "glace" ? 0.8 : 0.5);
      P.gt = (P.gt || 0) + dt;
      if (P.gt > 0.1) ((P.gt = 0), P.sol || onde(p[0], p[2], 0.25));
      if (accroches.heurte(p)) return heurt();
      if (P.sol) {
        if (surf(p[0], p[2]) !== P.sol) {
          // elle quitte l'îlot ou la plaque : encore vite, elle repart au ras de l'eau ; sinon elle coule
          P.sol = null;
          if (nv > 2.6) ((P.s = "vol"), (P.v[1] = 0.35), (P.p[1] = 0.03), (P.tilt = 6 * DEG));
          else couler(0.35);
        } else if (nv < 0.35) poser();
      } else if (nv < 0.7) couler(0.4);
    } else if (P.s === "flotte") {
      const cu = courantEn(p[0], p[2]);
      if (cu) ((p[0] += cu[0] * dt), (p[2] += cu[1] * dt));
      p[0] += v[0] * dt;
      p[2] += v[2] * dt;
      v[0] *= 1 - dt * 1.2;
      v[2] *= 1 - dt * 1.2;
      p[1] = 0.004 + 0.006 * Math.sin((T - P.ft) * 5);
      P.phi += dt * 0.6;
      if (T - P.ft > 1.7 * ((P.pierre.effet || {}).flotte || 0)) couler(0.25);
    } else if (P.s === "coule") {
      p[0] += v[0] * dt;
      p[2] += v[2] * dt;
      p[1] += v[1] * dt;
      v[0] *= 1 - dt * 3;
      v[2] *= 1 - dt * 3;
      if (p[1] < -0.2) finir();
    }
    if (a) accroches.deplace(a, p);
    if (
      (P.s === "vol" || P.s === "glisse") &&
      (Math.hypot(p[0], p[2]) > 160 ||
        T - P.tl > 40 ||
        Math.hypot(p[0], p[2]) > rivLoin(Math.atan2(p[0], p[2])) - 1.5)
    )
      couler(0.3);
  }
  // la pierre touche un rocher : elle retombe et coule à son pied
  function heurt() {
    P.heurt = 1;
    P.v = [-P.v[0] * 0.08, 0, -P.v[2] * 0.08];
    P.p[1] = Math.min(P.p[1], 0.05);
    P.flotte0 = 1;
    couler(0.5);
  }
  function finir() {
    P.s = "fini";
    P.tf = T;
    P.fin = [P.p[0], P.p[2]];
    etat.vol = !1;
    const d = Math.round(Math.hypot(P.p[0] - P.o[0], P.p[2] - P.o[1])),
      res = {
        rebonds: P.reb,
        distance: d,
        pierre: P.pierre.t,
        heurt: !!P.heurt,
      };
    etat.dernier = res;
    if (SIM) return accroches.finLancer(res);
    const r = sauve.get("records"),
      prem = (r.n || 0) <= 1 || etat.mode !== "libre",
      nr = P.reb > (r.r || 0),
      nd = d > (r.d || 0) && P.reb > 0;
    nr && (r.r = P.reb);
    nd && (r.d = d);
    (nr || nd) && sauve.set("records", r);
    if (!prem && (nr || nd)) {
      toast(
        nr
          ? `Nouveau record : <b>${P.reb}</b> rebond${P.reb > 1 ? "s" : ""}`
          : `Nouveau record : <b>${d} m</b>`,
      );
      try {
        RCA.evenement("record", 1);
      } catch (e) {}
    }
    hud(1);
    accroches.finLancer(res);
  }

  // ---------- gouttes, ambiance ----------
  function animer(dt) {
    for (let i = PARTS.length - 1; i >= 0; i--) {
      const g = PARTS[i];
      g.t += dt;
      g.vy -= GR * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      if (g.y < 0 || g.t > g.vie) PARTS.splice(i, 1);
    }
    let n = 0;
    for (const g of PARTS) {
      const o = n * 5,
        d = Math.hypot(g.x - cam.pos[0], g.z - cam.pos[2]);
      PB[o] = g.x;
      PB[o + 1] = g.y;
      PB[o + 2] = g.z;
      PB[o + 3] = g.s * (1 + Math.max(0, d - 4) * (g.c ? 0.09 : 0.05));
      PB[o + 4] = g.a * (1 - g.t / g.vie);
      n++;
    }
    const fige = calme();
    bateaux.forEach((b, i) => {
      fige || (b.az += b.v * dt * 0.2);
      BAT.set([b.az, b.d, b.s, a_("bateaux") ? 1 : 0], i * 4);
    });
    // libellules : elles volettent au ras de l'eau, s'arrêtent, repartent d'un coup
    if (a_("libellules") && !fige && n < MAXP - 4) {
      while (LIB.length < 3)
        LIB.push({
          p: [(Math.random() - 0.5) * 8, 0.6, 6 + Math.random() * 8],
          c: null,
          t: 0,
          v: [0, 0, 0],
        });
      for (const l of LIB) {
        l.t -= dt;
        if (l.t <= 0 || !l.c)
          ((l.c = [(Math.random() - 0.5) * 9, 0.25 + Math.random() * 0.9, rive(0) + 2 + Math.random() * 10]),
            (l.t = 1.5 + Math.random() * 3.5));
        for (let i = 0; i < 3; i++) {
          l.v[i] += ((l.c[i] - l.p[i]) * 3.2 - l.v[i] * 2.6) * dt;
          l.p[i] += l.v[i] * dt;
        }
        const o = n * 5;
        PB.set([l.p[0], l.p[1] + Math.sin(T * 9 + l.c[0]) * 0.01, l.p[2], 0.09, -0.9], o);
        n++;
      }
    } else LIB.length = 0;
    if (LIEU.meteo === "feuilles" && !fige && n < MAXP - 20) {
      while (FEU.length < 8) FEU.push(feuille(FEU.length > 0));
      for (let i = 0; i < FEU.length; i++) {
        const f = FEU[i];
        f.t += dt;
        if (f.eau) {
          // posée sur l'eau : elle dérive un peu, puis une autre tombe
          f.eau += dt;
          f.p[0] += 0.03 * dt;
          if (f.eau > 6) FEU[i] = feuille(1);
        } else {
          f.p[0] += (Math.sin(f.t * 1.3 + f.ph) * 0.7 + 0.25) * dt;
          f.p[2] += Math.cos(f.t * 0.9 + f.ph) * 0.35 * dt;
          f.p[1] += f.vy * (0.8 + 0.4 * Math.sin(f.t * 2.1 + f.ph)) * dt;
          if (f.p[1] <= 0.012) ((f.p[1] = 0.006), (f.eau = dt));
        }
        // trop loin derrière la caméra ou hors du lac : une autre la remplace
        const dz = (f.p[0] - cam.pos[0]) * cam.m[6] + (f.p[2] - cam.pos[2]) * cam.m[8];
        if (dz < 0.5 || dz > 40) FEU[i] = feuille(1);
        PB.set([f.p[0], f.p[1], f.p[2], 0.15, -2 - f.h], n * 5);
        n++;
      }
    } else FEU.length = 0;
    // neige : des flocons qui tombent doucement autour de la caméra, ballottés par l'air
    if (LIEU.meteo === "neige" && !fige && n < MAXP - 170) {
      while (FLO.length < 150) FLO.push(flocon(0));
      const m = cam.m;
      for (let i = 0; i < FLO.length; i++) {
        const f = FLO[i];
        f.ph += dt;
        f.p[0] += (Math.sin(f.ph * 0.8 + i) * 0.25 + 0.12) * dt;
        f.p[2] += Math.cos(f.ph * 0.6 + i * 1.7) * 0.15 * dt;
        f.p[1] += f.vy * dt;
        const dz = (f.p[0] - cam.pos[0]) * m[6] + (f.p[2] - cam.pos[2]) * m[8];
        if (f.p[1] < 0 || dz < 0.4 || dz > 30) FLO[i] = flocon(1);
        PB.set([f.p[0], f.p[1], f.p[2], f.s, -4 - f.a], n * 5);
        n++;
      }
    } else FLO.length = 0;
    if (!fige) {
      oisT -= dt;
      if (oisT < 0 && oiseaux.length < 3) {
        oisT = 14 + Math.random() * 26;
        const dir = Math.random() < 0.5 ? 1 : -1,
          az = cam.yaw - dir * 0.7,
          el = 0.1 + Math.random() * 0.14;
        for (let k = 0; k < 1 + Math.floor(Math.random() * 2) && oiseaux.length < 4; k++)
          oiseaux.push({
            az: az - dir * k * 0.03,
            el: el + k * 0.012,
            v: dir * (0.035 + Math.random() * 0.01),
            s: 0.007 + Math.random() * 0.003,
            ph: Math.random() * 6,
            t: 0,
          });
      }
      oiseaux.forEach((o) => ((o.az += o.v * dt), (o.t += dt), (o.el += Math.sin(o.t * 0.7) * 0.0004)));
      oiseaux = oiseaux.filter((o) => o.t < 40);
    }
    OIS.fill(0);
    oiseaux.slice(0, 4).forEach((o, i) => OIS.set([o.az, o.el, CIEL.nuit > 0.6 ? 0 : o.s, o.ph], i * 4));
    return n;
  }

  // ---------- éruptions (lac volcanique, décor) ----------
  let ERU = 0,
    eruPh = 0;
  function eruption(dt) {
    if (LIEU.decor !== "volcan") return ((eruPh = 0), (ERU = 0));
    if (calme()) return (ERU = 0.12);
    const av = eruPh;
    eruPh = (eruPh + dt) % 80;
    // un réveil : il monte en 7 s, dure une vingtaine de secondes, puis retombe lentement
    ERU = 0.12 + 0.88 * lisse(6, 13, eruPh) * lisse(42, 27, eruPh);
    if (av < 6 && eruPh >= 6)
      try {
        RCA.evenement("eruption", 0.6);
      } catch (e) {}
    return ERU;
  }
  // ---------- image ----------
  const RAD = [0, 0, 0],
    ROT = new Float32Array(9),
    ROTI = new Float32Array(9);
  function orienter(cap, tilt, phi) {
    const f0 = [Math.sin(cap), 0, Math.cos(cap)],
      r0 = [Math.cos(cap), 0, -Math.sin(cap)],
      ct = Math.cos(tilt),
      st_ = Math.sin(tilt),
      f1 = [f0[0] * ct, st_, f0[2] * ct],
      u1 = [-f0[0] * st_, ct, -f0[2] * st_],
      cf = Math.cos(phi),
      sf = Math.sin(phi),
      X = [0, 1, 2].map((i) => r0[i] * cf + f1[i] * sf),
      Z = [0, 1, 2].map((i) => f1[i] * cf - r0[i] * sf);
    ROTI.set([...X, ...u1, ...Z]);
    ROT.set([X[0], u1[0], Z[0], X[1], u1[1], Z[1], X[2], u1[2], Z[2]]);
  }
  let perf = { ms: 16.7, n: 0, t: 0, bon: 0 };
  /* v1789 (moins de chaleur) : pierre en main, personne ne touche l'écran depuis 2,5 s → 30 images par seconde
     (l'eau bouge lentement) ; tout le reste (lancer, vol, Empilement, passage de l'heure) suit le réglage CalmosIPS */
  let doigtR = 1,
    actR = 0,
    lentR = 0;
  ["pointerdown", "pointermove", "wheel", "keydown"].forEach((k) =>
    addEventListener(k, () => (doigtR = 1), { capture: !0, passive: !0 }),
  );
  addEventListener("calmos-ips", () => ((aRetailler = 1), (perf.t = 0)));
  const ipsR = () => (window.CalmosIPS ? CalmosIPS.get() : 60);
  function image(now) {
    RAF = 0;
    if (!vivant()) return arreter();
    {
      const calmeR = P.s === "main" && !P.g && !passage && etat.mode !== "empilement";
      if (doigtR || !calmeR) (doigtR = 0), (actR = now);
      const l = ipsR() > 30 && now - actR > 2500;
      if (l !== lentR) ((lentR = l), (perf.t = 0), (perf.ms = 1000 / (l ? 30 : Math.min(60, ipsR()))));
      if (l && TP && now - TP < 1000 / 30 - 2) return void (RAF = requestAnimationFrame(image));
    }
    const vrai = Math.min(1, Math.max(0, (now - (TP || now)) / 1000)),
      dt = Math.min(0.05, vrai);
    TP = now;
    T += dt;
    if (passage) {
      passage.t = Math.min(1, passage.t + dt / 2.4);
      const k = passage.t * passage.t * (3 - 2 * passage.t);
      HV = passage.de + passage.d * k;
      if (passage.t >= 1) ((HF = passage.fin), (HV = null), (passage = null));
      calculerCiel();
    } else if (T - cielT > 20) calculerCiel();
    RESTE = Math.min(RESTE + dt, 0.06);
    while (RESTE >= PAS) ((RESTE -= PAS), physique(PAS));
    if (P.s === "fini" && T - P.tf > 1.4) nouvelleMain();
    majCam(dt);
    accroches.image(dt);
    const n = animer(dt);
    // la pierre
    const pr = P.pierre,
      enMain = P.s === "main" && lanceOk();
    let on =
      enMain ||
      P.s === "vol" ||
      P.s === "glisse" ||
      P.s === "flotte" ||
      (P.s === "coule" && P.p[1] > -0.15) ||
      (P.s === "fini" && P.pose === 1);
    if (enMain) {
      const g = P.g,
        mt = sat((T - P.ta) / 0.5),
        ox = g ? (g.x - g.x0) * 0.0009 : 0,
        oy = g ? -(g.y - g.y0) * 0.0009 : 0,
        bal = calme() ? 0 : Math.sin(T * 1.3) * 0.004;
      P.p = mainMonde(ox, oy - (1 - mt * (2 - mt)) * 0.35 + bal);
      orienter(cam.yaw + 0.5, 0.5, 0.35 + Math.sin(T * 0.6) * 0.05);
    } else if (on) {
      const vh = Math.hypot(P.v[0], P.v[2]);
      orienter(vh > 0.05 ? Math.atan2(P.v[0], P.v[2]) : 0, P.tilt, P.phi);
    }
    const dc = Math.hypot(P.p[0] - cam.pos[0], P.p[2] - cam.pos[2]),
      ex = 1 + Math.max(0, dc - 4) * 0.028;
    RAD[0] = pr.rad[0] * ex;
    RAD[1] = pr.rad[1] * ex;
    RAD[2] = pr.rad[2] * ex;
    P.mouil = Math.max(0, P.mouil - (P.s === "main" ? dt * 0.2 : 0));
    if (aRetailler) ((aRetailler = 0), taille(), majCam(0));
    R.image({
      t: T,
      cam,
      ciel: CIEL,
      pierre: {
        on,
        pos: P.p,
        rot: ROT,
        roti: ROTI,
        rad: RAD,
        col: pr.col,
        mouil: P.mouil,
        graine: pr.graine,
        asp: pr.asp,
      },
      ondes: ONDES,
      bateaux: BAT,
      oiseaux: OIS,
      fen: CIEL.nuit > 0.3 || CIEL.e < 2 ? 1 : 0,
      eruption: eruption(dt),
      parts: { buf: PB, n },
      lieu: LIEU,
      jeu: JEU,
      pile: PILE,
      cadre: cadreGL(),
    });
    if (P.s === "vol" || P.s === "glisse") hud(0);
    // temps réel de l'image (dt est plafonné pour la physique) : sur un appareil lent, la résolution baisse vite
    R.pret !== !1 && !lentR && qualite(vrai);
    RAF = requestAnimationFrame(image);
  }
  // cadre de la fenêtre de la Cabane (px CSS, origine en haut) → pixels du canvas (origine en bas)
  let CADRE = null;
  function cadreGL() {
    if (!CADRE || !CV) return null;
    const k = CV.width / W,
      x = Math.max(0, Math.floor(CADRE[0] * k)),
      y = Math.max(0, Math.floor((H - CADRE[1] - CADRE[3]) * k)),
      x1 = Math.min(CV.width, Math.ceil((CADRE[0] + CADRE[2]) * k)),
      y1 = Math.min(CV.height, Math.ceil((H - CADRE[1]) * k));
    return x1 > x && y1 > y ? [x, y, x1 - x, y1 - y] : null;
  }
  // nouvelle pierre en main (au hasard, ou celle que le mode choisit)
  function nouvelleMain() {
    const t = accroches.prochainePierre();
    P.s = "main";
    P.pose = 0;
    P.sol = null;
    P.pierre = t ? fairePierre(t) : nouvellePierre();
    P.ta = T;
    P.mouil = 0;
  }
  // ---------- changement de lieu ----------
  function majLieu() {
    const sm = document.querySelector(".rcTi small");
    sm && (sm.textContent = LIEU.id === 1 ? "Le lac de Zeni" : LIEU.nom);
    LIB.length = 0;
    oiseaux = [];
    try {
      RCA.ambiance(LIEU.id === 1 ? "lac" : LIEU.cle, etat.mode, {
        moment: CIEL.lieu,
        nuage: CIEL.nuage,
        meteo: LIEU.meteo,
      });
    } catch (e) {}
  }
  // passe au lieu id ; obj = shader avec les objets des niveaux ; fondu avec un petit trajet en barque
  function changerLieu(id, o = {}) {
    const L = RC_LIEUX.find((l) => l.id === id),
      obj = o.obj ? 1 : 0,
      graine = L && L.peint ? (o.graine == null ? L.id * 1000 : o.graine) : null;
    if (!L || !L.pret || !R || !R.ok) return Promise.resolve(!1);
    if (L === LIEU && obj === OBJ && graine === GRAINE) return Promise.resolve(!0);
    const faire = () => {
      if (!R || !R.ok) return !1;
      if (!R.lieu(L, obj, graine)) return (R.lieu(LIEU, OBJ, GRAINE), !1);
      const autre = L !== LIEU;
      LIEU = L;
      OBJ = obj;
      GRAINE = graine;
      if (autre) majLieu();
      return !0;
    };
    const f = $id("rcFondu");
    // même lieu, autre décor peint : on change aussi derrière le fondu (la peinture prend un instant)
    if ((L === LIEU && graine === GRAINE) || o.direct || !f) return Promise.resolve(faire());
    FADE = 1;
    // le décor se peint (worker) et le shader se compile pendant que le fondu s'ouvre : la page ne se fige pas
    const prep = R.preparer ? R.preparer(L, obj, graine).catch(() => {}) : Promise.resolve(),
      ouvert = new Promise((r) => setTimeout(r, 650));
    f.innerHTML = `<div class="rcFoB"><svg viewBox="0 0 120 40" aria-hidden="true"><path class="rcFoS" d="M2 31q30-3 58 0t58 0"/><g class="rcFoBa"><path d="M30 25h40l-6 7H37z"/><path d="M50 25V8M50 9l13 13H50" class="rcFoV"/></g></svg><b>${esc(L.nom)}</b></div>`;
    f.classList.add("on");
    // garde-fou : si la préparation ne répond plus (contexte WebGL perdu en changeant d'app, worker muet…),
    // on termine quand même ; le fondu ne doit jamais rester posé (il bloquait lancers et boutons)
    const garde = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
    return new Promise((res) => {
      let fini = 0;
      const fermer = (ok) => {
        if (fini) return;
        fini = 1;
        f.classList.remove("on");
        FADE = 0;
        res(ok);
      };
      setTimeout(() => fermer(!1), 15000);
      garde(Promise.all([prep, ouvert]), 8000)
        .then(() => garde(R.envoyer ? R.envoyer(L, graine) : 0, 3000))
        .catch(() => {})
        .then(() => {
          let ok = !1;
          try {
            ok = faire();
          } catch (e) {}
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => fermer(ok), 350)));
          setTimeout(() => fermer(ok), 1500); // onglet en arrière-plan : pas d'images
        });
    });
  }
  // qualité adaptative : baisse la résolution si la fluidité chute, remonte quand tout va bien
  function qualite(dt) {
    if (!dt) return;
    perf.ms = perf.ms * 0.9 + dt * 1000 * 0.1;
    perf.t += dt;
    if (perf.t < 1.2) return;
    perf.t = 0;
    if (QF != null) return;
    // v1789 : la cible suit le réglage d'images par seconde (avant : 60 fixe, le téléphone était poussé à fond)
    const fps = 1000 / perf.ms,
      cib = Math.min(60, ipsR());
    if (fps < cib * 0.87 && Q > 0.4) ((Q = Math.max(0.4, Q * 0.86)), (perf.bon = 0), (aRetailler = 1));
    else if (fps > cib * 0.96 && Q < 1 && ++perf.bon >= 3)
      ((Q = Math.min(1, Q * 1.07)), (perf.bon = 0), (aRetailler = 1));
  }
  // Changer la taille du canvas l'efface : on ne le fait qu'au début d'une image, juste avant de dessiner
  // (sinon le navigateur affiche une image vide, un flash noir).
  let aRetailler = 0;
  function taille() {
    if (!CV || !R) return;
    W = innerWidth;
    H = innerHeight;
    DPR = Math.min(window.CalmosIPS ? CalmosIPS.net() : 2, window.devicePixelRatio || 1);
    const q = QF != null ? QF : Q;
    CV.style.width = W + "px";
    CV.style.height = H + "px";
    R.taille(W * DPR * q, H * DPR * q);
  }

  // ---------- interface ----------
  const $id = (i) => document.getElementById(i);
  const vivant = () => !!(CV && CV.isConnected);
  let hudT = 0;
  function hud(force) {
    const h = $id("rcHud");
    if (!h) return;
    const d = Math.round(Math.hypot(P.p[0] - P.o[0], P.p[2] - P.o[1]));
    h.innerHTML = `<span><b>${P.reb}</b> rebond${P.reb > 1 ? "s" : ""}</span><span><b>${P.s === "main" ? 0 : d}</b> m</span>`;
    if (force) {
      h.classList.add("on");
      clearTimeout(hudT);
      hudT = setTimeout(() => P.s === "main" && h.classList.remove("on"), 4200);
    }
  }
  let toastT = 0;
  function toast(html) {
    const t = $id("rcRec");
    if (!t) return;
    t.innerHTML = html;
    t.classList.remove("on");
    void t.offsetWidth;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on"), 2800);
  }
  function aide() {
    const a = $id("rcAide");
    if (!a) return;
    const r = sauve.get("records");
    a.classList.toggle(
      "on",
      etat.mode === "libre" && P.s === "main" && (r.n || 0) < 3 && !etat.lancers && !(window.TU && TU.busy()),
    );
  }
  let repliT = 0;
  function repli(v) {
    // pas d'aller-retour : un second ordre inverse dans la foulée est ignoré
    if (!!v !== document.body.classList.contains("rcRepli") && Date.now() - repliT < 450) return;
    repliT = Date.now();
    etat.repli = v ? 1 : 0;
    document.body.classList.toggle("rcRepli", !!v);
    const r = sauve.get("reglages");
    r.repli = etat.repli;
    sauve.set("reglages", r);
  }
  // bouton du moment de la journée : heure réelle, aube, jour, soir, nuit
  function moment(m) {
    const b = $id("rcMo");
    b && ((b.innerHTML = ico(m)), b.setAttribute("aria-label", "Moment de la journée : " + MOMENTS[m][1]));
  }
  function changerMode(m) {
    if (!RC_ECRANS[m]) return;
    const a = etat.mode;
    if (a === m) return;
    const E0 = RC_ECRANS[a];
    E0 && E0.sortir && E0.sortir();
    etat.mode = m;
    const E = RC_ECRANS[m];
    E.entrer && E.entrer();
    document
      .querySelectorAll("#rcModes button")
      .forEach((b) => b.setAttribute("aria-selected", b.dataset.v === m));
    const p = $id("rcPan");
    if (p) {
      p.innerHTML = E.panneau ? E.panneau() : "";
      p.classList.toggle("rcPanH", !!p.querySelector("#rcMap")); // sans elle, la carte des lieux passait sous les onglets à la première ouverture
      p.classList.toggle("on", !!(E.panneau && p.innerHTML));
    }
    if (P.s === "main") P.g = null;
    E.lancer || ($id("rcHud") || { classList: { remove() {} } }).classList.remove("on");
    aide();
    try {
      RCA.evenement("mode", 0);
      RCA.ambiance(LIEU.id === 1 ? "lac" : LIEU.cle, m, {
        moment: CIEL.lieu,
        nuage: CIEL.nuage,
        meteo: LIEU.meteo,
      });
    } catch (e) {}
    accroches.changerMode(m, a);
  }
  function rendre() {
    const onglets = MODES.map((m) => {
      const E = RC_ECRANS[m];
      return `<button role="tab" data-a="rcMode" data-v="${m}" aria-selected="${m === etat.mode}" aria-label="${esc(E.nom)}${E.pret ? "" : " (bientôt)"}"${E.pret ? "" : ' class="rcSoon"'}>${ico(E.ico)}${esc(E.court)}</button>`;
    }).join("");
    app.innerHTML = `<div class="rcL" id="rcL">
<canvas id="rcCv" aria-label="Le lac, vu depuis la berge"></canvas>
<div class="rcHaut" id="rcHaut">
<div class="top stk rcTop"><button class="back" data-a="back" data-v="home">‹ Accueil</button><span class="tl rcTi"><b>Ricochets</b><small>Le lac de Zeni</small></span><div class="tr"><button class="rcRg" id="rcMo" data-a="rcMoment" aria-label="Moment de la journée">${ico("auto")}</button><button class="rcRg" data-a="rcRu" aria-label="Règles">${ico("regles")}</button></div></div>
<div class="rcModes" id="rcModes" role="tablist" aria-label="Modes de jeu">${onglets}</div>
<button class="rcFl" data-a="rcReplie" aria-label="Replier le menu">${ico("repli")}</button>
</div>
<button class="rcBord" id="rcBord" data-a="rcDeplie" aria-label="Afficher le menu"><i></i></button>
<div class="rcHud" id="rcHud" aria-live="polite"></div>
<div class="rcRec" id="rcRec" aria-live="polite"></div>
<div class="rcPan" id="rcPan"></div>
<div class="rcAide" id="rcAide">Glisse vers le lac pour lancer</div>
<div class="rcErr" id="rcErr" hidden></div>
<div class="rcFondu" id="rcFondu" aria-hidden="true"></div>
</div>`;
  }

  // ---------- entrées ----------
  // heure d'un événement du doigt (même horloge que performance.now()) ; repli si absente ou incohérente
  const heureEvt = (e, parent) => {
    const now = performance.now(),
      t = e && e.timeStamp;
    if (t > 0 && Math.abs(now - t) < 1000) return t;
    const tp = parent && parent.timeStamp;
    return tp > 0 && Math.abs(now - tp) < 1000 ? tp : now;
  };
  function brancher() {
    ARR.push(
      Input.sur(
        ["toucher", "glisser", "lacher"],
        (a, info) => {
          if (!vivant()) return arreter();
          const id = info.evt && info.evt.pointerId;
          if (a === "toucher") {
            // un deuxième doigt ne remplace pas le geste en cours (sauf geste resté sans lâcher, souris lâchée ailleurs)
            const g0 = P.g,
              vieux = g0 && performance.now() - g0.pts[g0.pts.length - 1].t > 1500;
            if ((g0 && g0.id !== id && !vieux) || P.s !== "main" || !lanceOk() || info.y < horizonY() - 40) return;
            P.g = {
              id,
              x0: info.x,
              y0: info.y,
              x: info.x,
              y: info.y,
              pts: [{ x: info.x, y: info.y, t: heureEvt(info.evt) }],
            };
            return;
          }
          const g = P.g;
          if (!g || (g.id != null && id != null && id !== g.id)) return; // un autre doigt : ignoré
          if (a === "glisser") {
            g.x = info.x;
            g.y = info.y;
            const e = info.evt,
              ce = e && e.getCoalescedEvents ? e.getCoalescedEvents() : null;
            if (ce && ce.length > 1)
              for (const c of ce) g.pts.push({ x: c.clientX, y: c.clientY, t: heureEvt(c, e) });
            else g.pts.push({ x: info.x, y: info.y, t: heureEvt(e) });
            g.pts.length > 300 && g.pts.splice(0, g.pts.length - 300);
            return;
          }
          // lâcher ; contact annulé par le système (geste du bord de l'écran…) : la pierre reste en main
          if (info.evt && info.evt.type === "pointercancel") return void (P.g = null);
          if (info.x != null) g.pts.push({ x: info.x, y: info.y, t: heureEvt(info.evt) });
          // les heures doivent avancer (événements de sources différentes)
          for (let k = 1; k < g.pts.length; k++) g.pts[k].t < g.pts[k - 1].t && (g.pts[k].t = g.pts[k - 1].t);
          const l = geste(g);
          P.g = null;
          l && lancer(l);
        },
        { cible: CV, annulation: !0 },
      ),
      Input.sur(
        ["sauter"],
        () => {
          if (!vivant()) return arreter();
          P.s === "main" &&
            lancer({
              vitesse: 13 + Math.random() * 4,
              elev: (2 + Math.random() * 4) * DEG,
              cap: (Math.random() - 0.5) * 0.2,
              sp: 0.75,
              tilt: 4 * DEG,
            });
        },
        { sources: ["clavier"] },
      ),
    );
    const h = $id("rcHaut");
    h && ARR.push(Input.sur(["balayer"], (a, info) => info.direction === "haut" && repli(1), { cible: h }));
  }
  function arreter() {
    cancelAnimationFrame(RAF);
    RAF = 0;
    ARR.forEach((f) => f());
    ARR = [];
    clearInterval(IV);
    IV = 0;
    document.body.classList.remove("rcOn", "rcRepli", "rcCharge");
    // on garde la scène (RP, CVP) pour la prochaine ouverture ; seule l'image est réduite pour libérer la mémoire
    R && R.ok && R.taille && R.taille(1, 1);
    R = CV = null;
    PARTS.length = 0;
    PILE.n = 0;
    etat.vol = !1;
  }

  // scène gardée entre deux ouvertures
  let RP = null,
    CVP = null;
  // première ouverture : voile (barque) tant que le programme du lac se compile, sans figer la page ;
  // la barre du haut reste au-dessus du voile (on peut quitter)
  // voile de chargement (barque) ; avec .rcCh, il ne paraît que si l'attente dépasse 0,5 s (transition retardée)
  function voile(f, L0) {
    f.innerHTML = `<div class="rcFoB"><svg viewBox="0 0 120 40" aria-hidden="true"><path class="rcFoS" d="M2 31q30-3 58 0t58 0"/><g class="rcFoBa"><path d="M30 25h40l-6 7H37z"/><path d="M50 25V8M50 9l13 13H50" class="rcFoV"/></g></svg><b>${esc(L0.nom)}</b></div>`;
    f.classList.add("on", "rcCh");
    document.body.classList.add("rcCharge");
  }
  // une image dessinée derrière le voile avant de l'ouvrir
  function ouvrirVoile(moi) {
    const f = $id("rcFondu");
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (R !== moi || !vivant() || !f) return;
        f.classList.remove("on");
        setTimeout(() => f.classList.remove("rcCh"), 650);
        document.body.classList.remove("rcCharge");
        FADE = 0;
      }),
    );
  }
  function chargement() {
    const f = $id("rcFondu"),
      L0 = RC_LIEUX[0];
    const lier = () => {
      if (R.pret || !R.attente) R.lieu(L0, 0, null);
    };
    if (R.pret !== !1 || !R.attente || !f) {
      lier();
      // voile posé pendant la création (1re ouverture) : à ouvrir maintenant
      f && f.classList.contains("rcCh") && ((FADE = 1), ouvrirVoile(R));
      return;
    }
    FADE = 1;
    f.classList.contains("on") || voile(f, L0);
    const moi = R;
    R.attente.then((ok) => {
      if (R !== moi || !vivant()) return;
      if (!ok) {
        f.classList.remove("on", "rcCh");
        document.body.classList.remove("rcCharge");
        FADE = 0;
        const er = $id("rcErr");
        er && ((er.hidden = !1), (er.textContent = "Ton appareil n’arrive pas à afficher le lac en 3D."));
        return;
      }
      ouvrirVoile(moi);
    });
  }

  function rcOuvrir() {
    arreter();
    cur = ID;
    nv("games");
    theme(ID);
    const nav = $id("nav");
    nav && (nav.hidden = !0);
    etat.mode = "libre";
    etat.lancers = 0;
    LIEU = RC_LIEUX[0];
    OBJ = 0;
    FADE = 0;
    JEU.n = 0;
    GRAINE = null;
    rendre();
    document.body.classList.add("rcOn");
    // la scène du lac (contexte WebGL, programmes compilés, textures) est gardée d'une ouverture à l'autre :
    // rouvrir ne recompile rien, et quitter ne détruit rien (détruire le contexte figeait le navigateur)
    if (RP && RP.ok && CVP && !RP.gl.isContextLost()) {
      const n = $id("rcCv");
      n && n.replaceWith(CVP);
      CV = CVP;
      R = RP;
    } else {
      // 1re ouverture (ou contexte perdu) : créer la scène compile le programme du lac, ce qui peut prendre
      // quelques secondes sur téléphone. L'écran du jeu s'affiche d'abord, avec le voile de chargement qui ne
      // paraît que si la création dure plus de 0,5 s ; la création attend que cet écran soit dessiné.
      RP = CVP = null;
      const f = $id("rcFondu"),
        jeton = (OUV = {}),
        cv = $id("rcCv");
      f && voile(f, RC_LIEUX[0]);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (OUV !== jeton || cur !== ID || !cv || !cv.isConnected) return;
          creerScene(cv, f) && suiteOuvrir();
        }),
      );
      return;
    }
    suiteOuvrir();
  }
  let OUV = null;
  function creerScene(cv, f) {
    {
      CV = cv;
      try {
        R = RCRendu.creer(CV, { attendre: 1 });
      } catch (e) {
        R = { ok: !1, erreur: String(e) };
      }
      if (!R.ok) {
        f && f.classList.remove("on", "rcCh");
        document.body.classList.remove("rcCharge");
        const er = $id("rcErr");
        er && ((er.hidden = !1), (er.textContent = "Ton appareil n’arrive pas à afficher le lac en 3D."));
        return !1;
      }
      const moi = R;
      CV.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        RP === moi && (RP = CVP = null);
      });
      CV.addEventListener("webglcontextrestored", () => vivant() && R === moi && rcOuvrir());
      RP = R;
      CVP = CV;
    }
    return !0;
  }
  function suiteOuvrir() {
    chargement();
    const rg = sauve.get("reglages"),
      mo = MOMENTS[rg.moment] ? rg.moment : "auto";
    repli(rg.repli);
    HF = MOMENTS[mo][0];
    HV = null;
    passage = null;
    moment(mo);
    Object.assign(P, {
      s: "main",
      pierre: nouvellePierre(),
      ta: T,
      g: null,
      reb: 0,
      mouil: 0,
    });
    calculerCiel();
    cam.yaw = RC_ECRANS.libre.cam.yaw;
    cam.pitch = RC_ECRANS.libre.cam.pitch;
    cam.zoom = 0;
    taille();
    majCam(0);
    brancher();
    const rs = () => (vivant() ? (aRetailler = 1) : arreter());
    addEventListener("resize", rs);
    ARR.push(() => removeEventListener("resize", rs));
    IV = setInterval(() => (vivant() ? aide() : arreter()), 1000);
    aide();
    try {
      RCA.ambiance("lac", etat.mode, { moment: CIEL.lieu, nuage: CIEL.nuage });
    } catch (e) {}
    TP = 0;
    RAF = requestAnimationFrame(image);
    window.scrollTo(0, 0);
    try {
      accroches.ouvrir();
    } catch (e) {}
  }

  Object.assign(act, {
    rcMode: (v) => changerMode(String(v)),
    rcReplie: () => repli(1),
    rcDeplie: () => repli(0),
    rcRu: () => {},
    rcMoment: () => {
      const r = sauve.get("reglages"),
        m = ORDRE_M[(ORDRE_M.indexOf(r.moment || "auto") + 1) % ORDRE_M.length];
      r.moment = m;
      sauve.set("reglages", r);
      versHeure(MOMENTS[m][0]);
      moment(m);
      toast(MOMENTS[m][1]);
    },
  });

  window.rcOuvrir = rcOuvrir;
  window.RICO = {
    etat,
    ecrans: RC_ECRANS,
    niveaux: RC_NIVEAUX,
    accroches,
    sauve,
    pierres: PIERRES,
    mode: changerMode,
    lancer: (l) => lancer(l),
    geste: (g) => geste(g),
    pierreEcran: () => (P.s === "main" ? ecran(P.p) : null),
    horizon: horizonY,
    phase: () => P.s,
    rebonds: () => P.reb,
    heure: (h) => ((HF = h == null ? null : +h), (HV = null), (passage = null), calculerCiel()),
    // tests : place le cycle des éruptions (s, 0..80 ; 20 = au plus fort)
    eruption: (ph) => ((eruPh = +ph || 0), ERU),
    finEcran: () => (P.fin ? ecran([P.fin[0], 0, P.fin[1]]) : null),
    qualite: (q) => ((QF = q == null ? null : +q), (aRetailler = 1)),
    cam,
    matCam,
    ecran,
    toast: (h) => toast(h),
    hud: (f) => hud(f),
    lieu: changerLieu,
    lieuActuel: () => LIEU,
    graine: () => GRAINE,
    rive: (x) => rive(x),
    rivLoin: (az) => rivLoin(az),
    jeu: JEU,
    // Empilement : pierres à dessiner, programme prêt (compile à la demande)
    pile: PILE,
    pilePrete: () => !!(R && R.ok && R.pilePrete && R.pilePrete()),
    // Cabane : vignette d'une pierre (canvas, ou null tant que le programme des pierres n'est pas prêt) ; cadre du lac
    vignette: (d, w, h, o) => (R && R.ok && R.vignette ? R.vignette(d, w, h, o) : null),
    cadre: (c) => (CADRE = c || null),
    taille: () => [W, H],
    fairePierre,
    nouvelleMain: () => nouvelleMain(),
    pierre: () => P,
    fondu: () => !!FADE,
    temps: () => T,
    onde: (x, z, a) => onde(x, z, a),
    // tests : joue un lancer d'un coup (physique seulement, sans attendre les images) ; renvoie {rebonds, distance, …}
    simuler: (l) => {
      if (P.s !== "main") nouvelleMain();
      const ev = RCA.evenement,
        np = PARTS.length,
        t0 = T;
      SIM = 1;
      RCA.evenement = () => {};
      try {
        if (!lancer(l)) return null;
        for (let i = 0; i < 9600 && etat.vol; i++) ((T += PAS), physique(PAS));
      } finally {
        SIM = 0;
        RCA.evenement = ev;
        PARTS.length = Math.min(PARTS.length, np);
        T = t0;
        etat.vol = !1;
      }
      const r = etat.dernier;
      nouvelleMain();
      return r;
    },
    volcan: () => ERU,
    // ciel courant (musique.js lit la hauteur du soleil e pour l'ambiance)
    ciel: () => CIEL,
    // compile le programme d'un lieu sans l'afficher (Promise) ; parallele() = sans figer la page
    compiler: (id, obj) => {
      const L = RC_LIEUX.find((l) => l.id === id);
      return R && R.ok && L && L.pret && R.compiler
        ? R.compiler(L, obj ? 1 : 0).catch(() => {})
        : Promise.resolve();
    },
    parallele: () => !!(R && R.parallele),
    momentNiveau: (h) => {
      const m = sauve.get("reglages").moment;
      versHeure(h != null ? h : MOMENTS[MOMENTS[m] ? m : "auto"][0]);
    },
    perf: () => ({
      fps: Math.round(1000 / perf.ms),
      q: QF != null ? QF : Q,
      px: CV ? [CV.width, CV.height] : null,
      compil: R && R.tempsCompil,
    }),
  };
})();
