// Bouchons au ponton (id « canal ») : jeu de glissement. Écran de jeu : cnlPlay() (canvas #cnlc, boutons DOM).
// On y entre par le lobby 3D (games/canal/lobby.js) : le bouton Retour du plateau ramène au ponton (act.back("cnl")).
// Logique, solveur et niveaux : games/canal/niveaux.js (window.CanalNiveaux). Contrôles uniquement via Input.sur.
// Les niveaux sont générés dans un Web Worker (le code de niveaux.js est repris tel quel depuis sa balise <script>) ;
// le niveau suivant est préparé pendant la partie. Sans Worker, repli sur le fil principal.
// Sauvegarde (st) : cn:lv = numéro du niveau atteint (le seul état conservé).
(() => {
  const ID = "canal",
    N = window.CanalNiveaux,
    D = window.CanalDecors,
    T = N.TAILLE,
    LIGNE = N.LIGNE,
    SORTI = N.SORTI;
  const MARQUE = "racine.Canal" + "Niveaux = API"; // repère la balise <script> de niveaux.js
    const MQ = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null,
    RM = () => !!(MQ && MQ.matches);
  const lvSave = () => Math.max(1, Math.floor(st.get("cn:lv", 1)) || 1);

  // ---------- Génération des niveaux (Worker) ----------
  const PRET = new Map(), // numéro → niveau prêt (quelques-uns gardés en mémoire)
    ATT = new Map(); // numéro → rappels en attente
  let WK = null, // null = pas encore essayé, false = indisponible
    FILE = [],
    EC = 0; // numéro en cours de calcul
  function worker() {
    if (WK !== null) return WK || null;
    WK = false;
    try {
      const s = [...document.scripts].find((e) => e.textContent.includes(MARQUE));
      if (!s || typeof Worker !== "function" || !window.Blob || !URL.createObjectURL) return null;
      const code =
        s.textContent +
        "\n;onmessage=function(e){var n=e.data;try{postMessage({n:n,niv:self.CanalNiveaux.niveau(n)})}catch(x){postMessage({n:n,err:String(x)})}};";
      const w = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
      w.onmessage = (e) => recu(e.data);
      w.onerror = () => {
        // Worker inutilisable : on bascule sur le fil principal et on relance le niveau en cours
        WK = false;
        const n = EC;
        EC = 0;
        n && FILE.unshift(n);
        suite();
      };
      WK = w;
    } catch (e) {
      WK = false;
    }
    return WK || null;
  }
  // Niveaux déjà calculés gardés dans la sauvegarde (le niveau atteint et le suivant) : en revenant au jeu,
  // le plateau s'affiche tout de suite au lieu d'être recalculé (plusieurs secondes aux niveaux élevés).
  // Changer GV si la génération de niveaux.js change (les niveaux gardés seraient alors d'une autre série).
  const KC = "cn:pv",
    GV = 1;
  function cacheLire(n) {
    try {
      const o = st.get(KC, null),
        e = o && o.v === GV && o.l && o.l[n];
      if (!e || e.numero !== n || !Array.isArray(e.bateaux)) return null;
      const r = N.resoudre(e); // contrôle : le niveau gardé est intact et résoluble
      return r && !r.depasse && r.coups === e.coups ? e : null;
    } catch (x) {
      return null;
    }
  }
  function cacheEcrire(n, niv) {
    try {
      const lv = lvSave();
      if (n < lv) return;
      const o = st.get(KC, null),
        l = Object.assign({}, o && o.v === GV && o.l),
        g = {};
      l[n] = niv;
      Object.keys(l)
        .map(Number)
        .filter((k) => k >= lv)
        .sort((a, b) => a - b)
        .slice(0, 3)
        .forEach((k) => (g[k] = l[k]));
      st.set(KC, { v: GV, l: g });
    } catch (x) {}
  }
  function pret(n) {
    if (!PRET.has(n)) {
      const c = cacheLire(n);
      c && PRET.set(n, c);
    }
    return PRET.get(n);
  }
  function demander(n, fn) {
    if (pret(n)) return fn && fn(PRET.get(n));
    const l = ATT.get(n);
    if (l) return void (fn && l.push(fn));
    ATT.set(n, fn ? [fn] : []);
    FILE.push(n);
    suite();
  }
  function suite() {
    if (EC || !FILE.length) return;
    const n = (EC = FILE.shift()),
      w = worker();
    if (w) w.postMessage(n);
    else
      setTimeout(() => {
        let niv = null;
        try {
          niv = N.niveau(n);
        } catch (e) {}
        recu({ n, niv });
      }, 30);
  }
  function recu(d) {
    if (d.n !== EC) return;
    EC = 0;
    const l = ATT.get(d.n) || [];
    ATT.delete(d.n);
    if (d.niv) {
      PRET.set(d.n, d.niv);
      cacheEcrire(d.n, d.niv);
      PRET.size > 8 && PRET.delete(PRET.keys().next().value);
    }
    l.forEach((f) => f(d.niv || null));
    suite();
  }
  function arreterWorker() {
    WK && WK.terminate && WK.terminate();
    WK = null;
    FILE = [];
    EC = 0;
    ATT.clear();
  }

  // ---------- Écran de jeu ----------
  // Le canvas couvre tout l'écran (position fixe) : c'est le lieu entier (ciel, berges, bassin, écluse, canal).
  // Le plateau est l'eau du bassin, à l'emplacement de #cnlb (OX, OY, côté S). Interface en DOM par-dessus.
  let CV = null,
    C = null,
    W = 0, // taille de la scène (px CSS)
    HC = 0,
    OX = 0, // coin du plateau dans la scène
    OY = 0,
    S = 0, // côté du plateau en px CSS
    DPR = 1,
    M = 0, // épaisseur des berges
    CS = 0, // côté d'une case
    RAF = 0,
    ARR = [],
    P = null, // partie : { n, niv, pl, d[], drag, fin, tfin, bloque, spr[] }
    BG = null,
    TOUT = true, // la scène entière doit être redessinée (sinon : seulement la zone animée)
    TR = null, // transition « Niveau suivant » en cours (voyage de Zeni vers le prochain ponton)
    SANSZ = 0, // cliché de la scène pour la transition : 1 = sans Zeni, 2 = sans aucun bateau
    last = 0;
  const calme = () => !!(window.CALM && CALM());
  const vivant = () => !!CV && document.getElementById("cnlc") === CV && cur === ID;
  const stop = () => {
    cancelAnimationFrame(RAF);
    RAF = 0;
    ARR.forEach((f) => f());
    ARR = [];
    arreterWorker();
    P = null;
    CV = C = BG = BGP = null;
    FT = 1;
    TR = null;
    document.body.classList.remove("cnlTon");
  };
  // textes à variables traduits (window.T : ici T est la taille du plateau)
  const tx = (s, v) => (window.T ? window.T(s, v) : s.replace(/\{(\w+)\}/g, (_, k) => v[k]));
  const coupsTxt = (n) => tx(n > 1 ? "{n} coups" : "{n} coup", { n });
  // coups joués affichés : la sortie de Zeni par l'écluse est automatique, elle ne compte pas
  const joues = () => N.coups(P.pl) - (N.gagne(P.pl) ? 1 : 0);

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  }
  const ell = (g, x, y, a, b) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), 0, 0, 7);
  };
  const mel = (c1, c2, t) => {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const A = p(c1),
      B = p(c2);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
  };
  const cv = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w * DPR));
    c.height = Math.max(1, Math.ceil(h * DPR));
    const g = c.getContext("2d");
    g.scale(DPR, DPR);
    return [c, g];
  };

  // Scène : pré-rendue une fois par décor / taille d'écran (games/canal/decors.js), jamais par image
  // Changement de palier : le fond précédent est gardé et les deux se croisent en fondu (jamais de coupure).
  let BGK = "",
    BGP = null, // fond du palier précédent, le temps du fondu
    FT = 1; // avancement du fondu (1 = terminé)
  const FDEC = 0.9; // durée du fondu entre deux décors (s)
  // même cadrage (taille, position, densité) : seul le lieu change → on peut fondre les deux fonds
  const memeVue = (a, b) => a.split("|").slice(2).join("|") === b.split("|").slice(2).join("|");
  const decN = () => (P ? P.dec : D.decor(lvSave()));
  function fond() {
    return D.dessiner(cv, decN(), { S, M, CS, T, LIGNE, W, H: HC, OX, OY });
  }
  const cleBG = () => {
    const d = decN();
    return [d.palier, d.index, S, W, HC, OX, OY, DPR].join("|");
  };

  // ---------- Bateaux : sprites pré-rendus hors écran ----------
  // Coque peinte (couleur, liseré) ; Zeni est le seul bateau jaune doux. Proue pointue, poupe carrée (ou ronde pour les barques).
  const COUL = [
    ["#d9776a", "#fbeee0"],
    ["#4f6fa3", "#f4ead2"],
    ["#f1ece0", "#3f5f8f"],
    ["#5c9468", "#f6ecd2"],
    ["#c9824f", "#fbf1dc"],
    ["#9a7bb0", "#f7efe0"],
    ["#b5564e", "#f3e7cf"],
  ];
  const ZENI = ["#f2cf72", "#fff3cf"];
  const EX = () => CS * 0.13, // marge autour du sprite (rames, voile, lanterne)
    PAD = () => CS * 0.08;
  const dims = (b) => [b.long * CS - 2 * PAD(), CS - 2 * PAD()];
  // sens de la proue : Zeni vers l'écluse ; les autres selon leur position (fixe pour un niveau)
  const proue = (b, i) => (b.zeni ? 1 : (b.x * 7 + b.y * 3 + i) & 1 ? 1 : -1);
  // repère local : proue vers +x, longueur L sur x, largeur H sur y
  function orienter(g, b, i, L, H, m) {
    g.translate(m, m);
    if (b.dir !== "h") {
      g.translate(H, 0);
      g.rotate(Math.PI / 2);
    }
    if (proue(b, i) < 0) {
      g.translate(L, 0);
      g.scale(-1, 1);
    }
  }
  // vecteur de l'écran (px CSS) → repère local (pour la lumière et le relief, toujours venus du haut de l'écran)
  const versLocal = (g) => {
    const m = g.getTransform().invertSelf();
    return (sx, sy) => [(m.a * sx + m.c * sy) * DPR, (m.b * sx + m.d * sy) * DPR];
  };
  function coque(g, x0, y0, x1, y1, ronde) {
    const h = y1 - y0,
      nez = Math.min(h * 1.1, (x1 - x0) * 0.42),
      r = h * (ronde ? 0.46 : 0.18),
      ym = (y0 + y1) / 2;
    g.beginPath();
    g.moveTo(x0 + r, y0);
    g.lineTo(x1 - nez, y0);
    g.bezierCurveTo(x1 - nez * 0.35, y0, x1 - nez * 0.06, ym - h * 0.14, x1, ym);
    g.bezierCurveTo(x1 - nez * 0.06, ym + h * 0.14, x1 - nez * 0.35, y1, x1 - nez, y1);
    g.lineTo(x0 + r, y1);
    g.quadraticCurveTo(x0, y1, x0, y1 - r);
    g.lineTo(x0, y0 + r);
    g.quadraticCurveTo(x0, y0, x0 + r, y0);
    g.closePath();
  }
  const ronde = (b) => !b.zeni && b.detail === "rames" && b.long < 3;
  // Silhouette floue de la coque (ombre portée, reflet) : flou par shadowBlur, dessin décalé hors champ puis ramené
  function silhouette(b, i, coul, fl) {
    const [L, H] = dims(b),
      h = b.dir === "h",
      cw = (h ? L : H) + 2 * fl,
      [c, g] = cv(cw, (h ? H : L) + 2 * fl),
      off = cw + 50;
    g.shadowColor = coul;
    g.shadowBlur = fl * DPR;
    g.shadowOffsetX = off * DPR;
    g.translate(-off, 0);
    orienter(g, b, i, L, H, fl);
    coque(g, 0, 0, L, H, ronde(b));
    g.fillStyle = "#000";
    g.fill();
    return c;
  }
  function sprite(b, i) {
    const [L, H] = dims(b),
      ex = EX(),
      h = b.dir === "h",
      z = !!b.zeni,
      ro = ronde(b),
      det = z ? "" : b.detail,
      cab = !z && b.long >= 3;
    const [c, g] = cv((h ? L : H) + 2 * ex, (h ? H : L) + 2 * ex);
    orienter(g, b, i, L, H, ex);
    const loc = versLocal(g),
      [coqC, lisC] = z ? ZENI : COUL[i % COUL.length],
      haut = loc(-0.45, -0.9)[1] < 0 ? 0 : H, // bord local tourné vers la lumière
      [dx, dy] = loc(0, H * 0.075); // « vers le bas de l'écran » : relief et ombres internes
    const grad = (c0, c1) => {
      const q = g.createLinearGradient(0, haut, 0, H - haut);
      q.addColorStop(0, c0);
      q.addColorStop(1, c1);
      return q;
    };
    g.lineCap = "round";
    // rames : sous la coque, pales dans l'eau
    if (det === "rames")
      for (const f of [0.36, 0.64])
        for (const s of [-1, 1]) {
          const y1 = s < 0 ? -ex * 0.8 : H + ex * 0.8;
          g.strokeStyle = "#7d5f3e";
          g.lineWidth = Math.max(1.5, H * 0.055);
          g.beginPath();
          g.moveTo(L * f, H / 2);
          g.lineTo(L * f - H * 0.3, y1);
          g.stroke();
          g.fillStyle = "#d9c39a";
          ell(g, L * f - H * 0.32, y1, H * 0.13, ex * 0.3);
          g.fill();
        }
    // 1. ligne de flottaison sombre (coque décalée vers le bas de l'écran)
    g.save();
    g.translate(dx, dy);
    coque(g, 0, 0, L, H, ro);
    g.fillStyle = mel(coqC, "#0e2a33", 0.62);
    g.fill();
    g.restore();
    // 2. coque peinte, modelée par la lumière
    coque(g, 0, 0, L, H, ro);
    g.fillStyle = coqC;
    g.fill();
    g.fillStyle = grad("rgba(255,255,255,.4)", "rgba(10,30,40,.26)");
    g.fill();
    // 3. liseré de couleur
    const k1 = H * 0.13;
    coque(g, k1, k1, L - k1, H - k1, ro);
    g.strokeStyle = lisC;
    g.lineWidth = H * 0.065;
    g.stroke();
    // 4. pont en bois, lames dans la longueur
    const k2 = H * (z ? 0.3 : 0.27);
    coque(g, k2, k2, L - k2, H - k2, ro);
    g.fillStyle = grad(z ? "#f3dfb2" : "#dcbb8a", z ? "#d4b475" : "#ae8656");
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = "rgba(90,60,30,.3)";
    g.lineWidth = 1;
    for (let j = 1; j < 4; j++) {
      const y = k2 + ((H - 2 * k2) * j) / 4;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(L, y);
      g.stroke();
    }
    g.translate(dx * 0.7, dy * 0.7); // ombre du plat-bord sur le pont, côté lumière
    coque(g, k2, k2, L - k2, H - k2, ro);
    g.strokeStyle = "rgba(60,35,15,.26)";
    g.lineWidth = H * 0.12;
    g.stroke();
    g.restore();
    // 5. arête claire du plat-bord, tableau arrière, anneau de proue
    coque(g, 0.8, 0.8, L - 0.8, H - 0.8, ro);
    g.strokeStyle = "rgba(255,255,255,.4)";
    g.lineWidth = 1.2;
    g.stroke();
    if (!ro) {
      g.strokeStyle = "rgba(60,35,15,.35)";
      g.lineWidth = Math.max(1, H * 0.04);
      g.beginPath();
      g.moveTo(k2 * 0.55, k2);
      g.lineTo(k2 * 0.55, H - k2);
      g.stroke();
    }
    g.fillStyle = "#6d777b";
    ell(g, L - H * 0.42, H / 2, H * 0.05, H * 0.05);
    g.fill();
    // 6. détail distinctif
    if (det === "rames")
      for (const f of [0.36, 0.64]) {
        g.fillStyle = "rgba(60,35,15,.25)";
        g.fillRect(L * f - H * 0.06 + dx, k2 + dy, H * 0.12, H - 2 * k2);
        g.fillStyle = "#9b7449";
        g.fillRect(L * f - H * 0.06, k2, H * 0.12, H - 2 * k2);
      }
    if (cab) {
      // cabine : toit à deux pans, murs visibles du côté bas de l'écran avec deux hublots éclairés
      const x0 = L * 0.16,
        x1 = L * 0.56,
        y0 = H * 0.22,
        y1 = H * 0.78;
      g.fillStyle = "rgba(40,25,10,.3)";
      rr(g, x0 + dx * 1.6, y0 + dy * 1.6, x1 - x0, y1 - y0, H * 0.08);
      g.fill();
      g.fillStyle = mel(coqC, "#2a2a2a", 0.3);
      rr(g, x0 + dx, y0 + dy, x1 - x0, y1 - y0, H * 0.08);
      g.fill();
      g.fillStyle = "#ffe7a6";
      for (const f of [0.3, 0.7]) {
        ell(g, x0 + (x1 - x0) * f + dx * 0.75, (haut ? y0 : y1) + dy * 0.75, H * 0.05, H * 0.05);
        g.fill();
      }
      g.fillStyle = mel(lisC, "#ffffff", 0.15);
      rr(g, x0, y0, x1 - x0, y1 - y0, H * 0.08);
      g.fill();
      g.fillStyle = "rgba(60,40,20,.16)";
      g.fillRect(x0, haut ? y0 : H / 2, x1 - x0, (y1 - y0) / 2);
      g.strokeStyle = "rgba(90,60,30,.35)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x0 + 2, H / 2);
      g.lineTo(x1 - 2, H / 2);
      g.stroke();
      g.fillStyle = "#4b4f52";
      ell(g, x0 + (x1 - x0) * 0.22, H * 0.36, H * 0.055, H * 0.055);
      g.fill();
    }
    if (det === "voile") {
      // mât, bôme et voile gonflée (avec son ombre sur le pont)
      const mx = cab ? L * 0.7 : L * 0.58,
        bx = cab ? L * 0.2 : L * 0.14,
        bo = (haut ? -1 : 1) * H * 0.36;
      const voile = (ox, oy) => {
        g.beginPath();
        g.moveTo(mx + ox, H / 2 + oy);
        g.quadraticCurveTo((mx + bx) / 2 + ox, H / 2 + bo * 1.5 + oy, bx + ox, H / 2 + bo * 0.12 + oy);
        g.lineTo(mx + ox, H / 2 + oy);
      };
      voile(dx * 2.6, dy * 2.6);
      g.fillStyle = "rgba(30,40,40,.2)";
      g.fill();
      voile(0, 0);
      const vg = g.createLinearGradient(mx, H / 2, bx, H / 2 + bo);
      vg.addColorStop(0, "#fffaf0");
      vg.addColorStop(1, "#e6d9bb");
      g.fillStyle = vg;
      g.fill();
      g.strokeStyle = "rgba(150,130,100,.35)";
      g.lineWidth = 1;
      for (const f of [0.35, 0.65]) {
        g.beginPath();
        g.moveTo(mx - (mx - bx) * f, H / 2);
        g.lineTo(mx - (mx - bx) * f * 0.85, H / 2 + bo * f * 0.9);
        g.stroke();
      }
      g.strokeStyle = "#7d5f3e";
      g.lineWidth = Math.max(1.5, H * 0.05);
      g.beginPath();
      g.moveTo(mx, H / 2);
      g.lineTo(bx, H / 2);
      g.stroke();
      g.fillStyle = "#6a4c30";
      ell(g, mx, H / 2, H * 0.075, H * 0.075);
      g.fill();
      g.fillStyle = lisC === "#3f5f8f" ? "#d9776a" : lisC;
      g.beginPath();
      g.moveTo(mx, H / 2);
      g.lineTo(mx - H * 0.3, H / 2 - bo * 0.25);
      g.lineTo(mx - H * 0.05, H / 2 - bo * 0.1);
      g.fill();
    }
    if (det === "lanterne") {
      // lanterne sur un poteau à la poupe : halo chaud sur le pont et l'eau
      const lx = L * (cab ? 0.08 : 0.16) + H * 0.1,
        ly = H / 2;
      const hal = g.createRadialGradient(lx, ly, 0, lx, ly, H * 0.62);
      hal.addColorStop(0, "rgba(255,236,170,.6)");
      hal.addColorStop(1, "rgba(255,236,170,0)");
      g.fillStyle = hal;
      g.fillRect(lx - H * 0.62, ly - H * 0.62, H * 1.24, H * 1.24);
      g.fillStyle = "rgba(40,25,10,.3)";
      ell(g, lx + dx * 1.5, ly + dy * 1.5, H * 0.1, H * 0.1);
      g.fill();
      g.fillStyle = "#5a4630";
      rr(g, lx - H * 0.09, ly - H * 0.09, H * 0.18, H * 0.18, H * 0.06);
      g.fill();
      g.fillStyle = "#ffdc85";
      ell(g, lx, ly, H * 0.065, H * 0.065);
      g.fill();
      g.fillStyle = "#fffbe8";
      ell(g, lx - H * 0.015, ly - H * 0.015, H * 0.03, H * 0.03);
      g.fill();
    }
    if (z) {
      // fanion à la poupe, puis Zeni assis à l'avant, regard vers la proue
      const fx = k2 * 1.4,
        zx = L - H * 0.98,
        zy = H / 2,
        zr = H * 0.3,
        zl = ZJ.look(), // Zeni du joueur : sa couleur et son étoile (vu de haut, l'accessoire serait illisible)
        zt = ZJ.teinte(zl);
      g.fillStyle = "rgba(40,30,10,.25)";
      g.beginPath();
      g.moveTo(fx + dx * 2, zy + dy * 2);
      g.lineTo(fx - H * 0.05 + dx * 2, zy - H * 0.3 + dy * 2);
      g.lineTo(fx + H * 0.3 + dx * 2, zy - H * 0.2 + dy * 2);
      g.fill();
      g.fillStyle = "#5fb3a6";
      g.beginPath();
      g.moveTo(fx, zy);
      g.lineTo(fx - H * 0.05, zy - H * 0.3);
      g.lineTo(fx + H * 0.3, zy - H * 0.2);
      g.fill();
      g.fillStyle = "#6a4c30";
      ell(g, fx, zy, H * 0.05, H * 0.05);
      g.fill();
      g.fillStyle = "#5fb3a6";
      rr(g, zx - zr * 1.45, zy - zr * 1.05, zr * 1.5, zr * 2.1, zr * 0.5);
      g.fill();
      g.fillStyle = "rgba(60,40,10,.25)";
      ell(g, zx + dx * 1.6, zy + dy * 1.6, zr * 1.05, zr * 1.05);
      g.fill();
      for (const s of [-1, 1]) {
        g.fillStyle = zl.c ? zt.corps : "#f3e6c8";
        ell(g, zx - zr * 0.5, zy + s * zr * 0.82, zr * 0.3, zr * 0.24);
        g.fill();
      }
      const [lx, ly] = loc(-zr * 0.35, -zr * 0.45),
        tg = g.createRadialGradient(zx + lx, zy + ly, 0, zx, zy, zr * 1.1);
      tg.addColorStop(0, zl.c ? zt.s[0] : "#fffdf6");
      zl.c && zt.s.slice(1, -1).forEach((c, i, a) => tg.addColorStop((i + 1) / (a.length + 1), c));
      tg.addColorStop(1, zl.c ? zt.s[zt.s.length - 1] : "#ead8b5");
      g.fillStyle = tg;
      ell(g, zx, zy, zr, zr);
      g.fill();
      g.strokeStyle = "#4fa89a";
      g.lineWidth = zr * 0.3;
      g.beginPath();
      g.arc(zx, zy, zr * 0.9, Math.PI * 0.62, Math.PI * 1.38);
      g.stroke();
      g.fillStyle = zt.sombre ? "#f4f6ff" : "#2f4a52";
      for (const s of [-1, 1]) {
        ell(g, zx + zr * 0.48, zy + s * zr * 0.32, zr * 0.11, zr * 0.14);
        g.fill();
      }
      g.fillStyle = "rgba(240,150,140,.55)";
      for (const s of [-1, 1]) {
        ell(g, zx + zr * 0.34, zy + s * zr * 0.66, zr * 0.13, zr * 0.09);
        g.fill();
      }
      if (zl.e || zl.c) {
        const E = ZJ.eclat(zl);
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const an = (k * Math.PI) / 5,
            ra = zr * (k % 2 ? 0.2 : 0.42);
          g.lineTo(zx - zr * 0.3 + Math.cos(an) * ra, zy + Math.sin(an) * ra);
        }
        g.closePath();
        g.fillStyle = E[0];
        g.strokeStyle = E[1];
        g.lineWidth = zr * 0.14;
        g.lineJoin = "round";
        g.stroke();
        g.fill();
      }
    }
    return c;
  }
  // Rocher : pierre irrégulière à facettes, mousse et collerette d'écume (forme fixe par numéro)
  const MR = () => CS * 0.12;
  function rocher(j) {
    const s = CS - 2 * PAD(),
      m = MR(),
      [c, g] = cv(s + 2 * m, s + 2 * m),
      d = (P && P.dec) || {},
      pal = d.roc || ["#a9bdb6", "#6d8782"],
      cx = s / 2 + m,
      cy = s / 2 + m;
    let q = (j + 1) * 9301 + 49297;
    const r = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
    const pts = [];
    for (let k = 0; k < 9; k++) {
      const an = (k / 9) * Math.PI * 2 + r() * 0.3,
        ra = s * 0.48 * (0.8 + 0.2 * r());
      pts.push([cx + Math.cos(an) * ra, cy + Math.sin(an) * ra * 0.92]);
    }
    const forme = (ox, oy, k) => {
      g.beginPath();
      const p = (i) => pts[(i + 9) % 9].map((v, n) => (v - (n ? cy : cx)) * k + (n ? cy : cx) + (n ? oy : ox));
      let [ax, ay] = p(0),
        [bx, by] = p(1);
      g.moveTo((ax + bx) / 2, (ay + by) / 2);
      for (let i = 1; i <= 9; i++) {
        [ax, ay] = p(i);
        [bx, by] = p(i + 1);
        g.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
      }
      g.closePath();
    };
    g.strokeStyle = d.ecume || "#eef8f6";
    g.globalAlpha = 0.55;
    g.lineWidth = Math.max(1, CS * 0.035);
    forme(0, s * 0.03, 1.1);
    g.stroke();
    g.globalAlpha = 1;
    forme(0, s * 0.06, 1);
    g.fillStyle = mel(pal[1], "#102a30", 0.45);
    g.fill();
    forme(0, 0, 1);
    const gr = g.createLinearGradient(cx - s * 0.4, cy - s * 0.45, cx + s * 0.3, cy + s * 0.45);
    gr.addColorStop(0, mel(pal[0], "#ffffff", 0.15));
    gr.addColorStop(1, pal[1]);
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgba(255,255,255,.22)"; // facette éclairée
    g.beginPath();
    g.moveTo(pts[5][0], pts[5][1]);
    g.lineTo(cx + s * 0.05, cy - s * 0.02);
    g.lineTo(pts[7][0], pts[7][1]);
    g.lineTo(pts[6][0], pts[6][1] - s * 0.1);
    g.fill();
    g.fillStyle = "rgba(20,40,45,.18)"; // facette à l'ombre
    g.beginPath();
    g.moveTo(cx + s * 0.05, cy - s * 0.02);
    g.lineTo(pts[1][0], pts[1][1] + s * 0.1);
    g.lineTo(pts[3][0], pts[3][1] + s * 0.1);
    g.fill();
    g.fillStyle = mel(d.herbe || "#a9c79a", "#2f5a3a", 0.2); // mousse au sommet
    ell(g, cx - s * 0.12, cy - s * 0.3, s * 0.22, s * 0.1);
    g.fill();
    ell(g, cx + s * 0.14, cy - s * 0.24, s * 0.1, s * 0.06);
    g.fill();
    g.restore();
    return c;
  }
  function construire() {
    if (!CV) return;
    const r = $("#cnlb").getBoundingClientRect(),
      de = document.documentElement;
    S = Math.max(180, Math.floor(r.width));
    W = Math.max(S, de.clientWidth || innerWidth);
    HC = Math.max(S, innerHeight);
    OX = Math.round(r.left);
    OY = Math.round(r.top);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    CV.width = Math.round(W * DPR);
    CV.height = Math.round(HC * DPR);
    CV.style.width = W + "px";
    CV.style.height = HC + "px";
    M = S * 0.08;
    CS = (S - 2 * M) / T;
    TOUT = true;
    TR && ((TR = null), sync()); // taille changée pendant le voyage : on arrive tout de suite
    if (P) refaire();
    veut();
  }
  // la position du plateau a changé (défilement, clavier, barre d'adresse) : on recale la scène
  function recaler() {
    const b = $("#cnlb");
    if (!b) return;
    const r = b.getBoundingClientRect();
    (Math.round(r.left) !== OX || Math.round(r.top) !== OY || Math.floor(r.width) !== S) && construire();
  }

  // Sprites de la partie (refaits au changement de niveau ou de taille ; la scène suit son propre cache)
  function refaire() {
    const B = P.niv.bateaux;
    P.spr = B.map(sprite);
    P.omb = B.map((b, i) => silhouette(b, i, "rgba(0,35,50,.5)", CS * 0.12));
    P.ref = B.map((b, i) => silhouette(b, i, b.zeni ? ZENI[0] : COUL[i % COUL.length][0], CS * 0.09));
    P.roc = P.niv.rochers.map((_, j) => rocher(j));
    const s = CS - 2 * PAD(),
      b = CS * 0.14,
      [c, g] = cv(s + 2 * b, s + 2 * b),
      off = s + 2 * b + 50;
    g.shadowColor = "rgba(0,45,65,.42)";
    g.shadowBlur = b * DPR;
    g.shadowOffsetX = off * DPR;
    ell(g, b - off + s / 2, b + s / 2, s * 0.46, s * 0.42);
    g.fill();
    P.ombR = c;
    // reflets de lumière sur l'eau (positions fixes par niveau, animés en direct)
    let q = P.n * 7919 + 17;
    const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    P.gl = Array.from({ length: 12 }, () => ({ x: r() * T, y: r() * T, ph: r() * 6.28, l: 0.15 + r() * 0.2 }));
  }
  // ---------- Animations : tout dépend du temps écoulé (P.t, dt), jamais du nombre d'images ----------
  // Sprites, ombres et fond restent en cache ; seuls les effets (sillage, ondes, bulles, reflets, écluse) sont dessinés en direct.
  const RS = { k: 150, c: 20 }, // ressort amorti (ω ≈ 12 rad/s, ζ ≈ 0,8) : léger dépassement puis stabilisation
    DEP = 0.06, // dépassement maximal affiché (cases) : jamais dans le bateau voisin
    SORT = { porte: 1, dep: 0.3, duree: 2.6, fin: 2.8 }, // sortie de Zeni (s)
    AMARRE = 4.3, // Zeni s'arrête là, amarré dans l'écluse (reste visible jusqu'au voyage vers le niveau suivant)
    FADE = 0.25; // fondus (prefers-reduced-motion)
  const ease = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const son = (k, x) => {
    try {
      window.cnlSon && cnlSon(k, x); // branché à l'étape 6 (musique)
    } catch (e) {}
  };
  function repos() {
    const nb = P.niv.bateaux.length,
      z = () => new Array(nb).fill(0);
    P.d = Array.from(P.pl.pos);
    P.c = Array.from(P.pl.pos);
    Object.assign(P, { v: z(), o: z(), tl: z(), lf: z(), pk: z(), wk: z(), fx: [], porte: 0, tfin: 0 });
    P.sq = new Array(nb).fill(9);
    P.fd = new Array(nb).fill(null);
    P.ph = P.niv.bateaux.map((_, i) => i * 2.399 + 0.7); // phases décalées d'un bateau à l'autre
  }
  function rect(i, d) {
    const b = P.niv.bateaux[i],
      h = b.dir === "h",
      pad = PAD(),
      x = M + (h ? d : b.x) * CS + pad,
      y = M + (h ? b.y : d) * CS + pad,
      w = (h ? b.long : 1) * CS - 2 * pad,
      ht = (h ? 1 : b.long) * CS - 2 * pad;
    return { x, y, w, h: ht, cx: x + w / 2, cy: y + ht / 2, hz: h };
  }
  function arret(i) {
    P.sq[i] = 0; // l'ombre se contracte un instant
    const r = rect(i, P.d[i]);
    P.fx.push({ k: "r", x: r.x, y: r.y, w: r.w, h: r.h, t: 0, L: 0.95 });
    son("arret", i);
  }
  function sillage(i, sp, sg, dt) {
    if (sp < 0.35) return void (P.wk[i] = 0);
    const r = rect(i, P.d[i]),
      a = CS * 0.08;
    P.wk[i] += dt * Math.min(22, sp * 5);
    while (P.wk[i] >= 1) {
      P.wk[i]--;
      const ax = r.hz ? (sg > 0 ? r.x + a : r.x + r.w - a) : r.cx + rnd(-0.3, 0.3) * r.w,
        ay = r.hz ? r.cy + rnd(-0.3, 0.3) * r.h : sg > 0 ? r.y + a : r.y + r.h - a,
        back = -sg * CS * rnd(0.1, 0.35),
        lat = CS * rnd(-0.1, 0.1);
      P.fx.push({ k: "e", x: ax, y: ay, dx: r.hz ? back : lat, dy: r.hz ? lat : back, t: 0, L: rnd(0.5, 0.9), r: CS * rnd(0.03, 0.06) });
      if (Math.random() < 0.22) {
        const s = Math.random() < 0.5 ? 0.12 : 0.88; // ondes aux coins de la poupe
        P.fx.push({ k: "o", x: r.hz ? ax : r.x + r.w * s, y: r.hz ? r.y + r.h * s : ay, t: 0, L: 0.9, R: CS * rnd(0.25, 0.4) });
      }
    }
    P.fx.length > 260 && P.fx.splice(0, P.fx.length - 260);
  }
  function sortie() {
    P.z0 = P.d[0];
    son("sortie");
    if (RM()) return;
    const gx = S - M + M * 0.35,
      y0 = M + LIGNE * CS;
    P.fx.push({ k: "c", x: gx, y: y0 + CS / 2, t: 0, L: 1.3, R: CS * 1.2 }, { k: "c", x: gx, y: y0 + CS / 2, t: -0.35, L: 1.3, R: CS * 0.9 });
    for (let j = 0; j < 14; j++)
      P.fx.push({ k: "b", x: gx + CS * rnd(-1.8, 0.4), y: y0 + CS * rnd(0.12, 0.88), t: -rnd(0, 1.2), L: rnd(0.8, 1.4), r: CS * rnd(0.022, 0.055), dy: -CS * rnd(0.15, 0.4), ph: rnd(0, 6) });
  }
  function anim(i, dt, rm) {
    const d0 = P.d[i],
      dg = P.drag && P.drag.i === i,
      ex = P.fin && i === 0;
    let act = false;
    if (dg) {
      P.d[i] = rm ? P.drag.t : d0 + (P.drag.t - d0) * (1 - Math.exp(-dt * 14)); // suit le doigt avec un léger retard
      act = true;
    } else if (ex) {
      if (rm) d0 !== AMARRE && ((P.fd[0] = { f: d0, t: 0 }), (P.d[0] = AMARRE));
      else {
        const u = (P.tfin - SORT.dep) / SORT.duree; // Zeni glisse jusqu'à l'écluse en ralentissant et s'y amarre
        P.d[0] = u <= 0 ? P.z0 : P.z0 + (AMARRE - P.z0) * ease(u);
      }
    } else {
      const c = P.pl.pos[i];
      if (rm) {
        d0 !== c && ((P.fd[i] = { f: d0, t: 0 }), (P.d[i] = c));
        P.v[i] = 0;
      } else if (Math.abs(c - d0) > 0.003 || Math.abs(P.v[i]) > 0.05) {
        if (P.c[i] !== c) (P.c[i] = c), (P.o[i] = Math.sign(d0 - c)), (P.pk[i] = 0);
        let x = d0,
          v = P.v[i];
        const o = P.o[i];
        for (let r = dt; r > 1e-6; r -= 1 / 120) {
          const h = Math.min(r, 1 / 120);
          v += (-RS.k * (x - c) - RS.c * v) * h;
          x += v * h;
          if (o && (x - c) * o < -DEP) {
            x = c - o * DEP;
            v * o < 0 && (v = 0);
          }
        }
        P.d[i] = x;
        P.v[i] = v;
        P.pk[i] = Math.max(P.pk[i], Math.abs(v));
        if (Math.abs(c - x) < 0.003 && Math.abs(v) < 0.05) {
          P.d[i] = c;
          P.v[i] = 0;
          P.pk[i] > 0.8 && arret(i);
          P.pk[i] = 0;
        }
        act = true;
      }
    }
    if (rm) {
      const f = P.fd[i];
      f && ((f.t += dt) >= FADE ? (P.fd[i] = null) : (act = true));
      return act;
    }
    if ((dg || ex) && dt > 0) P.v[i] += ((P.d[i] - d0) / dt - P.v[i]) * (1 - Math.exp(-dt * 25));
    const sp = P.v[i];
    P.tl[i] += (Math.max(-0.04, Math.min(0.04, -sp * 0.01)) - P.tl[i]) * (1 - Math.exp(-dt * 6)); // inclinaison
    P.lf[i] += ((dg ? 1 : 0) - P.lf[i]) * (1 - Math.exp(-dt * 8)); // bateau soulevé pendant le drag
    P.sq[i] += dt;
    sillage(i, Math.abs(sp), Math.sign(sp), dt);
    return true;
  }
  function effets(dt) {
    let j = 0;
    for (const f of P.fx) (f.t += dt) < f.L && (P.fx[j++] = f);
    P.fx.length = j;
  }
  function fxDessin() {
    const ec = (P.dec && P.dec.ecume) || "#eef8f6";
    for (const f of P.fx) {
      if (f.t < 0) continue;
      const u = f.t / f.L;
      if (f.k === "e") {
        C.globalAlpha = 0.38 * (1 - u);
        C.fillStyle = ec;
        C.beginPath();
        C.arc(f.x + f.dx * u, f.y + f.dy * u, f.r * (0.6 + 0.9 * u), 0, 7);
        C.fill();
      } else if (f.k === "o" || f.k === "c") {
        const e = ease(u);
        C.globalAlpha = (f.k === "c" ? 0.4 : 0.28) * (1 - u);
        C.strokeStyle = ec;
        C.lineWidth = Math.max(1, CS * (f.k === "c" ? 0.04 : 0.02) * (1 - u));
        C.beginPath();
        C.ellipse(f.x, f.y, f.R * e + 0.5, f.R * (f.k === "c" ? 0.75 : 0.55) * e + 0.5, 0, 0, 7);
        C.stroke();
      } else if (f.k === "r") {
        const g = CS * 0.34 * ease(u);
        C.globalAlpha = 0.35 * (1 - u);
        C.strokeStyle = ec;
        C.lineWidth = Math.max(1, CS * 0.045 * (1 - u));
        rr(C, f.x - g, f.y - g, f.w + 2 * g, f.h + 2 * g, Math.min(f.w, f.h) * 0.42 + g);
        C.stroke();
      } else if (f.k === "b") {
        const x = f.x + Math.sin(f.ph + f.t * 3) * CS * 0.03,
          y = f.y + f.dy * u,
          r = f.r * (0.7 + 0.5 * u);
        C.globalAlpha = 0.8 * Math.min(1, (1 - u) * 3, u * 8);
        C.strokeStyle = "#f7fdff";
        C.lineWidth = Math.max(1, r * 0.22);
        C.beginPath();
        C.arc(x, y, r, 0, 7);
        C.stroke();
        C.fillStyle = "rgba(255,255,255,.8)";
        C.beginPath();
        C.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, 7);
        C.fill();
      }
    }
    C.globalAlpha = 1;
  }
  // Portes de l'écluse : fermées pendant la partie, s'ouvrent vers l'aval à la sortie de Zeni
  function porte(y0, rm) {
    const gx = S - M + M * 0.35,
      L = CS * 0.47,
      e = CS * 0.085,
      p = P.porte || 0;
    const dessin = (k, al) => {
      for (const [hy, a0, s] of [
        [y0 + CS * 0.03, Math.PI / 2, -1],
        [y0 + CS * 0.97, -Math.PI / 2, 1],
      ]) {
        C.save();
        C.globalAlpha = al;
        C.translate(gx, hy);
        C.rotate(a0 + s * 1.35 * k);
        C.fillStyle = "rgba(0,40,55,.22)";
        rr(C, 1, -e / 2 + 2, L, e, e * 0.45);
        C.fill();
        C.fillStyle = "#b39466";
        rr(C, 0, -e / 2, L, e, e * 0.45);
        C.fill();
        C.fillStyle = "rgba(255,255,255,.35)";
        C.fillRect(e * 0.3, -e / 2 + 1, L - e * 0.6, Math.max(1, e * 0.18));
        C.restore();
      }
    };
    if (rm) {
      p < 1 && dessin(0, 1 - p);
      p > 0 && dessin(1, p);
    } else dessin(p, 1);
    C.globalAlpha = 1;
  }
  // passe 0 : ce qui est sur l'eau (reflet, ondulation, sillage, ombre, lueur de Zeni) ; passe 1 : la coque
  function bateau(i, d, al, rm, t, passe) {
    const b = P.niv.bateaux[i],
      z = !!b.zeni,
      r = rect(i, d),
      ex = EX(),
      ec = (P.dec && P.dec.ecume) || "#eef8f6";
    const loin = z ? Math.min(1, Math.max(0, (d - 4.4) / 3.6)) : 0; // Zeni s'éloigne : il rapetisse et s'estompe
    const a = al * (1 - loin),
      sc = 1 - 0.14 * loin;
    if (a <= 0.003) return;
    const sp = rm ? 0 : P.v[i],
      sg = Math.sign(sp),
      lf = rm ? 0 : P.lf[i],
      ph = P.ph[i];
    const am = rm ? 0 : CS * (z ? 0.018 : 0.008), // balancement permanent, plus marqué pour Zeni
      bx = am * 0.5 * Math.sin(t * 0.55 + ph * 1.7),
      by = am * Math.sin(t * 0.85 + ph),
      rot = rm ? 0 : P.tl[i] + (z ? 0.015 : 0.007) * Math.sin(t * 0.7 + ph * 0.6);
    if (passe === 1) {
      const S2 = P.spr[i],
        w2 = r.w + 2 * ex,
        h2 = r.h + 2 * ex;
      C.globalAlpha = a;
      C.save();
      C.translate(r.cx + bx, r.cy + by - lf * CS * 0.03);
      rot && C.rotate(rot);
      sc !== 1 && C.scale(sc, sc);
      C.drawImage(S2, -w2 / 2, -h2 / 2, w2, h2);
      C.restore();
      C.globalAlpha = 1;
      return;
    }
    // reflet coloré dans l'eau, vers le bas, qui ondule
    const Rf = P.ref[i],
      rw = (Rf.width / DPR) * sc,
      rh = (Rf.height / DPR) * sc;
    C.globalAlpha = a * 0.3;
    C.drawImage(Rf, r.cx + bx - rw / 2 + (rm ? 0 : Math.sin(t * 1.7 + ph) * CS * 0.015), r.cy - rh / 2 + CS * 0.17, rw, rh * (rm ? 1 : 1 + 0.05 * Math.sin(t * 1.3 + ph)));
    if (!rm) {
      // ondulation : un liseré d'écume qui respire autour de la coque
      const e = CS * (0.05 + 0.025 * Math.sin(t * 1.4 + ph));
      C.globalAlpha = a * (0.1 + 0.06 * Math.sin(t * 1.4 + ph + 1));
      C.strokeStyle = ec;
      C.lineWidth = Math.max(1, CS * 0.02);
      rr(C, r.x - e + bx, r.y - e + by, r.w + 2 * e, r.h + 2 * e, Math.min(r.w, r.h) * 0.45 + e);
      C.stroke();
      // sillage en V derrière la poupe pendant le glissement
      const vs = Math.abs(sp);
      if (vs > 0.3) {
        const k = Math.min(1, (vs - 0.3) / 3),
          lg = CS * (0.35 + 0.9 * k),
          px = r.hz ? (sg > 0 ? r.x : r.x + r.w) : r.cx,
          py = r.hz ? r.cy : sg > 0 ? r.y : r.y + r.h;
        C.globalAlpha = a * (0.15 + 0.35 * k);
        C.lineWidth = Math.max(1, CS * 0.03);
        C.lineCap = "round";
        for (const s of [-1, 1]) {
          C.beginPath();
          C.moveTo(px, py);
          if (r.hz) C.quadraticCurveTo(px - sg * lg * 0.5, py + s * lg * 0.1, px - sg * lg, py + s * lg * 0.42);
          else C.quadraticCurveTo(px + s * lg * 0.1, py - sg * lg * 0.5, px + s * lg * 0.42, py - sg * lg);
          C.stroke();
        }
      }
    }
    // ombre : s'allonge vers l'arrière pendant le glissement, plus loin quand le bateau est soulevé, se contracte à l'arrêt
    const ext = Math.min(0.45, Math.abs(sp) * 0.06) * CS,
      q = (P.sq[i] < 0.4 ? 1 - 0.1 * Math.sin((Math.PI * P.sq[i]) / 0.4) : 1) * sc,
      O = P.omb[i],
      sw = (O.width / DPR) * q + (r.hz ? ext : 0),
      sh = (O.height / DPR) * q + (r.hz ? 0 : ext);
    C.globalAlpha = a * 0.85;
    C.drawImage(O, r.cx - sw / 2 - (r.hz ? (sg * ext) / 2 : 0) + CS * (0.04 + 0.04 * lf), r.cy - sh / 2 + CS * (0.07 + 0.05 * lf) - (r.hz ? 0 : (sg * ext) / 2), sw, sh);
    if (z) {
      // lueur douce sur l'eau autour de Zeni
      const kk = rm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.1 + 1.3),
        gx = r.cx + bx + r.w * 0.12,
        gy = r.cy + by * 0.3,
        R = r.w * 0.72;
      C.globalAlpha = a;
      C.save();
      C.translate(gx, gy);
      C.scale(1, (r.h / r.w) * 1.7);
      const g = C.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(255,250,222,${0.2 + 0.1 * kk})`);
      g.addColorStop(1, "rgba(255,250,222,0)");
      C.fillStyle = g;
      C.fillRect(-R, -R, 2 * R, 2 * R);
      C.restore();
    }
    C.globalAlpha = 1;
  }
  function dessiner() {
    if (!C || !S) return;
    const k = cleBG();
    if (!BG || BGK !== k) {
      const anc = BG && memeVue(BGK, k) && !RM() && !SANSZ ? BG : null;
      BG = fond();
      BGK = k;
      TOUT = true;
      BGP = anc;
      FT = anc ? 0 : 1;
      anc && veut();
    }
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    const fd = BGP ? ease(FT) : 1; // le nouveau décor se révèle par-dessus l'ancien
    const poser = (sx, sy, sw, sh, dx, dy, dw, dh) => {
      if (fd < 1) {
        C.drawImage(BGP, sx, sy, sw, sh, dx, dy, dw, dh);
        C.globalAlpha = fd;
        C.drawImage(BG, sx, sy, sw, sh, dx, dy, dw, dh);
        C.globalAlpha = 1;
      } else C.drawImage(BG, sx, sy, sw, sh, dx, dy, dw, dh);
    };
    if (TOUT) {
      C.clearRect(0, 0, W, HC);
      poser(0, 0, BG.width, BG.height, 0, 0, W, HC);
      TOUT = fd < 1; // pendant le fondu, toute la scène est reprise à chaque image
    }
    if (!P || !P.d) return;
    // zone animée seulement : le plateau, l'écluse et le canal aval jusqu'au bord droit
    const zw = W - OX;
    poser(OX * DPR, OY * DPR, zw * DPR, S * DPR, OX, OY, zw, S);
    C.save();
    C.beginPath();
    C.rect(OX, OY, zw, S);
    C.clip();
    C.translate(OX, OY);
    const rm = RM(),
      fixe = rm || calme(), // mode calme : aucun mouvement dans le fond (reflets, lueur de l'écluse)
      t = P.t || 0,
      y0 = M + LIGNE * CS;
    if (!fixe) {
      // reflets de lumière qui scintillent et dérivent doucement
      C.strokeStyle = "#ffffff";
      C.lineWidth = Math.max(1, CS * 0.02);
      C.lineCap = "round";
      for (const q of P.gl) {
        const s = Math.sin(t * 0.8 + q.ph);
        if (s < 0.3) continue;
        const x = M + q.x * CS + Math.sin(t * 0.3 + q.ph) * CS * 0.15,
          y = M + q.y * CS;
        C.globalAlpha = 0.3 * ((s - 0.3) / 0.7) ** 2;
        C.beginPath();
        C.moveTo(x, y);
        C.lineTo(x + q.l * CS, y);
        C.stroke();
      }
      C.globalAlpha = 1;
    }
    if (P.bk > 0.01) {
      // Reflet bleuté sur l'écluse : une aide, jamais une punition (apparaît en fondu, ondule doucement)
      const x1 = S - M,
        a = P.bk * (fixe ? 1 : 0.85 + 0.15 * Math.sin(t * 1.2));
      const g = C.createLinearGradient(x1 - CS * 1.4, 0, S, 0);
      g.addColorStop(0, "rgba(170,220,255,0)");
      g.addColorStop(1, `rgba(190,230,255,${0.7 * a})`);
      C.fillStyle = g;
      C.fillRect(x1 - CS * 1.4, y0, CS * 1.4 + M, CS);
    }
    porte(y0, rm);
    const sx = (x) => M + x * CS,
      pad = PAD(),
      bl = CS * 0.14,
      mr = MR();
    P.niv.rochers.forEach((r, j) => {
      C.drawImage(P.ombR, sx(r.x) + pad - bl + CS * 0.04, sx(r.y) + pad - bl + CS * 0.07, P.ombR.width / DPR, P.ombR.height / DPR);
      C.drawImage(P.roc[j], sx(r.x) + pad - mr, sx(r.y) + pad - mr, P.roc[j].width / DPR, P.roc[j].height / DPR);
    });
    fxDessin();
    const haut = (i) => (P.drag && P.drag.i === i) || (P.fin && i === 0);
    const ordre = P.niv.bateaux.map((_, i) => i).sort((a, b) => haut(a) - haut(b));
    for (const passe of [0, 1])
      for (const i of ordre) {
        if (SANSZ && (i === 0 || SANSZ === 2)) continue;
        const f = P.fd[i];
        if (f) {
          const k = Math.min(1, f.t / FADE);
          bateau(i, f.f, 1 - k, rm, t, passe);
          bateau(i, P.d[i], k, rm, t, passe);
        } else bateau(i, P.d[i], 1, rm, t, passe);
      }
    indiceDessin();
    C.restore();
  }
  // suite = la boucle continue (garder last) ; sinon reprise après un arrêt
  const VIT = 2; // vitesse des animations (2 = rythme d'origine vu à 120 Hz)
  function veut(suite) {
    if (!RAF && vivant()) {
      suite || (last = 0);
      RAF = requestAnimationFrame(boucle);
    }
  }
  function boucle(ts) {
    RAF = 0;
    if (!vivant()) return stop();
    recaler();
    // v1791 : avant, veut() remettait last à 0 à chaque image → dt = 0,016 par image : le jeu allait 2 × plus vite
    // à 120 Hz (rythme réglé et validé sur le S25 Ultra) et 2 × plus lentement dès la limite à 60 i/s (v1789).
    // Maintenant temps réel × VIT : même vitesse qu'avant à 120 Hz, quel que soit l'écran ou le réglage.
    const dt = (last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60) * VIT;
    last = ts;
    if (TR) {
      TR.t = TR.gel != null ? TR.gel : TR.t + dt; // gel : instant figé (tests)
      if (TR.t < VOY.total) return voyageDessin(dt), veut(1);
      TR = null; // arrivée : le nouveau niveau devient jouable
      BGP = null;
      FT = 1;
      TOUT = true;
      if (P) P.t = 0;
      sync();
    }
    let actif = false;
    if (BGP) {
      FT = Math.min(1, FT + dt / (calme() ? 0.14 : FDEC)); // mode calme : fondu très court
      actif = true;
      if (FT >= 1) ((BGP = null), (TOUT = true));
    }
    if (P && P.d) {
      const rm = RM();
      P.t += dt;
      for (let i = 0; i < P.d.length; i++) actif = anim(i, dt, rm) || actif;
      if (P.fin) {
        P.tfin += dt;
        P.porte = rm ? Math.min(1, P.tfin / 0.4) : ease(P.tfin / SORT.porte);
        !P.fini && P.tfin > (rm ? 0.6 : SORT.fin) && finir();
        P.tfin < 3 && (actif = true);
      }
      const bk = P.bloque && !P.fin ? 1 : 0;
      if (P.bk !== bk) {
        P.bk += (bk - P.bk) * (1 - Math.exp(-dt * 5));
        Math.abs(bk - P.bk) < 0.01 && (P.bk = bk);
        actif = true;
      }
      P.fx.length && (effets(dt), (actif = true));
      P.ind && ((P.ind.t += dt) >= IND ? (P.ind = null) : 0, (actif = true));
      rm || (actif = true); // balancement permanent
    }
    dessiner();
    actif && veut(1);
  }

  // ---------- Partie ----------
  function sync() {
    if (!P) return;
    P.ind = null;
    P.bloque = !N.gagne(P.pl) && N.zeniBloque(P.pl);
    const n = joues(),
      u = $("#cnlu"),
      m = $("#cnlm");
    m && (m.textContent = coupsTxt(n));
    u && (u.disabled = !n || P.fin || !!TR);
    const r = $("#cnlr");
    r && (r.disabled = (!n && !P.fin) || !!TR);
    const h = $("#cnlin");
    h && (h.disabled = !!TR);
    veut();
  }
  function attendre(msg, retry) {
    const w = $("#cnlw");
    if (!w) return;
    w.hidden = false;
    w.className = "cnlw";
    w.innerHTML = retry
      ? `<div class="cnlcard"><b>Le canal est capricieux</b><span>Ce niveau n’a pas pu être préparé.</span><button class="cnlk cnlp" data-a="cnlG">Réessayer</button></div>`
      : `<div class="cnlcard cnlatt"><b>${msg}</b><i class="cnld"><u></u><u></u><u></u></i></div>`;
  }
  function charger(n) {
    P = null;
    const niv = pret(n);
    if (niv) return debut(n, niv);
    const w = $("#cnlw");
    w && ((w.hidden = false), attendre("Le canal se prépare…"));
    document.querySelectorAll(".cnlnv").forEach((e) => (e.textContent = n));
    demander(n, (v) => {
      if (!vivant()) return;
      v ? debut(n, v) : attendre("", true);
    });
  }
  function debut(n, niv) {
    if (!vivant()) return;
    const w = $("#cnlw");
    w && ((w.hidden = true), (w.innerHTML = ""));
    document.querySelectorAll(".cnlnv").forEach((e) => (e.textContent = n));
    P = { n, niv, pl: N.plateau(niv), drag: null, fin: 0, fini: 0, tfin: 0, bloque: false, t: 0, bk: 0 };
    repos();
    P.dec = D.decor(n);
    window.cnlMu && cnlMu.decor(P.dec.mu, P.dec.graine);
    refaire();
    st.get("cn:lv", 1) < n && st.set("cn:lv", n);
    demander(n + 1); // prépare le suivant pendant la partie
    sync();
    dessiner();
  }
  function bouger(i, v) {
    const pl = P.pl;
    if (!N.deplacer(pl, i, v)) return;
    son("coup", i);
    // Zeni sort dès que l'écluse est dégagée (max === SORTI)
    if (!N.gagne(pl) && N.limites(pl, 0).max === SORTI) N.deplacer(pl, 0, SORTI);
    if (N.gagne(pl)) {
      P.fin = 1;
      P.tfin = 0;
      sortie();
      st.set("cn:lv", Math.max(lvSave(), P.n + 1));
    }
    sync();
  }
  function finir() {
    P.fini = 1;
    const w = $("#cnlw"),
      c = joues();
    if (!w) return;
    w.hidden = false;
    w.className = "cnlw cnlwin";
    // bulles : 2 aux 10 premiers niveaux, 3 ensuite, une seule fois par niveau
    let bl = 0;
    const kb = "cn:b:" + P.n;
    if (!st.get(kb, 0)) {
      st.set(kb, 1);
      const g = P.n <= 10 ? 2 : 3;
      bl = typeof dmR === "function" ? dmR("canal", g) : g;
      if (bl) {
        fl += bl;
        st.set("fl", fl);
        typeof FLX === "function" && document.querySelectorAll("#cnl .chip").forEach((e) => (e.textContent = "🫧 " + FLX()));
      }
      typeof styGain === "function" && styGain(g);
    }
    w.innerHTML = `<div class="cnlcard"><b>Zeni passe l’écluse</b><span>${tx("Solution en {x}", { x: coupsTxt(Math.max(1, P.niv.coups - 1)) })}</span><small>${tx("Tu l’as fait en {x}", { x: coupsTxt(c) })}</small>${bl ? `<span>🫧 +${bl} bulles</span>` : ""}<button class="cnlk cnlp" data-a="cnlN">Niveau suivant</button><button class="cnlk" data-a="cnlR">Rejouer ce niveau</button></div>`;
  }

  // ---------- Transition « Niveau suivant » : Zeni quitte l'écluse et vogue jusqu'au prochain ponton ----------
  // Deux clichés de la scène sans Zeni (ancien et nouveau niveau) glissent comme une caméra qui le suit ; entre les deux,
  // un bout de voyage dessiné en direct (ciel, nuages lointains et proches, eau qui file), puis des nuages passent devant.
  // Zeni et la caméra suivent le même profil (accélération, croisière, ralenti) : il avance toujours dans le monde.
  const VOY = { dep: 0.3, voy: 0.8, arr: 0.4, total: 1.5, long: 2.2 }; // durées (s) ; distance parcourue = 2,2 écrans
  function voyF(t) {
    // avancement 0 → 1 : vitesse en trapèze (accélère au départ, ralentit en douceur à l'arrivée)
    const { dep: a, voy: v, arr: r } = VOY,
      L = a / 2 + v + r / 2;
    if (t <= 0) return [0, 0];
    if (t < a) return [(t * t) / (2 * a) / L, t / a];
    if (t < a + v) return [(a / 2 + t - a) / L, 1];
    const u = Math.min(r, t - a - v);
    return [(a / 2 + v + u - (u * u) / (2 * r)) / L, 1 - u / r];
  }
  function cliche(k) {
    SANSZ = k || 1;
    TOUT = true;
    dessiner();
    // nouveau décor : pas de fondu depuis l'ancien dans le cliché (sinon le nouveau ponton montrait l'ancien monde)
    BGP && ((BGP = null), (FT = 1), (TOUT = true), dessiner());
    SANSZ = 0;
    TOUT = true;
    const [c, g] = cv(W, HC);
    g.drawImage(CV, 0, 0, W, HC);
    return c;
  }
  function nuage(w, h, q) {
    // nuage doux : quelques boules en dégradé radial (pré-rendu une fois par transition)
    const [c, g] = cv(w, h);
    for (let j = 0; j < 7; j++) {
      const x = w * (0.18 + 0.64 * q()),
        y = h * (0.42 + 0.22 * q()),
        R = h * (0.24 + 0.2 * q()),
        gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, "rgba(255,255,255,.95)");
      gr.addColorStop(0.55, "rgba(255,255,255,.7)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    return c;
  }
  function voyage(n) {
    const w = $("#cnlw");
    w && ((w.hidden = true), (w.innerHTML = ""));
    const z0 = rect(0, P.d[0]),
      Z = { spr: P.spr[0], omb: P.omb[0], ref: P.ref[0], w: z0.w, h: z0.h },
      d0 = P.dec,
      img0 = cliche(),
      ec = d0.ecume;
    charger(n); // le niveau est prêt : debut() est immédiat
    if (!P || P.n !== n || !P.d) return void (TOUT = true);
    // nouveau ponton : d'abord sans bateaux (Zeni ne passe pas par-dessus), les bateaux apparaissent quand il s'amarre
    const img1 = cliche(2),
      img1b = cliche(1),
      z1 = rect(0, P.d[0]),
      d1 = P.dec;
    let q = (n * 7919 + 31) >>> 0;
    const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    const yH = Math.max(HC * 0.18, OY - CS * 0.5); // horizon du voyage, un peu au-dessus du bassin
    // lointain du voyage : collines, motif et rive d'en face du lieu de départ puis du lieu d'arrivée (decors.js)
    const kL = 0.45,
      oV = { W, M, yh: yH, lg: W * (1 + kL * VOY.long) },
      fondV = [D.voyageFond(cv, d0, d0, oV), D.voyageFond(cv, d1, d1, oV)]; // départ, arrivée : fondus selon l'avancement
    // ce qui flotte sur l'eau de chaque lieu (nénuphars, bouées, feuilles), loin de la ligne de Zeni
    const fl = [],
      lgE = (k) => W * (1 + k * VOY.long),
      yZ = OY + z0.cy;
    for (let j = 0; j < 16; j++) {
      const p = 0.2 + 0.8 * r(),
        y = yH + (HC - yH) * p * p + CS * 0.25,
        k = 0.35 + 0.65 * p,
        x = r() * lgE(k),
        dd = (x - W / 2) / k < W * VOY.long * 0.35 ? d0 : d1, // lieu où il passe au milieu de l'écran : départ ou arrivée
        L = D.flottants(dd);
      if (!L.length || Math.abs(y - yZ) < CS * 0.85 || r() < 0.3) continue;
      const u = CS * (0.45 + 0.5 * p),
        [c, g] = cv(u, u),
        q2 = D.alea((n * 131 + j) >>> 0);
      D.flottant(g, L[Math.floor(q2() * L.length)], u / 2, u / 2, u, q2, dd);
      fl.push({ c, x, y, k, u });
    }
    const nuages = (k, nb, y0, y1, taille, al) =>
      Array.from({ length: nb }, (_, j) => ({
        k,
        x: ((j + r() * 0.6) / nb) * W * (1 + k * VOY.long),
        y: y0 + (y1 - y0) * r(),
        c: nuage(taille * (1.6 + r()), taille, r),
        a: al,
      }));
    TR = {
      t: 0,
      img0,
      img1,
      img1b,
      Z,
      x0: OX + z0.cx,
      x1: OX + z1.cx,
      y: OY + z0.cy,
      yH,
      kL,
      fondV,
      fl,
      d0,
      d1,
      ec,
      fx: [],
      em: 0,
      loin: nuages(0.08, 4, yH * 0.1, yH * 0.6, Math.max(26, yH * 0.28), 0.55),
      proche: nuages(0.3, 3, yH * 0.05, yH * 0.75, Math.max(40, yH * 0.45), 0.75),
      // nuages qui passent devant au moment où le nouveau ponton entre (masquent le changement de niveau)
      devant: [0.38, 0.62, 0.8].map((y, j) => {
        const T0 = 0.62 + j * 0.1, // instant (s) où il passe au milieu de l'écran
          k = 1.5,
          X = W * VOY.long * voyF(T0)[0];
        return { k, fixe: 1, x: W * (0.5 + 0.25 * (j - 1)) + k * X, y: HC * y, c: nuage(W * 0.5, Math.max(70, HC * 0.16), r), a: 0.88 };
      }),
    };
    son("depart");
    sync();
    veut();
  }
  function voyageDessin(dt) {
    const R = TR,
      [f, vit] = voyF(R.t),
      X = W * VOY.long * f, // déplacement de la caméra (px)
      m = Math.min(1, Math.max(0, (f - 0.2) / 0.3)), // couleurs et paysage : ancien lieu → nouveau lieu (fini avant l'arrivée)
      col = (k, i) => mel(R.d0[k][i], R.d1[k][i], m);
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    // 1. voyage : ciel, lointain, eau
    let g = C.createLinearGradient(0, 0, 0, R.yH);
    g.addColorStop(0, col("ciel", 0));
    g.addColorStop(1, col("ciel", 1));
    C.fillStyle = g;
    C.fillRect(0, 0, W, R.yH + 1);
    const pose = (L) => {
      for (const n of L) {
        const lw = W * (1 + n.k * VOY.long),
          cw = n.c.width / DPR;
        let x = n.fixe ? n.x - n.k * X : (((n.x - n.k * X) % lw) + lw) % lw;
        n.fixe || (x > W + cw && (x -= lw));
        if (x < -cw || x > W + cw) continue;
        C.globalAlpha = n.a;
        C.drawImage(n.c, x - cw / 2, n.y - n.c.height / DPR / 2, cw, n.c.height / DPR);
      }
      C.globalAlpha = 1;
    };
    pose(R.loin);
    g = C.createLinearGradient(0, R.yH, 0, HC);
    g.addColorStop(0, col("eau", 0));
    g.addColorStop(1, col("eau", 1));
    C.fillStyle = g;
    C.fillRect(0, R.yH, W, HC - R.yH);
    // vaguelettes : fixes dans le monde, elles filent à la vitesse de la caméra (plus lentes au loin)
    C.strokeStyle = R.ec;
    C.lineCap = "round";
    C.lineWidth = Math.max(1, CS * 0.03);
    for (let j = 0; j < 14; j++) {
      const p = (j + 0.5) / 14,
        y = R.yH + (HC - R.yH) * p * p + CS * 0.1,
        k = 0.35 + 0.65 * p, // parallaxe : les vagues proches vont plus vite
        pas = W * (0.3 + 0.2 * ((j * 7) % 5) / 5),
        lg = CS * (0.25 + 0.5 * p);
      C.globalAlpha = 0.18 + 0.2 * p;
      for (let x = -(((X * k + j * 97) % pas) + pas) % pas; x < W + lg; x += pas) {
        C.beginPath();
        C.moveTo(x, y);
        C.quadraticCurveTo(x + lg / 2, y - CS * 0.05, x + lg, y);
        C.stroke();
      }
    }
    C.globalAlpha = 1;
    // lointain et rive d'en face des deux lieux (défilent plus lentement que l'eau), ce qui flotte, nuages proches
    for (const [fv, al] of [
      [R.fondV[0], 1 - m],
      [R.fondV[1], m],
    ])
      al > 0.01 && ((C.globalAlpha = al), C.drawImage(fv, -X * R.kL, 0, fv.width / DPR, fv.height / DPR));
    C.globalAlpha = 1;
    for (const o of R.fl) {
      const x = o.x - X * o.k;
      x > -o.u && x < W + o.u && C.drawImage(o.c, x - o.u / 2, o.y - o.u / 2, o.u, o.u);
    }
    pose(R.proche);
    // 2. les deux pontons (clichés de la scène) et la brume qui adoucit leurs bords
    const xa = -X,
      xb = W * VOY.long - X;
    xa > -W && C.drawImage(R.img0, xa, 0, W, HC);
    if (xb < W) {
      C.drawImage(R.img1, xb, 0, W, HC);
      const kb = Math.min(1, Math.max(0, (R.t - VOY.total + 0.32) / 0.3));
      kb > 0 && ((C.globalAlpha = kb * kb * (3 - 2 * kb)), C.drawImage(R.img1b, xb, 0, W, HC), (C.globalAlpha = 1));
    }
    for (const [bx, k] of [
      [xa + W, "d0"],
      [xb, "d1"],
    ]) {
      if (bx < -W * 0.3 || bx > W * 1.3) continue;
      const lb = W * 0.28,
        b = R[k].ciel[1],
        gb = C.createLinearGradient(bx - lb, 0, bx + lb, 0);
      gb.addColorStop(0, b + "00");
      gb.addColorStop(0.5, b + "e6");
      gb.addColorStop(1, b + "00");
      C.fillStyle = gb;
      C.fillRect(bx - lb, 0, 2 * lb, HC);
    }
    // 3. Zeni : position à l'écran = même profil que la caméra ; tangage et sillage selon la vitesse
    const Z = R.Z,
      zx = R.x0 + (R.x1 - R.x0) * f,
      tt = R.t,
      roul = vit * (0.035 * Math.sin(tt * 6.2) + 0.015 * Math.sin(tt * 11)),
      zy = R.y + vit * CS * 0.035 * Math.sin(tt * 5.3),
      monde = zx + X; // position de Zeni dans le monde
    R.em += dt * 40 * vit;
    while (R.em >= 1) {
      R.em--;
      R.fx.push({ x: monde - Z.w * 0.48, y: zy + (Math.random() - 0.5) * Z.h * 0.7, t: 0, L: 0.5 + Math.random() * 0.4, r: CS * (0.03 + Math.random() * 0.04), dy: (Math.random() - 0.5) * CS * 0.4 });
    }
    let j = 0;
    for (const e of R.fx) (e.t += dt) < e.L && (R.fx[j++] = e);
    R.fx.length = j;
    C.fillStyle = R.ec;
    for (const e of R.fx) {
      const u = e.t / e.L;
      C.globalAlpha = 0.5 * (1 - u);
      C.beginPath();
      C.arc(e.x - X, e.y + e.dy * u, e.r * (0.6 + u), 0, 7);
      C.fill();
    }
    if (vit > 0.2) {
      // sillage en V derrière la poupe
      const px = zx - Z.w / 2,
        lg = CS * (0.5 + 1.1 * vit);
      C.globalAlpha = 0.35 * vit;
      C.strokeStyle = R.ec;
      C.lineWidth = Math.max(1, CS * 0.035);
      for (const s of [-1, 1]) {
        C.beginPath();
        C.moveTo(px, zy);
        C.quadraticCurveTo(px - lg * 0.5, zy + s * lg * 0.1, px - lg, zy + s * lg * 0.4);
        C.stroke();
      }
    }
    const ow = Z.omb.width / DPR,
      oh = Z.omb.height / DPR,
      rw = Z.ref.width / DPR,
      rh = Z.ref.height / DPR,
      ex = EX();
    C.globalAlpha = 0.3;
    C.drawImage(Z.ref, zx - rw / 2, zy - rh / 2 + CS * 0.17, rw, rh);
    C.globalAlpha = 0.85;
    C.drawImage(Z.omb, zx - ow / 2 + CS * 0.06, zy - oh / 2 + CS * 0.09, ow, oh);
    C.globalAlpha = 1;
    C.save();
    C.translate(zx, zy);
    C.rotate(roul);
    C.drawImage(Z.spr, -(Z.w + 2 * ex) / 2, -(Z.h + 2 * ex) / 2, Z.w + 2 * ex, Z.h + 2 * ex);
    C.restore();
    // 4. nuages qui passent devant
    pose(R.devant);
    TOUT = true;
  }

  // ---------- Entrées (Input.sur) ----------
  const pt = (info) => {
    const r = $("#cnlb").getBoundingClientRect(),
      k = S / r.width;
    return { x: ((info.x - r.left) * k - M) / CS, y: ((info.y - r.top) * k - M) / CS };
  };
  const pid = (info) => (info && info.evt && info.evt.pointerId != null ? info.evt.pointerId : null);
  function toucher(info) {
    if (!P || P.fin || !P.d || TR) return;
    const D0 = P.drag;
    // un 2e doigt ne prend pas la main ; un glissement resté accroché (doigt perdu, appli en arrière-plan) est oublié
    if (D0) {
      if (D0.id != null && pid(info) !== D0.id && performance.now() - D0.ts < 1500) return;
      P.drag = null;
      P.c[D0.i] = NaN;
    }
    const q = pt(info);
    let hit = -1;
    P.niv.bateaux.forEach((b, i) => {
      const h = b.dir === "h",
        x0 = h ? P.d[i] : b.x,
        y0 = h ? b.y : P.d[i];
      if (q.x >= x0 && q.x < x0 + (h ? b.long : 1) && q.y >= y0 && q.y < y0 + (h ? 1 : b.long)) hit = i;
    });
    if (hit < 0) return;
    const h = P.niv.bateaux[hit].dir === "h";
    P.drag = { id: pid(info), ts: performance.now(), i: hit, g0: h ? q.x : q.y, p0: P.pl.pos[hit], lim: N.limites(P.pl, hit), h, v: P.pl.pos[hit], t: P.pl.pos[hit] };
    P.c[hit] = NaN;
    veut();
  }
  // Élastique au-delà des limites : on résiste de plus en plus
  const elast = (v, a, b) => {
    const e = 0.3;
    return v < a ? a - e * (1 - Math.exp(-(a - v) / e)) : v > b ? b + e * (1 - Math.exp(-(v - b) / e)) : v;
  };
  // seul le doigt qui a pris le bateau le déplace (un autre doigt posé sur l'écran est ignoré)
  const autre = (D, info) => D.id != null && pid(info) != null && pid(info) !== D.id;
  function glisser(info) {
    const D = P && P.drag;
    if (!D || autre(D, info)) return;
    D.ts = performance.now();
    const q = pt(info),
      t = D.p0 + (D.h ? q.x : q.y) - D.g0;
    D.v = Math.min(D.lim.max, Math.max(D.lim.min, t));
    D.t = elast(t, D.lim.min, D.lim.max); // au-delà des limites : résistance élastique
    veut();
  }
  function lacher(info) {
    const D = P && P.drag;
    if (!D || autre(D, info)) return;
    P.drag = null;
    P.c[D.i] = NaN;
    // une petite poussée (dès 0,3 case) suffit pour avancer d'une case ; au-delà, case la plus proche
    const f = D.v - D.p0,
      v = Math.abs(f) >= 0.3 && Math.abs(f) < 1 ? D.p0 + Math.sign(f) : Math.round(D.v);
    v !== P.pl.pos[D.i] && bouger(D.i, v);
    veut();
  }

  // Indice : le solveur part de la position courante ; on montre le bateau à bouger et où le poser.
  const IND = 3.2; // durée d'affichage (s)
  function indiceDessin() {
    const q = P.ind;
    if (!q) return;
    const k = q.t / IND,
      a = Math.min(1, q.t / 0.25) * Math.min(1, (1 - k) / 0.25),
      pulse = RM() ? 1 : 0.75 + 0.25 * Math.sin(q.t * 5);
    if (a <= 0) return;
    const cadre = (r, plein) => {
      C.beginPath();
      C.roundRect ? C.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, CS * 0.2) : C.rect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
      if (plein) {
        C.fillStyle = `rgba(255,236,150,${0.22 * a * pulse})`;
        C.fill();
      }
      C.stroke();
    };
    C.save();
    C.lineWidth = Math.max(2, CS * 0.06);
    C.strokeStyle = `rgba(255,226,120,${0.95 * a * pulse})`;
    cadre(rect(q.i, P.d[q.i]), 0);
    if (q.v !== SORTI) {
      C.setLineDash([CS * 0.14, CS * 0.1]);
      cadre(rect(q.i, q.v), 1);
    }
    C.restore();
  }
  // spend() écrit « Il te manque quelques bulles. » dans #m : on l'efface après un moment
  const payer = (n = 1) => {
    if (spend(n)) return true;
    clearTimeout(payer.t);
    payer.t = setTimeout(() => {
      const m = $("#m");
      m && (m.textContent = "");
    }, 3000);
    return false;
  };
  function cnlPlay(n) {
    stop();
    cur = ID;
    nv("games");
    theme(ID);
    const nav = $("#nav");
    nav && (nav.hidden = true);
    app.innerHTML = `<div class="cnl" id="cnl"><div class="top stk cnlLt">${bk("cnl")}<button class="tl tlk" data-a="cnlS" aria-label="Niveau : toucher pour passer ce niveau"><span class="tlf">Niveau&nbsp;<span class="cnlnv"></span></span><span class="tls">Niv.<span class="cnlnv"></span></span><i aria-hidden="true">⏭</i></button><div class="tr"><button class="hb hintb" id="cnlin" data-a="cnlI" aria-label="Indice : coûte ${PXI} bulles">${HBI(PXI)}</button><div class="chip">🫧 ${typeof FLX === "function" ? FLX() : ""}</div></div></div>
<div class="skw cnlsk" id="skw"></div><p class="m cnlmg" id="m" role="status" aria-live="polite"></p>
<canvas id="cnlc" aria-label="Plateau : fais glisser les bateaux pour libérer Zeni"></canvas>
<div class="cnlb" id="cnlb"><div class="cnlw" id="cnlw" hidden></div></div>
<div class="cnlf"><button class="cnlk" id="cnlu" data-a="cnlU" disabled>↶ Annuler</button><span class="cnlm" id="cnlm" aria-live="polite">0 coup</span><button class="cnlk" id="cnlr" data-a="cnlR" disabled>↺ Recommencer</button></div></div>`;
    document.body.classList.add("cnlTon");
    CV = $("#cnlc");
    C = CV.getContext("2d");
    construire();
    const rs = () => vivant() && construire();
    addEventListener("resize", rs);
    ARR.push(
      () => removeEventListener("resize", rs),
      Input.sur(["toucher"], (a, info) => (vivant() ? toucher(info) : stop()), { cible: CV }),
      Input.sur(["glisser", "lacher"], (a, info) => (vivant() ? (a === "glisser" ? glisser(info) : lacher(info)) : stop()), {
        annulation: true,
      }),
      Input.sur(["defaire"], () => vivant() && act.cnlU(), { sources: ["clavier"], touches: { z: "defaire", Z: "defaire" } }),
    );
    const iv = setInterval(() => vivant() || stop(), 1000); // quitter l'écran libère tout
    ARR.push(() => clearInterval(iv));
    window.scrollTo(0, 0);
    charger(n || lvSave());
  }

  Object.assign(act, {
    cnlU: () => {
      if (!P || P.fin || TR || !N.annuler(P.pl)) return;
      sync();
    },
    cnlR: () => {
      if (!P || TR) return;
      N.recommencer(P.pl);
      P.fin = P.fini = 0;
      repos();
      const w = $("#cnlw");
      w && ((w.hidden = true), (w.innerHTML = ""));
      sync();
    },
    cnlI: () => {
      if (!P || P.fin || TR || !P.pl) return;
      const r = N.resoudre(N.etat(P.pl));
      if (!r || r.depasse || !r.solution.length) return;
      if (!payer(PXI)) return;
      const m = r.solution[0];
      P.ind = { i: m.b, v: m.vers, t: 0 };
      veut();
    },
    cnlS: () => {
      const w = $("#skw");
      w &&
        P &&
        !P.fin &&
        !TR &&
        (w.innerHTML =
          `<span>Passer ce niveau pour ${PXS} 🫧 ?</span><div><button class="skp y" data-a="cnlSY">Passer</button><button class="skp" data-a="skipn">Rester</button></div>`);
    },
    cnlSY: () => {
      const w = $("#skw");
      w && (w.innerHTML = "");
      if (!P || P.fin || !payer(PXS)) return;
      st.set("cn:lv", Math.max(lvSave(), P.n + 1));
      charger(P.n + 1);
    },
    cnlN: () => {
      if (!P || TR || !P.fini) return; // pas de double appui
      const n = P.n + 1;
      // mode calme (ou mouvement réduit, ou niveau pas encore prêt) : on passe directement au niveau suivant
      if (calme() || RM() || !PRET.has(n) || !C) return charger(n);
      voyage(n);
    },
    cnlG: () => charger(P ? P.n : lvSave()),
  });
  window.cnlPlay = cnlPlay;
  // tests : voyage vers le niveau suivant figé à l'instant t (s)
  window.__CNDBG = {
    voy(t) {
      if (!TR && (!P || !PRET.has(P.n + 1) || !C)) return false;
      TR || voyage(P.n + 1);
      if (TR) (TR.gel = t), (TR.t = t), veut();
      return !!TR;
    },
  };
  // pour le tutoriel (games/canal/tuto.js) : solution depuis la position actuelle, centre d’un bateau à l’écran
  window.CNTU = () =>
    vivant() &&
    !!P &&
    !!P.pl &&
    !!P.d && {
      fini: !!(P.fin || P.fini),
      drag: !!P.drag,
      coups: P.pl.hist.length,
      pos: (i) => P.pl.pos[i],
      sol: () => {
        const r = N.resoudre(N.etat(P.pl));
        return r && !r.depasse ? r.solution : null;
      },
      // un coup qui ne libère pas encore Zeni (essayé puis annulé aussitôt) ; de préférence celui de la solution
      sur: () => {
        const pl = P.pl,
          L = [],
          libre = () => N.gagne(pl) || N.limites(pl, 0).max === SORTI;
        const r = N.resoudre(N.etat(pl));
        r && !r.depasse && r.solution.length && L.push(r.solution[0]);
        P.niv.bateaux.forEach((b, i) => {
          const l = N.limites(pl, i);
          for (let v = l.min; v <= l.max; v++) v !== pl.pos[i] && v !== SORTI && L.push({ b: i, vers: v });
        });
        for (const m of L) {
          if (m.vers === SORTI || !N.deplacer(pl, m.b, m.vers)) continue;
          const ok = !libre();
          N.annuler(pl);
          if (ok) return m;
        }
        return null;
      },
      ecran: (i, v) => {
        const b = $("#cnlb").getBoundingClientRect(),
          k = b.width / S,
          q = rect(i, v);
        return [b.left + q.cx * k, b.top + q.cy * k];
      },
    };
})();
