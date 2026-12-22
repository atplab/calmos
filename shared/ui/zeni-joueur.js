/* Le Zeni du joueur (v2045, puis v2047, demandé) : couleur, motif, antenne, accessoire, objet dans les mains, compagnon,
   effet et joues, affichés partout où Zeni apparaît
   (histoires, guide, quiz, salons, Bouchons au ponton, arcade). Zeni garde un seul dessin par endroit : ZJ.h(svg)
   recolore et habille le dessin d'origine au moment de l'afficher. Look classique (blanc, étoile dorée) = le dessin d'origine, intact.
   - zj:l = { c couleur, m motif, e antenne, a accessoire, h dans les mains, k compagnon, f effet, j joues } (dernier
     choix gagne). c et e = numéros (0 à 11 et 0 à 7 dans ZPAL, la suite dans ZPLUS), le reste = identifiants.
     zj:g = éléments gagnés (union) ;
     zj:vu = écran « Ton Zeni » déjà vu ; zj:inv = invitation des joueurs actuels déjà montrée.
   - LISTE : une ligne par élément à choisir (k = sa sorte, v = sa valeur dans le look, id = clé dans zj:g). par = comment il s'obtient : "offert" (dès le départ), "jeu" (gagné en jouant),
     "pack" ou "passe" (prévus, pas encore en vente : jamais affichés tant qu'aucun ne les donne).
     ou = où il se porte : tete, yeux, bouche, cou, corps, dos, cote. fait() = progrès, but = à atteindre.
   - AMIS : compagnons = petits animaux marins de l'aquarium. Rien à gagner ici : il faut avoir l'animal dans un de ses
     aquariums (ou son inventaire), ou posséder son pack. Dessins = ceux de l'aquarium (fishSVG).
   - Écran et invitation : shared/ui/zeni-ecran.js. Dessins et couleurs : shared/ui/zeni-accessoires.js et zeni-idees.js. */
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
  const niveaux = () => ("function" == typeof pjJeux ? pjJeux().reduce((a, x) => a + (PASNIV.includes(x[0]) ? 0 : x[1]), 0) : 0);
  /* pas de but lié à l’histoire : elle est fermée (shared/monde/histoire/reconstruction.js), il serait impossible */
  const MOT = "{n} mots du jour terminés",
    MANCHE = "{n} manches de Carcaché",
    GALAC = "Niveau {n} de Galacfish",
    NEIGE = "{n} niveaux de Boule de neige",
    CAILLOU = "{n} niveaux de Ricochets",
    PECHE = "{n} espèces à la pêche",
    QUIZ = "{n} bonnes réponses au quiz",
    MEDIT = "{n} séances de méditation",
    AQUA = "Niveau {n} de l’aquarium",
    CANAL = "{n} niveaux de Bouchons au ponton",
    TOUS = "{n} niveaux réussis, tous jeux réunis";
  const of = (id, n, ou) => ({ k: "a", v: id, id, n, ou, par: "offert" });
  const jeu = (id, n, ou, t, but, fait) => ({ k: "a", v: id, id, n, ou, par: "jeu", t, but, fait });
  /* autres sortes : clé « c_cerise », « e_lune »… ; couleurs et antennes ont un numéro, à la suite de ZPAL */
  const val = (k, id) =>
    "c" === k ? ZPAL.corps.length + ZPLUS.couleurs.findIndex((x) => x.id === id) : "e" === k ? ZPAL.etoiles.length + ZPLUS.antennes.findIndex((x) => x.id === id) : id;
  const sof = (k, id, n) => ({ k, v: val(k, id), id: k + "_" + id, n, par: "offert" });
  const sj = (k, id, n, t, but, fait) => ({ k, v: val(k, id), id: k + "_" + id, n, par: "jeu", t, but, fait });
  /* offerts au départ (v2048, demandé) : 8 couleurs, les étoiles, lunettes, nœud, joues roses et petits cœurs.
     Buts provisoires : il choisit chacun dans la page « Débloquer les objets de Zeni ». */
  const LISTE = [
    of("noeud", "Nœud", "tete"),
    jeu("echarpe", "Écharpe", "cou", NEIGE, 5, neige),
    of("lunettes", "Lunettes", "yeux"),
    jeu("fleur", "Fleur", "tete", AQUA, 2, aqua),
    jeu("casquette", "Casquette", "tete", TOUS, 5, niveaux),
    jeu("coquillage", "Coquillage", "tete", PECHE, 5, mer),
    jeu("tuque", "Tuque", "tete", NEIGE, 3, neige),
    jeu("beret", "Béret", "tete", MOT, 5, mots),
    jeu("casque", "Casque audio", "tete", MEDIT, 5, calme),
    jeu("chantier", "Casque de chantier", "tete", CANAL, 10, canal),
    jeu("bandana", "Bandana", "tete", TOUS, 25, niveaux),
    jeu("fleurs", "Couronne de fleurs", "tete", AQUA, 5, aqua),
    jeu("plongee", "Masque de plongée", "yeux", PECHE, 20, mer),
    jeu("papillon", "Nœud papillon", "cou", QUIZ, 50, quiz),
    jeu("perles", "Collier de perles", "cou", MANCHE, 10, manches),
    jeu("nuit", "Bonnet de nuit", "tete", MEDIT, 15, calme),
    jeu("oreilles", "Boucles d’oreilles", "cote", AQUA, 10, aqua),
    jeu("helice", "Casquette à hélice", "tete", CANAL, 30, canal),
    jeu("monocle", "Monocle", "yeux", QUIZ, 100, quiz),
    jeu("chat", "Oreilles de chat", "tete", GALAC, 20, galac),
    jeu("moustache", "Moustache", "bouche", PECHE, 40, mer),
    jeu("fete", "Chapeau de fête", "tete", TOUS, 100, niveaux),
    jeu("bandeau", "Bandeau de sport", "tete", TOUS, 200, niveaux),
    jeu("soleil", "Lunettes de soleil", "yeux", AQUA, 20, aqua),
    jeu("clown", "Nez rouge", "bouche", NEIGE, 10, neige),
    jeu("hautforme", "Haut-de-forme", "tete", QUIZ, 200, quiz),
    jeu("coeurlun", "Lunettes cœur", "yeux", CAILLOU, 15, cailloux),
    jeu("aureole", "Auréole", "tete", MEDIT, 40, calme),
    jeu("couronne", "Couronne", "tete", TOUS, 400, niveaux),
    /* v2047 */
    jeu("paille", "Chapeau de paille", "tete", CAILLOU, 3, cailloux),
    jeu("toque", "Toque de chef", "tete", MOT, 15, mots),
    jeu("cire", "Ciré jaune", "tete", CANAL, 20, canal),
    jeu("pull", "Pull tricoté", "corps", NEIGE, 20, neige),
    jeu("magicien", "Chapeau de magicien", "tete", MANCHE, 25, manches),
    jeu("ailes", "Ailes de papillon", "dos", MEDIT, 25, calme),
    jeu("astronaute", "Casque d’astronaute", "tete", GALAC, 40, galac),
    jeu("salopette", "Salopette en jean", "corps", CANAL, 50, canal),
    jeu("scaphandre", "Scaphandre en cuivre", "tete", PECHE, 60, mer),
    jeu("sirene", "Queue de sirène", "corps", AQUA, 25, aqua),
    sj("c", "lavande", "Lavande", TOUS, 25, niveaux), /* couleur de Zeni avant v2050 */
    sj("c", "cerise", "Cerise", QUIZ, 10, quiz),
    sj("c", "ocean", "Océan", PECHE, 15, mer),
    sj("c", "foret", "Forêt", TOUS, 15, niveaux),
    sj("c", "citron", "Citron", TOUS, 10, niveaux),
    sj("c", "chocolat", "Chocolat", MOT, 3, mots),
    sj("c", "mandarine", "Mandarine", QUIZ, 25, quiz),
    sj("c", "barbe", "Barbe à papa", MANCHE, 5, manches),
    sj("c", "nuit", "Nuit étoilée", GALAC, 10, galac),
    sj("c", "couchant", "Coucher de soleil", CAILLOU, 10, cailloux),
    sj("c", "aurore", "Aurore boréale", MEDIT, 10, calme),
    sj("c", "arcenciel", "Arc-en-ciel", TOUS, 150, niveaux),
    sj("c", "or", "Or", TOUS, 300, niveaux),
    sj("m", "pois", "Pois", TOUS, 8, niveaux),
    sj("m", "rayures", "Rayures", CANAL, 3, canal),
    sj("m", "vagues", "Vagues", CAILLOU, 5, cailloux),
    sj("m", "ecailles", "Écailles", PECHE, 10, mer),
    sj("m", "panda", "Panda", MANCHE, 15, manches),
    sj("m", "koi", "Carpe koï", AQUA, 15, aqua),
    sj("m", "constellation", "Constellation", MEDIT, 20, calme),
    sj("m", "coeurs", "Petits cœurs", QUIZ, 75, quiz),
    sj("e", "lune", "Lune", MEDIT, 3, calme),
    sj("e", "coeur", "Cœur", MANCHE, 3, manches),
    sj("e", "goutte", "Goutte", CANAL, 5, canal),
    sj("e", "cerisier", "Fleur de cerisier", AQUA, 12, aqua),
    sj("e", "flocon", "Flocon", NEIGE, 15, neige),
    sj("e", "soleil", "Soleil", CAILLOU, 20, cailloux),
    sj("e", "lanterne", "Lanterne en papier", MOT, 20, mots),
    sj("e", "champignon", "Champignon", TOUS, 50, niveaux),
    sj("e", "planete", "Planète", GALAC, 30, galac),
    sj("e", "perle", "Perle", PECHE, 50, mer),
    sj("e", "bulle", "Bulle irisée", QUIZ, 150, quiz),
    sj("e", "cristal", "Cristal", TOUS, 250, niveaux),
    sj("h", "choco", "Chocolat chaud", NEIGE, 8, neige),
    sj("h", "bouquet", "Bouquet", AQUA, 8, aqua),
    sj("h", "livre", "Livre d’histoires", MOT, 10, mots),
    sj("h", "ukulele", "Ukulélé", CAILLOU, 25, cailloux),
    sj("h", "canne", "Canne à pêche", PECHE, 30, mer),
    sj("h", "parapluie", "Parapluie", CANAL, 40, canal),
    sj("f", "bulles", "Bulles", AQUA, 3, aqua),
    sj("f", "petales", "Pétales", AQUA, 18, aqua),
    sj("f", "lucioles", "Lucioles", MEDIT, 30, calme),
    sj("f", "poussiere", "Poussière d’étoiles", TOUS, 500, niveaux),
    sof("j", "roses", "Joues roses"),
    sof("j", "coeurs", "Petits cœurs"),
    sj("j", "etoiles", "Petites étoiles", QUIZ, 35, quiz),
    sj("j", "chat", "Moustaches de chat", MANCHE, 20, manches),
  ];
  const de = (id) => LISTE.find((x) => x.id === id);
  /* élément choisi dans un look : item("c", 14) ; rien pour les 12 couleurs et 8 étoiles de base, toujours offertes */
  const item = (k, v) => LISTE.find((x) => x.k === k && x.v === v);

  /* ---------- compagnons (v2047, demandé : un animal marin débloqué, ou d'un pack, et assez petit) ----------
     [id de l'espèce, pose, x, y, largeur, hauteur du dessin dans le cadre de fishSVG]. Pose : "s" = debout sur le sol,
     "f" = flotte sans bulle (méduse et bébés de la pouponnière, demandé), "b" = dans une bulle (tous les autres, quand Zeni voyage sur son étoile : rien sous leurs pattes). Les grands (raies, béluga, lamantin, manchot empereur) restent dans l'aquarium. */
  const AMIS = [
    ["hippo", "b", 33, -1, 29, 51],
    ["loutre", "s", 3, 10, 81, 30],
    ["tortue", "s", 9, 4, 74, 40, [10, 4, 73, 48]],
    ["axolotl", "s", 2, 5, 81, 38],
    ["meduse", "f", 28, 0, 27, 49],
    ["seiche", "b", 13, 14, 70, 26],
    ["requinb", "b", 3, 5, 77, 36],
    ["phoque", "s", 6, 12, 78, 32],
    ["bebeping", "s", 26, 2, 33, 48],
    ["narval", "b", 1, 15, 83, 26],
    ["crabe", "s", 7, 3, 70, 34],
    ["bernard", "s", 4, 1, 72, 39],
    ["crevette", "s", 3, 11, 82, 27],
    ["homard", "s", 4, 4, 74, 38, [5, 1, 67, 48]],
    ["bclown", "f", 4, 2, 66, 42],
    ["bglobe", "f", 10, 8, 62, 40],
    ["bhippo", "f", 30, -4, 38, 60],
    ["braie", "f", 0, 11, 77, 28],
  ];
  /* crustacés : l'aquarium ne les ajoute à FISH qu'avec leur pack (copie de CRU de boutique-v2.js) */
  const CRU = { crabe: ["Crabe", "#e05a2a", "#fbe8d8"], crevette: ["Crevette nettoyeuse", "#ffc890", "#d8302a"], bernard: ["Bernard-l'ermite", "#f2e6d0", "#d83a24"], homard: ["Homard", "#6b5228", "#d8582a"] };
  const espece = (id) => {
    const f = ("undefined" != typeof FISH && FISH.find((x) => x.id === id)) || (window.PKFISH || []).find((x) => x.id === id);
    if (f && !CRU[id]) return f;
    const c = CRU[id];
    return c ? { id, n: c[0], sh: "zv_" + id, b: c[1], f: c[2], pk: "crustaces" } : null;
  };
  const amis = () => AMIS.filter((x) => espece(x[0])).map((x) => ({ k: "k", v: x[0], id: "k_" + x[0], n: espece(x[0]).n, pk: espece(x[0]).pk || "", niv: "undefined" != typeof AQPAL ? AQPAL.indexOf(x[0]) + 1 : 0 }));
  const aAmi = (id) => {
    if (UNL()) return true;
    const e = espece(id);
    if (!e) return false;
    if (e.pk && window.aqPkHas && aqPkHas(e.pk)) return true;
    return ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aqpo"].some((k) => {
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
      s = fishSVG(e);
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
  const propre = (l) => {
    l = l && "object" == typeof l ? l : {};
    const c = n0(l.c),
      e = n0(l.e),
      ch = (k) => (item(k, l[k]) ? l[k] : "");
    return { c: c < NC + ZPLUS.couleurs.length ? c : 0, m: ch("m"), e: e < NE + ZPLUS.antennes.length ? e : 0, a: ch("a"), h: ch("h"), k: AMIS.some((x) => x[0] === l.k) ? l.k : "", f: ch("f"), j: ch("j") };
  };
  const look = () => propre(st.get("zj:l", null));
  const classique = (l) => !l.c && !l.e && !l.a && !l.m && !l.h && !l.k && !l.f && !l.j;
  /* en ligne (« À vos bulles ! ») : « j7.1.tuque », puis main, compagnon, motif, effet et joues s'il y en a */
  const ORD = ["a", "h", "k", "m", "f", "j"];
  const pid = (l = look()) => ("j" + l.c + "." + l.e + "." + ORD.map((k) => l[k] || "").join(".")).replace(/\.{2,}$/, ".");
  const lire = (s) => {
    const m = /^j(\d{1,2})\.(\d{1,2})\.([a-z.]{0,80})$/.exec(String(s || ""));
    if (!m) return null;
    const v = m[3].split("."),
      l = { c: +m[1], e: +m[2] };
    if (v.length > ORD.length) return null;
    ORD.forEach((k, i) => (l[k] = v[i] || ""));
    const p = propre(l);
    return ["c", "e"].concat(ORD).every((k) => p[k] === l[k]) ? p : null;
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
    return !id || (!!x && ("offert" === x.par || UNL() || gagnes().includes(id)));
  };
  /* note les accessoires dont le but est atteint ; renvoie les nouveaux */
  const verifier = () => {
    const g = gagnes(),
      nv = LISTE.filter((x) => "jeu" === x.par && !g.includes(x.id) && avance(x) >= x.but).map((x) => x.id);
    nv.length && st.set("zj:g", g.concat(nv));
    return nv;
  };
  const visibles = (k) => LISTE.filter((x) => (!k || k === x.k) && ("offert" === x.par || "jeu" === x.par || a(x.id)));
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
  const h = (s, o = {}) => {
    const l = o.look || look(),
      sans = o.sans || "";
    const pub = !!s && s.includes("qzf-c0"); /* Zeni du public (games/quiz/plateau.js) : ses dégradés sont ailleurs dans la page */
    if (!s || (classique(l) && !pub)) return s;
    const X = l.c >= NC || pub ? teinte(l) : null,
      C = l.c ? ZPAL.corps[l.c] : BLANC.corps,
      L = ZPAL.clair[l.c],
      M = l.m ? ZPLUS.motifs[l.m] : null,
      x = l.a ? item("a", l.a) : null,
      porte = x && !sans.includes(x.ou),
      N = porte ? ZPLUS.accessoires[l.a] : null,
      quart = s.includes('cx="-9.2" cy="-22.4"');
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
    /* derrière le corps, puis motif et vêtement coupés au bord du corps */
    der += ((N && N.der) || "") + ((M && M.der) || "") + (l.k && !sans.includes("ami") ? dessinAmi(l.k, s.includes('class="gy"')) : "");
    let sur = M ? (M.vis ? visage(M.d) : M.d).replace(/PALE/g, l.c ? "#fff" : "#ab97ee") : "";
    X && "nuit" === X.id && (sur = [[-9, -33, 1.2], [-2, -36, 0.8], [7, -33.6, 1], [12.6, -27, 0.9], [-13, -24, 0.8], [-11.6, -9, 1], [-3, -5, 0.8], [6, -7, 1.1], [11.6, -11.6, 0.8]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fff6c8"/>`).join("") + sur);
    (der || sur) && (s = s.replace(REC, (m) => der + m + (sur ? CLIP + `<g clip-path="url(#zjcl)">${sur}</g>` : "")));
    porte && !o.nu && ZFOND[l.a] && (s = s.replace(/<path d="M1 -38Q[^"]*" stroke="#a79bdc"/, (m) => ZFOND[l.a]() + m));
    /* devant : joues à la place des taches de rousseur, vêtement, accessoire, objet tenu (sous les mains), effet */
    let av = "";
    N && N.sous && (av += CLIP + `<g clip-path="url(#zjcl)">${N.sous}</g>`);
    if (porte && !o.nu) {
      const d = N ? N.d : ZACC[l.a](X ? X.corps : C);
      av += "yeux" === x.ou ? visage(d) : "bouche" === x.ou ? visage(d, 0.8) : d;
    }
    l.h && !sans.includes("main") && s.includes('cx="14.8" cy="-10"') && s.includes('cx="-14.8" cy="-10"') && (av += `<g class="bb">${ZPLUS.mains[l.h]}</g>`);
    l.f && !sans.includes("effet") && (av += ZPLUS.effets[l.f]);
    if (av || l.j) {
      const jo = l.j ? visage(X && X.sombre ? ZPLUS.joues[l.j].replace(/#7a6cc0/g, "#f6f2ff") : ZPLUS.joues[l.j]) : "";
      s = s.replace(REF, (m) => (l.j ? jo : m) + av);
    }
    /* les mains vont là où l'objet se tient */
    const po = l.h && av.includes(ZPLUS.mains[l.h]) && ZPLUS.poses[l.h];
    po && (s = s.replace(/cx="-14\.8" cy="-10"/g, `cx="${po[0][0]}" cy="${po[0][1]}"`).replace(/cx="14\.8" cy="-10"/g, `cx="${po[1][0]}" cy="${po[1][1]}"`));
    return s;
  };

  /* ---------- habits dessinés sur un canvas (péniche du ponton) : lit le SVG des dessins ---------- */
  const PLAT = { "url(#zjcui)": "#d08a4e", "url(#zjiri)": "#e6e0ff" };
  /* cadre plus large quand Zeni a un compagnon, un objet, un effet, des ailes ou une queue */
  const cadre = (l = look()) => (l.k || l.f || l.h || "ailes" === l.a || "sirene" === l.a ? "-46 -68 88 73" : "");
  const NOEUDS = {};
  function peindre(g, n) {
    const at = (k, d) => (n.hasAttribute(k) ? n.getAttribute(k) : d),
      num = (k) => +at(k, 0);
    g.save();
    for (const [, f, v] of at("transform", "").matchAll(/(\w+)\(([^)]*)\)/g)) {
      const q = v.trim().split(/[\s,]+/).map(Number);
      "translate" === f ? g.translate(q[0], q[1] || 0) : "scale" === f ? g.scale(q[0], q.length > 1 ? q[1] : q[0]) : "rotate" === f && g.rotate((q[0] * Math.PI) / 180);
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
        g.fillStyle = PLAT[Z.fill] || Z.fill || "#000";
        g.fill(p, at("fill-rule", "nonzero"));
        g.globalAlpha = b;
      }
      if (Z.stroke && "none" !== Z.stroke) {
        g.strokeStyle = Z.stroke;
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
  /* quand = "der" (derrière le corps), "sur" (motif, sur le corps), "av" (joues, vêtement, accessoire, objet tenu) */
  const mainsDe = (l, t, M) => {
    const c = (M && M.mains) || (l.c ? [t.clair, t.corps] : ["#f6f6fa", "#cbd0e0"]);
    return (ZPLUS.poses[l.h] || [[-14.8, -10], [14.8, -10]]).map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="4.6" fill="${c[0]}" stroke="${c[1]}" stroke-width="1"/>`).join("");
  };
  const canvas = (g, l = look(), quand = "av") => {
    try {
      const N = ZPLUS.accessoires[l.a],
        M = ZPLUS.motifs[l.m],
        clip = (d) => (d ? `<g clip-path="x">${d}</g>` : ""),
        T1 = teinte(l),
        d =
          "der" === quand
            ? (ZFOND[l.a] ? ZFOND[l.a]() : "") + ((N && N.der) || "") + ((M && M.der) || "")
            : "sur" === quand
              ? clip(M ? M.d.replace(/PALE/g, l.c ? "#fff" : "#ab97ee") : "")
              : (l.j ? ZPLUS.joues[l.j] : "") + (N ? clip(N.sous || "") + N.d : l.a ? ZACC[l.a](T1.corps) : "") + (l.h ? ZPLUS.mains[l.h] + mainsDe(l, T1, M) : "");
      if (!d) return;
      const k = quand + ZJ.pid(l),
        n = NOEUDS[k] || (NOEUDS[k] = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${d}</svg>`, "image/svg+xml").documentElement);
      g.__z = null;
      peindre(g, n);
      g.__z = null;
    } catch (e) {}
  };

  return { LISTE, de, item, ok, amis, espece, visibles, look, propre, classique, pid, lire, teinte, eclat, a, avance, verifier, gagnes, h, cadre, canvas };
})();
window.ZJ = ZJ;
