/* Décorations accordées au fond de l'aquarium où elles sont posées (déc. 2026, style choisi : « J'adore parfait! ») : les dessins
   ne changent pas, seulement leurs couleurs et leur pied. Seulement DANS le bassin (tankHTML, ecran.js) : DECO n'est jamais modifié,
   donc Chez Zeni et les autres aquariums gardent les dessins d'origine ; boutique et inventaire : voir vue().
   Tout est fait une fois par dessin, dans le texte SVG, à la première pose : aucun filtre, aucun calque, rien à calculer à l'affichage.
   ACCORD[thème de l'eau] = { vif : force des couleurs, eau : [teinte, force] des gris et des bruns, ombre : [teinte, force],
   leve : ombres moins noires }. Teintes en degrés (OKLCH). Un aquarium sans ligne ici reste comme avant.
   pierre (facultatif) = [[teinte, force] au clair, [teinte, force] à l'ombre, clarté ajoutée] : le gris bleuté ou mauve des vieilles
   pierres devient celui des pierres du fond (marbre vert pâle de l'Atlantide) ; les bleus francs ne bougent pas.
   clair (facultatif) : tout ce qui est foncé remonte d'autant ; doux (0 à 1) : écart entre ombres et lumières réduit.
   pour (facultatif) = { id : réglages propres à cette décoration, par-dessus ceux de l'aquarium }.
   Pied : le bas fixe du dessin s'enfonce dans le vrai sable du bassin, sur le sable seulement (d2sol). */
