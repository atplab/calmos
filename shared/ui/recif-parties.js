/* Style « Récif et tuiles » (choisi par Naka le 24 déc. 2026, page « Calmos, ancien style »).
   1. Parties (JEUX) : le lieu peint du jeu derrière (« Le lieu du jeu », choix de Naka du 29 déc. : lieux-images.js, fait par
      outils/lieux-jeux), une plaquette à sa couleur (lieux-couleurs.css), les boutons en tuile à la couleur du jeu.
      body[data-rcf="<jeu>"] = lieu et plaquette ; body[data-rct="<jeu>"] = seulement les boutons (habillage acheté, lobbies, page Jeux,
      et depuis la v2137 tous les salons et toutes les parties qui gardent leur décor, Noël compris : boutons-plage.css).
      body[data-rcm] = PLATEAU : leur lieu, et leur propre plaquette à filet doré (recif-plateaux.css).
      Tournade et Coloriage n'y sont pas : leur partie reste comme avant (boutons en tuile seulement), Naka les refait (31 déc.).
   2. Les couleurs --tf, --tg, --th, --tc viennent de la fiche du jeu, comme les tuiles de la page Jeux, un peu plus foncées pour le texte blanc.
   3. Réglages (body[data-rcr]) : la mer peinte ; le reste est dans recif-reglages.css, avec les notifications ;
      petites pages (data-rcr="p") : recif-pages.css.
   poser() est appelé dès que l'écran est écrit (frame(), échecs, dames, Solitaire, Motuiles), AVANT que le jeu mesure sa place ;
   l'observateur retire tout quand on sort. Sous « Bien joué ! », tout reste en place.
   Les niveaux de fêtes, le mode Noël et les habillages de Noël gardent leur décor (leurs boutons sont en tuile aussi). */
