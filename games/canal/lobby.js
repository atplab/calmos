// Bouchons au ponton (id « canal ») : lobby « Le ponton » (cnlLobby()).
// Porte d'entrée des jeux de bateaux : en haut, le choix du jeu en onglets DOM (comme la Salle de jeux
// et les Jeux de société) ; au milieu, une scène dessinée ; en bas, le bouton de départ et les niveaux
// du palier en cours.
// La scène est un CANVAS 2D, pas du CSS 3D ni Three.js :
//   - il faut une mer qui bouge, un navire qui roule au rythme de la houle, un reflet déformé et un
//     scintillement de soleil : des plans CSS tournés ne savent pas faire ça (ni dégradé par tranche,
//     ni reflet, ni écume) et il aurait fallu des dizaines d'éléments animés en continu ;
//   - Three.js coûterait ~600 Ko dans un index.html déjà de 6 Mo, pour une scène sans vraie profondeur ;
//   - le canvas 2D est déjà la technique maison pour les décors du jeu (games/canal/decors.js), donc la
//     scène du lobby et celle du plateau sont peintes de la même façon.
// Le lobby reflète le lieu en cours : ciel, mer, lointain et lumière viennent de CanalDecors.decor(n)
// (nom, etape/etapes, prec, suiv, palette). Rien ici ne touche aux règles ni à la génération (niveaux.js).
(() => {
  "use strict";
  const ID = "canal",
    D = window.CanalDecors,
    PALIER = 5;

  // Les jeux du ponton. En ajouter un : une entrée ici (+ son dessin dans NAVIRES).
  const JEUX = [
    { id: "avenir", c: "À venir", n: "À venir", s: "Un troisième jeu de bateaux", ok: 0 },
    { id: "canal", c: "Bouchons", n: "Bouchons au ponton", s: "Libère Zeni de l’écluse", ok: 1 },
    { id: "bataille", c: "Bataille", n: "Bataille navale", s: "Repère et coule les navires", ok: 0 },
  ];

  // Icônes au trait, comme le sélecteur de modes de Boule de neige
  const ICO = {
    canal: '<path d="M12 3v13M12 4l6 10h-6M5 17h14l-2 3H7z"/>',
    bataille: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    avenir: '<path d="M4 15c3-3 5 0 8-3s5 0 8-3M4 20c3-3 5 0 8-3s5 0 8-3"/>',
    regles: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V5.5M9 8h7M9 12h5"/>',
    skin: '<path d="M12 3c-3 3-7 3-7 3s0 9 7 15c7-6 7-15 7-15s-4 0-7-3z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  };
  const ico = (k) => `<svg class="cnlLic" viewBox="0 0 24 24" aria-hidden="true">${ICO[k] || ""}</svg>`;
  const lvSave = () => Math.max(1, Math.floor(st.get("cn:lv", 1)) || 1);
  const RM = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches || (window.CALM && CALM());
    } catch (e) {
      return !1;
    }
  };

  // ---------- petits outils ----------
  const mel = (c1, c2, t) => {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const A = p(c1),
      B = p(c2);
    return (
      "#" +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * t)
          .toString(16)
          .padStart(2, "0"),
      ).join("")
    );
  };
  const alea = (graine) => {
    let s = graine >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const ell = (g, x, y, a, b) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), 0, 0, 7);
  };
  const rr = (g, x, y, w, h, r) => {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  };

  // ---------- état ----------
  let JL = 1, // onglet choisi (Bouchons au ponton, au milieu)
    PL = 0, // palier affiché
    ARR = [],
    IV = 0,
    RAF = 0,
    CV = null,
    C = null,
    W = 0,
    H = 0,
    DPR = 1,
    FOND = null, // ciel + lointain + mer de base (pré-rendus)
    FLEC = [], // scintillement du soleil
    NAV = null, // navire pré-rendu { c, L, wl }
    PLAN = [], // décor du second plan (ponton, autres navires)
    REF = null, // le même, retourné, pour le reflet
    GEO = null, // repères de la scène
    CLE = "",
    T0 = 0,
    CX = 0, // parallaxe
    CY = 0;
  const vivant = () => !!document.getElementById("cnlL");
  const decN = () => D.decor(PL * PALIER + 1);

  const cv = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w * DPR));
    c.height = Math.max(1, Math.ceil(h * DPR));
    const g = c.getContext("2d");
    g.scale(DPR, DPR);
    return [c, g];
  };
  // drawImage avec des coordonnées source en px CSS (les canevas hors écran sont en px écran)
  const tranche = (g, c, sx, sy, sw, sh, dx, dy, dw, dh) =>
    g.drawImage(c, sx * DPR, sy * DPR, sw * DPR, sh * DPR, dx, dy, dw, dh);

  // ---------- lointain (silhouettes posées sur l'horizon) ----------
  const LOIN = {
    montagnes(g, x0, x1, hz, s, d) {
      const r = alea(7),
        c1 = mel(d.roc[1], d.ciel[1], 0.18),
        c2 = mel(d.roc[0], d.ciel[1], 0.38);
      for (const [c, k, n] of [
        [c2, 0.8, 7],
        [c1, 1, 5],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x0, hz);
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n;
          g.lineTo(x - (x1 - x0) / (2 * n), hz - s * k * (0.35 + r() * 0.65));
          g.lineTo(x, hz - s * k * (0.1 + r() * 0.25));
        }
        g.lineTo(x1, hz);
        g.closePath();
        g.fill();
      }
    },
    foret(g, x0, x1, hz, s, d) {
      g.fillStyle = mel(d.herbe, d.ciel[1], 0.2);
      const n = Math.max(10, Math.round((x1 - x0) / (s * 0.5))),
        r = alea(11);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          h = s * (0.45 + r() * 0.55);
        g.beginPath();
        g.moveTo(x - s * 0.22, hz);
        g.lineTo(x, hz - h);
        g.lineTo(x + s * 0.22, hz);
        g.fill();
      }
    },
    arbres(g, x0, x1, hz, s, d) {
      g.fillStyle = mel(d.herbe, d.ciel[1], 0.22);
      const n = Math.max(6, Math.round((x1 - x0) / (s * 0.9))),
        r = alea(13);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          h = s * (0.3 + r() * 0.4);
        ell(g, x, hz - h * 0.7, h * 0.8, h * 0.7);
        g.fill();
        g.fillRect(x - s * 0.04, hz - h * 0.8, s * 0.08, h * 0.8);
      }
    },
    tours(g, x0, x1, hz, s, d) {
      g.fillStyle = mel(d.roc[0], d.ciel[1], 0.24);
      const r = alea(17);
      for (let i = 0; i < 7; i++) {
        const x = x0 + (x1 - x0) * (0.08 + i * 0.14),
          w = s * (0.18 + r() * 0.2),
          h = s * (0.4 + r() * 0.8);
        g.fillRect(x, hz - h, w, h);
        g.fillRect(x - w * 0.14, hz - h - s * 0.07, w * 1.28, s * 0.07);
      }
    },
    mer(g, x0, x1, hz, s, d) {
      g.fillStyle = mel(d.eau[1], d.ciel[1], 0.42);
      g.fillRect(x0, hz - s * 0.1, x1 - x0, s * 0.1);
    },
    toits(g, x0, x1, hz, s, d) {
      const r = alea(19),
        cm = mel(d.berge[1], d.ciel[1], 0.2),
        ct = mel(d.accent, d.ciel[1], 0.22);
      const n = Math.max(6, Math.round((x1 - x0) / (s * 1.1)));
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n,
          w = s * (0.5 + r() * 0.4),
          h = s * (0.3 + r() * 0.5);
        g.fillStyle = cm;
        g.fillRect(x, hz - h, w, h);
        g.fillStyle = ct;
        g.beginPath();
        g.moveTo(x - w * 0.12, hz - h);
        g.lineTo(x + w / 2, hz - h - s * 0.26);
        g.lineTo(x + w * 1.12, hz - h);
        g.fill();
      }
    },
  };

  // ---------- navires ----------
  // Dessinés de profil, proue à gauche, vus d'un rien au-dessus. Repère : x et y en fractions de L
  // (longueur hors tout) ; la flottaison est à y = 0,44.
  const WL = 0.44;
  function coque(g, L) {
    g.beginPath();
    g.moveTo(0.035 * L, 0.3 * L);
    g.quadraticCurveTo(0.045 * L, 0.42 * L, 0.125 * L, 0.495 * L);
    g.lineTo(0.865 * L, 0.5 * L);
    g.quadraticCurveTo(0.958 * L, 0.495 * L, 0.965 * L, 0.355 * L);
    g.lineTo(0.965 * L, 0.322 * L);
    g.quadraticCurveTo(0.62 * L, 0.362 * L, 0.35 * L, 0.354 * L);
    g.quadraticCurveTo(0.15 * L, 0.347 * L, 0.035 * L, 0.3 * L);
    g.closePath();
  }
  // coque de guerre : plus longue, plus basse, pont continu
  function coqueG(g, L) {
    g.beginPath();
    g.moveTo(0.02 * L, 0.29 * L);
    g.quadraticCurveTo(0.03 * L, 0.42 * L, 0.1 * L, 0.49 * L);
    g.lineTo(0.9 * L, 0.492 * L);
    g.quadraticCurveTo(0.975 * L, 0.485 * L, 0.98 * L, 0.355 * L);
    g.lineTo(0.98 * L, 0.338 * L);
    g.quadraticCurveTo(0.6 * L, 0.362 * L, 0.33 * L, 0.356 * L);
    g.quadraticCurveTo(0.14 * L, 0.35 * L, 0.02 * L, 0.29 * L);
    g.closePath();
  }
  // boîte vue de trois quarts : face avant, flanc qui fuit vers la droite, dessus
  function boite(g, x, y, w, h, p, c) {
    const dx = p * 0.5,
      dy = -p * 0.34;
    g.fillStyle = mel(c, "#1a2026", 0.34);
    g.beginPath();
    g.moveTo(x + w, y);
    g.lineTo(x + w + dx, y + dy);
    g.lineTo(x + w + dx, y + h + dy);
    g.lineTo(x + w, y + h);
    g.closePath();
    g.fill();
    g.fillStyle = mel(c, "#ffffff", 0.3);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dx, y + dy);
    g.lineTo(x + w + dx, y + dy);
    g.lineTo(x + w, y);
    g.closePath();
    g.fill();
    const q = g.createLinearGradient(x, y, x, y + h);
    q.addColorStop(0, mel(c, "#ffffff", 0.12));
    q.addColorStop(1, mel(c, "#0e1a22", 0.22));
    g.fillStyle = q;
    g.fillRect(x, y, w, h);
  }
  const hublots = (g, x, y, w, n, r, c) => {
    g.fillStyle = c;
    for (let i = 0; i < n; i++) {
      ell(g, x + (w * (i + 0.5)) / n, y, r, r);
      g.fill();
    }
  };
  // Zeni, dessiné d'après le personnage de la carte (shared/monde/histoire/carte.js) : corps clair
  // en goutte, yeux fermés et souriants, taches de rousseur, petites nageoires sur les côtés.
  // Repère d'origine : corps de y = -39 (haut) à y = -2 (pieds), x de -15,5 à 15,5.
  // Couleur, motif, joues, accessoire et objet tenu du joueur (shared/ui/zeni-joueur.js) ; comme avant, pas d'antenne à cette taille.
  function zeni(g, x, y, h) {
    const k = h / 37,
      l = ZJ.look();
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.translate(0, 2);
    g.fillStyle = "rgba(30,40,40,.22)";
    ell(g, 0, -1, 15, 3.4);
    g.fill();
    const t = ZJ.teinte(l);
    ZJ.canvas(g, l, "der");
    const corps = () => {
      g.beginPath();
      g.moveTo(0, -39);
      g.bezierCurveTo(10, -39, 15.5, -29, 15.5, -19);
      g.bezierCurveTo(15.5, -8, 9, -2, 0, -2);
      g.bezierCurveTo(-9, -2, -15.5, -8, -15.5, -19);
      g.bezierCurveTo(-15.5, -29, -10, -39, 0, -39);
      g.closePath();
    };
    // nageoires (si elles tiennent quelque chose, ZJ.canvas les dessine par-dessus)
    for (const sx of ZJ.mainsPrises(l) ? [] : [-1, 1]) {
      g.fillStyle = l.c ? t.clair : "#f6f6fa";
      g.strokeStyle = l.c ? t.corps : "#cbd0e0";
      g.lineWidth = 1;
      ell(g, sx * 14.8, -10, 4.6, 4.6);
      g.fill();
      g.stroke();
    }
    const q = t.lin ? g.createLinearGradient(-9, -39, 3, -2) : g.createRadialGradient(-4.3, -29.4, 0, -4.3, -29.4, 26);
    t.s.forEach((c, i) => q.addColorStop(3 === t.s.length && !t.lin ? [0, 0.55, 1][i] : i / (t.s.length - 1), c));
    corps();
    g.fillStyle = q;
    g.fill();
    g.save();
    corps();
    g.clip();
    g.fillStyle = "rgba(255,255,255,.6)";
    g.save();
    g.translate(-6.4, -30);
    g.rotate(0.314);
    ell(g, 0, 0, 3.2, 5.4);
    g.fill();
    g.restore();
    g.restore();
    ZJ.canvas(g, l, "sur");
    // yeux fermés, sourire
    g.lineCap = "round";
    g.strokeStyle = t.sombre || "panda" === l.m ? "#f6f2ff" : "#4a4290";
    g.lineWidth = 1.8;
    for (const ox of [-9.2, 2.4]) {
      g.beginPath();
      g.moveTo(ox, -23);
      g.quadraticCurveTo(ox + 3.4, -19.8, ox + 6.8, -23);
      g.stroke();
    }
    g.strokeStyle = t.sombre ? "#f6f2ff" : "#7a6cc0";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-2.8, -16.4);
    g.quadraticCurveTo(0, -13.8, 2.8, -16.4);
    g.stroke();
    // taches de rousseur
    g.fillStyle = "#efb63e";
    for (const [fx, fy, fr] of l.j ? [] : [
      [-11.8, -18.4, 1.1],
      [-9.6, -16, 1.1],
      [-12.6, -15.2, 0.9],
      [11.8, -18.4, 1.1],
      [9.6, -16, 1.1],
      [12.6, -15.2, 0.9],
    ]) {
      ell(g, fx, fy, fr, fr);
      g.fill();
    }
    ZJ.canvas(g, l);
    g.restore();
  }

  // La péniche de Zeni (jeu « Bouchons au ponton »)
  function peniche(g, L, d) {
    const co = "#d9776a",
      li = "#fbeee0",
      pont = "#d7bd90";
    // reflet d'eau sous la coque + partie immergée
    g.save();
    coque(g, L);
    const q = g.createLinearGradient(0, 0.28 * L, 0, 0.5 * L);
    q.addColorStop(0, mel(co, "#ffffff", 0.3));
    q.addColorStop(0.55, co);
    q.addColorStop(1, mel(co, "#0e2a33", 0.5));
    g.fillStyle = q;
    g.fill();
    g.clip();
    // liseré clair à hauteur du pont
    g.fillStyle = li;
    g.fillRect(0, 0.352 * L, L, 0.022 * L);
    // bande de flottaison
    g.fillStyle = mel(co, "#2b1a16", 0.55);
    g.fillRect(0, WL * L - 0.012 * L, L, 0.02 * L);
    // partie sous l'eau, teintée par la mer
    g.fillStyle = d.eau[0];
    g.globalAlpha = 0.6;
    g.fillRect(0, WL * L, L, 0.1 * L);
    g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = "rgba(30,20,15,.35)";
    g.lineWidth = Math.max(1, L * 0.004);
    coque(g, L);
    g.stroke();
    // pont entrevu + pavois
    g.fillStyle = pont;
    g.beginPath();
    g.moveTo(0.04 * L, 0.299 * L);
    g.quadraticCurveTo(0.15 * L, 0.344 * L, 0.35 * L, 0.351 * L);
    g.quadraticCurveTo(0.62 * L, 0.359 * L, 0.962 * L, 0.319 * L);
    g.lineTo(0.962 * L, 0.306 * L);
    g.quadraticCurveTo(0.62 * L, 0.346 * L, 0.35 * L, 0.338 * L);
    g.quadraticCurveTo(0.15 * L, 0.331 * L, 0.04 * L, 0.286 * L);
    g.closePath();
    g.fill();
    // cale avant
    boite(g, 0.14 * L, 0.3 * L, 0.24 * L, 0.045 * L, 0.03 * L, "#c9a269");
    // château arrière
    boite(g, 0.5 * L, 0.2 * L, 0.3 * L, 0.145 * L, 0.05 * L, "#f6eeda");
    g.fillStyle = "rgba(60,45,30,.35)";
    g.fillRect(0.5 * L, 0.2 * L, 0.3 * L, 0.006 * L);
    hublots(g, 0.52 * L, 0.262 * L, 0.26 * L, 5, 0.012 * L, "#ffe7a6");
    // porte et bouée de sauvetage
    g.fillStyle = "#b9a076";
    g.fillRect(0.763 * L, 0.282 * L, 0.03 * L, 0.063 * L);
    g.fillStyle = "#e8713f";
    ell(g, 0.512 * L, 0.3 * L, 0.018 * L, 0.018 * L);
    g.fill();
    g.fillStyle = "#f6eeda";
    ell(g, 0.512 * L, 0.3 * L, 0.008 * L, 0.008 * L);
    g.fill();
    boite(g, 0.55 * L, 0.142 * L, 0.2 * L, 0.06 * L, 0.04 * L, "#efe4cc");
    g.fillStyle = "rgba(60,45,30,.3)";
    g.fillRect(0.55 * L, 0.142 * L, 0.2 * L, 0.005 * L);
    hublots(g, 0.57 * L, 0.173 * L, 0.16 * L, 3, 0.011 * L, "#ffe7a6");
    // timonerie
    boite(g, 0.6 * L, 0.096 * L, 0.11 * L, 0.048 * L, 0.03 * L, "#fbf4e4");
    g.fillStyle = "#86b8cc";
    g.fillRect(0.607 * L, 0.106 * L, 0.096 * L, 0.026 * L);
    g.fillStyle = "rgba(255,255,255,.45)";
    g.fillRect(0.607 * L, 0.106 * L, 0.096 * L, 0.009 * L);
    g.fillStyle = "rgba(60,45,30,.35)";
    g.fillRect(0.596 * L, 0.092 * L, 0.122 * L, 0.007 * L);
    // cheminée
    const cg = g.createLinearGradient(0.752 * L, 0, 0.802 * L, 0);
    cg.addColorStop(0, "#f0e2c6");
    cg.addColorStop(0.45, "#cdb892");
    cg.addColorStop(1, "#9c8763");
    g.fillStyle = cg;
    g.fillRect(0.752 * L, 0.124 * L, 0.05 * L, 0.082 * L);
    g.fillStyle = "#4a3f33";
    g.fillRect(0.746 * L, 0.117 * L, 0.062 * L, 0.014 * L);
    g.fillStyle = li;
    g.fillRect(0.752 * L, 0.147 * L, 0.05 * L, 0.014 * L);
    // mât, vergue, haubans, fanion
    g.strokeStyle = "#7d5f3e";
    g.lineWidth = Math.max(1.4, L * 0.008);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0.4 * L, 0.345 * L);
    g.lineTo(0.4 * L, 0.05 * L);
    g.stroke();
    g.lineWidth = Math.max(1, L * 0.005);
    g.beginPath();
    g.moveTo(0.33 * L, 0.125 * L);
    g.lineTo(0.47 * L, 0.125 * L);
    g.stroke();
    g.strokeStyle = "rgba(70,55,40,.5)";
    g.lineWidth = Math.max(0.8, L * 0.0025);
    for (const [x, y] of [
      [0.09, 0.3],
      [0.62, 0.2],
      [0.33, 0.125],
      [0.47, 0.125],
    ]) {
      g.beginPath();
      g.moveTo(0.4 * L, 0.055 * L);
      g.lineTo(x * L, y * L);
      g.stroke();
    }
    g.fillStyle = "#5fb3a6";
    g.beginPath();
    g.moveTo(0.4 * L, 0.052 * L);
    g.lineTo(0.47 * L, 0.072 * L);
    g.lineTo(0.4 * L, 0.095 * L);
    g.fill();
    // lanterne au mât
    const hal = g.createRadialGradient(0.4 * L, 0.14 * L, 0, 0.4 * L, 0.14 * L, 0.07 * L);
    hal.addColorStop(0, "rgba(255,230,160,.75)");
    hal.addColorStop(1, "rgba(255,230,160,0)");
    g.fillStyle = hal;
    g.fillRect(0.33 * L, 0.07 * L, 0.14 * L, 0.14 * L);
    g.fillStyle = "#ffdc85";
    ell(g, 0.4 * L, 0.14 * L, 0.012 * L, 0.014 * L);
    g.fill();
    // pare-battages
    g.fillStyle = "#6d5a44";
    for (const x of [0.46, 0.55, 0.64]) {
      ell(g, x * L, 0.385 * L, 0.018 * L, 0.022 * L);
      g.fill();
    }
    // garde-corps avant
    g.strokeStyle = "rgba(250,246,236,.8)";
    g.lineWidth = Math.max(0.8, L * 0.003);
    for (let i = 0; i < 9; i++) {
      const x = (0.07 + i * 0.035) * L,
        y = 0.3 * L + (0.052 * L * i) / 9;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - 0.03 * L);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(0.07 * L, 0.272 * L);
    g.quadraticCurveTo(0.2 * L, 0.312 * L, 0.39 * L, 0.322 * L);
    g.stroke();
    zeni(g, 0.245 * L, 0.3 * L, 0.112 * L);
    // nom sur l'étrave
    g.fillStyle = "rgba(255,250,235,.85)";
    g.font = "700 " + Math.round(L * 0.026) + "px system-ui,sans-serif";
    g.save();
    g.translate(0.09 * L, 0.345 * L);
    g.rotate(-0.1);
    g.fillText("ZENI", 0, 0);
    g.restore();
  }

  // Le bâtiment gris de la bataille navale (décor seulement : aucune règle n'est codée).
  // Tout est posé sur la ligne de pont PONT : les blocs se touchent et rien ne flotte en l'air.
  const PONT = 0.345;
  function cuirasse(g, L, d) {
    const co = "#7d878e";
    const coqueP = () => {
      g.beginPath();
      g.moveTo(0.025 * L, 0.3 * L);
      g.quadraticCurveTo(0.032 * L, 0.425 * L, 0.1 * L, 0.487 * L);
      g.lineTo(0.9 * L, 0.49 * L);
      g.quadraticCurveTo(0.972 * L, 0.486 * L, 0.978 * L, PONT * L);
      g.lineTo(0.17 * L, PONT * L);
      g.closePath();
    };
    g.save();
    coqueP();
    const q = g.createLinearGradient(0, 0.3 * L, 0, 0.49 * L);
    q.addColorStop(0, mel(co, "#ffffff", 0.26));
    q.addColorStop(0.6, co);
    q.addColorStop(1, mel(co, "#10181e", 0.5));
    g.fillStyle = q;
    g.fill();
    g.clip();
    g.fillStyle = mel(co, "#20282e", 0.55);
    g.fillRect(0, WL * L - 0.01 * L, L, 0.018 * L);
    g.fillStyle = d.eau[0];
    g.globalAlpha = 0.6;
    g.fillRect(0, WL * L, L, 0.1 * L);
    g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = "rgba(25,35,42,.45)";
    g.lineWidth = Math.max(1, L * 0.004);
    coqueP();
    g.stroke();
    // pont entrevu (les superstructures s'y appuient)
    const EP = 0.013 * L;
    g.fillStyle = mel(co, "#ffffff", 0.3);
    g.beginPath();
    g.moveTo(0.025 * L, 0.3 * L);
    g.lineTo(0.17 * L, PONT * L);
    g.lineTo(0.978 * L, PONT * L);
    g.lineTo(0.978 * L, PONT * L - EP);
    g.lineTo(0.17 * L, PONT * L - EP);
    g.lineTo(0.038 * L, 0.292 * L);
    g.closePath();
    g.fill();
    const P = 0.028 * L; // même profondeur pour tous les blocs : ils s'alignent
    // tourelles, posées sur le pont, canons vers l'extérieur
    const tourelle = (x0, w, sens) => {
      const y = PONT * L - 0.052 * L;
      g.strokeStyle = mel(co, "#3a4248", 0.45);
      g.lineWidth = Math.max(1.6, L * 0.0105);
      g.lineCap = "round";
      for (const o of [-0.009, 0.009]) {
        g.beginPath();
        g.moveTo((sens > 0 ? x0 + w * 0.5 : x0 + w * 0.5) * 1, y + 0.022 * L + o * L);
        g.lineTo(sens > 0 ? x0 + w + 0.12 * L : x0 - 0.12 * L, y + 0.012 * L + o * L);
        g.stroke();
      }
      boite(g, x0, y, w, 0.052 * L + 0.004 * L, P, mel(co, "#ffffff", 0.14));
    };
    tourelle(0.185 * L, 0.115 * L, -1);
    tourelle(0.73 * L, 0.115 * L, 1);
    // bloc central : il descend jusqu'au pont
    boite(g, 0.38 * L, 0.235 * L, 0.32 * L, (PONT - 0.235) * L + 0.004 * L, P, mel(co, "#ffffff", 0.2));
    hublots(g, 0.4 * L, 0.3 * L, 0.2 * L, 4, 0.011 * L, "#cfe4ee");
    // passerelle, posée sur le toit du bloc central
    boite(g, 0.41 * L, 0.175 * L, 0.15 * L, 0.064 * L, P * 0.85, mel(co, "#ffffff", 0.28));
    hublots(g, 0.425 * L, 0.205 * L, 0.12 * L, 3, 0.009 * L, "#cfe4ee");
    // timonerie, posée sur la passerelle
    boite(g, 0.437 * L, 0.138 * L, 0.096 * L, 0.041 * L, P * 0.7, mel(co, "#ffffff", 0.4));
    g.fillStyle = "#86b8cc";
    g.fillRect(0.444 * L, 0.147 * L, 0.082 * L, 0.019 * L);
    // mât, planté sur le toit de la timonerie
    g.strokeStyle = mel(co, "#2a3238", 0.4);
    g.lineWidth = Math.max(1.4, L * 0.007);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0.485 * L, 0.14 * L);
    g.lineTo(0.485 * L, 0.052 * L);
    g.moveTo(0.44 * L, 0.084 * L);
    g.lineTo(0.53 * L, 0.084 * L);
    g.stroke();
    // cheminée, assise sur le toit du bloc central
    boite(g, 0.6 * L, 0.152 * L, 0.07 * L, 0.087 * L, P * 0.8, mel(co, "#ffffff", 0.1));
    g.fillStyle = "#2f373d";
    g.fillRect(0.594 * L, 0.144 * L, 0.082 * L, 0.016 * L);
    g.fillStyle = mel(co, "#ffffff", 0.35);
    g.fillRect(0.6 * L, 0.176 * L, 0.07 * L, 0.012 * L);
    // garde-corps sur le pont libre
    g.strokeStyle = "rgba(240,246,248,.55)";
    g.lineWidth = Math.max(0.8, L * 0.003);
    for (const [a, b] of [
      [0.3, 0.375],
      [0.845, 0.965],
    ]) {
      g.beginPath();
      g.moveTo(a * L, PONT * L - 0.03 * L);
      g.lineTo(b * L, PONT * L - 0.03 * L);
      g.stroke();
      for (let x = a; x <= b; x += 0.022) {
        g.beginPath();
        g.moveTo(x * L, PONT * L - 0.03 * L);
        g.lineTo(x * L, PONT * L - EP);
        g.stroke();
      }
    }
  }
  // Troisième place : une silhouette dans la brume
  function silhouette(g, L, d) {
    g.save();
    g.globalAlpha = 0.5;
    coque(g, L);
    g.fillStyle = mel(d.ciel[1], "#5a6a74", 0.55);
    g.fill();
    g.fillStyle = mel(d.ciel[1], "#5a6a74", 0.5);
    g.fillRect(0.5 * L, 0.2 * L, 0.3 * L, 0.15 * L);
    g.fillRect(0.55 * L, 0.14 * L, 0.2 * L, 0.06 * L);
    g.fillRect(0.782 * L, 0.125 * L, 0.052 * L, 0.082 * L);
    g.fillRect(0.396 * L, 0.06 * L, 0.01 * L, 0.29 * L);
    g.restore();
  }
  const NAVIRES = { canal: peniche, bataille: cuirasse, avenir: silhouette };

  // ---------- second plan : ce qui rappelle le jeu, posé plus loin sur l'eau ----------
  // Coque simple (profil, proue à gauche) dans une boîte l × h, flottaison à wl.
  function petiteCoque(g, x0, l, wl, hc, co, sens) {
    g.save();
    g.translate(x0 + (sens < 0 ? l : 0), 0);
    g.scale(sens < 0 ? -1 : 1, 1);
    g.beginPath();
    g.moveTo(0.02 * l, wl - hc);
    g.quadraticCurveTo(0.03 * l, wl - hc * 0.2, 0.12 * l, wl + hc * 0.22);
    g.lineTo(0.86 * l, wl + hc * 0.24);
    g.quadraticCurveTo(0.97 * l, wl + hc * 0.2, 0.98 * l, wl - hc * 0.75);
    g.lineTo(0.98 * l, wl - hc * 0.9);
    g.quadraticCurveTo(0.5 * l, wl - hc * 0.82, 0.02 * l, wl - hc);
    g.closePath();
    const q = g.createLinearGradient(0, wl - hc, 0, wl + hc * 0.3);
    q.addColorStop(0, mel(co, "#ffffff", 0.3));
    q.addColorStop(0.62, co);
    q.addColorStop(1, mel(co, "#0e2a33", 0.45));
    g.fillStyle = q;
    g.fill();
    g.restore();
  }
  // Ponton avec des barques amarrées : le port d'attache de « Bouchons au ponton »
  function pontonFond(g, l, h, d) {
    const wl = h * 0.72,
      bois = mel(d.pilier, "#8a6a40", 0.3);
    // tablier et pieux
    g.fillStyle = mel(bois, "#ffffff", 0.25);
    g.fillRect(0.04 * l, wl - 0.3 * h, 0.92 * l, 0.055 * h);
    g.fillStyle = mel(bois, "#2a1c10", 0.3);
    g.fillRect(0.04 * l, wl - 0.245 * h, 0.92 * l, 0.022 * h);
    for (let i = 0; i < 6; i++) {
      const x = 0.07 * l + i * 0.166 * l;
      g.fillStyle = mel(bois, "#2a1c10", 0.45);
      g.fillRect(x, wl - 0.24 * h, 0.014 * l, 0.26 * h);
    }
    // bittes d'amarrage
    g.fillStyle = mel(bois, "#ffffff", 0.4);
    for (const x of [0.16, 0.5, 0.84]) g.fillRect(x * l, wl - 0.36 * h, 0.016 * l, 0.06 * h);
    // barques amarrées le long du ponton
    const CO = ["#d9776a", "#4f6fa3", "#5c9468", "#c9824f"];
    [
      [0.06, 0.26, 1],
      [0.38, 0.23, -1],
      [0.68, 0.27, 1],
    ].forEach(([x, w, sens], i) => {
      const lb = w * l,
        hc = 0.085 * h;
      petiteCoque(g, x * l, lb, wl, hc, CO[i % CO.length], sens);
      g.fillStyle = mel(CO[i % CO.length], "#ffffff", 0.72);
      g.fillRect((x + w * 0.42) * l, wl - hc * 1.9, lb * 0.22, hc * 1.1);
      if (i === 1) {
        g.strokeStyle = "#7d5f3e";
        g.lineWidth = Math.max(1, l * 0.004);
        g.beginPath();
        g.moveTo((x + w * 0.5) * l, wl - hc);
        g.lineTo((x + w * 0.5) * l, wl - hc * 4.2);
        g.stroke();
        g.fillStyle = "#fffaf0";
        g.beginPath();
        g.moveTo((x + w * 0.5) * l, wl - hc * 4);
        g.quadraticCurveTo((x + w * 0.2) * l, wl - hc * 2.4, (x + w * 0.46) * l, wl - hc * 1.3);
        g.closePath();
        g.fill();
      }
    });
  }
  // Navires de la bataille navale : la taille dit le nombre de cases (le gros en fait 5)
  function petitNavire(cases) {
    return (g, l, h, d) => {
      const wl = h * 0.72,
        hc = 0.38 * h,
        co = "#7d878e";
      petiteCoque(g, 0, l, wl, hc, co, 1);
      g.fillStyle = mel(co, "#ffffff", 0.32);
      g.fillRect(0.06 * l, wl - hc * 0.98, 0.88 * l, hc * 0.1);
      if (cases >= 3) {
        g.fillStyle = mel(co, "#ffffff", 0.2);
        g.fillRect(0.4 * l, wl - hc * 1.75, 0.2 * l, hc * 0.85);
        g.fillStyle = mel(co, "#ffffff", 0.34);
        g.fillRect(0.44 * l, wl - hc * 2.2, 0.11 * l, hc * 0.5);
        g.fillStyle = mel(co, "#2a3238", 0.28);
        g.fillRect(0.63 * l, wl - hc * 1.6, 0.06 * l, hc * 0.68);
        g.fillStyle = mel(co, "#ffffff", 0.16);
        g.fillRect(0.15 * l, wl - hc * 1.32, 0.1 * l, hc * 0.38);
        g.strokeStyle = mel(co, "#2a3238", 0.3);
        g.lineWidth = Math.max(1.2, l * 0.014);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(0.19 * l, wl - hc * 1.45);
        g.lineTo(0.05 * l, wl - hc * 1.6);
        g.stroke();
        g.strokeStyle = mel(co, "#2a3238", 0.4);
        g.lineWidth = Math.max(1, l * 0.008);
        g.beginPath();
        g.moveTo(0.495 * l, wl - hc * 2.2);
        g.lineTo(0.495 * l, wl - hc * 2.95);
        g.moveTo(0.44 * l, wl - hc * 2.68);
        g.lineTo(0.55 * l, wl - hc * 2.68);
        g.stroke();
      } else {
        g.fillStyle = mel(co, "#ffffff", 0.3);
        g.fillRect(0.42 * l, wl - hc * 1.6, 0.19 * l, hc * 0.68);
        g.fillStyle = mel(co, "#2a3238", 0.28);
        g.fillRect(0.63 * l, wl - hc * 1.42, 0.05 * l, hc * 0.5);
        g.strokeStyle = mel(co, "#2a3238", 0.4);
        g.lineWidth = Math.max(1, l * 0.009);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(0.5 * l, wl - hc * 1.6);
        g.lineTo(0.5 * l, wl - hc * 2.35);
        g.stroke();
      }
    };
  }
  // Une barque seule, amarrée à sa bitte, plus loin sur l'eau
  function barqueFond(g, l, h, d) {
    const wl = h * 0.72,
      hc = h * 0.26;
    petiteCoque(g, 0.04 * l, l * 0.8, wl, hc, "#5c9468", -1);
    g.fillStyle = "#e9ddc0";
    g.fillRect(0.34 * l, wl - hc * 1.6, 0.2 * l, hc * 0.7);
    g.strokeStyle = mel(d.pilier, "#2a1c10", 0.35);
    g.lineWidth = Math.max(1.2, l * 0.02);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0.9 * l, wl - hc * 1.9);
    g.lineTo(0.9 * l, wl + hc * 0.2);
    g.stroke();
    g.lineWidth = Math.max(1, l * 0.008);
    g.strokeStyle = "rgba(90,70,45,.55)";
    g.beginPath();
    g.moveTo(0.86 * l, wl - hc * 1.6);
    g.quadraticCurveTo(0.78 * l, wl - hc * 0.5, 0.7 * l, wl - hc * 1.1);
    g.stroke();
  }
  // Ce que chaque jeu montre au second plan : { dessin, longueur, position }
  const PLANS = {
    canal: (G) => [
      { f: pontonFond, l: Math.min(W * 0.42, G.L * 0.85), x: -0.28, y: 0.38 },
      { f: barqueFond, l: Math.min(W * 0.14, G.L * 0.3), x: 0.36, y: 0.26 },
    ],
    bataille: (G) => [
      { f: petitNavire(3), l: G.L * 0.6 * 0.72, x: -0.32, y: 0.44 },
      { f: petitNavire(2), l: G.L * 0.4 * 0.72, x: 0.33, y: 0.44 },
    ],
    avenir: () => [],
  };
  function spriteFond(f, l, d) {
    const h = l * 0.42,
      [c, g] = cv(l, h);
    f(g, l, h, d);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = 0.24;
    g.fillStyle = mel(d.ciel[1], "#ffffff", 0.3);
    g.fillRect(0, 0, l, h);
    return { c, w: l, h, wl: h * 0.72 };
  }

  // ---------- scène ----------
  function geo() {
    const s = document.getElementById("cnlLst");
    if (!s) return null;
    const r = s.getBoundingClientRect(),
      haut = Math.max(0, r.top),
      bas = Math.min(H, r.bottom),
      ht = Math.max(120, bas - haut);
    const hz = haut + ht * 0.3, // horizon
      L = Math.min(W * 0.72, ht * 1.05, 980), // longueur du navire (la mâture doit tenir dans la scène)
      sy = hz + (bas - hz) * 0.46; // flottaison du navire
    return { haut, bas, ht, hz, L, sx: W * 0.5, sy, sun: W * 0.63 };
  }

  function fond(d, G) {
    const [c, g] = cv(W + 60, H + 40);
    g.translate(30, 20);
    const hz = G.hz;
    // ciel
    const q = g.createLinearGradient(0, -20, 0, hz);
    q.addColorStop(0, mel(d.ciel[0], "#5b7f9e", 0.26));
    q.addColorStop(0.62, d.ciel[0]);
    q.addColorStop(1, mel(d.ciel[1], "#fff6e2", 0.3));
    g.fillStyle = q;
    g.fillRect(-30, -20, W + 60, hz + 20);
    // halo du soleil
    const sg = g.createRadialGradient(G.sun, hz - G.ht * 0.26, 0, G.sun, hz - G.ht * 0.26, G.ht * 0.62);
    sg.addColorStop(0, "rgba(255,248,214,.6)");
    sg.addColorStop(0.4, "rgba(255,240,196,.2)");
    sg.addColorStop(1, "rgba(255,240,196,0)");
    g.fillStyle = sg;
    g.fillRect(-30, -20, W + 60, hz + 20);
    // nuages
    const r = alea(d.graine ^ 0x5151);
    for (let i = 0; i < 12; i++) {
      const x = r() * (W + 60) - 30,
        y = -10 + r() * (hz * 0.52),
        w = G.ht * (0.22 + r() * 0.42),
        h = w * (0.05 + r() * 0.045),
        bas = y > hz * 0.3;
      g.fillStyle = bas ? mel(d.ciel[1], "#ffffff", 0.7) : mel(d.ciel[0], "#8ea0b4", 0.4);
      g.globalAlpha = bas ? 0.16 + r() * 0.16 : 0.1 + r() * 0.14;
      ell(g, x, y, w, h);
      g.fill();
      ell(g, x + w * 0.45, y + h * 0.45, w * 0.62, h * 0.85);
      g.fill();
      ell(g, x - w * 0.4, y + h * 0.3, w * 0.5, h * 0.7);
      g.fill();
    }
    g.globalAlpha = 1;
    // lointain du lieu
    (LOIN[d.loin] || LOIN.arbres)(g, -30, W + 30, hz + 1, G.ht * 0.22, d);
    // brume à l'horizon
    const bg = g.createLinearGradient(0, hz - G.ht * 0.11, 0, hz);
    bg.addColorStop(0, "rgba(255,255,255,0)");
    bg.addColorStop(1, mel(d.ciel[1], "#ffffff", 0.45) + "99");
    g.fillStyle = bg;
    g.fillRect(-30, hz - G.ht * 0.11, W + 60, G.ht * 0.11);
    // mer
    const mg = g.createLinearGradient(0, hz, 0, H + 20);
    mg.addColorStop(0, mel(d.eau[1], d.ciel[1], 0.34));
    mg.addColorStop(0.16, d.eau[0]);
    mg.addColorStop(0.62, mel(d.eau[0], d.eau[1], 0.7));
    mg.addColorStop(1, mel(d.eau[1], "#06333f", 0.42));
    g.fillStyle = mg;
    g.fillRect(-30, hz, W + 60, H - hz + 20);
    const eg = g.createRadialGradient(G.sun, hz, 0, G.sun, hz, (H - hz) * 1.25);
    eg.addColorStop(0, "rgba(255,244,200,.3)");
    eg.addColorStop(0.45, "rgba(255,240,190,.12)");
    eg.addColorStop(1, "rgba(255,240,190,0)");
    g.fillStyle = eg;
    g.fillRect(-30, hz, W + 60, H - hz + 20);
    return c;
  }

  function flecons(G) {
    const r = alea(0x9e37),
      n = Math.round(Math.min(560, (W * G.ht) / 760)),
      L = [];
    for (let i = 0; i < n; i++) {
      const u = Math.pow(r(), 0.85),
        y = G.hz + (H - G.hz) * u,
        sc = Math.pow(u, 0.75),
        sp = (0.02 + 0.42 * sc) * W,
        x = G.sun + (r() * 2 - 1) * sp * Math.pow(r(), 0.5);
      L.push({
        x,
        y,
        w: 4 + 24 * sc,
        h: 1.5 + 4.6 * sc,
        p: r() * 7,
        v: 0.6 + r() * 1.7,
        a: Math.pow(Math.max(0, 1 - Math.abs(x - G.sun) / (sp * 1.08)), 1.45) * (1 - 0.3 * Math.pow(u, 3)),
        sp,
      });
    }
    return L;
  }

  function vagues(g, d, G, t) {
    const R = 22,
      cr = mel(d.ecume, "#ffffff", 0.45),
      cs = mel(d.eau[1], "#06333f", 0.4);
    g.save();
    g.lineCap = "round";
    for (let i = 0; i < R; i++) {
      const u = (i + 1) / R,
        y = G.hz + (H - G.hz) * Math.pow(u, 1.95),
        sc = Math.pow(u, 1.45),
        r = alea(1000 + i * 37);
      const amp = 1.5 + 17 * sc,
        ph = t * (0.3 + 1.15 * sc) + i * 1.7,
        der = (t * (5 + 46 * sc)) % 260;
      const onde = (x) =>
        y +
        Math.sin(x * 0.0045 + ph * 0.55) * amp * 0.62 +
        Math.sin(x * (0.016 / (0.25 + sc)) + ph) * amp * 0.38;
      // creux sombres, puis crêtes claires : la houle prend du relief
      for (const [col, dy, al, lwk] of [
        [cs, amp * 0.32, 0.05 + 0.1 * sc, 1.8],
        [cr, 0, 0.06 + 0.3 * sc, 1],
      ]) {
        g.strokeStyle = col;
        g.lineWidth = (0.8 + 3.4 * sc) * lwk;
        let x = -60 - der;
        while (x < W + 60) {
          const len = (26 + 190 * sc) * (0.4 + r() * 1.2),
            vide = (16 + 80 * sc) * (0.35 + r() * 1.5);
          g.globalAlpha = al * (0.4 + r() * 0.8);
          g.beginPath();
          g.moveTo(x, onde(x) + dy);
          g.quadraticCurveTo(
            x + len * 0.5,
            onde(x + len * 0.5) + dy - amp * 0.16,
            x + len,
            onde(x + len) + dy,
          );
          g.stroke();
          x += len + vide;
        }
      }
    }
    // chemin du soleil sur l'eau
    const cf = mel(d.ecume, "#fff2bc", 0.78),
      cc = "#fffdf0";
    for (const f of FLEC) {
      const a = f.a * (0.18 + 0.8 * Math.abs(Math.sin(t * f.v + f.p)));
      if (a < 0.04) continue;
      const dx = Math.sin(t * 0.5 + f.p) * f.w * 0.35;
      g.globalAlpha = a * 0.85;
      g.fillStyle = cf;
      rr(g, f.x + dx - f.w / 2, f.y - f.h / 2, f.w, f.h, f.h / 2);
      g.fill();
      if (a > 0.6) {
        g.globalAlpha = (a - 0.6) * 1.6;
        g.fillStyle = cc;
        rr(g, f.x + dx - f.w * 0.3, f.y - f.h * 0.28, f.w * 0.6, f.h * 0.56, f.h * 0.28);
        g.fill();
      }
    }
    g.restore();
  }
  function ecume(g, d, G, t, roul, pil) {
    const L = G.L,
      y = G.sy + pil + L * 0.018;
    g.save();
    g.fillStyle = mel(d.eau[1], "#06333f", 0.3);
    g.globalAlpha = 0.3;
    ell(g, G.sx, y + L * 0.006, L * 0.46, L * 0.018);
    g.fill();
    g.fillStyle = mel(d.ecume, "#ffffff", 0.6);
    for (let i = 0; i < 40; i++) {
      const p = i / 39,
        x = G.sx - L * 0.5 + L * 1.0 * p,
        k = 1 - Math.abs(p - 0.5) * 1.5,
        w = L * (0.012 + 0.03 * Math.abs(Math.sin(t * 1.1 + i * 1.7))),
        h = L * 0.006 * (0.5 + 0.9 * Math.abs(Math.sin(t * 1.6 + i * 2.3)));
      g.globalAlpha = 0.1 + 0.26 * Math.max(0, k) * Math.abs(Math.sin(t * 0.9 + i));
      ell(g, x, y + Math.sin(t * 0.9 + i * 0.7) * L * 0.004, w, h);
      g.fill();
    }
    g.restore();
  }
  function reflet(g, G, t, pil) {
    if (!REF) return;
    const L = NAV.L,
      hw = NAV.w,
      wl = NAV.wl,
      n = 20,
      hs = wl / n,
      y0 = G.sy + pil;
    g.save();
    for (let i = 0; i < n; i++) {
      const a = 0.3 * (1 - i / n) * (1 - i / n);
      if (a < 0.02) continue;
      g.globalAlpha = a;
      const dx = Math.sin(t * 1.9 + i * 0.6) * (1.5 + i * 0.7) + Math.sin(t * 0.8 + i * 0.3) * 2;
      tranche(g, REF, 0, i * hs, hw, hs, G.sx - hw / 2 + dx, y0 + i * hs * 1.06, hw, hs * 1.1);
    }
    g.restore();
    g.globalAlpha = 1;
  }

  function construire() {
    const d = decN(),
      G = geo();
    if (!G) return;
    GEO = G;
    FOND = fond(d, G);
    FLEC = flecons(G);
    const L = G.L,
      hs = L * 0.62,
      [c, g] = cv(L, hs);
    g.translate(0, hs - 0.56 * L); // la flottaison du dessin tombe à wl
    (NAVIRES[JEUX[JL].id] || silhouette)(g, L, d);
    NAV = { c, L, w: L, h: hs, wl: hs - 0.56 * L + WL * L };
    PLAN = (PLANS[JEUX[JL].id] || PLANS.avenir)(G).map((o, i) => {
      const sp = spriteFond(o.f, Math.max(24, o.l), d);
      return {
        s: sp,
        x: G.sx + o.x * W,
        y: G.hz + (G.sy - G.hz) * o.y,
        ph: i * 2.1 + 0.7,
        amp: sp.h * 0.03,
      };
    });
    const [c2, g2] = cv(L, NAV.wl);
    g2.translate(0, NAV.wl);
    g2.scale(1, -1);
    g2.drawImage(c, 0, 0, L, hs);
    REF = c2;
  }

  function image(ts) {
    if (!vivant()) return arreter();
    RAF = requestAnimationFrame(image);
    const t = (ts - T0) / 1000;
    if (!C || !FOND || !GEO) return;
    const d = decN(),
      G = GEO,
      fixe = RM();
    const tt = fixe ? 0 : t;
    C.clearRect(0, 0, W, H);
    C.drawImage(FOND, -30 - CX * 0.22, -20 - CY * 0.18, W + 60, H + 40);
    vagues(C, d, G, tt);
    for (const o of PLAN) {
      const bob = fixe ? 0 : Math.sin(tt * 0.72 + o.ph) * o.amp,
        x = o.x + CX * 0.4,
        y = o.y + bob + CY * 0.25;
      C.save();
      C.globalAlpha = 0.17;
      C.translate(x, y);
      C.scale(1, -1);
      C.drawImage(o.s.c, -o.s.w / 2, -o.s.wl, o.s.w, o.s.h);
      C.restore();
      C.drawImage(o.s.c, x - o.s.w / 2, y - o.s.wl, o.s.w, o.s.h);
    }
    const roul = fixe ? 0 : Math.sin(tt * 0.62) * 0.022 + Math.sin(tt * 0.39 + 1.1) * 0.009,
      pil = fixe ? 0 : (Math.sin(tt * 0.62 + 0.9) * 0.5 + Math.sin(tt * 0.41) * 0.3) * G.L * 0.012;
    reflet(C, { sx: G.sx + CX * 0.8, sy: G.sy }, tt, pil);
    C.save();
    C.translate(G.sx + CX * 0.8, G.sy + pil + CY * 0.5);
    C.rotate(roul);
    C.drawImage(NAV.c, -NAV.w / 2, -NAV.wl, NAV.w, NAV.h);
    C.restore();
    ecume(C, d, { sx: G.sx + CX * 0.8, sy: G.sy + CY * 0.5, L: G.L }, tt, roul, pil);
    // léger assombrissement des bords
    const v = C.createRadialGradient(
      W / 2,
      H * 0.52,
      Math.min(W, H) * 0.35,
      W / 2,
      H * 0.52,
      Math.max(W, H) * 0.78,
    );
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(10,25,35,.22)");
    C.fillStyle = v;
    C.fillRect(0, 0, W, H);
    if (fixe) {
      cancelAnimationFrame(RAF);
      RAF = 0;
    }
  }

  function taille() {
    const w = document.getElementById("cnlL");
    if (!w || !CV) return;
    w.style.setProperty("--off", Math.max(8, Math.round(w.getBoundingClientRect().top + 10)) + "px");
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    CV.width = Math.ceil(W * DPR);
    CV.height = Math.ceil(H * DPR);
    CV.style.width = W + "px";
    CV.style.height = H + "px";
    C = CV.getContext("2d");
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    construire();
    if (!RAF) {
      T0 = performance.now();
      RAF = requestAnimationFrame(image);
    }
  }

  // ---------- entrées ----------
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  function brancher() {
    const s = document.getElementById("cnlLst");
    if (!s) return;
    let dep = null;
    ARR.push(
      Input.sur(
        ["toucher", "glisser", "lacher", "survoler"],
        (a, info) => {
          if (!vivant()) return arreter();
          if (RM()) return;
          const r = s.getBoundingClientRect();
          const pose = (nx, ny) => {
            CX = nx * Math.min(28, W * 0.05);
            CY = ny * 10;
            if (!RAF) {
              T0 = performance.now();
              RAF = requestAnimationFrame(image);
            }
          };
          if (a === "survoler")
            return pose(
              clamp(((info.x - r.left) / r.width - 0.5) * 2),
              clamp(((info.y - r.top) / r.height - 0.5) * 2),
            );
          if (a === "toucher") return void (dep = { x: info.x, y: info.y });
          if (a === "glisser")
            return (
              dep &&
              pose(
                clamp((info.x - dep.x) / Math.min(r.width * 0.42, 300)),
                clamp((info.y - dep.y) / Math.min(r.height * 0.5, 320)),
              )
            );
          dep = null;
          pose(0, 0);
        },
        { cible: s },
      ),
      // balayage pour changer de jeu, comme les tables de la Salle de jeux
      Input.sur(
        ["balayer"],
        (a, info) => {
          if (!vivant()) return arreter();
          if (info.direction === "gauche" || info.direction === "droite")
            act.cnlTab((JL + (info.direction === "gauche" ? 1 : JEUX.length - 1)) % JEUX.length);
        },
        { cible: s },
      ),
    );
  }
  function arreter() {
    document.body.classList.remove("cnlLon");
    cancelAnimationFrame(RAF);
    RAF = 0;
    ARR.forEach((f) => f());
    ARR = [];
    clearInterval(IV);
    IV = 0;
    CV = C = FOND = NAV = REF = GEO = null;
    PLAN = [];
  }
  // ---------- écran ----------
  function rendre() {
    const lv = lvSave(),
      maxP = D.palier(lv),
      J = JEUX[JL],
      base = PL * PALIER + 1;
    const onglets = JEUX.map(
      (g, i) =>
        `<button role="tab" data-a="cnlTab" data-v="${i}" aria-selected="${i === JL}">${ico(g.ok ? g.id : "lock")}${esc(g.c)}</button>`,
    ).join("");
    // Disposition des autres lobbies (Fusion…) : Règles à gauche, Skins à droite, bouton de départ au centre.
    app.innerHTML = `<div class="cnlL" id="cnlL">
<canvas id="cnlLc" aria-label="Le ponton : ${esc(J.n)} sur l’eau"></canvas>
<div class="top stk cnlLt"><button class="back" data-a="back" data-v="home">‹ Accueil</button><span class="tl cnlLti"><b>Le ponton</b><small>Les bateaux de Zeni</small></span><div class="tr"><div class="chip">🫧 ${typeof FLX === "function" ? FLX() : ""}</div></div></div>
<div class="cnlLp" role="tablist" aria-label="Jeux de bateaux">${onglets}</div>
<div class="cnlLst" id="cnlLst"><h2 class="cnlLnm">${esc(J.n)}</h2></div>
<div class="cnlLf"><div class="cnlLsd"><button class="cnlLsq" style="--c:#f2a7c9" data-a="rulesGo" aria-label="Règles">${ico("regles")}<span>Règles</span></button></div><div class="cnlLmid"><button class="cnlLgo" ${J.ok ? `data-a="cnlGo" data-v="${lv}"` : "disabled"}>${J.ok ? (lv > 1 ? "Reprendre le niveau " : "Jouer le niveau ") + lv : "Bientôt au ponton"}</button></div><div class="cnlLsd"><button class="cnlLsq" style="--c:#8fe3ff" data-a="cnlSk" aria-label="Skins">${ico("skin")}<span>Skins</span></button></div></div></div>`;
    document.body.classList.add("cnlLon");
    CV = document.getElementById("cnlLc");
    taille();
    requestAnimationFrame(taille);
    brancher();
    const rs = () => (vivant() ? taille() : arreter());
    addEventListener("resize", rs);
    ARR.push(() => removeEventListener("resize", rs));
    IV = setInterval(() => vivant() || arreter(), 1000);
    window.scrollTo(0, 0);
  }

  function cnlLobby(p) {
    arreter();
    cur = ID;
    nv("games");
    theme(ID);
    const nav = document.getElementById("nav");
    nav && (nav.hidden = !0);
    const maxP = D.palier(lvSave());
    PL = p == null ? maxP : Math.max(0, Math.min(maxP, p | 0));
    rendre();
    try {
      const d = decN();
      window.cnlMu && cnlMu.decor(d.mu, d.graine);
    } catch (e) {}
  }

  Object.assign(act, {
    cnlGo: (v) => {
      const n = Math.max(1, Math.floor(+v) || 1);
      if (n > lvSave() || !JEUX[JL].ok) return;
      arreter();
      cnlPlay(n);
    },
    // Skins de bateaux : boutique à venir (achat contre des bulles)
    cnlSk: () => {
      const old = document.querySelector(".rlo");
      old && old.remove();
      const o = document.createElement("div");
      o.className = "rlo";
      o.innerHTML = `<div class="rlp" role="dialog" aria-label="Skins des bateaux"><div class="rlh"><div class="rll"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO.skin}</svg></div><div><h2>Skins des bateaux</h2><small>Bientôt au ponton</small></div><button class="rlx" aria-label="Fermer">✕</button></div><div class="rlg"><b>Bientôt</b><span>Des coques, des voiles et des couleurs pour la péniche de Zeni, à acheter avec tes bulles 🫧.</span></div><div class="rlt"><b>En attendant : </b>garde tes bulles, elles serviront ici.</div></div>`;
      document.body.appendChild(o);
      const close = () => {
        if (o.dataset.c) return;
        o.dataset.c = 1;
        o.classList.add("out");
        setTimeout(() => o.remove(), 380);
      };
      o.addEventListener("click", (e) => (e.target === o || e.target.closest(".rlx")) && close());
    },
    cnlTab: (v) => {
      const i = Math.max(0, Math.min(JEUX.length - 1, Math.floor(+v) || 0));
      if (i === JL) return;
      JL = i;
      cnlLobby(PL);
    },
  });
  window.cnlLobby = cnlLobby;
})();
