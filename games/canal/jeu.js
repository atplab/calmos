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
  const RM = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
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
  function cible(i) {
    return P.fin && i === 0 ? 8 : P.pl.pos[i];
  }
  function dessiner() {
    if (!C || !P || !BG) return;
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    C.clearRect(0, 0, S, S);
    C.drawImage(BG, 0, 0, S, S);
    if (P.bloque && !P.fin) {
      // Reflet bleuté sur l'écluse : une aide, jamais une punition
      const y0 = M + LIGNE * CS,
        x1 = S - M;
      const g = C.createLinearGradient(x1 - CS * 1.4, 0, S, 0);
      g.addColorStop(0, "rgba(170,220,255,0)");
      g.addColorStop(1, "rgba(190,230,255,.7)");
      C.fillStyle = g;
      C.fillRect(x1 - CS * 1.4, y0, CS * 1.4 + M, CS);
    }
    const sx = (x) => M + x * CS,
      pad = PAD(),
      ex = EX();
    const bl = BL(),
      os = CS * 0.05; // décalage de l'ombre vers le bas
    for (const r of P.niv.rochers) {
      C.drawImage(P.ombR, sx(r.x) + pad - bl, sx(r.y) + pad - bl + os, P.ombR.width / DPR, P.ombR.height / DPR);
      C.drawImage(P.roc, sx(r.x) + pad, sx(r.y) + pad, CS - 2 * pad, CS - 2 * pad);
    }
    const ordre = P.niv.bateaux.map((_, i) => i).sort((a, b) => (a === P.drag?.i) - (b === P.drag?.i));
    for (const i of ordre) {
      const b = P.niv.bateaux[i],
        h = b.dir === "h",
        px = h ? sx(P.d[i]) : sx(b.x),
        py = h ? sx(b.y) : sx(P.d[i]),
        w = h ? b.long * CS : CS,
        ht = h ? CS : b.long * CS;
      C.drawImage(P.omb[i], px + pad - bl, py + pad - bl + os * (P.drag?.i === i ? 2 : 1), P.omb[i].width / DPR, P.omb[i].height / DPR); // ombre douce (plus bas quand on soulève)
      C.drawImage(P.spr[i], px + pad - ex, py + pad - ex, w - 2 * pad + 2 * ex, ht - 2 * pad + 2 * ex);
    }
  }
  function veut() {
    if (!RAF && vivant()) {
      last = 0;
      RAF = requestAnimationFrame(boucle);
    }
  }
  // Toutes les durées dépendent du temps écoulé, jamais du nombre d'images
  function boucle(t) {
    RAF = 0;
    if (!vivant()) return stop();
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    let actif = false;
    if (P) {
      const rm = RM();
      for (let i = 0; i < P.d.length; i++) {
        if (P.drag && P.drag.i === i) {
          actif = true;
          continue;
        }
        const c = cible(i),
          e = c - P.d[i];
        if (Math.abs(e) < 0.002 || rm) P.d[i] = c;
        else {
          P.d[i] += e * (1 - Math.exp(-dt * (P.fin && i === 0 ? 2.6 : 16)));
          actif = true;
        }
      }
      if (P.fin && !P.fini) {
        P.tfin += dt;
        if (P.tfin > 1.15 || rm) finir();
        else actif = true;
      }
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
    P = { n, niv, pl: N.plateau(niv), drag: null, fin: 0, fini: 0, tfin: 0, bloque: false };
    P.d = Array.from(P.pl.pos);
    P.dec = D.decor(n);
    refaire();
    st.get("cn:lv", 1) < n && st.set("cn:lv", n);
    demander(n + 1); // prépare le suivant pendant la partie
    sync();
    dessiner();
  }
  function bouger(i, v) {
    const pl = P.pl;
    if (!N.deplacer(pl, i, v)) return;
    // Zeni sort dès que l'écluse est dégagée (max === SORTI)
    if (!N.gagne(pl) && N.limites(pl, 0).max === SORTI) N.deplacer(pl, 0, SORTI);
    if (N.gagne(pl)) {
      P.fin = 1;
      P.tfin = 0;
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
    P.drag = { i: hit, g0: h ? q.x : q.y, p0: P.pl.pos[hit], lim: N.limites(P.pl, hit), h, v: P.pl.pos[hit] };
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
    P.d[D.i] = elast(t, D.lim.min, D.lim.max);
    veut();
  }
  function lacher() {
    const D = P && P.drag;
    if (!D) return;
    P.drag = null;
    const v = Math.round(D.v);
    v !== P.pl.pos[D.i] && bouger(D.i, v);
    veut();
  }

  function cnlPlay(n) {
    stop();
    cur = ID;
    nv("games");
    theme(ID);
    const nav = $("#nav");
    nav && (nav.hidden = true);
    app.innerHTML = `<div class="cnl" id="cnl"><div class="cnlt">${bk("home")}<b class="cnlh">Bouchons au ponton</b><span class="cnln" id="cnln"></span></div>
<div class="cnlb" id="cnlb"><canvas id="cnlc" aria-label="Plateau : fais glisser les bateaux pour libérer Zeni"></canvas><div class="cnlw" id="cnlw" hidden></div></div>
<div class="cnlf"><button class="cnlk" id="cnlu" data-a="cnlU" disabled>↶ Annuler</button><span class="cnlm" id="cnlm" aria-live="polite">0 coup</span><button class="cnlk" id="cnlr" data-a="cnlR" disabled>↺ Recommencer</button></div></div>`;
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
      P.d = Array.from(P.pl.pos);
      const w = $("#cnlw");
      w && ((w.hidden = true), (w.innerHTML = ""));
      sync();
    },
    cnlN: () => P && charger(P.n + 1),
    cnlG: () => charger(P ? P.n : lvSave()),
  });
  window.cnlPlay = cnlPlay;
})();
