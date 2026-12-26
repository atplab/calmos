/* Deuxième décor de chaque niveau (demandé, déc. 2026 : « 50 nouvelles décorations », maquettes validées dans
   calmos/maquettes-50-decos). Outils communs, application et réactions au toucher ; les dessins sont dans un fichier par
   monde (decors-2-lagon.js…) : AQD2.F[id] = { w, ar, vb, k, x, b } (taille, cadrage, place de départ) et AQD2.N[id] = () => svg.
   Noms, niveaux et prix : DN2 et NOUV de niveaux-xp.js. Harmonie : themes.js. Textes : fiches-decors.js.
   Classes : dpr-* repos (coupé en mode calme), dpt-* toucher (.dtap), d2nuit = lumière allumée le soir ou au toucher.
   AQD2.toucher(id, el) est appelé par act.aqdc et par la fiche d'achat ; il renvoie true s'il a joué son propre son. */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, ombre } = AQPEINT,
    { TAU, rng, f1, path, ell, G } = AQPEINT.O;
  /* points le long d'un tracé SVG (formes courbes en polygones, pour l'ombrage en aplats) */
  /* M L H V Q C Z absolus : coins exacts, courbes échantillonnées (n points au total environ) */
  const pts = (d, n = 60) => {
    const K = d.match(/[MLHVQTCZ]|-?\d*\.?\d+(?:e-?\d+)?/g), P = [], nc = (d.match(/[QTC]/g) || []).length || 1, m = Math.max(5, Math.min(16, Math.round((n * 0.8) / nc)));
    let i = 0, c = "", x = 0, y = 0, rx = 0, ry = 0; const v = () => +K[i++], add = (a, b) => { x = a; y = b; P.push([a, b]); };
    while (i < K.length) { if (/[A-Z]/.test(K[i])) c = K[i++]; if (c === "Z") break;
      if (c === "M" || c === "L") { add(v(), v()); } else if (c === "H") add(v(), y); else if (c === "V") add(x, v());
      else { const a = [x, y], q2 = c === "Q" || c === "T", q = c === "Q" ? [v(), v(), v(), v()] : c === "T" ? [2 * x - rx, 2 * y - ry, v(), v()] : [v(), v(), v(), v(), v(), v()]; for (let k = 1; k <= m; k++) { const t = k / m, u = 1 - t; q2 ? add(u * u * a[0] + 2 * u * t * q[0] + t * t * q[2], u * u * a[1] + 2 * u * t * q[1] + t * t * q[3]) : add(u ** 3 * a[0] + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t ** 3 * q[4], u ** 3 * a[1] + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t ** 3 * q[5]); } q2 && ((rx = q[0]), (ry = q[1])); } }
    return P;
  };
  /* halo très doux (couches qui s'estompent, jamais de rayon en triangle) */
  const halo = (x, y, rx, ry, c, o = 0.035, n = 9) => { let s = ""; for (let i = 0; i < n; i++) { const k = 1 - i / n; s += `<ellipse cx="${x}" cy="${y}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="${c}" fill-opacity="${o}"/>`; } return s; };
  const li = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bille = (x, y, r, t, ho = 0.7) => ombre(ell(x, y, r, r, 0, 20), t, { ho }) + `<circle cx="${f1(x - r * 0.38)}" cy="${f1(y - r * 0.4)}" r="${f1(r * 0.22)}" fill="#fff" fill-opacity=".6"/>`;
  const lueur = (x, y, r, c, o = 0.12) => [1, 0.72, 0.48].map((k) => `<circle cx="${x}" cy="${y}" r="${f1(r * k)}" fill="${c}" fill-opacity="${o}"/>`).join("");
  const herbe = (x, y, h, t, n = 4) => { let o = ""; for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 1.7; o += path([[x + d - 0.9, y + 1], [x + d * 2 + (i % 2 ? 0.8 : -0.8), y - h * (0.65 + 0.35 * ((i * 7) % 3) / 2)], [x + d + 0.9, y + 1]], i % 2 ? t.h : t.b); } return `<g class="d2tas">${G("dpr-sw2", x, y, o, `animation-duration:${f1(3 + (x % 5) * 0.2)}s`)}</g>`; };
  const VERT = () => ton("#6aa06a"), BOIS = () => ton("#9c6c48"), LAITON = () => ton("#d8a94e", -0.08), CREME = () => ton("#efe3cc", -0.1);
  const seg = (x0, y0, x1, y1, w0, w1) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; return [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]]; };

  /* petit poisson peint, tourné vers la droite */
  const poisson = (x, y, s, c, c2) => {
    const t = ton(c, -0.12), t2 = ton(c2 || c, -0.05), m = (P) => P.map(([a, b]) => [x + a * s, y + b * s]);
    return path(m(pts("M-7 0L-13 -5Q-11.5 0 -13 5Z", 16)), t2.m) + path(m(pts("M-3 -4Q1 -9 5 -4Z", 14)), t2.b) + ombre(m(pts("M9 0C6 -6 -3 -6.5 -8 0C-3 6.5 6 6 9 0Z", 34)), t, { ho: 0.6 }) + path(m(pts("M-1 1Q-5 3 -4 6Q0 5 1 2Z", 12)), t2.h, 0.8) +
      `<circle cx="${f1(x + 5 * s)}" cy="${f1(y - 1.2 * s)}" r="${f1(1.5 * s)}" fill="#fff"/><circle cx="${f1(x + 5.4 * s)}" cy="${f1(y - 1.1 * s)}" r="${f1(0.9 * s)}" fill="#1b2633"/>`;
  };
  /* crevette debout (serveuse ou cliente), sens = 1 vers la droite */
  const crevette = (x, y, s, sens, c = "#ec9a82") => {
    const t = ton(c, -0.14), m = (P) => P.map(([a, b]) => [x + a * s * sens, y + b * s]);
    const L = (d, w, col, o) => { const P = m(pts(d, 14)); return li("M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L"), col, w, o); };
    let an = "";
    for (let k = 0; k < 4; k++) { const a = -0.2 + k * 0.52, X = -4.6 + Math.sin(a) * 1.4 + k * 0.3, Y = -8 + k * 3.2; an += L(`M${X} ${Y}Q${X + 3} ${Y + 1.4} ${X + 6 - k * 0.5} ${Y + 0.4}`, 0.5 * s, t.m, 0.7); }
    return (
      L("M3 -15Q8 -24 15 -23", 0.45 * s, t.m) + L("M3 -15Q5 -25 10 -28", 0.45 * s, t.m) +
      path(m(pts("M-3 4Q-7 7 -8 11Q-3 10 0 6Z", 16)), t.m) +
      ombre(m(pts("M5 -13C3 -18 -4 -17 -5.5 -11C-7 -5 -5.5 2 -2 6C0 7 2 5 1 2C-0.5 -2 0 -6 4 -9Q7 -11 5 -13Z", 46)), t, { ho: 0.6 }) + an +
      L("M1 -7Q5 -4 7 -7", 1 * s, t.b) + L("M0 -3Q4 0 6 -2", 0.8 * s, t.m) +
      `<circle cx="${f1(x + 2.6 * s * sens)}" cy="${f1(y - 13 * s)}" r="${f1(1.25 * s)}" fill="#1b2633"/><circle cx="${f1(x + 2.2 * s * sens)}" cy="${f1(y - 13.5 * s)}" r="${f1(0.42 * s)}" fill="#fff"/>`
    );
  };

  /* Objet posé DANS le sable (demandé, v2034 : « que le sable soit intégré au sol ») : pas de sable dessiné. Le bas de
     l'objet s'efface sous une ligne ondulée aux bords doux, et c'est le vrai sable du bassin (couleur, rides, lumière de
     chaque aquarium) qu'on voit à la place. Seulement sur le sable (classe d2sol, ecran.js) ; ailleurs l'objet est entier. */
  const enfouir = (id, x0, x1, y, inner, k = 0) => {
    const W = x1 - x0,
      on = (d) => {
        let p = `M${f1(x0)} -40`;
        for (let i = 0; i <= 24; i++) {
          const x = x0 + (W * i) / 24;
          p += `L${f1(x)} ${f1(y + d + 1.5 * Math.sin(x * 0.11 + k) + 0.7 * Math.sin(x * 0.29 + k * 2))}`;
        }
        return p + `L${f1(x1)} -40Z`;
      };
    return (
      `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="${x0}" y="-40" width="${W}" height="${f1(y + 60)}">` +
      [2.4, 1.6, 0.8, 0, -0.8, -1.6].map((d, i) => `<path d="${on(d)}" fill="#fff" fill-opacity="${[0.16, 0.2, 0.26, 0.36, 0.55, 1][i]}"/>`).join("") +
      `</mask></defs><g class="d2enf" mask="url(#${id})">${inner}</g>`
    );
  };
  /* petit bourrelet au pied de l'objet : ombre de contact puis lumière, transparentes, sans bord net (toutes couleurs de sable) */
  const bourrelet = (cx, y, rx, k = 0) => {
    let o = "";
    for (let i = 0; i < 7; i++) o += `<ellipse cx="${f1(cx + rx * 0.05)}" cy="${f1(y - 0.6)}" rx="${f1(rx * (1 - i * 0.07))}" ry="${f1(3.4 - i * 0.4)}" fill="#0e1f2c" fill-opacity=".035"/>`;
    for (let i = 0; i < 7; i++) o += `<ellipse cx="${f1(cx - rx * 0.06)}" cy="${f1(y + 3.4)}" rx="${f1(rx * (1.02 - i * 0.12))}" ry="${f1(3.6 - i * 0.42)}" fill="#fffbe8" fill-opacity=".045"/>`;
    const r = rng(11 + k);
    for (let i = 0; i < 16; i++) {
      const a = r() * TAU,
        q = Math.sqrt(r());
      o += `<circle cx="${f1(cx + Math.cos(a) * rx * 0.95 * q)}" cy="${f1(y + 2.6 + Math.sin(a) * 3.4 * q)}" r="${f1(0.4 + r() * 0.35)}" fill="${i % 2 ? "#fffbe8" : "#3a3f3a"}" fill-opacity="${i % 2 ? 0.4 : 0.22}"/>`;
    }
    return `<g class="d2tas">${o}</g>`;
  };
  /* seulement sur le sable : ombre portée, herbes */
  const surSable = (s) => `<g class="d2tas">${s}</g>`;

  const F = {},
    N = {},
    TOUCHER = {};

  /* ---------- application : le dessin remplace le provisoire de niveaux-xp.js ---------- */
  const appliquer = () =>
    Object.keys(N).forEach((id) => {
      const d = !AQPEINT.fait[id] && DECO.find((x) => x.id === id);
      if (!d) return;
      try {
        d.svg = N[id]();
        Object.assign(d, F[id] || {});
        d.peint = 1;
        delete d.prov;
        AQPEINT.fait[id] = 1;
      } catch (x) {
        console.warn("décor 2", id, x);
      }
    });

  /* ---------- sons ---------- */
  const son = () => typeof AC !== "undefined" && AC && typeof mg !== "undefined" && mg && prefs().sfx;
  /* note de marimba : fondamentale + 4e harmonique très courte */
  const note = (f, dl = 0, v = 0.16) => {
    if (!son()) return;
    const t = AC.currentTime + dl;
    [[f, v, 0.55], [f * 4, v * 0.28, 0.12]].forEach(([q, a, d]) => {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = "sine";
      o.frequency.value = q;
      g.gain.setValueAtTime(1e-4, t);
      g.gain.linearRampToValueAtTime(a, t + 0.006);
      g.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(g);
      g.connect(mg);
      o.start(t);
      o.stop(t + d + 0.03);
    });
  };
  /* son qui glisse de f0 à f1 (couinement, souffle) */
  const glisse = (f0, f1b, d, dl = 0, v = 0.09, type = "triangle") => {
    if (!son()) return;
    const t = AC.currentTime + dl,
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1b, t + d);
    g.gain.setValueAtTime(1e-4, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(g);
    g.connect(mg);
    o.start(t);
    o.stop(t + d + 0.03);
  };

  /* ---------- où le doigt a touché, dans le repère du dessin ---------- */
  let D0 = null;
  document.addEventListener("pointerdown", (e) => (D0 = { x: e.clientX, y: e.clientY, t: Date.now() }), true);
  const ici = (el) => {
    if (!D0 || Date.now() - D0.t > 900 || !el.getScreenCTM) return null;
    const m = el.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(D0.x, D0.y).matrixTransform(m.inverse());
    return isFinite(p.x) && isFinite(p.y) ? p : null;
  };
  const toucher = (id, el) => {
    const f = TOUCHER[String(id).split("#")[0]];
    try {
      return !!(f && el && f(el, ici(el)));
    } catch (x) {
      return !1;
    }
  };

  /* morceau de dessin changé au toucher : aux couleurs de l'aquarium où il est posé (accord-fonds.js) */
  const ici_ = (el, html) => (window.AQACCORD ? AQACCORD.ici(el, html) : html);

  window.AQD2 = { ici: ici_, F, N, TOUCHER, appliquer, toucher, son: { note, glisse }, H: { enfouir, bourrelet, surSable, pts, halo, li, bille, lueur, herbe, seg, poisson, crevette, VERT, BOIS, LAITON, CREME } };
})();