const RCF = (() => {
  const JEUX = "memo maze g2048 tetris blocs brick phrase".split(" ");
  /* mélange 3, choix de Naka du 24 déc. au soir : ces parties ont leur propre plaquette, à filet doré, avec un puits (recif-plateaux.css) */
  const PLATEAU = "sudoku flow nono mots ana caches croises wordle".split(" ");
  const hex = (c) => {
    c = c.slice(1);
    c.length < 5 && (c = [...c].map((x) => x + x).join(""));
    return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
  };
  const mel = (a, b, k) => {
    const y = hex(b);
    return (
      "#" +
      hex(a)
        .map((x, i) => Math.round(x * k + y[i] * (1 - k)).toString(16).padStart(2, "0"))
        .join("")
    );
  };
  /* f : contour et ombre ; g : clair ; h : tuile ; c : tuile foncée (texte blanc lisible) */
  /* contraste du blanc sur une couleur : assez foncée pour lire dessus */
  const blanc = (c) => {
    const [r, g, b] = hex(c).map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  };
  const fonce = (h, f, k, min) => {
    let c = mel(h, f, k);
    for (; blanc(c) < min && k > 0; k -= 0.06) c = mel(h, f, k);
    return c;
  };
  const couleurs = (id) => {
    /* « page » = le haut de la page Jeux : les mêmes boutons que ceux du lobby « Jeux de mots » (demande de Naka) */
    const j = ALL.find((e) => e.id === ("page" === id ? "mots" : id)),
      f = mel(j.b, "#160c1c", 0.72),
      h = fonce(mel(j.a, j.b, 0.3), f, 1, 4.6); // le haut clair de la tuile porte aussi du petit texte blanc
    return { f, g: mel(j.a, j.b, 0.86), h, c: fonce(h, f, 0.62, 4.5), d: mel(h, f, 0.3) };
  };
  const peindre = (id, sur) => {
    const c = couleurs(id),
      s = (sur || document.body).style;
    for (const k in c) s.getPropertyValue("--t" + k) !== c[k] && s.setProperty("--t" + k, c[k]);
  };

  /* ---------- le lieu du jeu ---------- */
  /* une image peinte par lieu (LIEUX, lieux-images.js), jour et nuit, en hauteur ou en largeur ; Tèconta, les Réglages et les petites pages ont la mer.
     decoding="sync" : l'image arrive avec l'écran, sans éclair de couleur unie. */
  let eau = null,
    ph = "";
  function fond(jeu) {
    const n = document.body.dataset.tx === "n",
      l = LIEUX[jeu] ? jeu : "mer",
      k = l + (innerWidth > innerHeight ? 2 : 0) + (n ? 1 : 0);
    if (!eau) {
      eau = document.createElement("div");
      eau.id = "rcfd";
      eau.setAttribute("aria-hidden", "true");
    }
    if (ph !== k) {
      ph = k;
      const i = new Image();
      i.decoding = "sync";
      i.alt = "";
      i.src = LIEUX[l][(innerWidth > innerHeight ? 2 : 0) + (n ? 1 : 0)];
      eau.replaceChildren(i);
    }
    eau.isConnected || document.body.insertBefore(eau, document.body.firstChild);
  }

  /* ---------- quel écran ? ---------- */
  const noel = () => {
    const c = document.body.classList;
    return c.contains("xm") || c.contains("xmd") || (typeof sxOn === "function" && !!sxOn());
  };
  /* { jeu, plein } : plein = eau et plaquette ; sinon seulement les boutons du haut */
  function ecran() {
    const e = document.getElementById("app");
    if (!e) return null;
    if (noel()) return decor(e);
    const enfant = (s) => [...e.children].find((x) => x.matches(s));
    const s = enfant("section.glass.play");
    if (s) {
      const m = /(?:^|\s)pg-([a-z0-9]+)/.exec(s.className);
      if (!m) return decor(e);
      if (m[1] === "chess") {
        const id = s.id === "dmg" ? "draughts" : "chess";
        return { jeu: id, plein: chSkin().cur === "f" };
      }
      if (m[1] === "scrabble") return { jeu: "scrabble", plein: scSkin().cur === "b" };
      const plat = PLATEAU.includes(m[1]);
      if (plat && document.body.classList.contains("xs-" + m[1])) return decor(e); // décor de Noël du jeu
      if ("flow" === m[1] && flSkin().cur !== "a") return decor(e); // un skin acheté garde tout son décor
      return plat || JEUX.includes(m[1]) ? { jeu: m[1], plein: !0, plat } : decor(e);
    }
    if (enfant("#sog")) return { jeu: "solitaire", plein: !document.body.classList.contains("xs-solitaire") };
    const l = enfant(".rclb");
    if (l) return { jeu: l.dataset.j, plein: !1 };
    /* lobby des mots : le bouton Jouer et le haut prennent la couleur du jeu choisi (mots-decor.css) */
    const m = enfant(".wlf.wld");
    if (m) return { jeu: m.dataset.g, plein: !1 };
    return decor(e);
  }
  /* un salon ou une partie qui garde son décor : la couleur vient de theme(). La salle garde celle du jeu montré. */
  function decor(e) {
    const g = document.body.dataset.jeu;
    if (g && ALL.some((x) => x.id === g)) return e.querySelector(":scope > .blcu") ? null : { jeu: g, plein: !1 };
    const h = [...e.children].find((x) => x.matches("header.top"));
    return h && h.querySelector(".ntb") && "games" === document.body.dataset.xt ? { jeu: "page", plein: !1 } : null;
  }
  const set = (k, v) => {
    const d = document.body.dataset;
    v ? d[k] !== v && (d[k] = v) : k in d && delete d[k];
  };
  function poser() {
    const e = document.getElementById("app");
    if (!e) return;
    const vw = [...e.children].some((x) => x.classList.contains("vw"));
    if (vw) return; // « Bien joué ! » : tout reste en place
    const q = ecran(),
      /* Réglages et Autres paramètres ; .rcpg = petites pages (À propos, carnet du soir, respiration, album) */
      pag = [...e.children].some((x) => x.classList.contains("rcpg")),
      reg = pag || [...e.children].some((x) => x.matches(".rg2, .oth"));
    set("rcr", pag ? "p" : reg ? "1" : "");
    const g = q ? q.jeu : document.body.dataset.jeu;
    g && peindre(g); // aussi pour les boutons sous « Bien joué ! »
    set("rct", q ? q.jeu : "");
    set("rcf", q && q.plein ? q.jeu : "");
    set("rcm", q && q.plat ? "1" : "");
    if (q && q.plein) {
      fond(q.jeu);
      const t = e.querySelector(".top.stk > .tl, .top.stk > .sott");
      t && (t.dataset.nom = "wordle" === q.jeu ? "" : nom(q.jeu)); // Mot du jour : son titre est déjà son nom
      message(e, q.jeu);
    } else reg ? fond("mer") : eau && eau.remove();
  }
  /* Les petits messages (#m) ne font jamais bouger le plateau (demande de Naka, 29 déc.) : « coups » = à la place du nombre de coups, le temps de
     le lire ; « fixe » = la phrase du jeu, toujours là, dans une hauteur réservée ; « bulle » = posé sur le bord de la plaquette. */
  const PLACE = { sudoku: "coups", flow: "coups", nono: "coups", memo: "fixe", maze: "fixe", blocs: "fixe" };
  function message(e, jeu) {
    const m = e.querySelector("section.glass.play > .m");
    if (!m || m.dataset.p || "scrabble" === jeu) return;
    if ("tetris" === jeu || "brick" === jeu) return void queueMicrotask(() => m.dataset.p || (m.dataset.p = m.textContent ? "fixe" : "bulle")); // selon que le niveau a un but écrit
    m.dataset.p = PLACE[jeu] || "bulle";
  }
  const nom = (id) => T("chess" === id ? "Échecs" : (ALL.find((e) => e.id === id) || {}).n || "");
  /* page encore en train d'arriver (réseau lent) : les boutons prennent leur couleur tout de suite, sans attendre la fin */
  const app0 = document.getElementById("app"),
    tot = () => {
      try {
        "loading" === document.readyState && (poser(), document.body.dataset.rct && document.body.classList.remove("arrive"));
      } catch (e) {} // une partie du jeu n'est pas encore là
    };
  if (app0) {
    new MutationObserver(tot).observe(app0, { childList: !0 });
    setTimeout(tot, 0);
  }
  addEventListener("DOMContentLoaded", () => {
    document.body.classList.remove("arrive");
    const e = document.getElementById("app");
    e && new MutationObserver(poser).observe(e, { childList: !0 });
    /* le jour devient la nuit (ou le contraire) pendant une partie */
    const refaire = () => (document.body.dataset.rcf || document.body.dataset.rcr) && fond(document.body.dataset.rcf || "mer");
    new MutationObserver(refaire).observe(document.body, { attributes: !0, attributeFilter: ["data-tx"] });
    addEventListener("resize", refaire); // la tablette tourne
    poser();
  });
  return { poser, couleurs, peindre, noel };
})();
