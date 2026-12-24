/* Style « Récif et tuiles » (choisi par Naka le 24 déc. 2026, page « Calmos, ancien style »).
   1. Parties (JEUX) : l'eau du Récif derrière, une plaquette nacrée (bleu nuit la nuit), les boutons en tuile à la couleur du jeu.
      body[data-rcf="<jeu>"] = eau et plaquette ; body[data-rct="<jeu>"] = seulement les boutons du haut (habillage acheté, lobbies, page Jeux).
   2. Les couleurs --tf, --tg, --th, --tc viennent de la fiche du jeu, comme les tuiles de la page Jeux, un peu plus foncées pour le texte blanc.
   3. Réglages (body[data-rcr]) : la même eau ; le reste est dans recif-reglages.css, avec les notifications.
   poser() est appelé dès que l'écran est écrit (frame(), échecs, dames, Solitaire, Motuiles), AVANT que le jeu mesure sa place ;
   l'observateur retire tout quand on sort. Sous « Bien joué ! », tout reste en place et l'eau s'arrête.
   Les niveaux de fêtes, le mode Noël et les habillages de Noël gardent leur décor. */
const RCF = (() => {
  const JEUX = "memo maze g2048 tetris blocs brick demenage phrase".split(" ");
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
  const couleurs = (id) => {
    /* « page » = le haut de la page Jeux : les mêmes boutons que ceux du lobby « Jeux de mots » (demande de Naka) */
    const j = ALL.find((e) => e.id === ("page" === id ? "mots" : id)),
      f = mel(j.b, "#160c1c", 0.72),
      h = mel(j.a, j.b, 0.3);
    return { f, g: mel(j.a, j.b, 0.86), h, c: mel(h, f, 0.62), d: mel(h, f, 0.3) };
  };
  const peindre = (id, sur) => {
    const c = couleurs(id),
      s = (sur || document.body).style;
    for (const k in c) s.getPropertyValue("--t" + k) !== c[k] && s.setProperty("--t" + k, c[k]);
  };

  /* ---------- l'eau ---------- */
  /* la nuit : les couleurs du Grand récif multipliées par son voile de nuit (nuit.js), comme dans l'aquarium */
  const fois = (s, v) =>
    s.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (c) => {
      const y = hex(v);
      return (
        "#" +
        hex(c)
          .map((x, i) => Math.round((x * y[i]) / 255).toString(16).padStart(2, "0"))
          .join("")
      );
    });
  const LUEURS = [
    [10, 58, 5, "#5ff2ff"],
    [15, 84, 4, "#b6ff9f"],
    [86, 62, 5, "#ff9fd6"],
    [92, 74, 4, "#ff9fd6"],
    [55, 110, 4, "#5ff2ff"],
    [31, 138, 3, "#b6ff9f"],
  ];
  const dessin = (nuit) => {
    const p = (k, w, v) => {
      const s = `<i class="rcpl ${k}">${APLD.svg(w, w, APLD.decor(k, w / 2, w, w * 0.87))}</i>`;
      return nuit ? fois(s, v) : s;
    };
    return (
      (nuit ? APLD.fond().replace(/(<svg class="adr"[\s\S]*?<\/svg>)/, (m) => fois(m, "#304c9e")) : APLD.fond()) +
      p("algues", 90, "#6496dc") +
      p("corail", 80, "#8a96dc") +
      (nuit ? LUEURS.map(([x, y, r, c]) => `<b style="left:${x}%;bottom:${y}px;width:${r}px;height:${r}px;color:${c}"></b>`).join("") : "")
    );
  };
  let eau = null,
    ph = "";
  function fond() {
    const n = document.body.dataset.tx === "n" ? "n" : "d",
      k = n + (APLD.calme() ? "c" : "");
    if (!eau) {
      eau = document.createElement("div");
      eau.id = "rcfd";
      eau.className = "apjfd";
      eau.setAttribute("aria-hidden", "true");
    }
    if (ph !== k) {
      ph = k;
      eau.innerHTML = dessin(n === "n");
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
    if (!e || noel()) return null;
    const enfant = (s) => [...e.children].find((x) => x.matches(s));
    const s = enfant("section.glass.play");
    if (s) {
      const m = /(?:^|\s)pg-([a-z0-9]+)/.exec(s.className);
      if (!m) return null;
      if (m[1] === "chess") {
        const id = s.id === "dmg" ? "draughts" : "chess";
        return { jeu: id, plein: chSkin().cur === "f" };
      }
      if (m[1] === "scrabble") return { jeu: "scrabble", plein: scSkin().cur === "b" };
      return JEUX.includes(m[1]) ? { jeu: m[1], plein: !0 } : null;
    }
    if (enfant("#sog")) return document.body.classList.contains("xs-solitaire") ? null : { jeu: "solitaire", plein: !0 };
    const l = enfant(".rclb");
    if (l) return { jeu: l.dataset.j, plein: !1 };
    /* lobby des mots : le bouton Jouer et le haut prennent la couleur du jeu choisi (mots-decor.css) */
    const m = enfant(".wlf.wld");
    if (m) return { jeu: m.dataset.g, plein: !1 };
    const h = enfant("header.top");
    if (h && h.querySelector(".ntb") && "games" === document.body.dataset.xt) return { jeu: "page", plein: !1 };
    return null;
  }
  const set = (k, v) => {
    const d = document.body.dataset;
    v ? d[k] !== v && (d[k] = v) : k in d && delete d[k];
  };
  function poser() {
    const e = document.getElementById("app");
    if (!e) return;
    const vw = [...e.children].some((x) => x.classList.contains("vw"));
    if (vw) return void (document.body.dataset.rcf && set("rcv", "1"));
    set("rcv", "");
    const q = ecran(),
      reg = [...e.children].some((x) => x.matches(".rg2, .oth")); // Réglages, Autres paramètres
    set("rcr", reg ? "1" : "");
    q && peindre(q.jeu);
    set("rct", q ? q.jeu : "");
    set("rcf", q && q.plein ? q.jeu : "");
    if (q && q.plein) {
      fond();
      const t = e.querySelector(".top.stk > .tl, .top.stk > .sott");
      t && (t.dataset.nom = nom(q.jeu));
    } else reg ? fond() : eau && eau.remove();
  }
  const nom = (id) => T("chess" === id ? "Échecs" : (ALL.find((e) => e.id === id) || {}).n || "");
  addEventListener("DOMContentLoaded", () => {
    const e = document.getElementById("app");
    e && new MutationObserver(poser).observe(e, { childList: !0 });
    /* le jour devient la nuit (ou le contraire) pendant une partie */
    new MutationObserver(() => (document.body.dataset.rcf || document.body.dataset.rcr) && fond()).observe(document.body, { attributes: !0, attributeFilter: ["data-tx"] });
    poser();
  });
  /* le puits est clair de jour : les jeux dessinés sur une toile en tiennent compte */
  const clair = () => !!document.body.dataset.rcf && document.body.dataset.tx !== "n";
  return { poser, couleurs, peindre, clair, noel };
})();
