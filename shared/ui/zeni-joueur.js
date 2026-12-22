/* Le Zeni du joueur (v2045, demandé) : sa couleur, son étoile et son accessoire, affichés partout où Zeni apparaît
   (histoires, guide, quiz, salons, Bouchons au ponton, arcade). Zeni garde un seul dessin par endroit : ZJ.h(svg)
   recolore et habille le dessin d'origine au moment de l'afficher. Look classique = le dessin d'origine, intact.
   - zj:l = { c couleur, e étoile, a accessoire } (dernier choix gagne) ; zj:g = accessoires gagnés (union) ;
     zj:vu = écran « Ton Zeni » déjà vu ; zj:inv = invitation des joueurs actuels déjà montrée.
   - LISTE : une ligne par accessoire. par = comment il s'obtient : "offert" (dès le départ), "jeu" (gagné en jouant),
     "pack" ou "passe" (prévus, pas encore en vente : jamais affichés tant qu'aucun ne les donne).
     ou = où il se porte : tete, yeux, bouche, cou, cote. fait() = progrès, but = à atteindre.
   - Écran et invitation : shared/ui/zeni-ecran.js. Dessins et couleurs : shared/ui/zeni-accessoires.js. */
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
  const of = (id, n, ou) => ({ id, n, ou, par: "offert" });
  const jeu = (id, n, ou, t, but, fait) => ({ id, n, ou, par: "jeu", t, but, fait });
  const LISTE = [
    of("noeud", "Nœud", "tete"),
    of("echarpe", "Écharpe", "cou"),
    of("lunettes", "Lunettes", "yeux"),
    of("fleur", "Fleur", "tete"),
    of("casquette", "Casquette", "tete"),
    of("coquillage", "Coquillage", "tete"),
    of("tuque", "Tuque", "tete"),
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
  ];
  const de = (id) => LISTE.find((x) => x.id === id);

  /* ---------- le look ---------- */
  const propre = (l) => {
    l = l && "object" == typeof l ? l : {};
    const c = n0(l.c),
      e = n0(l.e);
    return { c: ZPAL.corps[c] ? c : 0, e: ZPAL.etoiles[e] ? e : 0, a: de(l.a) ? l.a : "" };
  };
  const look = () => propre(st.get("zj:l", null));
  const classique = (l) => !l.c && !l.e && !l.a;
  /* en ligne (« À vos bulles ! ») : « j7.1.tuque » */
  const pid = (l = look()) => "j" + l.c + "." + l.e + "." + l.a;
  const lire = (s) => {
    const m = /^j(\d{1,2})\.(\d)\.([a-z]*)$/.exec(String(s || ""));
    return m && ZPAL.corps[+m[1]] && ZPAL.etoiles[+m[2]] && (!m[3] || de(m[3])) ? { c: +m[1], e: +m[2], a: m[3] } : null;
  };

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
  const visibles = () => LISTE.filter((x) => "offert" === x.par || "jeu" === x.par || a(x.id));

  /* ---------- habiller un dessin ----------
     o.look = un autre look ; o.sans = endroits à laisser libres (« cou » : l'écharpe du conte de Noël, le costume de
     l'animateur ; « tete » : le casque de chantier). Les identifiants des dégradés ajoutés dépendent seulement de
     l'étoile : même look = même texte (les écrans qui comparent leur HTML ne se redessinent pas pour rien). */
  const RET = /<circle cx="4" cy="-55" r="9" fill="url\(#\w+\)"\/>/g,
    REP = /<polygon points="([^"]+)" fill="url\(#\w+\)" stroke="#ffc83d" stroke-width="1\.(2|6)"/g,
    REF = /<g fill="#efb63e">.*?<\/g>/g;
  const h = (s, o = {}) => {
    const l = o.look || look();
    if (!s || classique(l)) return s;
    const C = ZPAL.corps[l.c],
      L = ZPAL.clair[l.c],
      E = ZPAL.etoiles[l.e],
      x = de(l.a);
    if (l.c) {
      /* un dégradé par couleur : deux Zeni différents dans la même page ne se partagent pas le même identifiant */
      const ids = new Set([...s.matchAll(/<\w+Gradient id="([\w-]+)"/g)].map((m) => m[1]));
      s = s
        .replace(/id="([\w-]+)"/g, (m, i) => (ids.has(i) ? `id="${i}_${l.c}"` : m))
        .replace(/url\(#([\w-]+)\)/g, (m, i) => (ids.has(i) ? `url(#${i}_${l.c})` : m))
        .replace(/stop-color="#ece6ff"/g, `stop-color="${L}"`)
        .replace(/stop-color="#b9acec"/g, `stop-color="${C}"`)
        .replace(/fill="#e6defc" stroke="#c7bbf0"/g, `fill="${L}" stroke="${C}"`);
    }
    if (l.e)
      s = s
        .replace(
          RET,
          `<radialGradient id="zjg${l.e}"><stop offset="0" stop-color="${E[0]}" stop-opacity=".85"/><stop offset="1" stop-color="${E[0]}" stop-opacity="0"/></radialGradient><circle cx="4" cy="-55" r="9" fill="url(#zjg${l.e})"/>`,
        )
        .replace(
          REP,
          `<radialGradient id="zjs${l.e}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${E[0]}"/><stop offset="1" stop-color="${E[1]}"/></radialGradient><polygon points="$1" fill="url(#zjs${l.e})" stroke="${E[1]}" stroke-width="1.$2"`,
        );
    if (x && !(o.sans || "").includes(x.ou)) {
      let d = ZACC[x.id](C);
      /* visage de trois quarts (prologue, livre) : les lunettes et le nez suivent les yeux */
      s.includes('cx="-9.2" cy="-22.4"') &&
        ("yeux" === x.ou || "bouche" === x.ou) &&
        (d = `<g transform="translate(-5.8 0) scale(${"yeux" === x.ou ? 0.68 : 0.8} 1)">${d}</g>`);
      s = s.replace(REF, (m) => m + d);
    }
    return s;
  };

  /* ---------- accessoire dessiné sur un canvas (péniche du ponton) : lit le SVG de ZACC ---------- */
  const NOEUDS = {};
  function peindre(g, n) {
    const at = (k, d) => (n.hasAttribute(k) ? n.getAttribute(k) : d),
      num = (k) => +at(k, 0);
    g.save();
    for (const [, f, v] of at("transform", "").matchAll(/(\w+)\(([^)]*)\)/g)) {
      const q = v.trim().split(/[\s,]+/).map(Number);
      "translate" === f ? g.translate(q[0], q[1] || 0) : "scale" === f ? g.scale(q[0], q.length > 1 ? q[1] : q[0]) : "rotate" === f && g.rotate((q[0] * Math.PI) / 180);
    }
    g.globalAlpha *= +at("opacity", 1);
    for (const k of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"]) n.hasAttribute(k) && (g.__z = Object.assign({}, g.__z, { [k]: at(k) }));
    const Z = g.__z || {};
    let p = null;
    if ("path" === n.nodeName) p = new Path2D(at("d", ""));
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
        g.fillStyle = Z.fill || "#000";
        g.fill(p);
        g.globalAlpha = b;
      }
      if (Z.stroke && "none" !== Z.stroke) {
        g.strokeStyle = Z.stroke;
        g.lineWidth = +(Z["stroke-width"] || 1);
        g.lineCap = Z["stroke-linecap"] || "butt";
        g.lineJoin = Z["stroke-linejoin"] || "miter";
        g.stroke(p);
      }
    }
    for (const c of n.children) {
      const z = g.__z;
      peindre(g, c);
      g.__z = z;
    }
    g.restore();
  }
  const canvas = (g, l = look()) => {
    if (!l.a) return;
    try {
      const k = l.a + l.c,
        n = NOEUDS[k] || (NOEUDS[k] = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${ZACC[l.a](ZPAL.corps[l.c])}</svg>`, "image/svg+xml").documentElement);
      g.__z = null;
      peindre(g, n);
      g.__z = null;
    } catch (e) {}
  };

  return { LISTE, de, visibles, look, propre, classique, pid, lire, a, avance, verifier, gagnes, h, canvas };
})();
window.ZJ = ZJ;