(() => {
  if (typeof DECO === "undefined" || !window.AQD2 || !window.AQPEINT) return;
  const BOIS = { eau: [60, 0.014], ombre: [35, 0.035] }; /* le bois reste brun */
  const PIERRE = { clair: 0, leve: 0.04, pierre: [[40, 0.016], [305, 0.03], 0.015] }; /* Sakura, « Fonce un peu les pierres » : elles se détachent du sable */
  const ACCORD = {
    recif: { vif: 1.5, eau: [294, 0.047], ombre: [286, 0.075], leve: 0.075 },
    atlantide: { vif: 1.25, eau: [170, 0.015], ombre: [212, 0.036], leve: 0.06, pierre: [[155, 0.024], [205, 0.038], 0.055], pour: { amphores: { doux: 0.5, eau: [50, 0.02], ombre: [38, 0.075], pierre: null } } },
    zen: { pied: 1, vif: 1.3, eau: [20, 0.012], ombre: [318, 0.036], leve: 0.07, clair: 0.045, pierre: [[55, 0.012], [310, 0.018], 0.1],
      pour: { cairn: PIERRE, grenouille: PIERRE, pagode: PIERRE, lanterne: { clair: 0.1, vif: 1.4 }, lampions: { clair: 0.1, vif: 1.5 },
        portique: { clair: 0, leve: 0.03, pierre: null }, the: { clair: 0.03, leve: 0.04, pierre: null } } },
    lagon: { pied: 1, vif: 1.45, eau: [195, 0.02], ombre: [222, 0.055], leve: 0.075, pierre: [[190, 0.022], [215, 0.045], 0.07],
      pour: { rocher: { clair: 0.05 }, bulleur: { clair: 0.05 }, varech: { vif: 2, clair: 0.08 }, cocotier: BOIS, pirogue: BOIS, paillote: BOIS } },
  };
  const f1 = AQPEINT.O.f1;
  /* comme le bourrelet de decors-2.js, en 9 formes au lieu de 30 : ombre de contact, lumière, grains de sable (deux tracés) */
  const bourrelet = (cx, y, rx, k) => {
    const el = (dx, dy, a, b, c, op) => `<ellipse cx="${f1(cx + rx * dx)}" cy="${f1(y + dy)}" rx="${f1(rx * a)}" ry="${f1(b)}" fill="${c}" fill-opacity="${op}"/>`, G = ["", ""];
    let o = "", g = 11 + k;
    const r = () => ((g = (g * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 4; i++) o += el(0.05, -0.6, 1 - i * 0.14, 3.4 - i * 0.8, "#0e1f2c", 0.06);
    for (let i = 0; i < 3; i++) o += el(-0.06, 3.4, 1 - i * 0.26, 3.5 - i * 0.95, "#fffbe8", 0.1);
    for (let i = 0; i < 20; i++) { const a = r() * 6.283, q = Math.sqrt(r()); i > 3 && (G[i % 2] += `M${f1(cx + Math.cos(a) * rx * 0.95 * q)} ${f1(y + 2.6 + Math.sin(a) * 3.4 * q)}h.01`); }
    return `<g class="d2tas" fill="none" stroke-linecap="round" stroke-width="1.1">${o}<path d="${G[1]}" stroke="#fffbe8" stroke-opacity=".4"/><path d="${G[0]}" stroke="#3a3f3a" stroke-opacity=".22"/></g>`;
  };
  const sl = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* sRVB ↔ OKLab */
  const lab = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }),
      l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const hex = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return "#" + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => { v = Math.max(0, Math.min(1, v)); return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, "0"); }).join("");
  };
  const teinte = (A) => {
    const M = {}, v = (d, c) => [Math.cos((d * Math.PI) / 180) * c, Math.sin((d * Math.PI) / 180) * c], E = v(...A.eau), S = v(...A.ombre), P = A.pierre && [v(...A.pierre[0]), v(...A.pierre[1]), A.pierre[2]];
    return (h) => {
      h = h.toLowerCase();
      if (M[h]) return M[h];
      let [L, a, b] = lab(h);
      if (P) {
        const c = Math.hypot(a, b), q = (1 - sl(0.047, 0.066, c)) * sl(0.004, 0.014, c) * sl(0.1, 0.55, Math.cos(Math.atan2(b, a) - 4.71)) * sl(0.26, 0.38, L) * (1 - sl(0.88, 0.95, L)), z = sl(0.45, 0.75, L);
        a += (P[1][0] + (P[0][0] - P[1][0]) * z - a) * q * 0.9; b += (P[1][1] + (P[0][1] - P[1][1]) * z - b) * q * 0.9; L += P[2] * q;
      }
      if (A.doux) L += Math.max(0, 0.62 - L) * A.doux * sl(0.16, 0.32, L);
      if (A.clair) L += A.clair * sl(0.12, 0.3, L) * (1 - sl(0.7, 0.92, L));
      const c = Math.hypot(a, b), chaud = Math.max(0, Math.cos(Math.atan2(b, a) - 1.45)), gris = (1 - sl(0.016, 0.055, c)) * (1 - 0.8 * chaud * sl(0.012, 0.03, c)) * (1 - 0.65 * sl(0.76, 0.88, L)), noir = 1 - sl(0.2, 0.3, L), blanc = sl(0.9, 0.97, L), o = (1 - sl(0.4, 0.66, L)) * (1 - 0.55 * noir), k = (1 - blanc) * (1 - 0.6 * noir);
      /* même teinte, plus franche ; les couleurs déjà vives bougent peu */
      const g = 1 + (A.vif - 1) * (1 - sl(0.09, 0.17, c)) * k;
      a = a * g + E[0] * gris * k; b = b * g + E[1] * gris * k;
      /* ombres : vers la teinte des ombres du fond, et un peu moins noires */
      const p = o * (0.3 + 0.22 * gris); a += (S[0] - a) * p; b += (S[1] - b) * p;
      L += A.leve * o + 0.022 * gris * k;
      return (M[h] = hex([L, a, b]));
    };
  };
  /* Pied : chaque forme qui descend sous la ligne de sable (ondulée) est coupée, une par une. Jamais sur un groupe : un groupe
     découpé qui contient une animation demande au téléphone un calque de masque de plus (mesuré : −30 % d'images par seconde avec
     60 décorations). Bas d'une forme : lu dans ses coordonnées ; dans le doute (commandes relatives), on coupe. */
  /* pied: 1 dans ACCORD : ne coupe pas non plus dans une partie qui bouge au toucher (dpt-) : aucun calque de plus à ce moment */
  const bas = (n, t) => {
    const v = (k) => +((new RegExp(" " + k + '="(-?[\\d.]+)"').exec(t) || [])[1] || 0), e = v("stroke-width") / 2;
    if (n === "circle") return v("cy") + v("r") + e;
    if (n === "ellipse") return v("cy") + v("ry") + e;
    if (n === "rect") return v("y") + v("height") + e;
    const d = (/ d="([^"]*)"/.exec(t) || [])[1] || "";
    if (/[a-yAHV]/.test(d)) return 1e9;
    return e + Math.max(...(d.match(/-?\d*\.?\d+/g) || [0]).filter((_, i) => i % 2).map(Number));
  };
  /* socle (roche, neige) dessiné plus bas que l'ombre : la ligne de sable descend d'autant, pour garder le dessin entier */
  const SOCLE = { chateauN: 1.4, mosaique: 9.3, amphores: 6, ruines: 4.6, fusee: 3.7, tournelunes: 3.4, igloo: 2.3, fougerelune: 2.3, sucre: 2.1, sapin: 1.9, glace: 1.7, toboggan: 1.6 };
  const pied = (id, s, vb, doux) => {
    const net = id === "pontonpeche"; /* pilotis entiers, sable seulement : coupés, ils divisaient par deux la vitesse d'un bassin rempli */
    if (/d2enf|d2tas/.test(s)) return s; /* déjà posé dans le sable */
    const m = /^<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)"[^>]*fill-opacity="\.04"/.exec(s);
    if (!m) return s; /* suspendu ou flottant : pas d'ombre au sol, donc pas de pied */
    const [x, y, w] = vb, cx = +m[1], rx = +m[3], h = Math.min(3.2, 0.5 + rx * 0.055), Y = +m[2] + 0.7 - h + (SOCLE[id] || 0);
    let d = `M${f1(x - w)} ${f1(y - vb[3])}`;
    for (let i = 0; i <= 28; i++) { const X = x - w * 0.1 + (w * 1.2 * i) / 28; d += `L${f1(X)} ${f1(Y + 1.1 * Math.sin(X * 0.13 + cx) + 0.6 * Math.sin(X * 0.33 + cx * 2))}`; }
    d += `L${f1(x + 2 * w)} ${f1(y - vb[3])}Z`;
    /* l'ombre au sol du début reste entière ; une forme déplacée par un attribut transform n'est pas coupée (autre repère) */
    const k = /^(<ellipse[^>]*fill="#(0e1f2c|06111b)"[^>]*(\/>|><\/ellipse>))+/.exec(s)[0].length, pile = [];
    let def = 0;
    const o = s.slice(k).replace(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g, (t, f, n, r, z) => {
      const dd = /^(defs|clipPath|mask|symbol|pattern)$/.test(n), tr = / transform="/.test(r);
      if (f) return (pile.pop(), dd && def--, t);
      const c = !net && !def && !tr && !pile.includes(1) && /^(path|circle|ellipse|rect)$/.test(n) && !/clip-path/.test(r) && bas(n, r) > Y - 1.8;
      z || (pile.push(tr || (doux && / class="dpt-/.test(r)) ? 1 : 0), dd && def++);
      return c ? `<${n} clip-path="url(#acf${id})"${r}${z}>` : t;
    });
    return `<defs><clipPath id="acf${id}"><path d="${d}"/></clipPath></defs>` + s.slice(0, k) + o + bourrelet(cx, Y + 0.7, rx * 0.95, Math.round(cx));
  };
  const css = document.createElement("style");
  css.textContent = '.dc:not(.d2sol) [clip-path*="#acf"]{clip-path:none}.tank{--nj:calc(var(--sun,1)*100%)}';
  document.head.appendChild(css);
  /* dessins refaits pour un aquarium : NEUF[thème][id] = () => SVG, déjà aux couleurs du fond (pierres-atlantide.js) */
  const NEUF = {};
  const T = {}, MEM = new Map();
  const couleurs = (s, w, id) => {
    const A = ACCORD[w], q = A && A.pour && A.pour[id], k = q ? w + id : w;
    return A ? s.replace(/#[0-9a-f]{6}\b/gi, T[k] || (T[k] = teinte(q ? Object.assign({}, A, q) : A))) : s;
  };
  /* dessin de jour a, mêmes formes de nuit b : chaque couleur se mêle à celle de nuit selon --nj (100 % hors du bassin) */
  const RE = /(stop-color|fill|stroke)="(#[0-9a-f]{6})"/g;
  const fondre = (a, b) => { const N = [...b.matchAll(RE)]; let i = 0; return a.replace(RE, (t, p, c) => { const n = N[i++][2]; return n === c ? t : `${t} style="${p}:color-mix(in srgb,${c} var(--nj,100%),${n})"`; }); };
  /* t : décoration (dget), w : eau du bassin (e.w) → son dessin, accordé. Les identifiants internes (dégradés, masques) prennent un
     suffixe : la boutique ouverte par-dessus le bassin garde les siens. */
  const svg = (t, w) => {
    if (!ACCORD[w] || !t.svg) return t.svg;
    const id = t.base || t.id, k = w + ":" + id, m = MEM.get(k);
    if (m && m[0] === t.svg) return m[1];
    let s = t.svg;
    const A = ACCORD[w];
    try {
      const neuf = NEUF[w] && NEUF[w][id];
      s = pied(neuf ? id + "N" : id, neuf ? neuf() : s, (t.vb || "0 0 100 100").split(" ").map(Number), A.pied);
      const I = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]));
      s = s.replace(/(\sid="|url\(#|href="#)([^")]+)/g, (a, d, i) => (I.has(i) ? d + i + "-ac" : a));
      neuf || (s = couleurs(s, w, id));
    } catch (x) {
      s = t.svg;
      console.warn("accord", id, x);
    }
    MEM.set(k, [t.svg, s]);
    return s;
  };
  /* boutique et inventaire, ouverts par-dessus un bassin : le dessin accordé à CE bassin (ou refait : NEUF), sinon celui d'origine.
     L'image montrée est donc celle qui sera posée. Pas de suffixe : le bassin garde ses identifiants -ac. */
  const VU = new Map();
  const vue = (t) => {
    const k = document.querySelector("#tank[data-w]"), w = k && k.dataset.w, id = t.base || t.id, q = w + ":" + id, m = VU.get(q);
    if (!ACCORD[w] || !t.svg) return t.svg;
    if (m && m[0] === t.svg) return m[1];
    const f = NEUF[w] && NEUF[w][id], s = f ? f() : couleurs(t.svg, w, id);
    VU.set(q, [t.svg, s]);
    return s;
  };
  /* morceau changé au toucher (pieuvre du repaire, voisins de l'immeuble…) : couleurs du bassin où est l'élément ; boutique : rien */
  const ici = (el, s) => {
    const t = el && el.closest(".tank[data-w]"), d = t && ACCORD[t.dataset.w] && el.closest(".dc");
    return d ? couleurs(s, t.dataset.w, d.dataset.id.split("#")[0]).replace(/(url\(#|href="#)([^")]+)/g, (a, q, i) => (d.querySelector("#" + CSS.escape(i + "-ac")) ? q + i + "-ac" : a)) : s;
  };
  window.AQACCORD = { ACCORD, NEUF, svg, vue, ici, couleurs, fondre };
})();
