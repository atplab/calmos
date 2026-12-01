// Bouchons au ponton (id « canal ») : jeu de glissement. Écran de jeu : cnlPlay() (canvas #cnlc, boutons DOM).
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
  const COUL = ["#4f9d9a", "#6fb7c4", "#8fc9a8", "#3f7f9a", "#a5cfc4", "#7fa8c9", "#5ea58c"];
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
  function demander(n, fn) {
    if (PRET.has(n)) return fn && fn(PRET.get(n));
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
  let CV = null,
    C = null,
    S = 0, // côté du canvas en px CSS
    DPR = 1,
    M = 0, // épaisseur des berges
    CS = 0, // côté d'une case
    RAF = 0,
    ARR = [],
    P = null, // partie : { n, niv, pl, d[], drag, fin, tfin, bloque, spr[] }
    BG = null,
    last = 0;
  const vivant = () => !!CV && document.getElementById("cnlc") === CV && cur === ID;
  const stop = () => {
    cancelAnimationFrame(RAF);
    RAF = 0;
    ARR.forEach((f) => f());
    ARR = [];
    arreterWorker();
    P = null;
    CV = C = BG = null;
  };
  const coupsTxt = (n) => n + (n > 1 ? " coups" : " coup");

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  }
  const cv = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w * DPR));
    c.height = Math.max(1, Math.ceil(h * DPR));
    const g = c.getContext("2d");
    g.scale(DPR, DPR);
    return [c, g];
  };

  // Fond : ciel, berges, eau, accessoires (games/canal/decors.js) ; pré-rendu une fois par palier / taille, jamais par image
  let BGK = "";
  function fond() {
    return D.dessiner(cv, P ? P.dec : D.decor(lvSave()), { S, M, CS, T, LIGNE });
  }
  const cleBG = (n) => { const d = D.decor(n); return d.palier + "|" + d.index + "|" + S; };
  // Ombre douce pré-rendue (flou par shadowBlur, décalé hors champ puis ramené : fonctionne partout)
  const BL = () => CS * 0.16;
  function ombre(w, h, r) {
    const b = BL(),
      [c, g] = cv(w + 2 * b, h + 2 * b),
      off = w + 2 * b + 50;
    g.shadowColor = "rgba(0,45,65,.42)";
    g.shadowBlur = b * DPR;
    g.shadowOffsetX = off * DPR;
    rr(g, b - off, b, w, h, r);
    g.fillStyle = "#000";
    g.fill();
    return c;
  }

  // Sprites pré-rendus : un canvas hors écran par bateau (marge EX autour pour les rames)
  const EX = () => CS * 0.12,
    PAD = () => CS * 0.09;
  function sprite(b, i) {
    const L = b.long * CS - 2 * PAD(),
      H = CS - 2 * PAD(),
      ex = EX(),
      h = b.dir === "h";
    const [c, g] = cv((h ? L : H) + 2 * ex, (h ? H : L) + 2 * ex);
    g.translate(ex, ex);
    if (!h) {
      g.translate(H, 0);
      g.rotate(Math.PI / 2);
    }
    const base = b.zeni ? "#f3d98a" : COUL[i % COUL.length];
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, b.zeni ? "#f9e7aa" : "rgba(255,255,255,.55)");
    gr.addColorStop(0.35, base);
    gr.addColorStop(1, b.zeni ? "#d9b45e" : "rgba(0,50,60,.35)");
    // rames : sous la coque
    if (b.detail === "rames") {
      g.strokeStyle = "#8a7a52";
      g.lineWidth = Math.max(2, H * 0.06);
      g.lineCap = "round";
      for (const f of [0.34, 0.64]) {
        g.beginPath();
        g.moveTo(L * f, -ex * 0.8);
        g.lineTo(L * f, H + ex * 0.8);
        g.stroke();
      }
    }
    g.fillStyle = base;
    rr(g, 0, 0, L, H, H * 0.42);
    g.fill();
    g.fillStyle = gr;
    g.fill();
    g.save(); // pont du bateau, légèrement en creux
    rr(g, H * 0.12, H * 0.12, L - H * 0.24, H * 0.76, H * 0.32);
    g.clip();
    const dk = g.createLinearGradient(0, H * 0.12, 0, H * 0.88);
    dk.addColorStop(0, "rgba(0,40,50,.16)");
    dk.addColorStop(0.5, "rgba(255,255,255,.08)");
    dk.addColorStop(1, "rgba(255,255,255,.22)");
    g.fillStyle = dk;
    g.fillRect(0, 0, L, H);
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.5)"; // biseau : liseré clair en haut, sombre en bas
    g.lineWidth = Math.max(1.5, H * 0.04);
    rr(g, g.lineWidth / 2, g.lineWidth / 2, L - g.lineWidth, H - g.lineWidth, H * 0.4);
    g.stroke();
    g.strokeStyle = "rgba(20,60,70,.25)";
    g.beginPath();
    g.arc(H * 0.42, H * 0.58, H * 0.42 - 1, Math.PI * 0.55, Math.PI * 0.95);
    g.moveTo(H * 0.42, H - 1);
    g.lineTo(L - H * 0.42, H - 1);
    g.stroke();
    if (b.zeni) {
      g.fillStyle = "#fff6e3"; // Zeni, assis
      g.beginPath();
      g.arc(L * 0.42, H * 0.5, H * 0.24, 0, 7);
      g.fill();
      g.fillStyle = "#3a5a63";
      g.beginPath();
      g.arc(L * 0.42 + H * 0.07, H * 0.45, H * 0.03, 0, 7);
      g.arc(L * 0.42 + H * 0.07, H * 0.57, H * 0.03, 0, 7);
      g.fill();
      g.strokeStyle = "#5fb3a6";
      g.lineWidth = H * 0.07;
      g.beginPath();
      g.arc(L * 0.42, H * 0.5, H * 0.24, -1.2, 1.2);
      g.stroke();
    } else if (b.detail === "voile") {
      g.fillStyle = "#fbf3df";
      g.beginPath();
      g.moveTo(L * 0.34, H * 0.2);
      g.lineTo(L * 0.34, H * 0.8);
      g.lineTo(L * 0.7, H * 0.5);
      g.closePath();
      g.fill();
      g.fillStyle = "rgba(0,60,70,.18)";
      g.fillRect(L * 0.33, H * 0.15, H * 0.05, H * 0.7);
    } else if (b.detail === "lanterne") {
      const lx = L * 0.78;
      const rg = g.createRadialGradient(lx, H * 0.5, 0, lx, H * 0.5, H * 0.3);
      rg.addColorStop(0, "rgba(255,244,205,.95)");
      rg.addColorStop(1, "rgba(255,244,205,0)");
      g.fillStyle = rg;
      g.fillRect(lx - H * 0.3, 0, H * 0.6, H);
      g.fillStyle = "#fff1c9";
      g.beginPath();
      g.arc(lx, H * 0.5, H * 0.12, 0, 7);
      g.fill();
    } else if (b.detail === "rames") {
      g.fillStyle = "#e9dcb8";
      for (const f of [0.34, 0.64]) {
        g.beginPath();
        g.ellipse(L * f, -ex * 0.55, H * 0.1, ex * 0.35, 0, 0, 7);
        g.ellipse(L * f, H + ex * 0.55, H * 0.1, ex * 0.35, 0, 0, 7);
        g.fill();
      }
    }
    return c;
  }
  function rocher() {
    const s = CS - 2 * PAD(),
      [c, g] = cv(s, s),
      pal = (P && P.dec && P.dec.roc) || ["#a9bdb6", "#6d8782"];
    const gr = g.createLinearGradient(0, 0, s * 0.35, s);
    gr.addColorStop(0, pal[0]);
    gr.addColorStop(1, pal[1]);
    g.fillStyle = gr;
    rr(g, 0, 0, s, s, s * 0.32);
    g.fill();
    g.save(); // biseau : clair en haut à gauche, sombre en bas à droite
    rr(g, 0, 0, s, s, s * 0.32);
    g.clip();
    g.lineWidth = s * 0.14;
    g.strokeStyle = "rgba(255,255,255,.4)";
    rr(g, 0, 0, s, s, s * 0.32);
    g.stroke();
    g.strokeStyle = "rgba(20,50,55,.3)";
    g.beginPath();
    g.moveTo(s, s * 0.25);
    g.lineTo(s, s);
    g.lineTo(s * 0.25, s);
    g.stroke();
    g.restore();
    g.fillStyle = "rgba(255,255,255,.24)";
    g.beginPath();
    g.ellipse(s * 0.36, s * 0.3, s * 0.2, s * 0.1, -0.5, 0, 7);
    g.fill();
    g.fillStyle = "rgba(20,50,55,.12)"; // faces du rocher
    g.beginPath();
    g.ellipse(s * 0.62, s * 0.66, s * 0.17, s * 0.1, 0.4, 0, 7);
    g.fill();
    return c;
  }
  function construire() {
    if (!CV) return;
    const r = $("#cnlb").getBoundingClientRect();
    S = Math.max(180, Math.floor(r.width));
    DPR = Math.min(3, window.devicePixelRatio || 1);
    CV.width = Math.round(S * DPR);
    CV.height = Math.round(S * DPR);
    CV.style.width = CV.style.height = S + "px";
    M = S * 0.08;
    CS = (S - 2 * M) / T;
    if (P) refaire();
    else BG = null;
    veut();
  }

  // Sprites et fond de la partie (changement de décor ou de taille uniquement pour le fond)
  function refaire() {
    const k = cleBG(P.n);
    if (!BG || BGK !== k) (BG = fond()), (BGK = k);
    P.spr = P.niv.bateaux.map(sprite);
    P.roc = rocher();
    const pad = PAD();
    P.omb = P.niv.bateaux.map((b) => ombre(b.dir === "h" ? b.long * CS - 2 * pad : CS - 2 * pad, b.dir === "h" ? CS - 2 * pad : b.long * CS - 2 * pad, CS * 0.4));
    P.ombR = ombre(CS - 2 * pad, CS - 2 * pad, CS * 0.32);
  }
  // ---------- Animations : tout dépend du temps écoulé (P.t, dt), jamais du nombre d'images ----------
  // Sprites, ombres et fond restent en cache ; seuls les effets (sillage, ondes, bulles, reflets, écluse) sont dessinés en direct.
  const RS = { k: 150, c: 20 }, // ressort amorti (ω ≈ 12 rad/s, ζ ≈ 0,8) : léger dépassement puis stabilisation
    DEP = 0.06, // dépassement maximal affiché (cases) : jamais dans le bateau voisin
    SORT = { porte: 1, dep: 0.3, duree: 2.6, fin: 2.8 }, // sortie de Zeni (s)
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
      if (rm) d0 !== 8 && ((P.fd[0] = { f: d0, t: 0 }), (P.d[0] = 8));
      else {
        const u = (P.tfin - SORT.dep) / SORT.duree; // Zeni s'éloigne en ralentissant
        P.d[0] = u <= 0 ? P.z0 : P.z0 + (8.6 - P.z0) * ease(u);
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
  function bateau(i, d, al, rm, t) {
    const b = P.niv.bateaux[i],
      z = !!b.zeni,
      r = rect(i, d),
      ex = EX();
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
    C.globalAlpha = a;
    // ombre : s'allonge vers l'arrière pendant le glissement, plus basse quand le bateau est soulevé, se contracte à l'arrêt
    const ext = Math.min(0.45, Math.abs(sp) * 0.06) * CS,
      q = (P.sq[i] < 0.4 ? 1 - 0.1 * Math.sin((Math.PI * P.sq[i]) / 0.4) : 1) * sc,
      O = P.omb[i],
      sw = (O.width / DPR) * q + (r.hz ? ext : 0),
      sh = (O.height / DPR) * q + (r.hz ? 0 : ext);
    C.drawImage(O, r.cx - sw / 2 - (r.hz ? (sg * ext) / 2 : 0), r.cy - sh / 2 + CS * 0.05 * (1 + lf) - (r.hz ? 0 : (sg * ext) / 2), sw, sh);
    if (z) {
      // reflet de lumière sur l'eau autour de Zeni
      const k = rm ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.1 + 1.3),
        gx = r.cx + bx + r.w * 0.12,
        gy = r.cy + by * 0.3,
        R = r.w * 0.72;
      C.save();
      C.translate(gx, gy);
      C.scale(1, (r.h / r.w) * 1.7);
      const g = C.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(255,250,222,${0.22 + 0.12 * k})`);
      g.addColorStop(1, "rgba(255,250,222,0)");
      C.fillStyle = g;
      C.fillRect(-R, -R, 2 * R, 2 * R);
      C.restore();
      if (!rm) {
        C.strokeStyle = "#fffbe8";
        C.lineCap = "round";
        C.lineWidth = Math.max(1, CS * 0.018);
        for (let j = 0; j < 3; j++) {
          const s = Math.sin(t * 1.3 + j * 2.1);
          if (s <= 0) continue;
          const lx = r.x + r.w * (0.22 + 0.3 * j) + Math.sin(t * 0.7 + j) * CS * 0.05,
            ly = j === 1 ? r.y - CS * 0.035 : r.y + r.h + CS * 0.035;
          C.globalAlpha = a * 0.4 * s;
          C.beginPath();
          C.moveTo(lx - CS * 0.06, ly);
          C.lineTo(lx + CS * 0.06, ly);
          C.stroke();
        }
        C.globalAlpha = a;
      }
    }
    const S2 = P.spr[i],
      w2 = r.w + 2 * ex,
      h2 = r.h + 2 * ex;
    C.save();
    C.translate(r.cx + bx, r.cy + by - lf * CS * 0.03);
    rot && C.rotate(rot);
    sc !== 1 && C.scale(sc, sc);
    C.drawImage(S2, -w2 / 2, -h2 / 2, w2, h2);
    C.restore();
    C.globalAlpha = 1;
  }
  function dessiner() {
    if (!C || !P || !BG || !P.d) return;
    const rm = RM(),
      t = P.t || 0,
      y0 = M + LIGNE * CS;
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    C.clearRect(0, 0, S, S);
    C.drawImage(BG, 0, 0, S, S);
    if (P.bk > 0.01) {
      // Reflet bleuté sur l'écluse : une aide, jamais une punition (apparaît en fondu, ondule doucement)
      const x1 = S - M,
        a = P.bk * (rm ? 1 : 0.85 + 0.15 * Math.sin(t * 1.2));
      const g = C.createLinearGradient(x1 - CS * 1.4, 0, S, 0);
      g.addColorStop(0, "rgba(170,220,255,0)");
      g.addColorStop(1, `rgba(190,230,255,${0.7 * a})`);
      C.fillStyle = g;
      C.fillRect(x1 - CS * 1.4, y0, CS * 1.4 + M, CS);
    }
    porte(y0, rm);
    const sx = (x) => M + x * CS,
      pad = PAD(),
      bl = BL(),
      os = CS * 0.05;
    for (const r of P.niv.rochers) {
      C.drawImage(P.ombR, sx(r.x) + pad - bl, sx(r.y) + pad - bl + os, P.ombR.width / DPR, P.ombR.height / DPR);
      C.drawImage(P.roc, sx(r.x) + pad, sx(r.y) + pad, CS - 2 * pad, CS - 2 * pad);
    }
    fxDessin();
    const haut = (i) => (P.drag && P.drag.i === i) || (P.fin && i === 0);
    const ordre = P.niv.bateaux.map((_, i) => i).sort((a, b) => haut(a) - haut(b));
    for (const i of ordre) {
      const f = P.fd[i];
      if (f) {
        const k = Math.min(1, f.t / FADE);
        bateau(i, f.f, 1 - k, rm, t);
        bateau(i, P.d[i], k, rm, t);
      } else bateau(i, P.d[i], 1, rm, t);
    }
  }
  function veut() {
    if (!RAF && vivant()) {
      last = 0;
      RAF = requestAnimationFrame(boucle);
    }
  }
  function boucle(ts) {
    RAF = 0;
    if (!vivant()) return stop();
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    let actif = false;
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
      rm || (actif = true); // balancement permanent
    }
    dessiner();
    actif && veut();
  }

  // ---------- Partie ----------
  function sync() {
    if (!P) return;
    P.bloque = !N.gagne(P.pl) && N.zeniBloque(P.pl);
    const n = N.coups(P.pl),
      u = $("#cnlu"),
      m = $("#cnlm");
    m && (m.textContent = coupsTxt(n));
    u && (u.disabled = !n || P.fin);
    const r = $("#cnlr");
    r && (r.disabled = !n && !P.fin);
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
    const niv = PRET.get(n);
    if (niv) return debut(n, niv);
    const w = $("#cnlw");
    w && ((w.hidden = false), attendre("Le canal se prépare…"));
    $("#cnln").textContent = "Niveau " + n;
    demander(n, (v) => {
      if (!vivant()) return;
      v ? debut(n, v) : attendre("", true);
    });
  }
  function debut(n, niv) {
    if (!vivant()) return;
    const w = $("#cnlw");
    w && ((w.hidden = true), (w.innerHTML = ""));
    $("#cnln").textContent = "Niveau " + n;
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
      c = N.coups(P.pl);
    if (!w) return;
    w.hidden = false;
    w.className = "cnlw cnlwin";
    w.innerHTML = `<div class="cnlcard"><b>Zeni passe l’écluse</b><span>Solution en ${coupsTxt(P.niv.coups)}</span><small>Tu l’as fait en ${coupsTxt(c)}</small><button class="cnlk cnlp" data-a="cnlN">Niveau suivant</button><button class="cnlk" data-a="cnlR">Rejouer ce niveau</button></div>`;
  }

  // ---------- Entrées (Input.sur) ----------
  const pt = (info) => {
    const r = CV.getBoundingClientRect(),
      k = S / r.width;
    return { x: ((info.x - r.left) * k - M) / CS, y: ((info.y - r.top) * k - M) / CS };
  };
  function toucher(info) {
    if (!P || P.fin || !P.d) return;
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
    P.drag = { i: hit, g0: h ? q.x : q.y, p0: P.pl.pos[hit], lim: N.limites(P.pl, hit), h, v: P.pl.pos[hit], t: P.pl.pos[hit] };
    P.c[hit] = NaN;
    veut();
  }
  // Élastique au-delà des limites : on résiste de plus en plus
  const elast = (v, a, b) => {
    const e = 0.3;
    return v < a ? a - e * (1 - Math.exp(-(a - v) / e)) : v > b ? b + e * (1 - Math.exp(-(v - b) / e)) : v;
  };
  function glisser(info) {
    const D = P && P.drag;
    if (!D) return;
    const q = pt(info),
      t = D.p0 + (D.h ? q.x : q.y) - D.g0;
    D.v = Math.min(D.lim.max, Math.max(D.lim.min, t));
    D.t = elast(t, D.lim.min, D.lim.max); // au-delà des limites : résistance élastique
    veut();
  }
  function lacher() {
    const D = P && P.drag;
    if (!D) return;
    P.drag = null;
    P.c[D.i] = NaN;
    const v = Math.round(D.v);
    v !== P.pl.pos[D.i] && bouger(D.i, v);
    veut();
  }

  const musBtn = () => {
    const b = $("#cnlmu");
    b && ((b.textContent = prefs().music ? "♪" : "♪̸"), b.classList.toggle("off", !prefs().music), b.setAttribute("aria-pressed", String(!!prefs().music)));
  };
  function cnlPlay(n) {
    stop();
    cur = ID;
    nv("games");
    theme(ID);
    const nav = $("#nav");
    nav && (nav.hidden = true);
    app.innerHTML = `<div class="cnl" id="cnl"><div class="cnlt">${bk("home")}<b class="cnlh">Bouchons au ponton</b><span class="cnln" id="cnln"></span><button class="cnlk cnlmu" id="cnlmu" data-a="cnlM" aria-label="Musique"></button></div>
<div class="cnlb" id="cnlb"><canvas id="cnlc" aria-label="Plateau : fais glisser les bateaux pour libérer Zeni"></canvas><div class="cnlw" id="cnlw" hidden></div></div>
<div class="cnlf"><button class="cnlk" id="cnlu" data-a="cnlU" disabled>↶ Annuler</button><span class="cnlm" id="cnlm" aria-live="polite">0 coup</span><button class="cnlk" id="cnlr" data-a="cnlR" disabled>↺ Recommencer</button></div></div>`;
    musBtn();
    CV = $("#cnlc");
    C = CV.getContext("2d");
    construire();
    const rs = () => vivant() && construire();
    addEventListener("resize", rs);
    ARR.push(
      () => removeEventListener("resize", rs),
      Input.sur(["toucher"], (a, info) => (vivant() ? toucher(info) : stop()), { cible: CV }),
      Input.sur(["glisser", "lacher"], (a, info) => (vivant() ? (a === "glisser" ? glisser(info) : lacher()) : stop()), {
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
      if (!P || P.fin || !N.annuler(P.pl)) return;
      sync();
    },
    cnlR: () => {
      if (!P) return;
      N.recommencer(P.pl);
      P.fin = P.fini = 0;
      repos();
      const w = $("#cnlw");
      w && ((w.hidden = true), (w.innerHTML = ""));
      sync();
    },
    cnlM: () => {
      prefs().music = !prefs().music; // coupe la musique, les clapotis restent (réglage « effets » à part)
      savePrefs();
      apply();
      musBtn();
    },
    cnlN: () => P && charger(P.n + 1),
    cnlG: () => charger(P ? P.n : lvSave()),
  });
  window.cnlPlay = cnlPlay;
})();
