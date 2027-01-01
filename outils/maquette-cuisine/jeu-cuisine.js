/* Pêche, monde Cuisine (4), « La grande marmite » (maquette, déc. 2026) : Zeni remue le bouillon, le doigt tourne.
   1. Toucher le bouillon lance un croûton : on ne sait pas qui viendra. De temps en temps (60 à 90 s, au hasard), le bouillon s'éclaircit et montre les poissons.
   2. Deux consignes, dans la bulle de Zeni : « Tourne » (dans le sens du poisson : le courant le rapproche du bol) et « Inverse » (il a fait demi-tour).
      Le doigt tourne n'importe où : seul le sens du geste compte, pas sa taille ni sa place.
   3. À contresens trop longtemps, une feuille de basilic s'envole ; sans feuille, il file. Légendaire et coffre ne se perdent jamais. */
const PECUI = (() => {
  const { E, PI2, borne, mix, doux, un, pose, nage, etoile4, DOIGT, image } = PEOUT, { G, mesure, decoupe } = PECUD;
  const q = (s) => document.querySelector(s), sc = q("#pesc"), cv = q("#marmite"), cx = cv.getContext("2d"), B = q(".cubulle"), O = q(".cuordre"), OT = q(".cuordre b"), M = q("#m"), PAD = q(".cupad"), TA = q(".cutour"), SF = q(".cusouffle");
  const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), alea = (a, b) => a + Math.random() * (b - a), pris = (l) => l[Math.floor(Math.random() * l.length)], angle = (a) => a - PI2 * Math.round(a / PI2);
  const vibre = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (x) {} };

  /* ---------- les poissons (dessins actuels, tirage actuel : 50 % commun, 30, 15, 5, légendaire 0,02 ; coffre 2 %) ---------- */
  const { f: PEF, k: COFFRE, z, ok: zok, no: zno } = DONNEES, ESP = {}, NB = 8;
  const espece = (id) => ESP[id] || (ESP[id] = id === "coffre" ? { id, r: "k", l: 66, asp: 100 / 120, svg: COFFRE } : ((f) => ({ id, r: f.r, f, l: 118, asp: 64 / 84, svg: f.svg }))(PEF.find((x) => x.id === id)));
  let S = {}, ordre = [], F = [], C = null, L = null, sortie = null, prises = [], demo = 0, demoT = 0, demoMot = "";
  function prep(e) {
    if (S[e.id]) return S[e.id];
    ordre.push(e.id); if (ordre.length > 16) { const v = ordre.findIndex((id) => id !== e.id && !F.some((f) => f.e.id === id) && !(C && C.e.id === id) && !(sortie && sortie.e.id === id) && !prises.some((p) => p.e.id === id)); v >= 0 && delete S[ordre.splice(v, 1)[0]]; }
    return (S[e.id] = image(e.svg.replace(/ xmlns="[^"]*"/, "").replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${e.l * 3}" height="${Math.round(e.l * e.asp * 3)}" `), e.l * E.u, e.l * e.asp * E.u));
  }
  function tirer(r) {
    if (r === "k" || (!r && Math.random() < 0.02 && !F.some((f) => f.e.r === "k"))) return espece("coffre");
    const t = 1e4 * Math.random(); r = r || (t < 2 ? "l" : t < 502 ? "e" : t < 2002 ? "r" : t < 5002 ? "u" : "c");
    const A = PEF.filter((f) => f.r === r), N = A.filter((f) => !F.some((x) => x.e.id === f.id)); return espece(pris(N.length ? N : A).id);
  }
  /* a = angle autour du bol, q = distance au centre (1 = la paroi), d = sens (1 = comme une montre) */
  const creer = (e, a = alea(0, PI2), k = alea(0.48, 0.82)) => (prep(e), { e, a, q: k, q0: k, d: pris([-1, 1]), s: 1, v: alea(0.09, 0.17), ph: alea(0, 6), peur: 0, tt: alea(4, 9) });
  const lieu = (a, k) => [G.x + Math.cos(a) * G.rx * k, G.y + Math.sin(a) * G.ry * k * (Math.sin(a) > 0 ? 0.84 : 1)], ech = (y) => 0.9 * mix(0.84, 1.1, (y - G.y + G.ry) / (2 * G.ry));

  const KV = 0.7; /* ce qui flotte à plat est aplati par l'angle de vue */
  /* ---------- petits effets ---------- */
  let fremit = [], ronds = [], P = [], envol = [], leg = [], vap = [];
  const rond = (x, y, r = 24, a = 0.7, d = 1.2) => ronds.length < 40 && ronds.push({ x, y, r: r * E.u, a, d, t: 0 });
  const jet = (n, x, y, o = {}) => { for (let i = 0; i < n && P.length < 150; i++) { const an = -Math.PI / 2 + alea(-1, 1) * (o.ou || 0.7), v = alea(0.4, 1) * (o.v || 60) * E.u; P.push({ x: x + alea(-1, 1) * (o.dx || 3) * E.u, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, g: (o.g || 0) * E.u, r: alea(0.5, 1) * (o.r || 4) * E.u, c: pris(o.c || (V ? V.goutte : ["#ffe49a", "#f7bd4e", "#fff4cc"])), t: 0, d: alea(0.7, 1) * (o.d || 0.8), f: o.f }); } };
  const eclabousse = (x, y, s = 1) => { rond(x, y, 32 * s, 0.9); rond(x, y, 18 * s, 0.7, 0.9); jet(Math.round(9 * s), x, y, { v: 150 * s, g: 340, r: 4.4, d: 0.75, dx: 9 }); };

  /* ---------- réglages : t = secondes de bon courant · sens = secondes entre deux demi-tours · signe = il frémit avant de tourner · grace = retard permis
     v = vitesse de nage (radians par seconde) · fl = feuilles de basilic · deux = chances d'un second demi-tour aussitôt ---------- */
  const DEFI = {
    c: { t: 7, sens: [3.4, 5], signe: 0.7, grace: 1.1, v: 1.35, fl: 5, deux: 0 },
    u: { t: 8.5, sens: [2.9, 4.6], signe: 0.6, grace: 1, v: 1.5, fl: 4, deux: 0.06 },
    r: { t: 11, sens: [2.5, 4.2], signe: 0.5, grace: 0.92, v: 1.65, fl: 4, deux: 0.14 },
    e: { t: 14, sens: [2.1, 3.7], signe: 0.42, grace: 0.88, v: 1.8, fl: 3, deux: 0.2 },
    l: { t: 18, sens: [1.8, 3.4], signe: 0.36, grace: 0.7, v: 2, fl: 0, deux: 0.28 },
    k: { t: 15, sens: [2.3, 4], signe: 0.45, grace: 0.75, v: 1.6, fl: 0, deux: 0.12 },
  };
  const PLEIN = 3.3; /* tour de doigt qui donne tout le courant : un tour en 2 s environ. Plus vite ne sert à rien */
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (x) { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} };
  const R = Object.assign({ defi: 1.2, vue: "60", r: "", style: "c2" }, lire("cuisine:essais", {})); R.style = "c2";  appris = Object.assign({ lance: 0, tourne: 0, inverse: 0, vue: 0, perdu: 0 }, lire("cuisine:gestes", {})), retenir = () => ecrire("cuisine:gestes", appris);
  let V = null, D = {}, etat = "chasse", tenu = false, bon = 0, pret = 0, humeur = 0, humT = 0, courant = 0, doigt = 0, acc = 0, th1 = 0, th2 = 0, lou = 1.2, fleche = 0, bolv = 0, bolh = 0;
  const VUES = { 60: [60, 90], 90: [90, 150], 20: [15, 25] }, DUREE = 3.6; let clair = 0, vueA = -1, vueT = alea(30, 60);
  const eclaircir = () => { vueA = 0; if (clair < 0.05 && etat === "chasse") { const b = alea(0, PI2); F.forEach((f, i) => { f.a = b + (i * PI2) / F.length; f.q = f.q0 = i % 2 ? 0.79 : 0.56; f.v = 0.12; f.d = F[0].d; }); } if (appris.vue++ < 2) dis("Le bouillon s’éclaircit !", 3); retenir(); };

  /* ---------- la bulle de Zeni ---------- */
  let motT = 0; const dis = (t, d = 0) => { if (t) M.textContent = t; M.classList.toggle("vide", !t); motT = d ? E.t + d : 0; };
  const ouverte = () => !q("#carte").hidden || !q("#essais").hidden, mine = (h, d) => { humeur = h; humT = E.t + d; };
  let sfT = 0; const souffle = (t) => { SF.textContent = t; SF.hidden = false; SF.style.left = `${G.x}px`; SF.style.top = `${G.y - G.ry * 0.5}px`; SF.classList.remove("va"); void SF.offsetWidth; SF.classList.add("va"); clearTimeout(sfT); sfT = setTimeout(() => (SF.hidden = true), 2100); };
  let sig = "";
  function bulle() {
    const c = C && etat === "lutte", u = E.u, cote = E.H < 480, cl = c ? (C.ordre === "Inverse" ? "inverse" : courant * C.veut > 0.3 ? "bien" : "tourne") : M.classList.contains("vide") ? "vide" : "";
    const larg = Math.min(c ? 206 : 226, E.W - 24), g = cote ? G.x - 44 * u - larg - 16 : borne(G.x - larg / 2, 12, E.W - larg - 12), b = cote ? E.H - E.yw + 6 : E.H - E.yw + 104 * u, k = [c, cl, c && C.ordre, c && C.veut, g | 0, b | 0].join("|");
    if (k !== sig) { sig = k; O.hidden = !c; if (c) { OT.textContent = C.ordre; O.classList.toggle("gauche", C.veut < 0); PAD.classList.toggle("gauche", C.veut < 0); PAD.classList.toggle("non", cl === "inverse"); } B.className = "cubulle " + cl; B.toggleAttribute("data-cote", cote); B.style.cssText = `left:${g}px;width:${larg}px;bottom:${b}px`; sc.classList.toggle("prise", !!c); }
    PAD.hidden = !c; if (c) { PAD.classList.toggle("tenu", tenu); TA.style.strokeDashoffset = 100 - 100 * C.pv; }
  }

  /* ---------- lancer le croûton, mordre, tourner ---------- */
  function lance(x, y) {
    const dx = (x - G.x) / G.rx, dy = (y - G.y) / G.ry, a = Math.atan2(dy, dx), k = borne(Math.hypot(dx, dy), 0.62, 0.82), [X, Y] = lieu(a, k); let f = F.map((f) => { const [p, r] = lieu(f.a, f.q); return [f, Math.hypot(p - X, r - Y)]; }).sort((a, b) => a[1] - b[1])[0][0];
    if (R.r && f.e.r !== R.r) { F.splice(F.indexOf(f), 1); const n = creer(tirer(R.r), f.a, f.q); n.d = f.d; F.push(n); f = n; }
    if (clair < 0.15) f.a = a - pris([-1, 1]) * alea(0.9, 1.3); /* sans éclaircie, vient celui qui passait par là */
    f.elu = 1; L = { f, a, k, x: X, y: Y, t: 0, m: 0, att: alea(0.8, 1.5) }; etat = "vol"; appris.lance = 1; demo = 0; demoMot = ""; dis("");
  }
  function mord() {
    const f = L.f, d = DEFI[f.e.r]; F.splice(F.indexOf(f), 1);
    C = { f, e: f.e, d, a: f.a, q: f.q, q0: f.q, dir: f.d, veut: f.d, w: f.d * 0.6, mode: "nage", mt: 4.2, p: 0, pv: 0, fl: d.fl, peine: 0, or: 0, bonT: 0, t: 0, ph: f.ph, brille: 0, forme: 1, ordre: "Tourne", perdues: 0, demi: 0 };
    L = null; etat = "lutte"; doigt = acc = 0; const [x, y] = lieu(C.a, C.q); eclabousse(x, y, 0.9); vibre(30); dis(""); mine(1, 1); if (!d.fl) souffle("Quelle force !");
  }
  function perdu() {
    const f = C.f, [x, y] = lieu(C.a, C.q); Object.assign(f, { a: C.a, q: C.q, d: C.dir, peur: 1.4, elu: 0 }); F.push(f); SF.hidden = true; eclabousse(x, y, 1); vibre(40); note(false); C = null; etat = "chasse"; tenu = false; mine(2, 2.4); retenir(); dis(appris.perdu++ ? "Il a filé !" : "Sans feuille, il file !", 2.6);
  }
  function lutte(dt) {
    const c = C, d = c.d, u = E.u, defi = R.defi, [x, y] = lieu(c.a, c.q); c.t += dt; if (Math.abs(courant) > 0.3) c.touche = 1; if (c.touche || c.t > 6) c.mt -= dt;
    /* sa nage : il tourne, il frémit, il fait demi-tour */
    if (c.mode === "nage" && c.mt <= 0 && c.p < 0.95) { c.mode = "signe"; c.mt = d.signe / defi; c.veut = -c.dir; c.suivi = 0; c.demiVu = 1; rond(x, y, 26, 0.9, 0.8); }
    else if (c.mode === "signe" && c.mt <= 0) { c.mode = "nage"; c.dir = c.veut; c.demi++; c.mt = (Math.random() < d.deux && c.demi > 1 ? alea(1.1, 1.5) : alea(...d.sens)) / Math.sqrt(defi) / c.forme; eclabousse(x, y, 0.8); }
    const f = courant * c.veut; /* le courant dans le sens voulu : de -1 à 1 */
    if (f > 0.35) c.suivi = c.deja = 1; c.ordre = f > 0.35 ? "Tourne" : !c.suivi && c.demiVu ? "Inverse" : f < -0.2 ? "Inverse" : "Tourne";
    c.w = vers(c.w, c.dir * d.v * Math.sqrt(defi) * c.forme * (c.mode === "signe" ? 0.35 : f < -0.2 ? 0.6 : 1), 5, dt); c.a += c.w * dt;
    const bien = f > 0.35;
    if (bien) {
      c.peine = Math.max(0, c.peine - dt * 0.8); c.bonT += dt; c.or = vers(c.or, Math.min(1, c.bonT / 4), 1.5, dt); c.p = Math.min(1, c.p + (dt / d.t) * Math.min(1, f / 0.85) * (1 + 0.3 * c.or)); appris[c.demi ? "inverse" : "tourne"] = 1;
      if (c.fl && c.fl < d.fl && c.bonT > 5) { c.fl++; c.bonT = 0; c.brille = 1; souffle("Une feuille revient"); }
    } else {
      c.or = vers(c.or, 0, 4, dt); if (f < 0.1) c.bonT = 0; if (c.mode !== "signe") { c.p = Math.max(0, c.p - dt * (d.fl ? (f < -0.2 ? 0.05 : 0.025) : 0.012)); if (c.touche || c.t > 6) c.peine += dt * (f < -0.2 ? 1 : 0.65) * (c.deja ? 1 : 0.35); } if (!d.fl) c.forme = Math.max(0.6, c.forme - dt * 0.04);
      if (c.peine > d.grace / Math.sqrt(defi)) { c.peine = -0.8; vibre(20); if (c.fl) { c.fl--; c.perdues++; envol.push({ x: G.x + G.rx * 0.34, y: G.y - G.ry * 0.1, vx: alea(-30, 50) * u, t: 0 }); if (!c.fl) return perdu(); souffle(c.fl === 1 ? "Plus qu’une feuille" : "Une feuille s’envole"); } }
    }
    c.brille = vers(c.brille, 0, 1.5, dt); c.pv = vers(c.pv, c.p, 5, dt); c.q = mix(c.q0, 0.5, doux(c.pv) * 0.35 + c.pv * 0.65) + (bien ? 0 : 0.012 * Math.sin(c.t * 9)); c.ph += dt * (c.mode === "signe" ? 20 : 9 + Math.abs(c.w) * 2);
    if (Math.random() < dt * (bien ? 4 : 2)) rond(x, y, 16, 0.45, 1); if (!bien && c.mode === "nage" && Math.random() < dt * 4) jet(2, x, y, { v: 90, g: 300, r: 3.4, d: 0.6 }); if (c.or > 0.5 && Math.random() < dt * 5) jet(1, x, y, { f: "e", c: ["#fffbe0", "#ffffff"], r: 5, v: 26, d: 1, dx: 34 });
    if (c.p >= 1 && c.pv > 0.96) { note(true); appris.prise = (appris.prise || 0) + 1; sortie = { e: c.e, x, y, t: 0, ph: c.ph, s: x < G.x ? 1 : -1 }; C = null; etat = "sort"; tenu = false; eclabousse(x, y, 1.4); mine(1, 4); vibre([20, 30, 20]); }
  }
  function note(ok) { const n = C.e.f ? C.e.f.n : "Coffre", l = q("#bilan"); l.textContent = `Dernier essai : ${ok ? "attrapé" : "échappé"} en ${Math.round(C.t)} s, ${C.perdues} feuille${C.perdues > 1 ? "s" : ""} perdue${C.perdues > 1 ? "s" : ""}${ok ? ` (${n})` : ""}.`; }

  /* ---------- ce qui bouge ---------- */
  function maj(dt) {
    const { u } = E, lent = E.calme ? 0.45 : 1;
    if (motT && E.t > motT) dis(""); if (humeur && E.t > humT) humeur = 0;
    /* le doigt, puis le courant : le bouillon garde un peu d'élan */
    if (fleche) acc += fleche * PLEIN * 1.25 * dt; doigt = vers(doigt, borne(acc / dt, -16, 16), 11, dt); acc = 0;
    const lutteOn = etat === "lutte"; courant = vers(courant, lutteOn ? borne(doigt / PLEIN, -1.15, 1.15) : etat === "sort" ? 0.15 : 0.13 + 0.05 * Math.sin(E.t * 0.21), lutteOn ? (doigt * courant < 0 ? 9 : 4.5) : 1.2, dt);
    th1 += courant * 1.7 * dt * lent; th2 += courant * 1.05 * dt * lent; lou += (lutteOn && Math.abs(doigt) > 0.4 ? doigt : courant * 3.4) * dt;
    for (const p of prises) p.t += dt;
    if (demo && etat === "chasse" && !ouverte()) { const av = demoT % TD; demoT += dt; const t = demoT % TD, mot = t < 5 ? "Mène le poisson dans le bol !" : "Touche le bouillon."; if (mot !== demoMot && vueA < 0) { demoMot = mot; dis(mot); } if (av < 4.55 && t >= 4.55) { bolv += 60 * u; jet(10, G.x, G.y - 26 * D.kb, { f: "e", c: ["#ffffff", "#fff3b0"], r: 7, v: 105, d: 0.9, dx: 24, ou: 1.4 }); } }
    for (const b of fremit) { b.t += dt / b.d; if (b.t > 1) { b.t = -alea(0.1, 1.4); b.a = alea(0, PI2); b.q = Math.sqrt(alea(0.16, 0.84)); b.r = alea(3, 7.5); b.d = alea(0.9, 1.7); } else if (b.t > 0) b.a += courant * (1.75 - b.q * 0.95) * dt * lent; }
    for (const g of leg) { g.a += courant * (1.75 - g.q * 0.95) * dt * lent; g.r += (courant * 0.8 + g.w) * dt * lent; const k = g.q0 + (0.97 - g.q0) * 0.85 * clair * (g.q0 > 0.4 ? 1 : 0) - 0.05 * Math.abs(courant) * (g.q0 - 0.5); g.q = vers(g.q, k + 0.012 * Math.sin(E.t * 0.8 + g.p), 1.6, dt); }
    for (const f of F) {
      f.peur = Math.max(0, f.peur - dt); f.ph += dt * (5 + (f.peur ? 9 : 0)); f.tt -= dt; if (f.tt < 0) { f.tt = alea(5, 10); if (Math.random() < 0.35 && clair < 0.1 && !f.elu) f.d *= -1; }
      let v = f.v * f.d * (f.peur ? 8 : clair > 0.2 ? 0.7 : 1), k = f.q0;
      if (L && L.f === f) { if (etat === "vol") v *= 0.2; else { const da = angle(L.a - f.a); f.d = Math.sign(da) || f.d; k = L.k; v = Math.abs(da) > 0.1 ? f.d * Math.max(0.5, Math.abs(da) * 1.25) : 0; if (!v) { L.m += dt; if (L.m > L.att) { mord(); break; } } } }
      f.a += v * dt; f.q = vers(f.q, k, L && L.f === f ? 2 : 0.8, dt); f.s = vers(f.s, (Math.abs(Math.sin(f.a)) < 0.12 ? Math.sign(f.s) : -Math.sign(Math.sin(f.a) * f.d)) || 1, 6, dt);
      if (clair < 0.3 && Math.random() < dt * 0.1) { const [x, y] = lieu(f.a, f.q); rond(x, y, 15, 0.6, 1.5); rond(x, y, 8, 0.5, 1); }
      if (clair > 0.4 && "elk".includes(f.e.r) && Math.random() < dt * 8) { const [x, y] = lieu(f.a, f.q); jet(1, x, y, { f: "e", c: f.e.r === "e" ? ["#b56af0", "#e2b8ff"] : ["#ffb800", "#fff6c0"], r: 5.5, v: 14, d: 1.3, dx: 18 }); }
    }
    if (vueA >= 0) { vueA += dt; if (vueA > DUREE) { vueA = -1; vueT = alea(...VUES[R.vue]); } } else if (etat === "chasse" && appris.lance && !ouverte() && (vueT -= dt) < 0) eclaircir();
    clair = vers(clair, vueA >= 0.2 && vueA < DUREE - 0.8 && etat !== "lutte" ? 1 : 0, 2.8, dt);
    if (etat === "vol") { L.t += dt / 0.65; if (L.t >= 1) { etat = "attend"; eclabousse(L.x, L.y, 0.5); } } else if (etat === "attend") { if (L.m > 0.15 && Math.random() < dt * 5) { rond(L.x, L.y, 15, 0.7, 0.8); bolh += 0; } }
    else if (lutteOn) lutte(dt);
    else if (etat === "sort") { sortie.t += dt / 1.05; sortie.ph += dt * 13; if (!sortie.plouf && sortie.t > 0.9) { sortie.plouf = 1; prises.push({ e: sortie.e, t: 0, s: [1, -1, 1][prises.length % 3] }); if (prises.length > 3) prises.shift(); dis("Dans le bol !", 2.2); bolv += 70 * u; jet(12, G.x, G.y - 8 * u, { f: "e", c: ["#ffffff", "#fff3b0"], r: 8, v: 120, d: 1, dx: 26, ou: 1.4 }); rond(G.x, G.y + 8 * u, 74, 0.9); } if (sortie.t >= 1.35) { const e = sortie.e; sortie = null; etat = "chasse"; carte(e); } }
    bolv += (-bolh * 90 - bolv * 5) * dt; bolh += bolv * dt;
    for (const l of [ronds, envol]) for (let i = l.length; i--;) { l[i].t += dt; if (l[i].t > (l[i].d || 2.2)) l.splice(i, 1); }
    for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.d) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (const v of vap) { v.t += dt * v.v * lent * (1 + clair * 1.6); if (v.t > 1) { v.t = 0; v.x = alea(-0.8, 0.8); v.y = alea(-0.7, 0.5); } }
  }

  /* ---------- l'image ---------- */
  /* posé à plat sur le bouillon : il tourne dans son plan, puis on l'aplatit */
  const plat = (o, x, y, s, rot, a = 1) => { cx.save(); cx.globalAlpha = a; cx.translate(x, y); cx.scale(s, s * KV); cx.rotate(rot); cx.drawImage(o.c, -o.l / 2, -o.h / 2, o.l, o.h); cx.restore(); };
  const disque = (o, th, a, m = 1) => { if (a <= 0.01) return; cx.save(); cx.globalAlpha = a; cx.translate(G.x, G.y); cx.scale(1, G.k); cx.rotate(th); cx.scale(1, m); cx.drawImage(o.c, -G.rx, -G.rx, G.rx * 2, G.rx * 2); cx.restore(); };
  /* une ombre de poisson, vue d'en haut : le corps ondule et suit sa courbe */
  const LARG = [4, 8.5, 11, 12, 11.6, 10.2, 8.4, 6.4, 4.6, 3, 2.2];
  function ombre(x, y, cap, ph, s, a, pli) {
    cx.save(); cx.translate(x, y); cx.scale(s * E.u, s * E.u * KV); cx.rotate(cap); const X = (t) => 32 - 64 * t, Y = (t) => Math.sin(ph - t * 4) * t * t * 8 + pli * t * t * 13, n = LARG.length - 1;
    const forme = (g) => { cx.beginPath(); cx.moveTo(X(0) + 5 + g, Y(0)); for (let i = 0; i <= n; i++) cx.lineTo(X(i / n), Y(i / n) - LARG[i] - g); const q = Y(1.22); cx.quadraticCurveTo(X(1.12), q - 6, X(1.32) - g, q - 15 - g); cx.quadraticCurveTo(X(1.2), q, X(1.32) - g, q + 15 + g); cx.quadraticCurveTo(X(1.12), q + 6, X(1), Y(1) + LARG[n] + g); for (let i = n; i >= 0; i--) cx.lineTo(X(i / n), Y(i / n) + LARG[i] + g); cx.closePath(); cx.fill(); };
    const bat = Math.sin(ph * 0.8) * 0.25; cx.fillStyle = V ? V.poisson : "#6b2c08"; if (!V) { cx.globalAlpha = a * 0.22; forme(4); cx.globalAlpha = a * 0.3; forme(1.6); } cx.globalAlpha = a * (V ? 0.66 : 0.5); forme(0);
    for (const c of [-1, 1]) { cx.save(); cx.translate(X(0.3), Y(0.3) + c * 10); cx.rotate(c * (2.1 + bat)); cx.beginPath(); cx.ellipse(9, 0, 11, 4.6, 0, 0, PI2); cx.fill(); cx.restore(); } cx.restore();
  }
  /* sens où il nage, à l'écran */
  const cap = (a, d) => Math.atan2(Math.cos(a) * d * G.ry / KV, -Math.sin(a) * d * G.rx);
  function chevrons() { /* le sens où tourner, écrit dans le bouillon devant lui */
    const c = C, u = E.u, inv = c.ordre === "Inverse"; if (V) { const q = (E.t * 0.9) % 1, a0 = c.a + c.veut * (0.5 + q * 0.16), P = Array.from({ length: 15 }, (_, i) => lieu(a0 + c.veut * 0.62 * (i / 14), c.q)), o = inv ? 1 : 0.72; PECUD.coup(cx, P, (inv ? 9 : 6.5) * u, V.fleche, o, 0.12); const [x, y] = P[14], h = cap(a0 + c.veut * 0.62, c.veut), z = (inv ? 15 : 12) * u; cx.save(); cx.globalAlpha = o; cx.fillStyle = V.fleche; cx.translate(x, y); cx.rotate(h); cx.beginPath(); cx.moveTo(z, 0); cx.quadraticCurveTo(0, -z * 0.3, -z * 0.35, -z * 0.8); cx.quadraticCurveTo(0, 0, -z * 0.3, z * 0.75); cx.quadraticCurveTo(0, z * 0.35, z, 0); cx.fill(); cx.restore(); return; } cx.lineCap = cx.lineJoin = "round"; for (let i = 0; i < 3; i++) { const t = (E.t * 1.3 + i / 3) % 1, a = c.a + c.veut * (0.42 + t * 0.62), [x, y] = lieu(a, c.q), r = cap(a, c.veut), z = 7 * u; cx.save(); cx.translate(x, y); cx.rotate(r); cx.globalAlpha = Math.sin(t * Math.PI) * (inv ? 1 : 0.55); for (const [w, k] of [[6.4, "rgba(120,52,10,.45)"], [3.6, inv ? "#ffffff" : "#fffbe2"]]) { cx.strokeStyle = k; cx.lineWidth = w * u; cx.beginPath(); cx.moveTo(-z * 0.7, -z); cx.lineTo(z * 0.3, 0); cx.lineTo(-z * 0.7, z); cx.stroke(); } cx.restore(); } cx.globalAlpha = 1;
  }
  function bol(devant) { const o = D.bol, r = Math.sin(E.t * 0.9) * 0.02 + borne(courant, -1, 1) * 0.045 * Math.sin(th1), y = G.y + 1 * E.u + bolh + Math.sin(E.t * 1.3) * 1.6 * E.u; pose(cx, devant ? D.devant : o, G.x + Math.cos(th1 * 1.1) * courant * 3 * E.u, y, 1, 1, r); }
  function feuilles() {
    const c = C, u = E.u, a = doux(c.t / 0.5), n = c.fl || 6, r = 0.47; if (c.or > 0.02 || courant * c.veut > 0.35) if (!V) pose(cx, D.lueur, G.x, G.y + 8 * u, (G.rx * 0.47) / 100, a * (0.35 + 0.4 * c.or), 0, (G.ry * 0.5) / 100); else { cx.globalAlpha = a * 0.6; cx.strokeStyle = V.rond; cx.lineWidth = 2.6 * u; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.ellipse(G.x, G.y + 9 * u, G.rx * 0.34, G.ry * 0.36, 0, th1 + i * 2.1, th1 + i * 2.1 + 1.3); cx.stroke(); } cx.globalAlpha = 1; }
    for (let i = 0; i < n; i++) { const b = (i * PI2) / n + th2 * 0.6 + 0.4, [x, y] = lieu(b, r), t = c.peine > 0.3 ? Math.sin(E.t * 16 + i) * 1.5 * u : 0, s = (c.d.fl ? 0.95 : 0.8) * (1 + 0.4 * c.brille) * a; cx.fillStyle = (V ? V.omb : "rgba(120,56,10,.25)"); cx.beginPath(); cx.ellipse(x + 1.5 * u, y + 12 * u, 12 * s * u, 7 * s * u, 0, 0, PI2); cx.fill(); plat(c.d.fl ? D.basil : D.anis, x + t, y + 8 * u, s, b + 1.4, a); }
  }
  /* les dernières prises dépassent du bol : on voit que c'est là qu'elles vont */
  function panier() {
    if (!prises.length) return; const n = prises.length, u = D.kb, L = [[[0, -17, 0.5]], [[-18, -22, 0.41], [17, -14, 0.41]], [[-20, -24, 0.36], [20, -23, 0.36], [0, -9, 0.37]]][n - 1]; /* couchés au fond du bol, bien au milieu, sans dépasser du bord */
    for (const [k, o] of [[27, 0.5], [24, 0.75], [21, 1]]) { cx.globalAlpha = o * doux(prises[0].t / 0.4); cx.fillStyle = "#f1f5fa"; cx.beginPath(); cx.ellipse(G.x, G.y + bolh + (Math.sin(E.t * 1.3) * 1.6 + 1) * E.u - 7 * u, k * u, (k - 11) * u, 0, 0, PI2); cx.fill(); } cx.globalAlpha = 1; /* le motif du fond s'efface sous les prises */
    prises.forEach((p, i) => { const kf = p.e.r === "k", [a, b, z] = L[i], h = Math.max(0, Math.sin(borne(p.t / 0.5, 0, 1) * Math.PI)) * 9 * u, x = G.x + a * u, y = G.y + bolh + b * u + Math.sin(E.t * 1.3) * 1.6 * E.u; cx.fillStyle = "rgba(60,84,120,.28)"; cx.beginPath(); cx.ellipse(x, y + 24 * z * u, 46 * z * u, 11 * z * u, 0, 0, PI2); cx.fill(); nage(cx, prep(p.e), x, y - h, { s: z * (kf ? 0.95 : 1) * u, sens: p.s, rot: kf ? 0 : 0.07 * p.s * Math.sin(E.t * 0.9 + i * 2), ph: E.t * 2.4 + i * 2, amp: kf ? 0 : 0.4 }); }); bol(1);
  }
  /* le chemin jusqu'au bol, en gouttes claires qui avancent dans le sens où tourner */
  function chemin(a, k, d, al1) {
    const u = E.u, n = 15; for (let i = 0; i < n; i++) { const t = ((i + (E.t * 1.5) % 1) / n), b = a + d * (0.5 + t * 3.1), [x, y] = lieu(b, mix(k, 0.4, doux(t) * 0.5 + t * 0.5)), z = mix(3.1, 5.2, t) * u, o = al1 * Math.min(1, t * 7) * Math.min(1, (1 - t) * 6); cx.globalAlpha = o * 0.4; cx.fillStyle = "#8a4510"; cx.beginPath(); cx.ellipse(x + 0.8 * u, y + 1.8 * u, z * 1.15, z * 0.8, 0, 0, PI2); cx.fill(); cx.globalAlpha = o; cx.fillStyle = "#fffbe0"; cx.beginPath(); cx.ellipse(x, y, z, z * KV, 0, 0, PI2); cx.fill(); } cx.globalAlpha = 1;
  }
  /* le bol appelle : un halo et une flèche qui descend vers lui */
  function appel(f) {
    const u = E.u, p = 0.5 + 0.5 * Math.sin(E.t * 3.4); pose(cx, D.lueur, G.x, G.y + 4 * u, (G.rx * 0.42) / 100, f * (0.45 + 0.3 * p), 0, (G.ry * 0.52) / 100);
  }
  function fleche2(f) { const u = E.u, y = G.y - 62 * D.kb - (5 + 5 * Math.abs(Math.sin(E.t * 2.8))) * u + bolh; cx.save(); cx.globalAlpha = f; cx.translate(G.x, y); cx.lineJoin = cx.lineCap = "round"; for (const [w, c] of [[6, "#6d300f"], [0, "#fff6e0"]]) { cx.beginPath(); cx.moveTo(-4.4 * u, -19 * u); cx.lineTo(4.4 * u, -19 * u); cx.lineTo(4.4 * u, -8 * u); cx.lineTo(11.5 * u, -8 * u); cx.lineTo(0, 5 * u); cx.lineTo(-11.5 * u, -8 * u); cx.lineTo(-4.4 * u, -8 * u); cx.closePath(); if (w) { cx.strokeStyle = c; cx.lineWidth = w * u; cx.stroke(); } cx.fillStyle = c; cx.fill(); } cx.restore(); }
  /* avant la première prise : Zeni montre ce qu'il faut faire, en boucle, jusqu'à ce qu'on touche */
  const montre = () => demo && etat === "chasse" && !ouverte() && vueA < 0, TD = 7.4;
  function demoVue() {
    const t = demoT % TD, k = borne((t - 0.5) / 3.3, 0, 1), a = -2.5 + k * 7.6, r0 = mix(0.8, 0.5, k), [x, y] = lieu(a, r0), f = Math.min(1, t / 0.5); if (t > 5) return; const s = ech(y);
    if (t < 3.8) { chemin(a, r0, 1, f * 0.95 * (1 - doux((k - 0.75) / 0.25))); ombre(x, y, cap(a, 1), E.t * 11, s * 1.05, f, 0.5); }
  }
  function demoSaut() { const t = demoT % TD, h = (t - 3.8) / 0.75; if (h < 0 || h > 1) return; const [x, y] = lieu(5.1, 0.5), X = mix(x, G.x, h), Y = mix(y, G.y - 18 * D.kb, h) - Math.sin(h * Math.PI) * 46 * E.u; ombre(X, Y, mix(-2.2, -4.3, h), E.t * 16, 1.05 - 0.45 * h, 1, 0.3); if (h > 0.8) bol(1); }
  function louche(partie) { /* la cuillère de bois : elle tourne comme le doigt */
    const u = E.u, x = G.x + 20 * u + Math.cos(lou) * 50 * u, y = G.y - G.ry * 0.72 + Math.sin(lou) * 8 * u, hx = G.x + (29 + Math.cos(lou) * 7) * u, hy = E.yw + (-42 + Math.sin(lou) * 4) * u;
    if (!partie) { rondelle(x, y); return; } const dx = hx - x, dy = hy - y, l = Math.hypot(dx, dy) || 1, ex = hx + (dx / l) * 24 * u, ey = hy + (dy / l) * 24 * u; cx.lineCap = "round";
    for (const [w, c, o] of [[8.4, V ? V.cuil[0] : "#7a4119", 0], [6, V ? V.cuil[1] : "#c98a4c", 0], [1.8, V ? V.cuil[2] : "#f3c88f", -1.3]]) { cx.strokeStyle = c; cx.lineWidth = w * u; cx.beginPath(); cx.moveTo(x + o * u, y - 2 * u); cx.lineTo(ex + o * u, ey); cx.stroke(); }
    cx.fillStyle = "#fff"; cx.strokeStyle = "#cbd0e0"; cx.lineWidth = 1.2 * u; cx.beginPath(); cx.arc(hx, hy, 6.8 * u, 0, PI2); cx.fill(); cx.stroke();
  }
  const rondelle = (x, y) => { const u = E.u; cx.fillStyle = (V ? V.omb : "rgba(110,48,10,.38)"); cx.beginPath(); cx.ellipse(x, y + 5 * u, 17 * u, 10 * u, 0, 0, PI2); cx.fill(); cx.strokeStyle = V ? V.rond : "#fff3c4"; for (let i = 0; i < 2; i++) for (const [w, al1] of [[5.5, 0.28], [2, 0.5]]) { cx.globalAlpha = al1 * (1 - i * 0.45); cx.lineWidth = w * u; cx.beginPath(); cx.ellipse(x, y, (11 + i * 9 + Math.sin(E.t * 3) * 1.5) * u, (6.4 + i * 5.4) * u, 0, 0, PI2); cx.stroke(); } cx.globalAlpha = 1; };
  function dessine() {
    const { W, H, u, t } = E; cx.setTransform(E.d, 0, 0, E.d, 0, 0); cx.globalAlpha = 1; cx.drawImage(D.fond.c, 0, 0, W, H);
    { const saut = humeur === 1 ? Math.abs(Math.sin(t * 7)) * 7 * u : 0, z = D.zeni[humeur], s = 1 + Math.sin(t * 1.8) * 0.012; pose(cx, z, G.x + Math.cos(lou) * 1.6 * u, E.yw - 11 * u - (z.h * s) / 2 - saut, 1, 1, Math.cos(lou) * 0.03, s); }
    cx.drawImage(D.marmite.c, 0, 0, W, H); PECUD.feu(cx, E.calme ? 0 : t);
    cx.save(); decoupe(cx); cx.drawImage(D.bouillon.c, G.x - G.rx, G.y - G.ry, G.rx * 2, G.ry * 2);
    disque(D.r2, th2, 0.85 * (1 - clair)); disque(D.r1, th1, borne(Math.abs(courant) - 0.12, 0, 1) * 0.95, courant > 0 ? -1 : 1);
    if (clair > 0.02) { cx.globalAlpha = 0.95 * clair; cx.drawImage(D.clair.c, G.x - G.rx, G.y - G.ry, G.rx * 2, G.ry * 2); cx.globalAlpha = 1; for (const f of F.slice().sort((a, b) => Math.sin(a.a) - Math.sin(b.a))) { const [x, y] = lieu(f.a, f.q), s = ech(y) * 0.92, k = f.e.r === "k"; cx.globalAlpha = clair; cx.fillStyle = "rgba(150,76,20,.25)"; cx.beginPath(); cx.ellipse(x, y + 24 * s * u, 32 * s * u, 7 * s * u, 0, 0, PI2); cx.fill(); cx.globalAlpha = 1; nage(cx, prep(f.e), x, y, { s, sens: k ? 1 : f.s, ph: f.ph, amp: k ? 0 : 1, a: clair }); } }
    for (const r of ronds) { const k = r.t / r.d, z = r.r * (0.25 + 1.1 * k); cx.globalAlpha = r.a * (1 - k) ** 1.5; const ga = cx.globalAlpha; for (const [dy, w, al1, c] of [[1.8, 6, 0.3, "#a85c18"], [0, 6.5, 0.3, "#fff0bd"], [-0.6, 2.6, 0.55, "#fff8de"]]) { cx.globalAlpha = ga * al1; cx.strokeStyle = c; cx.lineWidth = w * u * (1 - k * 0.6); cx.beginPath(); cx.ellipse(r.x, r.y + dy * u, z, z * 0.6, 0, 0, PI2); cx.stroke(); } } cx.globalAlpha = 1;
    if (L && etat === "attend") { const f = L.f, a = borne(1.5 - Math.abs(angle(L.a - f.a)), 0, 1) * 0.6 * (1 - clair), [x, y] = lieu(f.a, f.q); ombre(x, y, cap(f.a, f.d), f.ph, ech(y), a, f.d * 0.4); }
    if (C) { const [x, y] = lieu(C.a, C.q), tr = C.mode === "signe" ? Math.sin(t * 34) * 2.4 * u : 0; if (C.demi !== C.vu) { C.vu = C.demi; C.cap0 = C.capV; } const but = cap(C.a, C.dir); C.capV = C.capV == null ? but : C.capV + angle(but - C.capV) * 0.16; ombre(x + tr, y, C.capV, C.ph, ech(y) * 1.05, doux(C.t * 2), C.dir * 0.5); }
    for (const b of fremit) { if (b.t <= 0) continue; const [x, y] = lieu(b.a, b.q), k = b.t < 0.85 ? doux(b.t / 0.85) : 1, z = b.r * u * (0.35 + 0.65 * k) * ech(y), a = (b.t < 0.85 ? 1 : 1 - (b.t - 0.85) / 0.15) * (1 - clair * 0.7); cx.globalAlpha = 0.3 * a; cx.fillStyle = "#9a5214"; cx.beginPath(); cx.ellipse(x + 0.6 * u, y + z * 0.5, z * 1.1, z * 0.72, 0, 0, PI2); cx.fill(); cx.globalAlpha = 0.78 * a; cx.fillStyle = "#ffdc8a"; cx.beginPath(); cx.ellipse(x, y, z, z * 0.86, 0, 0, PI2); cx.fill(); cx.globalAlpha = 0.5 * a; cx.fillStyle = "#eeab45"; cx.beginPath(); cx.ellipse(x + z * 0.12, y + z * 0.14, z * 0.72, z * 0.58, 0, 0, PI2); cx.fill(); cx.globalAlpha = 0.9 * a; cx.fillStyle = "#fffbe8"; cx.beginPath(); cx.ellipse(x - z * 0.38, y - z * 0.36, z * 0.26, z * 0.17, -0.6, 0, PI2); cx.fill(); } cx.globalAlpha = 1;
    for (const g of leg) { const [x, y] = lieu(g.a, g.q), s = g.s * ech(y), h = Math.sin(t * 1.4 + g.p) * 1.2 * u; cx.fillStyle = (V ? V.omb : "rgba(130,62,12,.26)"); cx.beginPath(); cx.ellipse(x + 2 * u, y + 5 * s * u, 14 * s * u, 10 * s * u, 0, 0, PI2); cx.fill(); plat(D.leg[g.c], x, y + h, s, g.r); }
    if (C) { appel(0.5 + 0.5 * C.pv); chemin(C.a, C.q, C.veut, (C.ordre === "Inverse" ? 1 : 0.75) * doux(C.t * 1.5) * (1 - 0.6 * C.pv)); feuilles(); } else if (montre()) { appel(1); demoVue(); }
    louche(0); cx.fillStyle = (V ? V.omb : "rgba(120,54,8,.3)"); cx.beginPath(); cx.ellipse(G.x + 4 * D.kb, G.y + 27 * D.kb, 55 * D.kb, 30 * D.kb, 0, 0, PI2); cx.fill(); bol(0); panier();
    if (L && etat === "attend") { const m = L.m > 0.1 ? Math.abs(Math.sin(L.m * 11)) * 5 * u : 0; pose(cx, D.crouton, L.x, L.y + Math.sin(t * 3) * 1.6 * u + m, 1 - m * 0.02, 1, Math.sin(t * 2) * 0.2); }
    cx.restore();
    if (etat === "vol") { const k = L.t, x0 = G.x - 26 * u, y0 = E.yw - 30 * u; pose(cx, D.crouton, mix(x0, L.x, k), mix(y0, L.y, k) - Math.sin(Math.PI * k) * 74 * u, 1 + 0.35 * Math.sin(Math.PI * k), 1, k * 7); }
    louche(1);
    if (montre()) { demoSaut(); const t = demoT % TD; if (t < 4.7) fleche2(Math.min(1, t * 2, (4.7 - t) * 4)); } else if (C && C.t < 4) fleche2(Math.min(1, C.t * 2, (4 - C.t) * 2));
    if (V) for (const v of vap) { const a = Math.sin(v.t * Math.PI), l = 78 * u, x0 = G.x + v.x * G.rx * 0.8, y0 = G.y + v.y * G.ry - v.t * 130 * u; PECUD.coup(cx, Array.from({ length: 19 }, (_, i) => { const t = i / 18; return [x0 + Math.sin(t * 5.4 + v.p + v.t * 5) * (5 + 9 * t) * u, y0 - t * l]; }), (E.H, R.style === "a" ? 1.8 : 6) * u, V.vap, a * V.va * (1 - clair) * (C ? 0.5 : 1), 0.05); }
    else for (const v of vap) pose(cx, D.vapeur, G.x + v.x * G.rx * 0.8 + Math.sin(v.t * 5 + v.p) * 14 * u, G.y + v.y * G.ry - v.t * (150 + clair * 120) * u, (0.6 + v.t * 0.8) * u, Math.sin(v.t * Math.PI) * 0.62 * (1 - clair * 0.8) * (C ? 0.55 : 1), 0, (0.8 + v.t) * u);
    if (sortie) { const o = sortie, k = Math.min(1, o.t / 0.9), kf = o.e.r === "k", fin = doux((k - 0.72) / 0.28), x = mix(o.x, G.x, doux(k) * 0.4 + k * 0.6), y = mix(o.y, G.y - 17 * D.kb, k) - Math.sin(Math.PI * k) * G.ry * 0.95; if (k < 1) nage(cx, prep(o.e), x, y, { s: 1.2 * (1 - 0.64 * fin), sens: o.s, rot: kf ? 0 : o.s * mix(-0.9, 0.9, k), ph: o.ph, amp: kf ? 0 : 1.2 }); if (k > 0.86) bol(1); }
    for (const p of P) { const k = p.t / p.d; cx.globalAlpha = 1 - k * k; cx.fillStyle = p.c; if (p.f === "e") etoile4(cx, p.x, p.y, p.r, p.t * 2); else { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, PI2); cx.fill(); } } cx.globalAlpha = 1;
    for (const e of envol) pose(cx, D.basil, e.x + e.vx * e.t + Math.sin(e.t * 5) * 14 * u, e.y - 74 * u * e.t, 1, Math.min(1, (2.2 - e.t) * 1.2), e.t * 3, 0.5 + 0.4 * Math.sin(e.t * 6));
    if (montre() && demoT % TD > 5) { const [x, y] = lieu(0.25, 0.7), k = (t * 0.7) % 1; cx.globalAlpha = 0.9 * (1 - k); cx.strokeStyle = "#fff"; cx.lineWidth = 3 * u; cx.beginPath(); cx.arc(x, y, (10 + 26 * k) * u, 0, PI2); cx.stroke(); cx.globalAlpha = 1; pose(cx, D.doigt, x + 2 * u, y + 24 * u); }
  }

  /* ---------- la fiche de prise ---------- */
  const RAR = { c: ["Commun", "#dfe5ee"], u: ["Peu commun", "#9be8b4"], r: ["Rare", "#8fc8ff"], e: ["Épique", "#d9b4ff"], l: ["Légendaire", "#ffd86b"], k: ["Coffre", "#ffd86b"] };
  function carte(e) { F.push(creer(tirer(), pris([0, Math.PI]))); retenir(); const c = q("#carte"), [n, co] = RAR[e.r]; q("#dessin").innerHTML = e.svg; q("#nom").textContent = e.f ? e.f.n : "Un coffre !"; q("#rar").textContent = n; q("#rar").style.color = co; c.hidden = false; q("#encore").focus({ preventScroll: true }); }
  q("#encore").onclick = () => { q("#carte").hidden = true; dis("Touche le bouillon.", 2.6); };

  /* ---------- l'écran et le doigt ---------- */
  let dernier = 0, moy = 12, lent = 0, plaf = 2.5;
  async function charge(garde) {
    const moi = ++pret; E.W = Math.max(280, sc.clientWidth); E.H = Math.max(300, sc.clientHeight); E.u = Math.min(E.W / 384, E.H / 690, 1.5); E.d = Math.min(plaf, devicePixelRatio || 1); mesure();
    const N = await PECUD.peindre({ z, ok: zok, no: zno }, R.style); if (moi !== pret) return false; cv.width = Math.round(E.W * E.d); cv.height = Math.round(E.H * E.d); D = N; V = PECUD.V; S = {}; document.body.dataset.style = "v"; ordre = [];
    if (garde) { F.forEach((f) => prep(f.e)); C && prep(C.e); sortie && prep(sortie.e); prises.forEach((p) => prep(p.e)); if (L) { [L.x, L.y] = lieu(L.a, L.k); } }
    else { ["c", "u", "c", "c", "r", "c", "u", "e"].forEach((r, i) => F.push(creer(tirer(r), (i * PI2) / NB + alea(-0.15, 0.15), i % 2 ? 0.76 : 0.54))); if ((appris.prise || 0) < 2) { demo = 1; demoT = 0; } else dis("Touche le bouillon.", 3); }
    leg = Array.from({ length: 15 }, (_, i) => ({ c: i, a: i * 2.4, q: 0.5, q0: 0.46 + 0.47 * ((i * 0.618) % 1), r: i, w: alea(-0.2, 0.2), s: alea(0.98, 1.24), p: i * 1.7 })); leg.forEach((g) => (g.q = g.q0)); fremit = Array.from({ length: E.calme ? 8 : 18 }, (_, i) => ({ t: alea(-1, 0.8), d: alea(0.9, 1.7), a: alea(0, PI2), q: Math.sqrt(alea(0.16, 0.84)), r: alea(3, 7.5) })); vap = Array.from({ length: E.calme ? 3 : 7 }, (_, i) => ({ t: i / 7, v: alea(0.13, 0.2), x: alea(-0.8, 0.8), y: alea(-0.7, 0.5), p: i }));
    PAD.style.left = `${G.px}px`; PAD.style.top = `${G.py}px`; PAD.style.setProperty("--p", `${G.p}px`); ronds = []; P = []; envol = []; sig = ""; return true;
  }
  function boucle(ts) {
    requestAnimationFrame(boucle); const brut = (ts - dernier) / 1000; dernier = ts; if (!bon || document.hidden) return; const dt = borne(brut, 0.001, 0.04);
    if (brut < 0.2) { moy = moy * 0.97 + brut * 30; lent = moy > 24 ? lent + dt : 0; if (lent > 2 && plaf > 1.3) { plaf = Math.max(1.3, Math.min(plaf, E.d) - 0.6); lent = -3; charge(1); } }
    if (!q("#essais").hidden && etat === "lutte") { dessine(); return; } /* panneau ouvert : la prise attend */
    E.t += dt; maj(dt); dessine(); bulle();
  }
  /* le geste : on additionne les virages du trajet. Le centre et la taille du rond n'ont pas d'importance ; un demi-tour sec ne compte pas */
  let pid = null, lx = 0, ly = 0, lh = null; const ici = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * E.W) / r.width, ((e.clientY - r.top) * E.H) / r.height]; };
  function trace(x, y) { const dx = x - lx, dy = y - ly; if (Math.hypot(dx, dy) < 6) return; const h = Math.atan2(dy, dx); if (lh != null) { const v = angle(h - lh); if (Math.abs(v) < 1.9) acc += v; } lh = h; lx = x; ly = y; }
  sc.addEventListener("pointerdown", (e) => { if (e.target.closest("button,#essais,#carte") || pid !== null || !bon || ouverte()) return; e.preventDefault(); pid = e.pointerId; try { sc.setPointerCapture(pid); } catch (x) {} const [x, y] = ici(e); lx = x; ly = y; lh = null; if (etat === "chasse") { const d = Math.hypot((x - G.x) / G.rx, (y - G.y) / G.ry); d < 1.02 ? lance(x, y) : dis("Touche le bouillon.", 1.8); } else tenu = true; });
  sc.addEventListener("pointermove", (e) => { if (e.pointerId !== pid) return; if (etat !== "lutte") { [lx, ly] = ici(e); return; } tenu = true; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of l.length ? l : [e]) trace(...ici(v)); });
  const lache = (e) => { if (e && e.pointerId != null && e.pointerId !== pid) return; pid = null; tenu = false; lh = null; }; for (const n of ["pointerup", "pointercancel"]) sc.addEventListener(n, lache); addEventListener("blur", () => { pid = null; tenu = false; fleche = 0; });
  addEventListener("keydown", (e) => { if (ouverte() || e.target.closest("button")) return; if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); fleche = e.key === "ArrowRight" ? 1 : -1; } else if (e.key === " " && etat === "chasse" && bon) { e.preventDefault(); lance(...lieu(alea(0, PI2), 0.68)); } }); addEventListener("keyup", (e) => { if (e.key.startsWith("Arrow")) fleche = 0; });

  /* ---------- le panneau d'essais ---------- */
  const garderR = () => ecrire("cuisine:essais", R), choix = (id, k, apres) => { const g = q(id), v = () => g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(R[k])))); g.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; R[k] = k === "defi" ? +b.dataset.v : b.dataset.v; v(); garderR(); apres && apres(); }; v(); };
  choix("#g-rar", "r"); choix("#g-defi", "defi"); choix("#g-vue", "vue", () => (vueT = alea(...VUES[R.vue])));
  const panneau = (o) => { q("#essais").hidden = !o; q("#b-essais").setAttribute("aria-expanded", String(o)); o ? q("#fermer").focus({ preventScroll: true }) : q("#b-essais").focus({ preventScroll: true }); };
  q("#b-essais").onclick = () => q("#carte").hidden && panneau(q("#essais").hidden); q("#fermer").onclick = () => panneau(0); q("#revoir").onclick = () => { panneau(0); if (etat === "chasse") { demo = 1; demoT = 0; demoMot = ""; } else dis("Après cette prise.", 2); }; q("#voir").onclick = () => { panneau(0); etat === "chasse" ? eclaircir() : dis("Après cette prise.", 2); }; addEventListener("keydown", (e) => e.key === "Escape" && !q("#essais").hidden && panneau(0));

  let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => bon && (Math.abs(sc.clientWidth - E.W) > 1 || Math.abs(sc.clientHeight - E.H) > 1) && charge(1), 160); }).observe(sc);
  q(".cumain").innerHTML = DOIGT; charge().then((ok) => { if (ok) { bon = 1; sc.classList.add("pret"); } }); requestAnimationFrame(boucle);
  return { voir: () => ({ prises, espece, etat, C, F, L, G, E, courant, doigt, clair, R, appris, vueT }), eclaircir, lance, DEFI, moyenne: () => moy };
})();
