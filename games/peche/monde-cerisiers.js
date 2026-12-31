/* Pêche, monde Cerisiers (2), « Rivière aux pétales » (refait en déc. 2026 d'après la maquette validée) : Zeni pêche sur un radeau de bambou.
   1. Toucher l'eau lance la ligne : on ne sait pas qui viendra. Seuls des ronds dans l'eau le trahissent.
      De temps en temps (60 à 90 s, au hasard), un coup de vent écarte les pétales et montre les poissons.
   2. Une seule consigne, dans la bulle de Zeni : « Suis-le ». Le doigt glisse à gauche et à droite, n'importe où sur l'eau : le radeau et la
      couronne de fleurs le suivent. Poisson dans la couronne : il remonte (bulle verte). Dehors : il ne remonte plus (bulle corail).
   3. Dehors trop longtemps, une fleur s'envole ; sans fleur, il file. Légendaire et coffre ne se perdent jamais.
   L'écran, la prise, le panier, l'almanach et les coffres sont ceux de jeu.js : PEPR.prise(poisson). Ici : la remontée, dans un seul canevas posé
   dans #pesc. Décor : decor-cerisiers.js (PECED). Dessins : poissons-cerisiers.js (CERISIERS). Musiques, rivière et bruitages : son-cerisiers.js (ceMu).
   Sauvegarde : pe:ce = les 8 poissons de la rivière (sur l'appareil), pe:ceh = gestes appris (synchronisé). Tutoriel : à la fin. */
