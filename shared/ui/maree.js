/* La marée : la fenêtre Pause de tous les jeux (choix de Naka, 24 déc. 2026, « La vague et la marée »). L'eau du récif monte
   sur la partie, le poisson-clown dort dessus ; boutons pleins : corail pour Reprendre, nacre (bleu nuit la nuit) pour les autres.
   MAR.ouvrir({ sous, piece: { nom, pct, texte }, extra, b: [[texte, fn, icône], …] }) : le premier bouton est Reprendre.
   Un bouton touché : l'eau redescend, puis fn() ; le jeu ne repart donc qu'une fois visible.
   MAR.fermer(fn) fait redescendre l'eau ; MAR.retirer() l'enlève tout de suite.
   Tous les mouvements sont joués par le navigateur (maree.css : transform et opacity). Mode calme : rien ne bouge.
   Les dessins viennent de l'app : poisson-clown (fishSVG), coraux et algues (DECO), rapprochés de la couleur de l'eau. */
const MAR = (() => {
  const P = 384, // les vagues se répètent tous les 384 px
    LIGNE = 66; // place au-dessus du niveau moyen de l'eau
  const n1 = (x) => +x.toFixed(1);
  const long = (c) => (c.length === 4 ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c),
    rvb = (c) => [1, 3, 5].map((i) => parseInt(long(c).slice(i, i + 2), 16)),
    mel = (a, b, k) => {
      const y = rvb(b);
      return (
        "#" +
        rvb(a)
          .map((x, i) => Math.round(x * k + y[i] * (1 - k)).toString(16).padStart(2, "0"))
          .join("")
      );
    },
    teinter = (s, c, k) => s.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (m) => mel(m, c, k));
  let nu = 0;
  /* identifiants propres à chaque dessin */
  const seul = (s) => {
    const u = "mar" + ++nu;
    for (const i of new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])))
      s = s.split(`id="${i}"`).join(`id="${u}${i}"`).split(`url(#${i})`).join(`url(#${u}${i})`).split(`href="#${i}"`).join(`href="#${u}${i}"`);
    return s;
  };
  let gr = 5;
  const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647;

  /* ---------- couleurs : jour (d) et nuit (n) ---------- */
  /* prettier-ignore */
  const C = {
    d: { l1: ["#dff7f7", "#9fdfe7"], l2: ["#bdeef0", "#6cc9d8"], l3: [["#b5eef0", 0.42], ["#6fd0dc", 0.58], ["#43b4ca", 0.84], ["#2f9fb9", 1]], bl: "#ffffff", om: "#a9e4ea", fond1: "#17708f", fond2: "#0e5575", ray: ["#fff", 0.26], kelp: ["#1f8a80", "#1a7872", "#2b9f8f", "#8fdcc6", "#125f5c"], alg: "#13688a", tk: 0.62, banc: ["#d6f6f4", 0.5], z: "#0b4f70",
      b: { a: "#ffffff", b: "#dbeaf2", e: "#8fb8ca", l: "#ffffff" } },
    n: { l1: ["#5b9fe2", "#2f74c8"], l2: ["#3f86d8", "#1d5cb2"], l3: [["#86c0f4", 0.42], ["#3a80d6", 0.6], ["#1f5fb8", 0.86], ["#184fa3", 1]], bl: "#e4f4ff", om: "#6aa9e6", fond1: "#0b2f70", fond2: "#071f52", ray: ["#cfe6ff", 0.15], kelp: ["#0f5c78", "#0c4e69", "#13708a", "#5fd0dc", "#083b54"], alg: "#0a2d6e", tk: 0.5, banc: ["#8fd0f5", 0.4], z: "#0a2a66",
      b: { a: "#24608f", b: "#123a63", e: "#04162a", l: "#8fc4ea" } },
  };

  /* ---------- la houle : crêtes pointues, creux larges (vagues de Gerstner) ---------- */
  const houle = (L) => (t) => {
    let x = t,
      y = 0;
    for (const [A, m, f, Q] of L) {
      const k = (2 * Math.PI * m) / P;
      x -= Q * A * Math.sin(k * t + f);
      y -= A * Math.cos(k * t + f);
    }
    return [x, y];
  };
  /* prettier-ignore */
  const HL = { 1: houle([[9, 1, 2.2, 1], [6, 2, 0.4, 1], [1.6, 5, 1, 1]]), 2: houle([[10, 1, 4.6, 1], [7, 3, 2, 1], [1.8, 7, 0, 1]]), 3: houle([[15, 1, 0.75, 1], [7.5, 2, 3.3, 1.1], [3.4, 5, 1.2, 1.1], [1.2, 11, 2, 1]]) };
  const trace = (h, y0, dy = 0, a = -96, b = 2 * P) => {
    let s = "";
    for (let t = a; t <= b; t += 6) {
      const [x, y] = h(t);
      s += (s ? "L" : "M") + n1(x) + " " + n1(y0 + y + dy);
    }
    return s;
  };
  /* reflets en pointillés : une ligne par période, pour que le motif se raccorde */
  const pointilles = (h, y0, dy, suite) =>
    [-P, 0, P].map((k) => `<path d="${trace(h, y0, dy, k, k + P)}" ${suite}/>`).join("");
  /* écume : amas de mousse, plus épais sur les crêtes */
  const ecume = (h, y0, g, c) => {
    gr = 40 + g * 7;
    let o = "",
      b = "",
      d = "",
      e = "";
    const un = [];
    for (let t = 0; t < P; t += 4.4) {
      const [x, y] = h(t),
        [, y2] = h(t + 7),
        haut = Math.max(0, Math.min(1, (5 - y) / 22 + (y2 > y ? 0.12 : -0.06)));
      un.push([x + 4 * (al() - 0.5), y0 + y, (1.2 + 7.4 * haut * (0.3 + 0.7 * al())) * g, al(), haut]);
    }
    for (const dx of [-P, 0, P])
      for (const [x, y, r, k, u] of un) {
        const X = x + dx;
        if (X < -30 || X > P + 30) continue;
        if (u > 0.16) {
          o += `<circle cx="${n1(X + 2)}" cy="${n1(y + r * 0.55 + 3.2 * g)}" r="${n1(r * 1.08)}"/>`;
          b += `<circle cx="${n1(X)}" cy="${n1(y + r * 0.25)}" r="${n1(r)}"/>`;
        }
        if (u > 0.42 && k > 0.66) d += `<circle cx="${n1(X - 8 + 16 * k)}" cy="${n1(y - r - 7 * k * g)}" r="${n1((0.7 + 3 * (k - 0.5)) * g)}"/>`;
        const z = y + (15 + 34 * (k - 0.5)) * g;
        if (k > 0.52 && z < y0 + 42) e += `<ellipse cx="${n1(X + 4 * k)}" cy="${n1(z)}" rx="${n1((3 + 9 * (1 - k)) * g)}" ry="${n1((0.9 + 1.5 * (1 - k)) * g)}"/>`;
      }
    return `<g fill="${c.om}">${o}</g><g fill="#fff" opacity="${c.de}">${e}</g><path d="${trace(h, y0, 1.2)}" fill="none" stroke="${c.bl}" stroke-width="${n1(3.2 * g)}" stroke-linejoin="round"/><g fill="${c.bl}">${b}${d}</g>`;
  };
  /* le dessin d'une vague (des centaines de ronds d'écume) coûte cher à peindre : on en fait une image une seule fois,
     sinon le téléphone le repeint pendant que l'eau monte et le mouvement saccade */
  const IMG = new Map();
  const image = (u, w, h) => {
    if (IMG.has(u)) return IMG.get(u) || u;
    IMG.set(u, "");
    const i = new Image();
    i.onload = () => {
      const k = Math.min(2, window.devicePixelRatio || 1),
        t = document.createElement("canvas");
      t.width = Math.round(w * k);
      t.height = Math.round(h * k);
      t.getContext("2d").drawImage(i, 0, 0, t.width, t.height);
      t.toBlob((b) => {
        if (!b) return;
        const v = URL.createObjectURL(b),
          d = new Image();
        d.src = v;
        d.decode().then(() => IMG.set(u, v), () => {});
      });
    };
    i.src = u;
    return u;
  };
  /* une bande de vague : une image de 384 px qui se répète, peinte une fois puis seulement déplacée */
  const bande = (k, c, H, o = {}) => {
    const h = o.h || HL[k],
      y0 = o.y0 || LIGNE,
      g = o.g || (k === 3 ? 1 : k === 2 ? 0.62 : 0.42),
      f = c["l" + k],
      gd =
        k === 3
          ? f.map(([q, o], i) => `<stop offset="${[0, 0.36, 0.68, 0.88][i]}" stop-color="${q}" stop-opacity="${o}"/>`).join("")
          : `<stop offset="0" stop-color="${f[0]}" stop-opacity="${k === 2 ? 0.8 : 0.62}"/><stop offset="1" stop-color="${f[1]}" stop-opacity="${k === 2 ? 0.92 : 0.8}"/>`,
      peau =
        k === 3
          ? `<path d="${trace(h, y0, 12)}" fill="none" stroke="#e9fffb" stroke-width="11" opacity=".22" stroke-linejoin="round"/>` +
            pointilles(h, y0, 31, 'fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="42 22 16 34 70 30 9 25" stroke-linecap="round" opacity=".34"') +
            pointilles(h, y0, 43, 'fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="24 44 60 40 12 28" stroke-linecap="round" opacity=".22"')
          : "",
      s = `<svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${H}" viewBox="0 0 ${P} ${H}"><defs><linearGradient id="g" x1="0" y1="${y0 - 18}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse">${gd}</linearGradient></defs><path d="${trace(h, y0)}V${H}H-120Z" fill="url(#g)"/>${peau}${ecume(h, y0, g, { bl: c.bl, om: k === 3 ? c.om : mel(c.om, f[1], 0.6), de: k === 3 ? 0.5 : 0.28 })}</svg>`;
    const u = image("data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27"), P, H);
    return `<div class="mar-o o${k}" style="height:${H}px;background-size:${P}px ${H}px;background-image:url(&quot;${u}&quot;)"></div>`;
  };
  /* l'eau des autres fenêtres (fenetres-maree.js) : une houle plus basse, ou presque plate, et une eau vite foncée pour que
     les titres se lisent près de la surface. Le haut du dessin est 50 px au-dessus du niveau moyen. */
  /* prettier-ignore */
  const H2 = { douce: houle([[8, 1, 0.75, 1], [4, 2, 3.3, 1.1], [1.8, 5, 1.2, 1.1]]), plate: houle([[2.6, 1, 0.75, 1], [1.3, 2, 3.3, 1]]) };
  /* prettier-ignore */
  const eauFen = (n) => (n ? C.n : { ...C.d, l3: [["#b5eef0", 0.42], ["#3aa6bd", 0.8], ["#17708f", 0.97], ["#146788", 1]] });
  /* la crête seule, une adresse d'image : les panneaux dessinés en CSS (fenetres-eau.css) ont la même vague */
  const crete = (n) => /url\(&quot;(.*?)&quot;\)/.exec(bande(3, eauFen(n), 112, { h: H2.douce, y0: 50, g: 0.72 }))[1];
  const mer = (o = {}) => {
    const c = eauFen(document.body.dataset.tx === "n"),
      h = o.plate ? H2.plate : H2.douce;
    return (
      bande(2, c, 110, { h, y0: 50, g: o.plate ? 0.3 : 0.5 }) +
      '<div class="fen-c"></div>' +
      bande(3, c, 112, { h, y0: 50, g: o.plate ? 0.34 : 0.72 }) +
      (o.rayons === !1 ? "" : rayons(c)) +
      (o.fond ? fond(c) : "") +
      (o.varech ? varech(c, 1) + varech(c, 0) : "")
    );
  };
  const decorFond = () => fond(C[document.body.dataset.tx === "n" ? "n" : "d"]),
    decorRayons = () => rayons(C[document.body.dataset.tx === "n" ? "n" : "d"]);

  /* ---------- le poisson-clown de l'app, endormi ---------- */
  const dormeur = () => {
    let s = fishSVG(FISH.find((f) => f.id === "clown"));
    const fin = '<circle cx="71.45" cy="22.72" r="0.37" fill="#fff" opacity=".7"/>',
      i = s.indexOf('<circle cx="72.64" cy="21.36" r="4.4"'),
      j = s.indexOf(fin) + fin.length;
    if (i > 0 && j > i)
      s =
        s.slice(0, i) +
        '<circle cx="72.6" cy="21.4" r="4.5" fill="#f9822a"/><path d="M68.6 18.9Q72.6 15.8 76.6 18.7" stroke="#d95f0a" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".7"/><path d="M68.9 21.7Q72.6 25.4 76.3 21.7" stroke="#14100c" stroke-width="1.25" fill="none" stroke-linecap="round"/><path d="M69.7 23.3L68.7 24.5M72.6 24.2V25.7M75.5 23.3L76.5 24.5" stroke="#14100c" stroke-width=".8" stroke-linecap="round"/><path d="M75.8 29.6Q77.3 31 79 29.5" stroke="#14100c" stroke-width=".95" fill="none" stroke-linecap="round"/>' +
        s.slice(j);
    return seul(s)
      .replace(/<svg\b[^>]*>/, '<svg viewBox="0 -8 84 64" width="134" height="102"><g transform="translate(84 0) scale(-1 1)">')
      .replace(/<\/svg>$/, "</g></svg>");
  };

  /* ---------- le fond : buttes, coraux, varech, rayons ---------- */
  const deco = (id, style, w, c, k) => {
    const d = DECO.find((e) => e.id === id);
    if (!d) return "";
    const s = teinter(String(d.svg).replace(/<ellipse[^>]*cy="[789]\d[^>]*fill="#0e1f2c"[^>]*(\/>|><\/ellipse>)/g, ""), c, k);
    return `<svg class="mar-d" style="${style};width:${w}px;height:${w}px" viewBox="${d.vb || "0 0 100 100"}" preserveAspectRatio="xMidYMax meet">${seul(s)}</svg>`;
  };
  const butte = (d, f) => `<svg class="mar-b" viewBox="0 0 384 176" preserveAspectRatio="none"><path d="${d}" fill="${f}"/></svg>`;
  const fond = (c) =>
    butte("M0 124C46 94 88 136 150 142S250 142 292 124S352 88 384 110V176H0Z", c.fond1) +
    deco("corail", "right:10px;bottom:44px", 78, c.alg, c.tk + 0.1) +
    deco("patate", "left:-20px;bottom:34px", 92, c.alg, c.tk) +
    butte("M0 150C70 132 110 164 190 160S320 132 384 146V176H0Z", c.fond2) +
    deco("algues", "right:60px;bottom:12px", 62, c.alg, c.tk + 0.1) +
    deco("oursins", "left:40px;bottom:12px", 44, c.alg, c.tk + 0.1);
  const tige = (x0, h, pli, c, k, dir) => {
    const H = 260,
      X = (y) => x0 + pli * Math.sin(y / 46 + x0 / 30) + dir * (y / h) ** 2 * 12;
    let t = "",
      f = "",
      i = 0;
    for (let y = 0; y <= h; y += 10) t += (y ? "L" : "M") + n1(X(y)) + " " + n1(H - y);
    for (let y = 12; y < h; y += 15 * k) {
      const s = i++ % 2 ? 1 : -1,
        a = -44 - 12 * Math.sin(y / 30);
      f += `<use href="#f" transform="translate(${n1(X(y))} ${n1(H - y)}) scale(${s} 1) rotate(${Math.round(a)}) scale(${((0.62 + 0.1 * Math.sin(y / 20)) * k * (y > h - 34 ? 0.72 : 1)).toFixed(2)})" fill="${c[i % 3]}"/>`;
    }
    return `<path d="${t}" fill="none" stroke="${c[4]}" stroke-width="${n1(3 * k)}" stroke-linecap="round" stroke-linejoin="round"/>${f}`;
  };
  const varech = (c, g) =>
    `<svg class="mar-k ${g ? "kg" : "kd"}" width="80" height="260" viewBox="0 0 80 260">${seul(
      `<defs><g id="f"><path d="M0 0C11 -12.5 35 -12 50 0C36 10 12.5 10.6 0 0Z"/><path d="M3 0L39 0" stroke="${c.kelp[3]}" stroke-width="2" stroke-linecap="round" opacity=".5"/></g></defs>` +
        tige(24, g ? 236 : 196, 5, c.kelp, 0.95, g ? 1 : -1) +
        tige(54, g ? 150 : 238, 5, c.kelp, 0.82, g ? -1 : 1),
    )}</svg>`;
  /* prettier-ignore */
  const rayons = (c) => `<svg class="mar-r" viewBox="0 0 384 300" preserveAspectRatio="none">${seul(`<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.ray[0]}" stop-opacity="0"/><stop offset=".22" stop-color="${c.ray[0]}" stop-opacity="${c.ray[1]}"/><stop offset="1" stop-color="${c.ray[0]}" stop-opacity="0"/></linearGradient></defs>${[[34, 26, 66], [92, 12, 34], [150, 40, 84], [236, 16, 40], [300, 34, 70]].map(([x, a, b]) => `<path d="M${x} 0H${x + a}L${x + a / 2 + b / 2 - 46} 300H${x + a / 2 - b / 2 - 46}Z" fill="url(#r)"/>`).join("")}`)}</svg>`;
  /* prettier-ignore */
  const banc = (c) => `<svg class="mar-p" width="130" height="60" viewBox="0 0 130 60">${[[20, 34, 0.8], [44, 20, 0.95], [52, 42, 0.72], [78, 30, 0.9], [104, 18, 0.7], [100, 44, 0.62]].map(([x, y, k]) => `<path d="M-10 0C-6 -6 4 -6 11 0C4 6 -6 6 -10 0ZM-8.5 0L-15 -5V5Z" transform="translate(${x} ${y}) scale(${k})" fill="${c.banc[0]}" opacity="${c.banc[1]}"/>`).join("")}</svg>`;
  const bulle = (w) =>
    `<svg width="${w}" height="${w}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6" fill="#e6f9fc" fill-opacity=".7" stroke="#fff" stroke-width="1.4"/><circle cx="14.4" cy="14.6" r="7.2" fill="#a4dde8" fill-opacity=".6"/><circle cx="8.5" cy="8" r="2.8" fill="#fff"/></svg>`;
  /* [gauche ou droite, distance, hauteur, taille] */
  /* prettier-ignore */
  const BULLES = [["left", 30, 276, 11], ["right", 20, 216, 15], ["right", 38, 328, 9], ["left", 22, 366, 14], ["right", 12, 396, 11], ["left", 196, 252, 8]];

  /* ---------- les boutons ---------- */
  const FORME = "M34 5C70 1 130 3 176 3S266 0 296 6S323 22 322 33S312 58 288 62S214 64 160 63S72 66 36 62S2 48 2 33S10 8 34 5Z";
  /* prettier-ignore */
  const galet = (t) => `<button class="mar-g" type="button" data-m="0"><svg viewBox="0 0 324 84" preserveAspectRatio="none" aria-hidden="true">${seul(`<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb4a4"/><stop offset=".4" stop-color="#ff8f84"/><stop offset="1" stop-color="#ee666d"/></linearGradient><clipPath id="b"><path d="${FORME}"/></clipPath></defs><path d="${FORME}" transform="translate(0 13)" fill="#03253c" opacity=".28"/><path d="${FORME}" transform="translate(0 7)" fill="#a83e52"/><path d="${FORME}" fill="url(#a)"/><g clip-path="url(#b)" fill="none" stroke="#fff" stroke-linecap="round" opacity=".26"><path d="M-6 40C30 22 52 52 88 36S140 20 170 40S236 52 262 32S310 24 334 40" stroke-width="3"/><path d="M40 70C52 50 80 58 92 36M170 40C176 56 200 56 210 72M262 32C258 18 276 10 280 -4M88 36C84 22 100 14 102 -2M210 -4C206 12 232 20 236 45" stroke-width="2"/></g><path d="M22 17C36 9 70 9 118 9" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="132" cy="9.5" r="2.3" fill="#fff" opacity=".75"/>${[[306, 60, 6], [317, 50, 4], [295, 66, 3.4], [12, 56, 4.4], [21, 63, 2.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff8fb" fill-opacity=".5" stroke="#fff" stroke-width="1.3"/><circle cx="${n1(x - r * 0.3)}" cy="${n1(y - r * 0.35)}" r="${n1(r * 0.26)}" fill="#fff"/>`).join("")}<circle cx="38" cy="33" r="20" fill="#fff6f2"/><circle cx="38" cy="33" r="20" fill="none" stroke="#d9606c" stroke-width="1.4" opacity=".6"/><path d="M33.5 24.5Q32.5 23.6 32.5 25.2V40.8Q32.5 42.4 34 41.6L47 34.2Q48.8 33 47 31.9Z" fill="#a83e52"/>`)}</svg><b>${t}</b></button>`;
  const IC = {
    quitter: "M20 6.5V4.5H5.5V21.5H20V19.5M11 13H24M19.5 8.5L24 13L19.5 17.5",
    refaire: "M21.5 10.5A9 9 0 1 0 22 15M22 5V10.8H16.2",
    maison: "M4 12L13 4.5L22 12M6.5 10.5V21.5H19.5V10.5M11 21.5V15H15V21.5",
    doigt: "M10 14V6.2A1.9 1.9 0 0 1 13.8 6.2V12L19.5 13.3A2.5 2.5 0 0 1 21.3 16.2L20.2 22.5H12L6.5 16.5A1.8 1.8 0 0 1 9.2 14L10 14.8",
    boutons: "M13 4V10M13 16V22M4 13H10M16 13H22M10.500 6.500L13 4L15.500 6.500M10.500 19.500L13 22L15.500 19.500M6.500 10.500L4 13L6.500 15.500M19.500 10.500L22 13L19.500 15.500",
    drapeau: "M7 22.500V4.500M7 5.500C11 3 15 8 20 5.500V14.500C15 17 11 12 7 14.500",
  };
  const plein = (t, i, c, ic) =>
    `<button class="mar-v" type="button" data-m="${i}"><svg class="mar-vf" viewBox="0 0 324 76" preserveAspectRatio="none" aria-hidden="true">${seul(
      `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.b.a}"/><stop offset="1" stop-color="${c.b.b}"/></linearGradient></defs><path d="${FORME}" transform="translate(0 12)" fill="#03253c" opacity=".26"/><path d="${FORME}" transform="translate(0 6)" fill="${c.b.e}"/><path d="${FORME}" fill="url(#a)" stroke="${c.b.l}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`,
    )}</svg><i><svg viewBox="0 0 26 26" aria-hidden="true"><path d="${IC[ic] || IC.quitter}"/></svg><span>${t}</span></i></button>`;

  /* ---------- le poisson suit la vague : sa hauteur et sa pente, calculées une fois, jouées en CSS ---------- */
  const profil = () => {
    const y = new Float32Array(P).fill(NaN);
    for (let t = -40; t < P + 40; t += 0.4) {
      const [x, h] = HL[3](t);
      y[((Math.round(x) % P) + P) % P] = h;
    }
    for (let i = 0; i < P; i++) isNaN(y[i]) && (y[i] = y[(i + P - 1) % P] || 0);
    return y;
  };
  const suivre = (X) => {
    const y = profil(),
      moy = (x) => {
        let s = 0;
        for (let i = -30; i <= 30; i += 5) s += y[((Math.round(x + i) % P) + P) % P];
        return s / 13;
      };
    let po = "",
      pf = "";
    for (let i = 0; i <= 32; i++) {
      const x = X + P * (1 - i / 32),
        h = n1(moy(x)),
        a = n1(Math.max(-7, Math.min(7, (moy(x + 34) - moy(x - 34)) * 0.35)));
      po += `${n1((i / 32) * 100)}%{transform:translate3d(0,${h}px,0) rotate(${a}deg)}`;
      pf += `${n1((i / 32) * 100)}%{transform:translate3d(0,${h}px,0)}`;
    }
    return { h: n1(moy(X)), css: `@keyframes marpo{${po}}@keyframes marpf{${pf}}` };
  };

  /* ---------- ouvrir, fermer ---------- */
  let el = null,
    jeu = null,
    part = !1;
  const calme = () => APLD.calme();
  /* pause.js gèle setTimeout pendant sa pause : l'eau garde les minuteries d'origine */
  const plusTard = (f, t) => {
    const s = (window.__pzRaw && window.__pzRaw.sT) || setTimeout;
    return s(f, t);
  };
  function retirer() {
    el && el.remove();
    el = null;
    part = !1;
    document.body.classList.remove("maron");
  }
  function fermer(fn) {
    if (!el || part) return;
    const fini = () => {
      retirer();
      fn && fn();
    };
    if (calme()) return fini();
    part = !0;
    el.classList.remove("monte");
    el.classList.add("baisse", "bouge");
    plusTard(fini, 380);
  }
  function ouvrir(o) {
    retirer();
    const n = document.body.dataset.tx === "n",
      c = C[n ? "n" : "d"],
      X = innerWidth / 2 + 92,
      s = suivre(X),
      [un, ...B] = o.b;
    el = document.createElement("div");
    el.id = "mar";
    el.className = (n ? "nuit " : "") + (calme() ? "" : "vit monte bouge");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Pause");
    const p = o.piece;
    el.innerHTML =
      `<style>${s.css}</style><div class="mar-h"></div><div class="mar-e" style="--hp:${s.h}px">` +
      bande(1, c, 130) +
      bande(2, c, 120) +
      `<div class="mar-f">${dormeur()}</div><div class="mar-c"></div>` +
      bande(3, c, 112) +
      rayons(c) +
      banc(c) +
      fond(c) +
      varech(c, 1) +
      varech(c, 0) +
      BULLES.map(([d, x, y, w], i) => `<i class="mar-u" style="${d}:${x}px;top:${y}px;animation-delay:-${n1(i * 1.3)}s">${bulle(w)}</i>`).join("") +
      `<div class="mar-z"><svg class="mar-a" width="180" height="40" viewBox="0 0 180 40"><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M16 21C30 28 52 30 72 29M118 29C138 28 152 25 164 19" stroke-width="3" opacity=".95"/><path d="M4 29C24 37 50 39 70 38M124 38C146 37 162 34 176 28" stroke-width="2" opacity=".55"/></g></svg><svg class="mar-s" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#e6fbff" fill-opacity=".62" stroke="#fff" stroke-width="1.6"/><path d="M6 9.5Q8 5.8 12 5.2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg><svg class="mar-t" width="60" height="58" viewBox="0 0 60 58"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${c.z}" stroke-width="6.5" opacity=".85"><path d="M42 44h8l-8 10h8M22 25h10l-10 12h10M0 3h12l-12 15h12"/></g><g stroke="#fff" stroke-width="3"><path d="M42 44h8l-8 10h8M22 25h10l-10 12h10M0 3h12l-12 15h12"/></g></g></svg></div>` +
      `<div class="mar-n"><h2>Pause</h2>${
        p
          ? `<div class="mar-j"><b>${p.nom}</b><span><i><u style="width:${p.pct}%"></u></i><em>${p.texte}</em></span></div>`
          : `<p>${o.sous || "Le jeu t’attend."}</p>`
      }${o.extra ? `<div class="mar-x">${o.extra}</div>` : ""}${galet(un[0])}${B.length ? `<div class="mar-l${B.length > 1 ? " deux" : ""}">${B.map((b, i) => plein(b[0], i + 1, c, b[2])).join("")}</div>` : ""}</div></div>`;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-m]");
      b && fermer(o.b[+b.dataset.m][1]);
    });
    document.body.appendChild(el);
    document.body.classList.add("maron");
    const moi = el;
    plusTard(() => !part && moi.classList.remove("bouge"), 750);
    jeu = document.querySelector("#app > *");
    const b = el.querySelector(".mar-g");
    try {
      b.focus({ preventScroll: !0 });
    } catch (e) {}
  }
  /* les vagues sont préparées d'avance, pour que la première pause soit déjà fluide */
  addEventListener("load", () =>
    plusTard(() => {
      const c = C[document.body.dataset.tx === "n" ? "n" : "d"];
      bande(1, c, 130);
      bande(2, c, 120);
      bande(3, c, 112);
    }, 2500),
  );
  /* le jeu a quitté l'écran sans passer par la fenêtre : l'eau part avec lui */
  addEventListener("DOMContentLoaded", () => {
    const a = document.getElementById("app");
    a && new MutationObserver(() => el && !part && jeu && !jeu.isConnected && retirer()).observe(a, { childList: !0 });
  });
  return {
    mer,
    crete,
    fond: decorFond,
    rayons: decorRayons,
    bulle,
    ouvrir,
    fermer,
    retirer,
    get ouverte() {
      return !!el;
    },
  };
})();
