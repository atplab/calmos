// Aide les poissons : dessins partagés par le lobby et ses jeux (window.APLD), et poissons du joueur.
// Tout est dessiné à plat en SVG, avec les poissons (fishSVG) et les décors (DECO) de l'aquarium. Aucune image chargée.
(() => {
  let nid = 0;
  /* chaque dessin a ses propres identifiants : une copie cachée ailleurs dans la page ne casse pas les dégradés */
  const unique = (h) => {
    const L = [...new Set([...h.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))];
    if (!L.length) return h;
    const k = "_p" + (++nid).toString(36),
      S = new Set(L);
    return h
      .replace(/\bid="([^"]+)"/g, (m, i) => `id="${i}${k}"`)
      .replace(/url\(#([^)]+)\)/g, (m, i) => (S.has(i) ? `url(#${i}${k})` : m))
      .replace(/href="#([^"]+)"/g, (m, i) => (S.has(i) ? `href="#${i}${k}"` : m));
  };
  const svg = (w, h, d, c = "", vb = "") => `<svg class="${c}" width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}" aria-hidden="true">${unique(d)}</svg>`;
  /* un poisson ou un décor dans une boîte, sans le déformer */
  const poisson = (id, cx, cy, w, { flip = 0, rot = 0, op = 1 } = {}) => {
    const f = FISH.find((x) => x.id === id) || FISH[0],
      s = fishSVG(f).replace(/<svg\b([^>]*)>/, (m, a) => `<svg x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" overflow="visible" ${a.replace(/\b(width|height|x|y|class|style)="[^"]*"/g, "")}>`);
    return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${flip ? -1 : 1} 1)"${op < 1 ? ` opacity="${op}"` : ""}>${s}</g>`;
  };
  const decor = (id, cx, by, w) => {
    const d = DECO.find((x) => x.id === id);
    return d ? `<svg x="${cx - w / 2}" y="${by - w}" width="${w}" height="${w}" viewBox="${d.vb || "0 0 100 100"}" preserveAspectRatio="xMidYMax meet" overflow="visible">${d.svg}</svg>` : "";
  };
  const bulle = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6f9fc"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.22}" r="${r * 0.74}" fill="#a4dde8"/><ellipse cx="${x + r * 0.25}" cy="${y + r * 0.55}" rx="${r * 0.42}" ry="${r * 0.2}" fill="#d8f4f8"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.36}" r="${r * 0.3}" fill="#fff"/>`;
  const coeur = (x, y, r = 11) =>
    `<g transform="translate(${x} ${y}) scale(${r / 11})"><circle r="11" fill="#fff"/><path d="M0 6c-9-6-6-12-2.6-11.4 1.6.3 2.6 2 2.6 2s1-1.7 2.6-2c3.4-.6 6.4 5.4-2.6 11.4z" fill="#f0597a"/></g>`;

  /* ---------- tuyaux ---------- */
  const STYLES = {
    verre: { om: "#7a4f1f", ext: "#f4fcff", bord: "#9fcbd9", vide: "#dcebef", eau: "#22a3c4", eau2: "#5fd3e4", lum: "#fff", col: "#ff9d84", col2: "#d96a52" },
    marbre: { om: "#4a5560", ext: "#f7f5ef", bord: "#aeb8c0", vide: "#dfe6ea", eau: "#22a3c4", eau2: "#5fd3e4", lum: "#fff", col: "#e2c27a", col2: "#a8853c" },
    bambou: { om: "#4c5a2a", ext: "#8dbb52", bord: "#5c8130", vide: "#dfe6bd", eau: "#22a3c4", eau2: "#63d6e3", lum: "#dff2b0", col: "#6f9a3a", col2: "#48691f" },
  };
  const DIR = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] };
  /* un tuyau d'une case de côté z ; plein = avec de l'eau.
     devant = seulement ce qui passe devant un poisson à l'intérieur : les deux parois, un voile d'eau, le reflet, les bagues */
  function tuyau(cx, cy, z, p, k, plein, devant) {
    const q = STYLES[k],
      [a, b] = p,
      r = z / 2,
      e = (c) => [cx + DIR[c][0] * r, cy + DIR[c][1] * r],
      A = e(a),
      B = e(b),
      droit = DIR[a][0] === -DIR[b][0] && DIR[a][1] === -DIR[b][1],
      P = droit ? `M${A}L${B}` : `M${A}Q${cx} ${cy} ${B}`,
      w = z * 0.6,
      S = (c, l, x = "") => `<path d="${P}" fill="none" stroke="${c}" stroke-width="${l}" ${x}/>`,
      col = [a, b]
        .map((c) => {
          const [x, y] = e(c),
            v = DIR[c][1] !== 0,
            L = w + 5,
            ep = (7 * z) / 58,
            ox = -DIR[c][0] * 3,
            oy = -DIR[c][1] * 3;
          return v
            ? `<rect x="${x - L / 2}" y="${y + oy - ep / 2}" width="${L}" height="${ep}" rx="3" fill="${q.col2}"/><rect x="${x - L / 2}" y="${y + oy - ep / 2}" width="${L}" height="${ep * 0.6}" rx="2.4" fill="${q.col}"/>`
            : `<rect x="${x + ox - ep / 2}" y="${y - L / 2}" width="${ep}" height="${L}" rx="3" fill="${q.col2}"/><rect x="${x + ox - ep / 2}" y="${y - L / 2}" width="${ep}" height="${L * 0.72}" rx="2.4" fill="${q.col}"/>`;
        })
        .join("");
    const lum = S(q.lum, 3, `transform="translate(${droit && DIR[a][1] ? -w * 0.27 : -w * 0.17} ${droit && DIR[a][0] ? -w * 0.27 : -w * 0.17})" opacity=".85" stroke-linecap="round" stroke-dasharray="${z * 0.32} ${z}" stroke-dashoffset="${-z * 0.2}"`);
    if (devant) return parois(P, w, q, `${cx}-${cy}`, [cx - z, cy - z, 2 * z, 2 * z]) + (plein ? S(q.eau2, w - 9, 'opacity=".2"') : "") + lum + col;
    return `${S(q.om, w + 1, 'opacity=".2" transform="translate(2 5)"')}${S(q.bord, w)}${S(q.ext, w - 2.5)}${S(plein ? q.eau : q.vide, w - 9)}${plein ? S(q.eau2, w - 17, 'transform="translate(-1.5 -2)"') : ""}${lum}${col}`;
  }
  /* les deux parois d'un tuyau de tracé P et de largeur w, sans l'intérieur */
  const parois = (P, w, q, id, [x, y, l, h]) =>
    `<mask id="pa${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${l}" height="${h}"><path d="${P}" fill="none" stroke="#fff" stroke-width="${w}"/><path d="${P}" fill="none" stroke="#000" stroke-width="${w - 9}"/></mask><g mask="url(#pa${id})"><path d="${P}" fill="none" stroke="${q.bord}" stroke-width="${w}"/><path d="${P}" fill="none" stroke="${q.ext}" stroke-width="${w - 2.5}"/></g>`;
  /* un long tuyau libre, avec ses bagues [x, y, angle] ; le 2e dessin passe devant les poissons */
  const serpent = (d, w, k, bagues, dv = d) => {
    const q = STYLES[k],
      S = (c, l, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" ${x}/>`;
    return [
      S(q.om, w + 1, 'opacity=".25" transform="translate(2 5)"') + S(q.bord, w) + S(q.ext, w - 2.5) + S(q.eau, w - 9) + S(q.eau2, w - 16, 'transform="translate(-1 -2)"') + S("#fff", 3, `transform="translate(-1 ${-w * 0.22})" opacity=".8" stroke-linecap="round" stroke-dasharray="26 34"`),
      parois(dv, w, q, "s", [-60, 0, 480, 352]) +
        `<path d="${dv}" fill="none" stroke="${q.eau2}" stroke-width="${w - 9}" opacity=".18"/>` +
        S("#fff", 3, `transform="translate(-1 ${-w * 0.22})" opacity=".8" stroke-linecap="round" stroke-dasharray="26 34"`) +
        bagues.map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-4" y="${-w / 2 - 3}" width="8" height="${w + 6}" rx="3" fill="${q.col2}"/><rect x="-4" y="${-w / 2 - 3}" width="8" height="${w * 0.7}" rx="2.5" fill="${q.col}"/></g>`).join(""),
    ];
  };
  const PIERRES = { verre: ["#ffd9c6", "#e59c86"], marbre: ["#f4f1e8", "#d9c48f"], bambou: ["#aeb49a", "#8a9179"] };
  /* bassin entouré de galets */
  const bassin = (x, y, w, h, k = "verre") => {
    const pier = PIERRES[k];
    let g = "";
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283,
        px = x + Math.cos(a) * w * 0.5,
        py = y + Math.sin(a) * h * 0.5;
      g += `<ellipse cx="${px}" cy="${py + 2}" rx="8" ry="6.4" fill="#04202e" opacity=".18"/><ellipse cx="${px}" cy="${py}" rx="8" ry="6.4" fill="${pier[i % 2]}"/><ellipse cx="${px - 2}" cy="${py - 2}" rx="3.4" ry="2" fill="#fff" opacity=".45"/>`;
    }
    return `<defs><radialGradient id="bas" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#8fe6ee"/><stop offset=".7" stop-color="#35b3cc"/><stop offset="1" stop-color="#1d8fb0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="url(#bas)"/><path d="M${x - w * 0.28} ${y - h * 0.18}q8 -5 16 0t16 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>${g}`;
  };
  /* le grand bassin commun : de x à x + w, bords de galets ; ouvert = [x1, x2] : pas de galets en haut, l'eau monte jusqu'aux tuyaux */
  const grandBassin = (x, y, w, h, k = "verre", ouvert = null, u = 1) => {
    const pier = PIERRES[k],
      r = Math.min(h / 2, 34 * u),
      d = w - 2 * r,
      e = h - 2 * r,
      q = (Math.PI * r) / 2,
      tot = 2 * (d + e) + 4 * q,
      n = 2 * Math.round(tot / (34 * u)),
      /* le point à la distance s du coin haut gauche, dans le sens des aiguilles d'une montre */
      pt = (s) => {
        const c = [
          [d, (t) => [x + r + t, y]],
          [q, (t) => [x + w - r + r * Math.sin(t / r), y + r - r * Math.cos(t / r)]],
          [e, (t) => [x + w, y + r + t]],
          [q, (t) => [x + w - r + r * Math.cos(t / r), y + h - r + r * Math.sin(t / r)]],
          [d, (t) => [x + w - r - t, y + h]],
          [q, (t) => [x + r - r * Math.sin(t / r), y + h - r + r * Math.cos(t / r)]],
          [e, (t) => [x, y + h - r - t]],
          [q, (t) => [x + r - r * Math.cos(t / r), y + r - r * Math.sin(t / r)]],
        ];
        for (const [l, f] of c) {
          if (s <= l) return f(s);
          s -= l;
        }
        return [x + r, y];
      };
    let g = "",
      ond = "";
    for (let i = 0; i < n; i++) {
      const [px, py] = pt((i / n) * tot);
      if (ouvert && py < y + 6 && px > ouvert[0] - 6 && px < ouvert[1] + 6) continue;
      g += `<ellipse cx="${px.toFixed(1)}" cy="${(py + 2 * u).toFixed(1)}" rx="${9 * u}" ry="${6.8 * u}" fill="#04202e" opacity=".18"/><ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${9 * u}" ry="${6.8 * u}" fill="${pier[i % 2]}"/><ellipse cx="${(px - 2 * u).toFixed(1)}" cy="${(py - 2 * u).toFixed(1)}" rx="${3.6 * u}" ry="${2 * u}" fill="#fff" opacity=".45"/>`;
    }
    [
      [0.16, 0.36],
      [0.5, 0.66],
      [0.8, 0.4],
    ].forEach(([a, b]) => (ond += `M${x + w * a - 14 * u} ${y + h * b}q${7 * u} ${-5 * u} ${14 * u} 0t${14 * u} 0`));
    return `<defs><linearGradient id="gba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fdfe9"/><stop offset=".55" stop-color="#3dbad1"/><stop offset="1" stop-color="#1d8fb0"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#gba)"/>${ouvert ? `<path d="M${ouvert[0]} ${y - 6}q0 -6 6 -6H${ouvert[1] - 6}q6 0 6 6v8q0 6 6 8H${ouvert[0] - 6}q6 -2 6 -8z" fill="#7fdfe9"/>` : ""}<path d="${ond}" stroke="#fff" stroke-width="${1.6 * u}" fill="none" opacity=".45" stroke-linecap="round"/>${g}`;
  };
  const perle = (x, y, r = 11) =>
    `<circle cx="${x}" cy="${y + 2.5}" r="${r}" fill="#7a5570" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f3c9d8"/><circle cx="${x - r * 0.12}" cy="${y - r * 0.14}" r="${r * 0.82}" fill="#ffe9f0"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.32}" r="${r * 0.36}" fill="#fff"/>`;
  /* courant : l'eau pousse, sans tuyau (cases de x1 à x2, sens s = 1 à droite, -1 à gauche) : le ruban d'eau, puis ses flèches */
  const courant = (x1, x2, y, s) => {
    const f = [x1 - 12, x1 + 10, x2 - 8, x2 + 14]
        .map((x) => `<path d="M${x - 6 * s} ${y - 10}l${10 * s} 10l${-10 * s} 10" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`)
        .join("");
    return [
      `<defs><linearGradient id="cou"><stop offset="0" stop-color="${s > 0 ? "#4fc4dc" : "#1f9fc2"}"/><stop offset="1" stop-color="${s > 0 ? "#1f9fc2" : "#4fc4dc"}"/></linearGradient></defs><path d="M${x1 - 26} ${y - 20}C${x1 + 20} ${y - 31} ${x2 - 30} ${y - 12} ${x2 + 27} ${y - 22}V${y + 22}C${x2 - 30} ${y + 32} ${x1 + 20} ${y + 12} ${x1 - 26} ${y + 21}z" fill="url(#cou)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`,
      f + bulle(x1 + 14, y - 13, 3.5) + bulle(x2 - 20, y - 13, 4) + bulle(x2 + 10, y + 14, 3),
    ];
  };
  /* bocal de verre (lobby) */
  const bocal = (x, y, plein, w = 92, h = 164) => {
    const cx = x + w / 2,
      P = `M${x + 16} ${y}h${w - 32}v12c10 5 16 12 16 24V${y + h - 22}a22 22 0 0 1-22 22H${x + 22}a22 22 0 0 1-22-22V${y + 36}c0-12 6-19 16-24z`;
    return `<defs><linearGradient id="ver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".18" stop-color="#e8fbff" stop-opacity=".28"/><stop offset=".8" stop-color="#d5f4fb" stop-opacity=".22"/><stop offset="1" stop-color="#8fd0e2" stop-opacity=".6"/></linearGradient><linearGradient id="eau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8be3ee" stop-opacity=".72"/><stop offset="1" stop-color="#2c9fc0" stop-opacity=".78"/></linearGradient><clipPath id="bc${x}"><path d="${P}"/></clipPath></defs><ellipse cx="${cx}" cy="${y + h + 1}" rx="${w * 0.46}" ry="6" fill="#3b230c" opacity=".35"/><path d="${P}" fill="url(#ver)"/><g clip-path="url(#bc${x})"><rect x="${x}" y="${y + 27}" width="${w}" height="${h}" fill="url(#eau)"/><ellipse cx="${cx}" cy="${y + 28}" rx="${w / 2}" ry="5" fill="#c9f4f8" opacity=".9"/><rect x="${x}" y="${y + h - 13}" width="${w}" height="14" fill="#e9cf9c"/><ellipse cx="${x + 28}" cy="${y + h - 12}" rx="22" ry="5" fill="#f4e0b5"/></g><path d="${P}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".85"/><path d="M${x + 9} ${y + 48}V${y + h - 44}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M${x + w - 9} ${y + 60}V${y + 96}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/><rect x="${x + 12}" y="${y - 4}" width="${w - 24}" height="9" rx="4.5" fill="#e9fbff" stroke="#fff" stroke-width="1.5"/>${
      plein
        ? `<path d="M${x + 17} ${y - 19}h${w - 34}l-5 21H${x + 22}z" fill="#c98f55"/><path d="M${x + w - 30} ${y - 19}h13l-5 21h-10z" fill="#99633a"/><ellipse cx="${cx}" cy="${y - 19}" rx="${w / 2 - 17}" ry="4.6" fill="#e9bf86"/><rect x="${x + 11}" y="${y + 4}" width="${w - 22}" height="7" rx="3.5" fill="#e8d3a1"/><rect x="${x + w - 30}" y="${y + 4}" width="19" height="7" rx="3.5" fill="#b8965c"/>${decor("etoile", cx, y + 22, 25)}`
        : ""
    }`;
  };
  /* silhouettes du fond : deux vagues de récif, sur toute la largeur */
  const vague = (y, a, p, c) => {
    let d = `M0 400V${y}`;
    for (let x = 0; x <= 2400; x += 20) d += `L${x} ${(y + a * Math.sin(x / p)).toFixed(1)}`;
    return `<path d="${d}V400z" fill="${c}"/>`;
  };
  const recif = () => `<svg class="adr" width="2400" height="400" viewBox="0 0 2400 400" aria-hidden="true">${vague(42, 20, 58, "#2f8fae")}${vague(92, 12, 74, "#1f7596")}</svg>`;

  /* fond des trois jeux : le récif, deux voiles de lumière qui se balancent et de fines bulles qui montent lentement.
     Tout est là dès l'ouverture, seuls transform et opacity bougent ; immobile si les animations sont réduites (jeux.css) */
  /* faisceaux en voiles superposés : bords doux et fondu vers le bas sans masque ni flou, dessinés une seule fois */
  const FAISCEAUX = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="apjlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${[
    [24, 5, 1],
    [47, 3.4, 0.8],
    [69, 4.4, 0.9],
  ]
    .map(([x, l, o]) => [1, 0.78, 0.56, 0.36].map((k) => `<path d="M${x - l * k} 0H${x + l * k}L${x - 9 + l * 2 * k} 100H${x - 9 - l * 2 * k}Z" fill="url(#apjlg)" opacity="${o}"/>`).join(""))
    .join("")}</svg>`;
  const fond = () =>
    calme()
      ? recif()
      : `<i class="lum">${FAISCEAUX}</i><i class="lum l2">${FAISCEAUX}</i>${recif()}${[
          [6, 9, 15, 0],
          [17, 6, 19, -7],
          [38, 5, 22, -15],
          [63, 6, 18, -4],
          [82, 9, 16, -11],
          [93, 5, 21, -18],
        ]
          .map(([x, r, d, q]) => `<i class="bul" style="left:${x}%;animation-duration:${d}s;animation-delay:${q}s">${svg(2 * r + 2, 2 * r + 2, bulle(r + 1, r + 1, r))}</i>`)
          .join("")}`;

  /* ---------- les poissons du joueur ---------- */
  const INVITES = ["clown", "chirurgien", "papillon", "neon", "perroquet"],
    CLES = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];
  /* [{ id, nom }] : ceux qui nagent dans ses aquariums d'abord, puis ceux en réserve ; une espèce une seule fois */
  function mesPoissons() {
    const L = [];
    try {
      const tous = CLES.map((k) => st.get(k, null)).filter((e) => e && e.f);
      for (const on of [1, 0])
        for (const e of tous) {
          const noms = aqNames(e);
          for (const x of FISH) {
            const p = e.f[x.id];
            p && !!p.on === !!on && !L.some((y) => y.id === x.id) && L.push({ id: x.id, nom: noms[x.id] });
          }
        }
    } catch (e) {}
    return L;
  }
  /* n poissons pour le niveau a : les siens à tour de rôle, complétés par des invités */
  function equipe(a, n) {
    const m = mesPoissons(),
      L = [];
    for (let i = 0; i < Math.min(n, m.length); i++) L.push(m[(a * n + i) % m.length]);
    const v = INVITES.filter((id) => FISH.some((f) => f.id === id) && !m.some((p) => p.id === id));
    for (let i = 0; L.length < n && i < v.length; i++) L.push({ id: v[(a + i) % v.length], invite: 1 });
    /* tour de rôle : jamais deux fois le même */
    return L.filter((p, i) => L.findIndex((q) => q.id === p.id) === i);
  }
  const calme = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches || !!(window.CALM && CALM());
    } catch (e) {
      return !1;
    }
  };
  window.APLD = { svg, unique, poisson, decor, bulle, coeur, tuyau, serpent, bassin, grandBassin, perle, courant, bocal, recif, fond, STYLES, mesPoissons, equipe, calme };
})();