(() => {
  if (typeof PEF === "undefined" || !window.PELA || !window.PECED || !window.CERISIERS) return;
  const { E, PI2, borne, mix, doux, graine, al, image, pose, flou, peindre, DOIGT } = PECED, { nage, film, joue, etoile4 } = PELA.outils;
  let cv = null, cx = null, sc = null, B, O, M, PAD, TA, SF; // bulle de Zeni, consigne, phrase, témoin, tour du témoin, petit mot
  const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), alea = (a, b) => a + Math.random() * (b - a), un = (l) => l[Math.floor(Math.random() * l.length)];
  /* x = place à l'écran */
  const vibre = (p) => vib(p), fx = (nom, x, n) => ceMu.fx(nom, x == null ? 0 : (x / E.W) * 1.4 - 0.7, n);

  /* ---------- les poissons ---------- */
  const ESP = {};
  function espece(id) {
    if (ESP[id]) return ESP[id];
    if (id === "coffre") return (ESP[id] = { id, r: "k", l: 66, asp: 100 / 120, svg: typeof PECSVG === "string" ? PECSVG : "<svg viewBox='0 0 120 100'></svg>" });
    const f = PEF.find((x) => x.id === id && 2 === x.wd);
    if (!f) return null;
    const neuf = CERISIERS.a(id), svg = neuf ? CERISIERS.svg(id) : fishSVG(f), [, , w, h] = svg.match(/viewBox=["']([^"']+)/)[1].split(" ").map(Number);
    return (ESP[id] = { id, r: f.r, f, l: neuf ? 112 : 130, asp: h / w, svg });
  }
  let S = {}, ordre = [], F = [], C = null, L = null, sortie = null;
  /* les dessins se préparent au besoin ; on ne garde que les derniers vus */
  function prep(e) {
    if (S[e.id]) return S[e.id];
    ordre.push(e.id);
    if (ordre.length > 14) {
      const v = ordre.findIndex((id) => id !== e.id && !F.some((f) => f.e.id === id) && !(C && C.e.id === id) && !(sortie && sortie.e.id === id));
      v >= 0 && delete S[ordre.splice(v, 1)[0]];
    }
    return (S[e.id] = image(e.svg.replace(/ xmlns="[^"]*"/, "").replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${e.l * 3}" height="${Math.round(e.l * e.asp * 3)}" `), e.l * E.u, e.l * e.asp * E.u));
  }
  /* un nouveau poisson : mêmes chances que les autres mondes (peRoll, 2 % de coffre), sans doublon dans la rivière */
  function tirer(r) {
    if (r === "k" || (!r && Math.random() < 0.02 && !F.some((f) => f.e.r === "k"))) return espece("coffre");
    const p = r ? { r } : peRoll(), A = PEF.filter((f) => 2 === f.wd && !f.x && !f.nw && f.r === p.r), N = A.filter((f) => !F.some((x) => x.e.id === f.id));
    return espece(un(N.length ? N : A).id);
  }
  /* ceux de la rivière restent les mêmes d'une visite à l'autre : sortir et revenir ne les rejoue pas */
  const garder = () => st.set("pe:ce", F.concat(C ? [C.f] : []).map((f) => f.e.id));
  const NB = 8, ech = (y) => mix(0.7, 1.16, (y - E.yw) / (E.H - E.yw)), haut0 = () => E.yw + 124 * E.u, bas0 = () => E.H - 96 * E.u;
  const creer = (e, x, y) => (prep(e), { e, x: x ?? alea(0, E.W), y: y ?? alea(haut0(), bas0()), d: un([-1, 1]), s: 1, v: alea(11, 21), ph: alea(0, 6), peur: 0, saut: null, ty: 0, tt: 0 });

  /* ---------- petits effets ---------- */
  let ronds = [], P = [], envol = [], air = [], surf = [], prochain = 5;
  const rond = (x, y, r = 26, a = 0.7, d = 1.3) => ronds.length < 40 && ronds.push({ x, y, r: r * E.u, a, d, t: 0 });
  const jet = (n, x, y, o = {}) => { for (let i = 0; i < n && P.length < 160; i++) { const an = o.an == null ? alea(0, PI2) : o.an + alea(-1, 1) * (o.ou || 0.6), v = alea(0.4, 1) * (o.v || 60) * E.u; P.push({ x: x + alea(-1, 1) * (o.dx || 3) * E.u, y: y + alea(-3, 3), vx: Math.cos(an) * v, vy: Math.sin(an) * v, g: (o.g || 0) * E.u, r: alea(0.5, 1) * (o.r || 4) * E.u, c: Array.isArray(o.c) ? un(o.c) : o.c || "#fff", t: 0, d: alea(0.7, 1) * (o.d || 0.8), f: o.f, a: alea(0, 6) }); } };
  const eclabousse = (x, y, s = 1) => { rond(x, y, 34 * s, 0.9); rond(x, y, 20 * s, 0.7, 0.9); jet(Math.round(8 * s), x, y, { an: -Math.PI / 2, ou: 0.75, v: 150 * s, g: 330, r: 4, d: 0.75, c: ["#ffffff", "#dff5ee"], dx: 9 }); jet(Math.round(4 * s), x, y, { an: -Math.PI / 2, ou: 1, v: 110 * s, g: 190, r: 7, d: 1.1, f: "p", dx: 14 }); };

  /* ---------- réglages : t = secondes à le suivre · v = vitesse · file = longueur d'une filée · pause = repos entre deux · signe = il frémit avant de filer
     r = rayon de la couronne · grace = retard permis · fl = fleurs · deux = chances qu'il change d'avis en route · saut = chances qu'il bondisse ---------- */
  /* defi = 1,35 (choisi le 30 déc. : « un petit peu plus dur que corsé ») : multiplie la vitesse, raccourcit les repos et le retard permis */
  const DEFI = {
    c: { t: 7, v: [70, 100], file: [55, 120], pause: [0.7, 1.2], signe: 0.5, r: 64, grace: 1.1, fl: 5, deux: 0, saut: 0.15 },
    u: { t: 8.5, v: [95, 135], file: [70, 150], pause: [0.55, 1], signe: 0.45, r: 61, grace: 0.95, fl: 4, deux: 0.08, saut: 0.2 },
    r: { t: 11, v: [108, 150], file: [75, 175], pause: [0.45, 0.85], signe: 0.4, r: 60, grace: 0.95, fl: 4, deux: 0.2, saut: 0.28 },
    e: { t: 14, v: [118, 166], file: [80, 195], pause: [0.4, 0.75], signe: 0.4, r: 59, grace: 0.95, fl: 3, deux: 0.24, saut: 0.32 },
    l: { t: 22, v: [128, 180], file: [85, 210], pause: [0.35, 0.75], signe: 0.36, r: 57, grace: 0.8, fl: 0, deux: 0.34, saut: 0.4 },
    k: { t: 15, v: [100, 150], file: [70, 170], pause: [0.4, 0.8], signe: 0.4, r: 60, grace: 0.8, fl: 0, deux: 0.2, saut: 0 },
  };
  let D = {}, etat = "chasse", defi = 1.35, force = null, tenu = false, pen = 0, penv = 0, pret = 0, bon = 0;
  /* gestes déjà appris (pe:ceh, suit le compte) : les phrases ne se répètent pas */
  const RIEN = { lance: 0, suit: 0, vent: 0, perdu: 0 }, appris = { ...RIEN }, retenir = () => st.set("pe:ceh", Object.fromEntries(Object.entries(appris).map(([k, v]) => [k, Math.min(9, v)])));
  /* le radeau : x = où il est, but = où le doigt l'appelle, pointe = le bout de la canne et la couronne */
  const Z = { x: 0, but: 0, pointe: 0, v: 0, cote: 1, main: 1 };
  const bas = () => E.H < 480, zone = () => { const g = bas() ? 280 * E.u : 0, m = (g + E.W) / 2, l = Math.min((E.W - g) / 2, 250 * E.u); return [m - l, m + l]; };
  const yr = () => E.yw + 50 * E.u + Math.sin(E.t * 1.1) * 1.6 * E.u;

  /* le coup de vent : l'eau devient claire un bref instant */
  let clair = 0, ventA = -1, ventT = alea(30, 60); const DUREE = 3.8;
  const coupDeVent = () => { ventA = 0; fx("vent"); for (let i = 0; i < 26; i++) air.push({ x: alea(-0.7, 0) * E.W, y: alea(0.2, 1) * E.H, s: alea(0.7, 1.35), p: alea(0, 6), v: alea(210, 330), c: i % 3, vent: 1 }); };

  /* ---------- la bulle de Zeni : un message à la fois ; les petits mots ont la leur ---------- */
  let motT = 0, ecrit = "";
  const dis = (t, d = 0) => { if (t) M.textContent = ecrit = T(t); M.classList.toggle("vide", !t); motT = d ? E.t + d : 0; };
  /* pendant le tutoriel, c'est le guide qui parle */
  const guide = () => { const e = window.GUIDE && GUIDE.occupe() && GUIDE.etat(); return !!e && e.id === "peche-cerisiers" && !e.fin; };
  const ouverte = () => { const e = document.getElementById("peov"); return !e || !e.hidden; };
  let sfT = 0;
  const souffle = (t) => {
    if (guide()) return;
    const u = E.u; SF.textContent = T(t); SF.hidden = false; const l = SF.offsetWidth / 2 + 10;
    SF.style.left = `${borne(C ? C.x : E.W / 2, l, E.W - l)}px`; SF.style.top = `${borne((C ? C.y : E.H / 2) - 74 * u, E.yw + 86 * u, E.H - 230 * u)}px`;
    SF.classList.remove("va"); void SF.offsetWidth; SF.classList.add("va"); clearTimeout(sfT); sfT = setTimeout(() => (SF.hidden = true), 2100);
  };
  let sig = "";
  function bulle() {
    const c = C && etat === "lutte", u = E.u, vide = guide() || (!c && (M.classList.contains("vide") || !M.textContent)), cl = (c ? (C.hors > 0.22 ? "loin" : "suit") : "") + (vide ? " vide" : ""), cote = bas();
    const larg = Math.min(c ? 190 : 232, E.W - 24), m = cote ? 12 + larg / 2 : E.W / 2, g = m - larg / 2, b = E.H - (cote ? E.yw + 40 * u : E.yw - 84 * u), q = borne(Z.x + 2 * u - g, 28, larg - 28), k = [!!c, cl, larg, g, b, q].map((v) => (typeof v === "number" ? Math.round(v) : v)).join("|");
    if (k !== sig) { sig = k; O.hidden = !c; if (c) O.textContent = T("Suis-le"); sc.classList.toggle("ceprise", !!c); B.className = "cebulle " + cl; B.toggleAttribute("data-cote", cote); B.style.cssText = `left:${g}px;width:${larg}px;bottom:${b}px;--q:${q}px`; }
    PAD.hidden = !c;
    if (c) { PAD.classList.toggle("tenu", tenu); PAD.style.transform = `translate(${Z.pointe}px,${E.H - (cote ? 52 : 84)}px)`; TA.style.strokeDashoffset = 100 - 100 * C.pv; }
  }

  /* ---------- lancer, mordre, suivre ---------- */
  const lieu = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * E.W) / r.width, ((e.clientY - r.top) * E.H) / r.height]; };
  const vise = (x) => { const [a, b] = zone(), u = E.u; Z.but = borne(x, a + 34 * u, b - 34 * u); };
  const bout = () => { const u = E.u, k = C ? C.plie : 0; return [Z.pointe, yr() - (104 - 30 * k) * u]; };
  function lance(x, y) {
    const u = E.u, [a, b] = zone(); x = borne(x, a + 40 * u, b - 40 * u); y = borne(y, haut0(), bas0());
    let f = F.filter((f) => !f.saut).map((f) => [f, Math.hypot(f.x - x, f.y - y)]).sort((a, b) => a[1] - b[1])[0]; f = f ? f[0] : F[0]; f.saut = null;
    if (force) { F.splice(F.indexOf(f), 1); const n = creer(tirer(force), f.x, f.y); n.s = f.s; n.d = f.d; F.push(n); f = n; force = null; }
    /* sans coup de vent, on ne voit personne : vient celui qui passait par là */
    if (clair < 0.15) { f.x = x + un([-1, 1]) * alea(110, 170) * u; f.y = y; f.s = f.d = Math.sign(x - f.x) || 1; }
    f.elu = 1; vise(x); const [x0, y0] = bout();
    L = { f, x0, y0, x, y, t: 0, a: 0, att: alea(0.7, 1.5) }; etat = "vol"; appris.lance = 1; fx("lance", x); dis(""); penv += 0.4;
  }
  function mord() {
    const f = L.f, d = DEFI[f.e.r]; F.splice(F.indexOf(f), 1);
    C = { f, e: f.e, d, x: f.x, y: f.y, y0: f.y, vx: 0, dir: 0, vit: 0, but: f.x, mode: "repos", mt: 0.9, p: 0, pv: 0, fl: d.fl, hors: 0, dedans: 0, peine: 0, or: 0, sens: f.s, ph: f.ph, rot: 0, plie: 0.3, t: 0, saut: null, brille: 0, forme: 1 };
    L = null; etat = "lutte"; vise(C.x); eclabousse(f.x, f.y, 0.8); vibre(30); fx("mord", f.x); dis(""); garder(); if (!d.fl) souffle("Quelle force !");
  }
  function perdu() {
    const f = C.f; f.x = C.x; f.y = borne(C.y, haut0(), bas0()); f.peur = 1.3; f.s = C.sens; f.d = f.x < E.W / 2 ? 1 : -1; f.elu = 0; F.push(f);
    SF.hidden = true; fx("perdu", C.x); vibre(40); eclabousse(C.x, C.y, 0.8); C = null; etat = "chasse"; tenu = false; garder(); retenir(); dis(appris.perdu++ ? "Il a filé !" : "Sans fleur, il file !", 2.6);
  }
  function filer(c) { /* il choisit où aller : plutôt vers le large, jamais collé au bord */
    const u = E.u, [a, b] = zone(), g = a + 46 * u, h = b - 46 * u, l = alea(...c.d.file) * u * Math.min(1.25, (b - a) / (384 * u));
    let s = c.x < g + (h - g) * 0.25 ? 1 : c.x > g + (h - g) * 0.75 ? -1 : un([-1, 1]); if (s > 0 ? h - c.x < l * 0.5 : c.x - g < l * 0.5) s = -s;
    c.but = borne(c.x + s * l, g, h); c.dir = Math.sign(c.but - c.x) || s; c.vit = alea(...c.d.v) * u * defi * c.forme;
  }
  function lutte(dt) {
    const c = C, d = c.d, u = E.u; c.t += dt; c.mt -= dt; if (tenu) c.touche = 1;
    /* sa nage : repos, il frémit, il file */
    if (c.mode === "repos") { if (c.mt <= 0 && (c.touche || (appris.suit && c.t > 3))) { filer(c); c.mode = "signe"; c.mt = d.signe / defi; fx("fremit", c.x); rond(c.x, c.y, 24, 0.8, 0.7); } }
    else if (c.mode === "signe") { if (c.mt <= 0) { c.mode = "file"; c.demi = Math.random() < d.deux ? alea(0.4, 0.65) : 0; c.dep = c.x; if (!E.calme && Math.abs(c.but - c.x) > 80 * u && Math.random() < d.saut) { const D = Math.abs(c.but - c.x) / c.vit; c.saut = { t: 0, d: borne(D, 0.75, 1.15), h: alea(56, 82) * u }; c.vit = Math.abs(c.but - c.x) / c.saut.d; c.demi = 0; eclabousse(c.x, c.y, 1); fx("saute", c.x); } if (!c.saut) fx("file", c.x); } }
    else if (c.mode === "file") {
      const fait = (c.x - c.dep) / (c.but - c.dep || 1);
      if (c.demi && fait > c.demi && !c.saut) { filer(c); c.dep = c.x; c.demi = 0; }
      else if ((fait >= 0.96 && !c.saut) || (c.saut && c.saut.t >= 1)) { c.mode = "repos"; c.mt = alea(...d.pause) / defi; appris.suit++; }
    }
    if (c.saut) { c.saut.t += dt / c.saut.d; if (c.saut.t >= 1) { eclabousse(c.x, c.y, 1.1); fx("retombe", c.x); c.saut = null; c.mode = "repos"; c.mt = alea(...d.pause) + 0.2; } }
    const va = c.mode === "file" ? c.dir * c.vit : Math.sin(c.t * 1.7) * 13 * u; c.vx = c.saut ? c.dir * c.vit : vers(c.vx, va, 6, dt); c.x += c.vx * dt;
    { const [a, b] = zone(); c.x = borne(c.x, a + 40 * u, b - 40 * u); }
    /* dans la couronne, ou dehors */
    c.r = d.r * u * ech(c.y); const ok = Math.abs(c.x - Z.pointe) < c.r;
    if (ok) {
      if (c.hors > 0.45 && c.vu) fx("rejoint", c.x);
      if (tenu) c.vu = 1;
      c.hors = 0; c.peine = Math.max(0, c.peine - dt * 1.5); c.dedans += dt; c.or = vers(c.or, Math.min(1, c.dedans / 4), 1.5, dt); if (c.touche) c.p = Math.min(1, c.p + (dt / d.t) * (1 + 0.35 * c.or));
      if (c.fl && c.fl < d.fl && c.dedans > 5) { c.fl++; c.dedans = 0; c.brille = 1; fx("revient", c.x); souffle("Une fleur revient"); }
    } else {
      c.hors += dt; c.dedans = 0; if (!d.fl) c.forme = Math.max(0.55, c.forme - dt * 0.045); /* légendaire et coffre : jamais perdus, ils se fatiguent */ c.or = vers(c.or, 0, 4, dt); c.p = Math.max(0, c.p - dt * 0.03);
      if (!c.saut && (c.vu || c.t > 5)) c.peine += dt; /* pendant un bond, rien ne se perd */
      if (c.peine > d.grace / Math.sqrt(defi)) {
        c.peine = -0.5; vibre(20);
        if (c.fl) { c.fl--; envol.push({ x: Z.pointe + c.r, y: c.y, vx: alea(-40, 40) * u, t: 0 }); if (!c.fl) return perdu(); fx("part", c.x); souffle(c.fl === 1 ? "Plus qu’une fleur" : "Une fleur s’envole"); }
      }
    }
    { const n = Math.floor(c.p * 5); if (n > (c.rang || 0)) { c.rang = n; n < 5 && fx("remonte", c.x, n); } }
    c.brille = vers(c.brille, 0, 1.5, dt); c.pv = vers(c.pv, c.p, 5, dt); c.ph += dt * (c.mode === "file" ? 15 : c.mode === "signe" ? 20 : 7);
    const q = doux(c.pv) * 0.4 + c.pv * 0.6; c.y = borne(mix(c.y0, E.yw + 112 * u, q), E.yw + 100 * u, mix(E.H - 84 * u, E.H - (bas() ? 90 : 200) * u, doux(c.t / 1.1)));
    const s = c.mode === "file" || c.mode === "signe" ? c.dir : Math.sign(c.sens) || 1; c.sens = vers(c.sens, s, 9, dt); c.plie = vers(c.plie, ok ? 0.42 : 0.8, 4, dt);
    if (c.mode === "file" && !c.saut && Math.random() < dt * 8) rond(c.x - c.sens * 20 * u, c.y - 4 * u, 18, 0.6, 0.9); else if (Math.random() < dt * 2) rond(c.x, c.y, 15, 0.4, 1.1);
    if (c.or > 0.5 && Math.random() < dt * 5) jet(1, c.x, c.y, { f: "e", c: ["#fff6c8", "#ffffff"], r: 5, v: 26, d: 1, dx: 34 });
    if (c.p >= 1 && c.pv > 0.96 && !c.saut) { sortie = { e: c.e, x: c.x, y: c.y, t: 0, ph: c.ph, s: Math.sign(Z.x - c.x) || -1 }; C = null; etat = "sort"; tenu = false; dis(""); eclabousse(sortie.x, sortie.y, 1.5); fx("pris", sortie.x, sortie.e.r === "l"); vibre([20, 30, 20]); }
  }
  /* la prise : la carte, le panier et l'almanach sont ceux de jeu.js */
  function prise(e) {
    F.push(Object.assign(creer(tirer()), { x: Math.random() < 0.5 ? -40 * E.u : E.W + 40 * E.u }));
    garder(); retenir();
    PEPR.prise(e.r === "k" ? { id: "*chest", r: "r", n: "Coffre", chest: 1 } : e.f);
  }

  /* ---------- ce qui bouge ---------- */
  function maj(dt) {
    const { W, H, u } = E;
    if (etat === "lutte" && fleche) { tenu = true; vise(Z.but + fleche * 430 * u * dt); } if (motT && E.t > motT) dis("");
    /* une phrase du jeu (panier, monde fermé…) passe par la même bulle, un moment */
    else if (M.textContent !== ecrit) { ecrit = M.textContent; M.classList.toggle("vide", !ecrit); motT = E.t + 3; }
    { const [a, b] = zone(); if (etat === "chasse") Z.but = vers(Z.but, mix(a, b, 0.4) + Math.sin(E.t * 0.23) * 16 * u, 0.8, dt);
      Z.pointe = vers(Z.pointe, Z.but + (etat === "chasse" ? 62 * u : 0), etat === "lutte" ? 20 : 3.5, dt); /* la canne reste à droite de Zeni, sauf tout près de la rive gauche : elle ne passe pas devant son visage */
      if (etat !== "lutte" || Z.but > a + 150 * u) Z.cote = 1; else if (Z.but < a + 104 * u) Z.cote = -1; Z.main = vers(Z.main, Z.cote, 7, dt);
      const c = borne(Z.but - (etat === "chasse" ? 0 : 50 * u * Z.cote), a + 84 * u, b - 84 * u), v = Z.x; Z.x = vers(Z.x, c, etat === "lutte" ? 4.5 : 2.2, dt); Z.v = (Z.x - v) / dt; }
    const cible = Math.sin(E.t * 0.8) * 0.014 + borne(Z.v / (900 * u), -0.07, 0.07); penv += ((cible - pen) * 22 - penv * 4.6) * dt; pen += penv * dt;
    if (Math.abs(Z.v) > 40 * u && Math.random() < dt * 7) rond(Z.x - Math.sign(Z.v) * 80 * u, yr() + 16 * u, 20, 0.6, 1);
    for (const f of F) {
      const s = ech(f.y); f.peur = Math.max(0, f.peur - dt); f.ph += dt * (4.4 + f.v * 0.08 + (f.peur ? 9 : 0)); f.s = vers(f.s, f.d, 3.6, dt);
      if (f.saut) { const j = f.saut; j.t += dt / j.d; f.x += j.vx * dt; if (j.t >= 1) { eclabousse(f.x, f.y, 0.7 * s); fx("retombe", f.x, 0.4); f.saut = null; } continue; }
      let vit = f.v * s * u * (f.peur ? 6 : clair > 0.2 ? 0.5 : 1), dy = 0;
      if (L && L.f === f) {
        if (etat === "vol") vit *= 0.2;
        else { const dx = L.x - f.x, pr = 40 * u; f.d = Math.sign(dx) || 1; dy = (L.y - f.y) * 2.4; vit = Math.abs(dx) > pr ? Math.max(80 * u, Math.abs(dx) * 1.3) : 0; if (Math.random() < dt * 5) rond(f.x, f.y, 13, 0.55, 1); if (!vit && L.a > L.att) { mord(); break; } }
      }
      f.tt -= dt; if (f.tt < 0) { f.tt = alea(3, 8); f.ty = alea(-7, 8) * u; if (Math.random() < 0.3 && clair < 0.1) f.d *= -1; }
      f.x += f.d * vit * dt; f.y = borne(f.y + (f.ty + dy) * dt, haut0(), bas0()); if (f.x < -46 * u) { f.d = 1; f.x = -46 * u; } if (f.x > W + 46 * u) { f.d = -1; f.x = W + 46 * u; }
      if (clair < 0.3 && Math.random() < dt * 0.09) { rond(f.x, f.y, 15, 0.6, 1.5); rond(f.x, f.y, 8, 0.5, 1); } /* un rond à la surface : il y a quelqu'un */
      if (clair > 0.4 && "elk".includes(f.e.r) && Math.random() < dt * 8) jet(1, f.x, f.y, { f: "e", c: f.e.r === "e" ? ["#c98af0", "#e8c4ff"] : ["#ffd86b", "#fff0b0"], r: 5.5, v: 14, d: 1.3, dx: 18 });
    }
    if (ventA >= 0) { ventA += dt; if (ventA > DUREE) { ventA = -1; ventT = alea(60, 90); } } /* rare et au hasard : toutes les 60 à 90 s */
    else if ((ventT -= dt) < 0 && etat === "chasse" && appris.lance && !ouverte() && !guide()) { coupDeVent(); if (appris.vent++ < 2) dis("Le vent se lève ! Choisis ton poisson.", 3); }
    clair = vers(clair, ventA >= 0.3 && ventA < DUREE - 0.8 && etat !== "lutte" ? 1 : 0, 2.8, dt);
    prochain -= dt;
    if (prochain < 0) { prochain = alea(7, 13); const f = un(F.filter((f) => !f.saut && clair < 0.1 && !f.elu && !"lk".includes(f.e.r) && f.x > 60 * u && f.x < W - 60 * u && f.y < H - 150 * u)); if (f && !E.calme) { f.saut = { t: 0, d: alea(0.8, 1), h: alea(46, 74) * u, vx: f.d * alea(70, 100) * u }; f.s = f.d; eclabousse(f.x, f.y, 0.6 * ech(f.y)); fx("saute", f.x, 0.4); } }
    if (etat === "vol") { L.t += dt / 0.6; if (L.t >= 1) { etat = "attend"; eclabousse(L.x, L.y, 0.45); fx("flotteur", L.x); } } else if (etat === "attend") { L.a += dt; if (Math.random() < dt * 2) rond(L.x, L.y, 14, 0.5, 0.9); }
    else if (etat === "lutte") lutte(dt);
    else if (etat === "sort") { sortie.t += dt / 0.95; sortie.ph += dt * 14; if (sortie.t >= 1) { const e = sortie.e; sortie = null; etat = "chasse"; prise(e); } }
    /* les pétales : sur l'eau, ils descendent avec le courant ; dans l'air, ils tombent en planant */
    const lent = E.calme ? 0.4 : 1;
    for (const p of surf) { p.q += dt * p.v * (0.4 + p.q) * lent; p.a += dt * p.w; p.ec = vers(p.ec, clair * p.cote * 60 * u, 2, dt); if (p.q > 1.05) { p.q = 0; p.x = alea(-0.5, 0.5); } }
    for (let i = air.length; i--;) { const p = air[i]; p.p += dt * 2; p.x += (p.vent ? p.v : 14 + Math.sin(p.p * 0.7) * 22) * u * dt * lent; p.y += (p.vent ? 34 : p.v) * u * dt * lent; if (p.vent && p.x > W + 30) air.splice(i, 1); else if (!p.vent && p.y > p.fin) { p.y = alea(-60, 40) * u; p.x = alea(-0.15, 1) * W; p.fin = alea(E.yw, H); } }
    for (const l of [ronds, envol]) for (let i = l.length; i--;) { l[i].t += dt; if (l[i].t > (l[i].d || 2.2)) l.splice(i, 1); }
    for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.d) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  }

  /* ---------- l'image ---------- */
  const lieuSurf = (p) => { const k = p.q ** 1.6, y = E.yw + 6 * E.u + k * (E.H - E.yw); return [E.W / 2 + p.x * E.W * mix(0.62, 1.25, k) + Math.sin(E.t * 0.5 + p.a) * 5 * E.u + p.ec, y, mix(0.32, 1.12, k)]; };
  function eau() {
    const { W, H, u, t, yw } = E, h = H - yw; cx.drawImage(D.eau.c, 0, yw, W, h);
    const n = 56, hr = Math.min(yw * 0.8, h * 0.6); cx.save();
    for (let i = 0; i < n; i++) { const a = i / n, dx = (Math.sin(t * 1.4 + i * 0.42) * (0.6 + a * 4) + Math.sin(t * 2.1 + i * 1.3) * a * 3) * u; cx.globalAlpha = 0.6 * (1 - a) ** 1.4; cx.drawImage(D.reflet.c, 0, D.reflet.c.height * (1 - (i + 1) / n), D.reflet.c.width, D.reflet.c.height / n, dx - 6 * u, yw + hr * a, W + 12 * u, hr / n + 0.6); }
    cx.restore();
    /* le courant : de longs traits clairs qui descendent vers nous */
    cx.strokeStyle = "#f2fffa"; cx.lineCap = "round"; const R = graine(3);
    for (let i = 0; i < 30; i++) { const q = (R() + t * 0.045 * (E.calme ? 0.4 : 1) * (0.7 + 0.6 * R())) % 1, k = q ** 1.6, y = yw + 10 * u + k * h, s = mix(0.4, 1.3, k), x = W / 2 + (R() - 0.5) * W * mix(0.7, 1.35, k), l = al(R, 14, 34) * s * u; cx.globalAlpha = 0.34 * Math.sin(q * Math.PI); cx.lineWidth = 1.7 * s * u; cx.beginPath(); cx.moveTo(x - l, y); cx.quadraticCurveTo(x, y + 7 * s * u, x + l, y); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  function eauClaire() {
    if (clair < 0.02) return; const { W, H, u, t, yw } = E; cx.globalAlpha = 0.92 * clair; cx.drawImage(D.fond.c, 0, yw, W, H - yw); cx.globalAlpha = 1;
    for (const f of F) if (!f.saut) { const s = ech(f.y) * 1.04, k = f.e.r === "k"; cx.fillStyle = "rgba(30,96,100,.22)"; cx.globalAlpha = clair; cx.beginPath(); cx.ellipse(f.x, f.y + 30 * s * u, 34 * s * u, 6 * s * u, 0, 0, PI2); cx.fill(); cx.globalAlpha = 1; nage(cx, prep(f.e), f.x, f.y, { s, sens: k ? 1 : f.s, ph: f.ph, amp: k ? 0 : 1, a: clair }); }
    cx.strokeStyle = "#ffffff"; cx.lineCap = "round"; const R = graine(19);
    for (let i = 0; i < 24; i++) { const y = mix(yw + 60 * u, H, R()), x = R() * W, s = ech(y), l = al(R, 16, 42) * s * u; cx.globalAlpha = 0.45 * clair * Math.max(0, Math.sin(t * 2.4 + i * 1.9)); cx.lineWidth = 2 * s * u; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + l * 0.5, y - 7 * s * u, x + l, y + 2 * u); cx.stroke(); } cx.globalAlpha = 1;
  }
  function couronne() { /* les fleurs qui restent, autour de l'endroit que suit le doigt */
    const c = C, u = E.u, t = E.t; if (!c || !c.r) return; const a = doux(c.t / 0.5), rx = c.r, ry = rx * 0.4, x = Z.pointe, y = c.y + 4 * u, ok = c.hors === 0, n = c.fl || 6, dore = !c.d.fl;
    if (ok) pose(cx, D.lueur, x, y, (rx * 1.35) / 100, a * (0.5 + 0.3 * c.or), 0, (ry * 1.5) / 100);
    cx.globalAlpha = a * (ok ? 0.95 : 0.8); cx.strokeStyle = ok ? "#ffffff" : "#ff9c84"; cx.lineWidth = 3 * u; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, PI2); cx.stroke(); cx.globalAlpha = 1;
    for (let i = 0; i < n; i++) { const b = (i * PI2) / n + t * 0.35, tr = ok ? 0 : Math.sin(t * 14 + i) * 1.4 * u, s = (0.74 + 0.1 * Math.sin(b)) * (1 + 0.4 * c.brille); pose(cx, D.fleurs[dore ? 1 : 0], x + Math.cos(b) * rx + tr, y + Math.sin(b) * ry, s * a, a, t * 0.4 + i, s * 0.78 * a); }
  }
  function ligne(x, y) {
    const u = E.u, [tx, ty] = bout(), loin = C && C.hors > 0.05, sag = (C ? 3 : 22) * u; cx.lineCap = "round"; cx.strokeStyle = loin ? "#e8664a" : "#fffdf8"; cx.lineWidth = (loin ? 2.4 : 1.9) * u; cx.beginPath(); cx.moveTo(tx, ty); cx.quadraticCurveTo((tx + x) / 2, mix(ty, y, 0.55) + sag, x, y); cx.stroke();
  }
  function flotteur(x, y, r) { const u = E.u; cx.save(); cx.translate(x, y); cx.rotate(r); cx.scale(u, u); cx.fillStyle = "#fff6e2"; cx.beginPath(); cx.arc(0, 0, 7, 0, PI2); cx.fill(); cx.fillStyle = "#e4574f"; cx.beginPath(); cx.arc(0, 0, 7, Math.PI, 0); cx.fill(); cx.fillStyle = "#ff9d86"; cx.beginPath(); cx.arc(-2.6, -3, 1.7, 0, PI2); cx.fill(); cx.strokeStyle = "#6a2f4c"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, -7); cx.lineTo(0, -12); cx.stroke(); cx.restore(); }
  function radeau() {
    const u = E.u, x = Z.x, y = yr(), [tx, ty] = bout(), t = E.t;
    cx.save(); cx.translate(x, y + 22 * u); cx.scale(1, -0.5); cx.rotate(-pen); pose(cx, D.radeau, 0, -72 * u, 1, 0.26); cx.restore();
    cx.fillStyle = "rgba(30,92,98,.3)"; cx.beginPath(); cx.ellipse(x, y + 20 * u, 104 * u, 9 * u, 0, 0, PI2); cx.fill();
    cx.save(); cx.translate(x, y); cx.rotate(pen); pose(cx, D.radeau, 0, -51 * u); cx.restore();
    /* la canne de bambou : la main de Zeni est du côté du poisson */
    const cote = Z.main, hx = x + 24 * cote * u, hy = y - 24 * u, k = C ? C.plie : 0, qx = mix(hx, tx, 0.5) + (hx - tx) * 0.12, qy = mix(hy, ty, 0.72) - (6 + 14 * k) * u;
    for (const [w, c] of [[4.6, "#5f7a3c"], [2.6, "#c9d67c"]]) { cx.lineCap = "round"; cx.strokeStyle = c; cx.lineWidth = w * u; cx.beginPath(); cx.moveTo(hx - 5 * cote * u, hy + 10 * u); cx.lineTo(hx, hy); cx.quadraticCurveTo(qx, qy, tx, ty); cx.stroke(); }
    cx.fillStyle = "#fff"; cx.strokeStyle = "#cfd3e2"; cx.lineWidth = 1.2 * u; cx.beginPath(); cx.arc(hx, hy + 1 * u, 6.6 * u, 0, PI2); cx.fill(); cx.stroke();
    cx.strokeStyle = "#ffffff"; for (let i = 0; i < 3; i++) { cx.globalAlpha = 0.6 - i * 0.17; cx.lineWidth = 1.7 * u; cx.beginPath(); cx.ellipse(x, y + (22 + i * 2) * u, (98 + i * 12 + Math.sin(t * 1.4 + i) * 3) * u, (6 + i * 3.6) * u, 0, 0.12, Math.PI - 0.12); cx.stroke(); } cx.globalAlpha = 1;
  }
  function vif(e, x, y, o, eauY) { cx.save(); if (eauY != null) { cx.beginPath(); cx.rect(0, 0, E.W, eauY + 3 * E.u); cx.clip(); } nage(cx, prep(e), x, y, o); cx.restore(); }
  function signes() { const c = C, u = E.u; if (!c || c.mode !== "signe") return; cx.lineCap = "round"; cx.strokeStyle = "#ffffff"; for (let i = 0; i < 2; i++) { const q = (E.t * 2 + i / 2) % 1, px = c.x + c.dir * (44 + q * 20) * u, z = (7 + 4 * q) * u; cx.globalAlpha = 1 - q; cx.lineWidth = 3.4 * u; cx.beginPath(); cx.moveTo(px - c.dir * z * 0.7, c.y - z); cx.lineTo(px, c.y); cx.lineTo(px - c.dir * z * 0.7, c.y + z); cx.stroke(); } cx.globalAlpha = 1; }
  function dessine() {
    const { W, H, u, t, yw } = E; cx.setTransform(E.d, 0, 0, E.d, 0, 0); cx.globalAlpha = 1; cx.drawImage(D.ciel.c, 0, 0, W, yw); eau(); eauClaire();
    cx.drawImage(D.rives.c, 0, 0, D.rives.l, D.rives.h);
    for (const p of surf) { const [x, y, s] = lieuSurf(p); pose(cx, D.petales[p.c], x, y, s * p.s, borne(p.q * 12, 0, 1) * (1 - clair * 0.35), p.a, s * p.s * 0.62); }
    for (const r of ronds) { const q = r.t / r.d, e = ech(r.y); cx.globalAlpha = r.a * (1 - q) ** 1.5; cx.strokeStyle = "#ffffff"; cx.lineWidth = 1.8 * u * (1 - q * 0.5); cx.beginPath(); cx.ellipse(r.x, r.y, r.r * e * (0.25 + 1.1 * q), r.r * e * (0.25 + 1.1 * q) * 0.36, 0, 0, PI2); cx.stroke(); } cx.globalAlpha = 1;
    couronne(); if (C && !C.saut) joue(cx, D.ombre, C.x, C.y + 4 * u, ech(C.y) * 1.02, C.sens, C.ph, 0.66 * doux(C.t * 2)); signes(); radeau();
    for (const f of F) if (f.saut) { const j = f.saut, q = j.t, s = ech(f.y) * 1.05; vif(f.e, f.x, f.y - 4 * j.h * q * (1 - q) + 12 * u * s, { s, sens: f.d, rot: f.d * mix(-0.85, 0.85, q), ph: f.ph + q * 16, amp: 1.1 }, f.y); }
    if (C && C.saut) { const q = C.saut.t, s = ech(C.y) * 1.12; vif(C.e, C.x, C.y - 4 * C.saut.h * q * (1 - q) + 12 * u, { s, sens: C.dir, rot: C.dir * mix(-0.8, 0.8, q), ph: C.ph, amp: 1.5 }, C.y); }
    if (etat === "vol") { const q = doux(L.t), x = mix(L.x0, L.x, q), y = mix(L.y0, L.y, q) - Math.sin(Math.PI * q) * 60 * u; ligne(x, y); flotteur(x, y, L.t * 5); }
    else if (etat === "attend") { const y = L.y + Math.sin(t * 3) * 1.6 * u; ligne(L.x, y - 14 * u); flotteur(L.x, y - 3 * u, Math.sin(t * 2) * 0.12); }
    else if (C) { const j = C.saut ? 4 * C.saut.h * C.saut.t * (1 - C.saut.t) : 0, x = C.x + C.sens * (C.saut ? C.e.l * 0.3 : 24) * u * ech(C.y); ligne(x, C.y - j - (C.saut ? 0 : 12 * u)); C.saut || flotteur(x, C.y - 5 * u, Math.sin(t * 5) * 0.18); }
    if (sortie) { const o = sortie, q = o.t, x = mix(o.x, Z.x + 34 * u, q), y = mix(o.y, yr() - 58 * u, q) - Math.sin(Math.PI * q) * 110 * u, k = o.e.r === "k"; ligne(x, y); vif(o.e, x, y, { s: 1.15 * (1 - 0.4 * doux((q - 0.65) / 0.35)), sens: o.s, rot: k ? 0 : o.s * mix(-0.9, 0.7, q), ph: o.ph, amp: k ? 0 : 1.2 }); if (Math.random() < 0.5) jet(1, x, y, { f: "p", r: 7, v: 34, d: 1, g: 60 }); }
    for (const p of P) { const q = p.t / p.d; if (p.f === "p") { pose(cx, D.petales[Math.floor(p.a) % 3], p.x, p.y, p.r / (8 * u), 1 - q * q, p.a + p.t * 4); continue; } cx.globalAlpha = 1 - q * q; cx.fillStyle = p.c; if (p.f === "e") etoile4(cx, p.x, p.y, p.r, p.t * 2); else { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - q * 0.5), 0, PI2); cx.fill(); } } cx.globalAlpha = 1;
    /* premier plan */
    D.coins.forEach((o, i) => pose(cx, o, i ? W - o.l / 2 + 26 * u : o.l / 2 - 26 * u, H - o.h / 2 + 22 * u));
    D.rameaux.forEach((o, i) => { cx.save(); cx.translate(i ? W + 4 * u : -4 * u, 40 * u); cx.scale(i ? -1 : 1, 1); cx.rotate(Math.sin(t * 0.6 + i * 2) * 0.012 + clair * 0.02); cx.drawImage(o.c, 0, -12 * u, o.l, o.h); cx.restore(); });
    for (const p of air) pose(cx, D.petales[p.c], p.x, p.y, p.s, 0.95, p.p * 0.9, p.s * (0.45 + 0.5 * Math.abs(Math.sin(p.p * 1.3))));
    for (const e of envol) pose(cx, D.fleurs[0], e.x + e.vx * e.t + Math.sin(e.t * 5) * 12 * u, e.y - 74 * u * e.t, 0.8, Math.min(1, (2.2 - e.t) * 1.2), e.t * 3);
    if (etat === "chasse" && !appris.lance && !guide() && !ouverte() && t > 0.8) { const x = W * 0.55, y = mix(yw, H, 0.5), q = (t * 0.7) % 1; cx.globalAlpha = 0.8 * (1 - q); cx.strokeStyle = "#fff"; cx.lineWidth = 3 * u; cx.beginPath(); cx.arc(x, y, (10 + 26 * q) * u, 0, PI2); cx.stroke(); cx.globalAlpha = 1; pose(cx, D.doigt, x + 2 * u, y + 24 * u); }
  }

  /* ---------- l'écran : un canevas dans #pesc, le doigt, la boucle ---------- */
  let dernier = 0, moy = 12, lent = 0, plaf = 2.5, tour = 0, arrets = [], fleche = 0;
  /* peint le décor ; garde = l'écran a changé de taille : tout le monde garde sa place */
  async function charge(garde) {
    const moi = ++pret, w0 = E.W, h0 = E.H, y0 = E.yw;
    E.W = Math.max(280, sc.clientWidth); E.H = Math.max(300, sc.clientHeight); E.u = Math.min(E.W / 384, E.H / 690, 1.5); E.d = Math.min(plaf, window.devicePixelRatio || 1); E.yw = Math.round(E.H * 0.35);
    E.calme = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = peindre(), u = E.u, W1 = E.W, H1 = E.H, y1 = E.yw; await Promise.all([N.radeau.p, N.doigt.p, N.ombre0.p]); if (moi !== pret || !cv) return false;
    N.ombre = film(flou(N.ombre0, 3)); cv.width = Math.round(E.W * E.d); cv.height = Math.round(E.H * E.d); D = N; S = {}; ordre = [];
    const [a, b] = zone(), kx = W1 / w0, my = (y) => mix(haut0(), bas0(), borne((y - y0) / (h0 - y0), 0, 1));
    if (garde) {
      F.forEach((f) => { f.x *= kx; f.y = my(f.y); f.saut = null; prep(f.e); });
      if (C) { C.x *= kx; C.but *= kx; C.dep *= kx; C.y0 = my(C.y0); C.saut = null; C.mode = "repos"; C.mt = 0.5; prep(C.e); }
      if (etat === "vol" || etat === "attend") { L && (L.f.elu = 0); L = null; etat = "chasse"; }
      if (sortie) { sortie.x *= kx; prep(sortie.e); }
      Z.x *= kx; Z.but *= kx; Z.pointe *= kx;
    } else {
      F = []; C = L = sortie = null; etat = "chasse"; tenu = false; clair = 0; ventA = -1; ventT = alea(30, 60);
      const g = st.get("pe:ce", null), l = (Array.isArray(g) ? g : []).slice(0, NB).map(espece).filter(Boolean);
      /* tout premier lancer : des poissons faciles d'abord, aucun épique */
      if (!l.length) ["c", "u", "c", "c", "r", "c", "u", "c"].forEach((r) => F.push(creer(tirer(r))));
      else for (let i = 0; i < NB; i++) F.push(creer(l[i] || tirer()));
      F.forEach((f, i) => { f.x = E.W * (0.1 + ((i * 0.37) % 0.82)); f.y = mix(haut0(), bas0(), (i * 0.29) % 1); });
      garder(); Z.x = Z.but = mix(a, b, 0.4); Z.pointe = Z.x + 62 * u; Z.v = 0; Z.cote = Z.main = 1; pen = penv = 0; dis("Touche l’eau pour lancer ta ligne.", appris.lance ? 3 : 0);
    }
    const n = Math.round(borne(46 * (E.W / 384), 46, 90)); surf = Array.from({ length: n }, (_, i) => ({ q: (i + Math.random()) / n, x: alea(-0.5, 0.5), v: alea(0.05, 0.08), a: alea(0, 6), w: alea(-0.25, 0.25), s: alea(0.75, 1.25), c: i % 3, ec: 0, cote: un([-1, 1]) }));
    air = Array.from({ length: E.calme ? 5 : 13 }, (_, i) => ({ x: alea(0, 1) * E.W, y: alea(0, 0.9) * E.H, s: alea(0.5, 0.95), p: alea(0, 6), v: alea(20, 38), c: i % 3, fin: alea(E.yw, E.H) }));
    ronds = []; P = []; envol = []; sig = "";
    return true;
  }
  function boucle(ts) {
    if (!cv) return;
    if (!cv.isConnected) return fermer();
    requestAnimationFrame(boucle);
    const brut = (ts - dernier) / 1000; dernier = ts;
    if (!bon || document.hidden) return;
    const dt = borne(brut, 0.001, 0.04); E.t += dt;
    /* téléphone qui peine : on allège l'image plutôt que de saccader */
    if (brut < 0.2) { moy = moy * 0.97 + brut * 30; lent = moy > 24 ? lent + dt : 0; if (lent > 2 && plaf > 1.3) { plaf = Math.max(1.3, Math.min(plaf, E.d) - 0.6); lent = -3; charge(1); } }
    maj(dt); dessine(); bulle();
  }
  /* écran quitté : plus rien n'écoute, et la mémoire des dessins est rendue */
  function fermer() {
    arrets.splice(0).forEach((f) => f());
    clearTimeout(sfT);
    tour++; pret++; bon = 0;
    cv = cx = sc = null; S = {}; ordre = []; D = {}; F = []; P = []; ronds = []; envol = []; air = []; surf = []; C = L = sortie = null;
    for (const k in ESP) delete ESP[k];
    ceMu.fermer();
  }
  function monter(ou) {
    cv && fermer();
    sc = ou;
    const moi = ++tour, page = document.getElementById("peg");
    sc.classList.add("pewd2");
    page && page.classList.add("pewd2");
    [".pepi", ".pelmp", ".pesh", ".pebg"].forEach((q) => { const e = sc.querySelector(q); e && e.remove(); });
    cv = document.createElement("canvas");
    cv.className = "ceriv";
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", T("La rivière aux pétales : touche l’eau pour pêcher"));
    sc.prepend(cv);
    cx = cv.getContext("2d");
    cv.insertAdjacentHTML("afterend", `<div class="cepad" aria-hidden="true" hidden><svg viewBox="0 0 138 138"><circle cx="69" cy="69" r="61"/><circle class="cetour" cx="69" cy="69" r="61" pathLength="100"/></svg><span class="cemain">${DOIGT}</span></div><div class="cebulle vide"><b class="ceordre" hidden></b></div><div class="cesouffle" role="status" hidden></div>`);
    const q = (x) => sc.querySelector(x);
    B = q(".cebulle"); O = q(".ceordre"); PAD = q(".cepad"); TA = q(".cetour"); SF = q(".cesouffle");
    /* les phrases du jeu (#m) sortent de la bulle de Zeni */
    M = document.getElementById("m"); M.setAttribute("role", "status"); M.textContent = ecrit = ""; B.append(M);
    Object.assign(appris, RIEN, st.get("pe:ceh", null) || {});
    plaf = 2.5; lent = 0; moy = 12; dernier = performance.now(); sig = ""; E.t = 0; fleche = 0;
    PEPR.dort();
    ceMu.ouvrir();
    let pid = null;
    const lache = () => { pid = null; tenu = false; fleche = 0; };
    arrets = [
      Input.sur("toucher", (a, i) => {
        const e = i.evt;
        if ((e.target.closest && e.target.closest("button")) || (pid !== null && pid !== e.pointerId)) return;
        e.preventDefault();
        if (!bon || ouverte()) return;
        pid = e.pointerId;
        try { sc.setPointerCapture(pid); } catch (x) {}
        const [x, y] = lieu(e);
        if (etat === "lutte") { tenu = true; vise(x); }
        else if (etat !== "chasse") tenu = true;
        else if (y > E.yw + 60 * E.u) lance(x, y);
        else dis("Touche l’eau, plus bas.", 1.8);
      }, { cible: sc }),
      Input.sur("glisser", (a, i) => { if (i.evt.pointerId !== pid || etat !== "lutte") return; tenu = true; vise(lieu(i.evt)[0]); }, { cible: sc }),
      Input.sur("lacher", (a, i) => { i.evt.pointerId === pid && lache(); }, { cible: sc, annulation: true }),
      /* flèches gardées enfoncées : le radeau glisse (lancer : act.peAct, jeu.js) */
      Input.sur(["bougerGauche", "bougerDroite"], (a, { evt, phase }) => {
        const s = a === "bougerGauche" ? -1 : 1;
        if (phase === "relache") { if (fleche === s) { fleche = 0; tenu = false; } return; }
        if (!bon || etat !== "lutte") return;
        evt.preventDefault(); fleche = s;
      }, { sources: ["clavier"], relache: true, actif: () => !!cv && cv.isConnected }),
    ];
    addEventListener("blur", lache);
    document.addEventListener("visibilitychange", lache);
    arrets.push(() => { removeEventListener("blur", lache); document.removeEventListener("visibilitychange", lache); });
    if (window.ResizeObserver) {
      let rt;
      const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => cv && bon && sc.clientWidth > 1 && (Math.abs(sc.clientWidth - E.W) > 1 || Math.abs(sc.clientHeight - E.H) > 1) && charge(1), 160); });
      ro.observe(sc);
      arrets.push(() => { clearTimeout(rt); ro.disconnect(); });
    }
    act.peAct = () => { if (!bon || etat !== "chasse" || ouverte()) return; const [a, b] = zone(); lance(mix(a, b, alea(0.25, 0.75)), mix(haut0(), bas0(), alea(0.2, 0.7))); };
    charge().then((ok) => { if (!ok || moi !== tour) return; bon = 1; sc.classList.add("cepret"); });
    requestAnimationFrame(boucle);
  }

  window.PECE = {
    bg: () => '<svg class="pebg" aria-hidden="true"></svg>',
    monter,
    /* carte de prise fermée : on ne répète plus la consigne à qui la connaît */
    encore: () => appris.suit < 6 && msg("Touche l’eau pour relancer."),
    /* pour le tutoriel et les essais */
    etat: () => (cv && bon ? { etat, C, F, L, Z, appris, E, clair, tenu } : null),
    essai: { DEFI, tirer, espece, coupDeVent, pas: maj, vient: (r) => { force = r; }, vise: (x) => { tenu = true; vise(x); } },
  };

  /* ---------- Zeni te montre : lancer, suivre ---------- */
  if (window.TJ) {
    const q = (s) => document.querySelector(s), ici = () => cur === "peche" && !!q("#pesc.pewd2") && !!q(".ceriv"), e = () => PECE.etat() || {}, fini = () => !["vol", "attend", "lutte"].includes(e().etat);
    const point = (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + (x * r.width) / E.W, r.top + (y * r.height) / E.H]; };
    TJ.ajouter("peche-cerisiers", {
      ecran: () => ici() && e().etat === "chasse" && !ouverte(),
      garde: ici,
      evite: [".cepad", ".petr"],
      etapes: [
        { t: "Touche l’eau pour <b>lancer</b> ta ligne.", pc: "Clique sur l’eau pour <b>lancer</b> ta ligne, ou appuie sur Espace.", cible: () => point(E.W * 0.6, mix(E.yw, E.H, 0.5)), jusqua: () => !!e().etat && e().etat !== "chasse" },
        { t: "Il mord ! <b>Glisse le doigt</b> à gauche et à droite pour le suivre.", pc: "Il mord ! <b>Garde le bouton enfoncé et glisse</b> pour le suivre, ou utilise les flèches.", apres: 150, quand: () => !!e().C || fini(), saute: fini,
          trajet: () => { const c = e().C; if (!c) return null; const y = E.H - (bas() ? 52 : 84), [a, b] = zone(), m = borne(c.x, a + 90 * E.u, b - 90 * E.u); return [point(m - 60 * E.u, y), point(m + 60 * E.u, y)]; }, jusqua: () => fini() || e().C?.p > 0.2 },
      ],
      fin: () => "Garde-le dans la <b>couronne de fleurs</b> : c’est là qu’il remonte.",
    });
  }
})();
