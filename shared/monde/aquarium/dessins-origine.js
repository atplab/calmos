/* Dessins 2D des espèces d'origine dont la 3D a beaucoup changé (étape 6 de l'aquarium, déc. 2026) :
   même construction que dessins-especes.js (outils window.ZDES), fidèles aux modèles 3D de especes-3d.js.
   Ils remplacent le dessin sous la clé d'origine (FSH.zv_<…>) : cartes de la boutique, inventaire, carte « Niveau N »,
   autocollants des conversations, Pêche… tout reste cohérent. viewBox de fishSVG : 0 -8 84 64, tête à droite.
   Identifiants de defs préfixés « Zo » + espèce (uniques). */
(() => {
  if (typeof FSH === "undefined" || !window.ZDES) return;
  const { f1, deg, ecl, iris, oeil, rayons, bouche, reflet, queue, ondule, pec, points, semis } = ZDES;
  const rad = (id, st, cx = 0.5, cy = 0.5, r = 0.5) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${null != a ? ` stop-opacity="${a}"` : ""}/>`)
      .join("")}</radialGradient>`;
  /* corps en tube : ligne médiane (Catmull-Rom) + demi-largeurs → contour, points, normales */
  const tube = (C, W, pas = 8) => {
    const P = [], Wd = [];
    for (let i = 0; i < C.length - 1; i++) {
      const p0 = C[Math.max(0, i - 1)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(C.length - 1, i + 2)];
      for (let k = 0; k < pas; k++) {
        const t = k / pas, t2 = t * t, t3 = t2 * t;
        P.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
        Wd.push(W[i] + (W[i + 1] - W[i]) * t);
      }
    }
    P.push(C[C.length - 1]);
    Wd.push(W[W.length - 1]);
    const L = [], R = [], N = [];
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      N.push([nx, ny]);
      L.push([p[0] + nx * Wd[i], p[1] + ny * Wd[i]]);
      R.push([p[0] - nx * Wd[i], p[1] - ny * Wd[i]]);
    });
    const q = (v) => f1(v[0]) + " " + f1(v[1]);
    return { d: "M" + L.map(q).join("L") + "L" + R.slice().reverse().map(q).join("L") + "Z", P, N, W: Wd, L, R };
  };
  /* espèces hautes : réduites autour du centre (les cartes de la boutique agrandissent le dessin × 1,45) */
  const cadre = (k) => `translate(${f1(42 * (1 - k))} ${f1(24 * (1 - k))}) scale(${k})`;
  const D = {};

  /* ---------- Hippocampe : rouge-orangé, corps annelé moucheté de crème, épines sur le dos, couronne de piquants,
     grosse tête ronde, museau en tube évasé, queue enroulée vers l'avant ---------- */
  {
    const T = tube(
      [[49, 6], [43, 13], [40.6, 22], [43.6, 31], [45, 38], [43, 44.4], [42.4, 49.4], [45, 53.4], [49.6, 53.2], [51.4, 49.6], [49.2, 46.8], [46.6, 48.6], [47.8, 50.8]],
      [6.2, 7.4, 8.4, 8.2, 6.6, 5, 4, 3.4, 3, 2.6, 2.1, 1.6, 1],
    );
    const anneaux = T.P.map((p, i) => (i % 2 || i > T.P.length - 8 ? "" : `<path d="M${f1(T.L[i][0])} ${f1(T.L[i][1])}Q${f1(p[0] + T.N[i][1] * 1.4)} ${f1(p[1] - T.N[i][0] * 1.4)} ${f1(T.R[i][0])} ${f1(T.R[i][1])}"/>`)).join("");
    const epines = T.P.map((p, i) => {
      if (i % 3 || i < 3 || i > 60) return "";
      const [nx, ny] = T.N[i], tx = ny, ty = -nx, b = T.L[i], h = i < 40 ? 2.4 : 1.6;
      return `<path d="M${f1(b[0] + tx * 0.9)} ${f1(b[1] + ty * 0.9)}L${f1(b[0] + nx * h)} ${f1(b[1] + ny * h)}L${f1(b[0] - tx * 0.9)} ${f1(b[1] - ty * 0.9)}Z"/>`;
    }).join("");
    const pic = (a, r) => {
      const x = 49.6 + Math.cos(a) * 6.4, y = 1.6 + Math.sin(a) * 6.4, X = 49.6 + Math.cos(a) * r, Y = 1.6 + Math.sin(a) * r, o = 0.32;
      return `<path d="M${f1(49.6 + Math.cos(a - o) * 6.4)} ${f1(1.6 + Math.sin(a - o) * 6.4)}L${f1(X)} ${f1(Y)}L${f1(49.6 + Math.cos(a + o) * 6.4)} ${f1(1.6 + Math.sin(a + o) * 6.4)}Z"/>`;
    };
    D.zv_hippo =
      "<defs>" +
      deg("ZoHiB", [[0, "#ff8a5c"], [0.5, "#ff6a3a"], [1, "#d8442a"]], 1, 0) +
      `<clipPath id="ZoHiK"><path d="${T.d}"/></clipPath>` +
      rad("ZoHiH", [[0, "#ff9a6a"], [0.7, "#ff6a3a"], [1, "#e04e2c"]], 0.36, 0.3, 0.75) +
      iris("ZoHiI", "#4a3434", "#1a1218", "#07070c") +
      "</defs>" +
      `<g transform="${cadre(0.76)}"><g class="zvW tBob">` +
      /* nageoire du dos, translucide */
      ondule("M38.6 21C33.4 20 30.6 23.4 31 27.6C31.4 30.4 34.6 31.6 39.4 31Z", "#ffc8a8", 1.2, 0, "100% 50%", rayons(39, 26, [[32, 22.6], [31.2, 26], [31.6, 29], [33.6, 30.8]], "#ff8a5a", 0.5)) +
      `<g fill="#ffb08a">${epines}</g>` +
      `<path d="${T.d}" fill="url(#ZoHiB)"/><g clip-path="url(#ZoHiK)">` +
      `<g stroke="#b8341a" stroke-width=".7" fill="none" opacity=".45">${anneaux}</g>` +
      points(semis(46, 34, 56, 6, 54, 0.25, 0.55, 7), "#ffe6c0", 0.85) +
      `<path d="M47 8C52 14 52 24 50 32C48 38 47 42 46 46" stroke="#ffb890" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"/></g>` +
      /* couronne de piquants */
      `<g fill="#ffb48a">${[-2.7, -2.35, -2, -1.68, -1.38, -1.1].map((a, i) => pic(a, i % 2 ? 9.6 : 10.8)).join("")}</g>` +
      /* museau en tube, bout évasé */
      `<path d="M54 -0.4L63.2 0.2C64.2 -1.4 66.6 -1.6 67.2 0.6L67.2 3.8C66.6 6 64.2 5.8 63.2 4.2L54 4.8Z" fill="#f2603a"/>` +
      `<path d="M55 0.6L63 1.1" stroke="#ff9a72" stroke-width=".8" stroke-linecap="round" opacity=".8"/>` +
      `<ellipse cx="66.8" cy="2.2" rx=".9" ry="1.6" fill="#b8341a" opacity=".5"/>` +
      `<circle cx="49.6" cy="1.6" r="6.8" fill="url(#ZoHiH)"/>` +
      `<ellipse cx="48.6" cy="6.8" rx="2" ry="1.2" fill="#ff8c96" opacity=".75"/>` +
      oeil(51.2, 0.8, 3.7, "ZoHiI", "#14101a") +
      reflet(45.6, -1.4, 2.6, 1.4, -30, 0.45) +
      `</g></g>`;
  }

  /* ---------- Discus pigeon blood : disque blanc à vagues rouges, liseré rouge des nageoires, face jaune orangé,
     œil cerclé de rouge, petite queue orange translucide ---------- */
  {
    const K = "M68.4 26C68.4 12 57.6 3.6 45 3.6C31 3.6 21.6 13.6 21.6 26C21.6 38.4 31 48.4 45 48.4C57.6 48.4 68.4 40 68.4 26Z";
    const vag = [];
    for (let x = 26.4, j = 0; x < 64; x += 7.6, j++) {
      let d = `M${f1(x)} 0`;
      for (let y = 0, k = 0; y < 50; y += 7.4, k++) d += `Q${f1(x + (k % 2 ? -4.4 : 4.4))} ${f1(y + 3.7)} ${f1(x + (j % 2 ? 0.6 : -0.6))} ${f1(y + 7.4)}`;
      vag.push(`<path d="${d}"/>`);
    }
    D.zv_discus =
      "<defs>" +
      deg("ZoDiB", [[0, "#ffe2e6"], [0.35, "#ffffff"], [0.75, "#fff6f6"], [1, "#ffd2d8"]]) +
      `<clipPath id="ZoDiK"><path d="${K}"/></clipPath>` +
      deg("ZoDiF", [[0, "#ffd040", 0], [0.45, "#ffd040", 0.55], [1, "#ffb020", 0.95]], 1, 0) +
      deg("ZoDiT", [[0, "#ffd0a0"], [1, "#ff9a5a"]], 1, 0) +
      deg("ZoDiR", [[0, "#ff4a5e"], [1, "#c8182e"]]) +
      iris("ZoDiI", "#5a2a2a", "#1a1012", "#07070c") +
      "</defs>" +
      `<g class="zvW tRoll">` +
      queue("M23 23.6C18.6 19.6 13 18 9.4 18.8C11.4 22.4 12 24.8 12 27C12 29.2 11.4 31.6 9.4 35.2C13 36 18.6 34.4 23 30.4Z", 0.9, "url(#ZoDiT)", rayons(22.6, 27, [[10.6, 19.6], [11.8, 23.4], [12, 27], [11.8, 30.6], [10.6, 34.4]], "#e86a2a", 0.45)) +
      /* nageoires dorsale et anale : liseré rouge tout autour du disque */
      ondule("M23.2 24C22.6 11.4 32.6 1.2 45.6 1.2C55.6 1.2 62.6 5.4 65.6 11.8L63 13C58 6.6 52 5 45 5C33 5 25.8 13 25.4 24Z", "url(#ZoDiR)", 2.2, 0, "50% 100%") +
      ondule("M23.2 28C22.6 40.6 32.6 50.8 45.6 50.8C55.6 50.8 62.6 46.6 65.6 40.2L63 39C58 45.4 52 47 45 47C33 47 25.8 39 25.4 28Z", "url(#ZoDiR)", 2.2, 0.4, "50% 0") +
      `<path d="M23.2 24C22.6 11.4 32.6 1.2 45.6 1.2C55.6 1.2 62.6 5.4 65.6 11.8M23.2 28C22.6 40.6 32.6 50.8 45.6 50.8C55.6 50.8 62.6 46.6 65.6 40.2" stroke="#7a86e0" stroke-width=".6" fill="none" opacity=".5"/>` +
      `<path d="${K}" fill="url(#ZoDiB)"/><g clip-path="url(#ZoDiK)">` +
      `<g stroke="#ee1c30" stroke-width="3.2" fill="none" stroke-linecap="round">${vag.join("")}</g>` +
      `<rect x="54" y="2" width="16" height="48" fill="url(#ZoDiF)"/>` +
      `<g stroke="#ee2a30" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"><path d="M58 16Q61 14 63 17"/><path d="M57.6 33Q60.6 35.4 63.6 32.6"/><path d="M64 37.6Q66 36 66.6 33.6"/></g>` +
      `<path d="M21 38Q45 52 70 38V52H21Z" fill="#ff9aa8" opacity=".25"/></g>` +
      `<path d="${K}" stroke="#c81a2e" stroke-width=".5" fill="none" opacity=".35"/>` +
      /* petite nageoire rouge (pelvienne) */
      pec("M38.6 28.6C35 27 31.4 27.6 29.6 29.4C32 31.2 35.6 31.4 38.8 30Z", "#ff5a6a", 0.6, "100% 50%") +
      `<path d="M38.6 29.2L30.6 29.4" stroke="#c81a2e" stroke-width=".5" opacity=".6"/>` +
      `<circle cx="60.6" cy="21.4" r="5.3" fill="#e8243a"/>` +
      oeil(60.6, 21.4, 4.1, "ZoDiI", "#14101a") +
      bouche("M68.2 27.6q-1.6 1 -3 .2", "#a8182a") +
      reflet(40, 9.6, 11, 2.6, -8, 0.7) +
      `</g>`;
  }

  /* ---------- Poisson-globe : jaune sur le dos semé de taches brunes, ventre blanc, gros œil cerclé de vert,
     lèvres blanches, petites nageoires jaune pâle translucides ---------- */
  {
    const K = "M71.4 27C71.6 15 61 9.4 48 9.6C36 9.8 27 16.6 22.4 25.2L22.4 28.4C27 36.4 36 43.6 48.6 43.8C61.4 44 71.2 38 71.4 27Z";
    const taches = semis(60, 26, 69, 11.5, 29, 0.55, 0.95, 21).filter(([x, y]) => y < 31 - (x - 24) * 0.05 && !(Math.hypot(x - 59.6, y - 20.4) < 7.6));
    D.zv_globe =
      "<defs>" +
      deg("ZoGlB", [[0, "#eed420"], [0.25, "#f6e33c"], [0.48, "#fbf08a"], [0.62, "#ffffff"], [1, "#f4f6f2"]]) +
      `<clipPath id="ZoGlK"><path d="${K}"/></clipPath>` +
      deg("ZoGlT", [[0, "#fbfbd0", 0.95], [1, "#e8ec90", 0.85]], 1, 0) +
      iris("ZoGlI", "#4a4a40", "#16161a", "#07070c") +
      "</defs>" +
      `<g class="zvW tPuff">` +
      queue("M23.6 25C19.6 20 14 17.4 10 18C12.4 22 13 24.6 13 26.8C13 29 12.4 31.6 10 35.6C14 36.2 19.6 33.6 23.6 28.6Z", 0.8, "url(#ZoGlT)", rayons(23.2, 26.8, [[11, 18.8], [12.6, 22.6], [13, 26.8], [12.6, 31], [11, 34.8]], "#c8c870", 0.45)) +
      ondule("M36 12.4C36.8 9.4 39 7.8 41.2 7.8C41.6 9.2 41.8 10.4 42 11.4Z", "#f6f2a0", 1.6, 0, "30% 100%") +
      ondule("M37 41.4C38 45.4 40.6 47.4 43.4 47.6C43.6 45.6 43.8 43.8 43.8 42.6Z", "#f6f6c8", 1.6, 0.3, "30% 0") +
      `<path d="${K}" fill="url(#ZoGlB)"/><g clip-path="url(#ZoGlK)">` +
      points(taches, "#8a6428", 0.85) +
      `<ellipse cx="51" cy="35.4" rx="5" ry="2.2" fill="#b8a060" opacity=".25"/>` +
      `<path d="M22 37Q48 48 72 36V46H22Z" fill="#e8ece8" opacity=".6"/></g>` +
      pec("M55.6 28.4C52.4 29.2 50 31.4 49.6 33.6C52.2 33.2 54.6 31.6 56.4 29.6Z", "#f8f4b0", 0.4) +
      `<circle cx="59.6" cy="20.4" r="6.4" fill="#a8cc68"/>` +
      oeil(59.6, 20.4, 5.2, "ZoGlI", "#14141a") +
      `<path d="M70.4 25.4C72.6 25 73.6 26.6 73.4 28C73.2 29.4 71.6 30 70.2 29.4Z" fill="#fdfdf6" stroke="#d8d8c8" stroke-width=".4"/>` +
      `<path d="M71.4 27.6l1.8 -.1" stroke="#b8b0a0" stroke-width=".5" stroke-linecap="round"/>` +
      reflet(44, 14.6, 10, 2.4, -6, 0.7) +
      `</g>`;
  }

  /* ---------- Poisson-lune : argenté (dos bleu-gris, reflet doré, ventre blanc), grande dorsale et anale grises,
     queue-gouvernail festonnée, petite pectorale, œil cerclé de gris, petite bouche rose ---------- */
  {
    const K = "M22 8.6C40 4.4 58 5.8 66.4 15C72 21.4 71.8 32.4 65.8 38.8C57.8 46.6 38.4 47.4 22 44.6Z";
    D.zv_lune =
      "<defs>" +
      deg("ZoLuB", [[0, "#7f8da2"], [0.2, "#a6b2c2"], [0.42, "#dbe2ea"], [0.66, "#f6f8fb"], [1, "#ffffff"]]) +
      `<clipPath id="ZoLuK"><path d="${K}"/></clipPath>` +
      deg("ZoLuF", [[0, "#8e9aaa"], [1, "#c2cad4"]]) +
      deg("ZoLuG", [[0, "#c2cad4"], [1, "#8e9aaa"]]) +
      ecl("ZoLuS", "#8090a8", 0.1, 3.4, 3) +
      iris("ZoLuI", "#3a3a46", "#141420", "#07070c") +
      "</defs>" +
      `<g transform="${cadre(0.82)}"><g class="zvW tBob">` +
      /* grande dorsale et anale */
      ondule("M33.6 9.2L39.4 -7.4L46.4 7.4Z", "url(#ZoLuF)", 2.6, 0, "50% 100%", rayons(40, 8, [[36, 0.4], [38.4, -4.6], [40.6, -3.8], [43.4, 1.4]], "#6a7688", 0.45)) +
      ondule("M33.4 44.2L39.4 55.4L46 45.6Z", "url(#ZoLuG)", 2.6, 1.3, "50% 0", rayons(40, 45.6, [[36.2, 49.6], [38.8, 53.4], [41, 53], [43.6, 48.6]], "#6a7688", 0.45)) +
      `<path d="M33.6 9.2L39.4 -7.4L46.4 7.4M33.4 44.2L39.4 55.4L46 45.6" stroke="#6a7688" stroke-width=".5" fill="none" opacity=".6" stroke-linejoin="round"/>` +
      /* queue-gouvernail (clavus) festonnée */
      queue(
        "M23 8.2C19 8.6 16.6 11 17.4 14C15 16 15 19.6 17.2 21.6C15 23.6 15 27.4 17.2 29.4C15 31.6 15 35.2 17.4 37C16 39.8 17.6 43.6 23 45Z",
        2.4,
        "#a8b2c0",
        `<path d="M23 8.2C19 8.6 16.6 11 17.4 14C15 16 15 19.6 17.2 21.6C15 23.6 15 27.4 17.2 29.4C15 31.6 15 35.2 17.4 37C16 39.8 17.6 43.6 23 45" stroke="#6a7688" stroke-width=".7" fill="none"/>` +
          rayons(23, 26.6, [[18, 12], [17, 17.6], [16.6, 22.6], [16.6, 27], [16.6, 31.4], [17, 36.2], [18, 41.4]], "#6a7688", 0.4),
      ) +
      `<path d="${K}" fill="url(#ZoLuB)"/><g clip-path="url(#ZoLuK)"><rect x="20" y="4" width="54" height="44" fill="url(#ZoLuS)"/>` +
      `<path d="M22 13.6C40 9 56 9.6 66 15.6C56 13 40 13 22 17.6Z" fill="#f0e6b4" opacity=".55"/>` +
      `<g fill="#fff" opacity=".55"><ellipse cx="30" cy="14" rx="3" ry="2.4"/><ellipse cx="46" cy="18" rx="2" ry="3.6" transform="rotate(10 46 18)"/><ellipse cx="38" cy="10.6" rx="1.4" ry=".9"/><ellipse cx="57" cy="12.4" rx="1.2" ry=".8"/></g>` +
      `<path d="M22 38Q46 50 72 36V50H22Z" fill="#fff" opacity=".5"/></g>` +
      `<ellipse cx="57" cy="29.4" rx="2.2" ry="1.4" fill="#5a6478" opacity=".35"/>` +
      pec("M55.6 25.6C52.6 25.8 50.6 27.6 50.6 29.6C52.8 29.8 55 28.6 56.2 26.8Z", "#9aa6b6", 0.8) +
      `<circle cx="61.6" cy="24" r="4.3" fill="#c8ced8"/>` +
      oeil(61.6, 24, 3.4, "ZoLuI", "#14141e") +
      `<ellipse cx="71.4" cy="28.6" rx="1" ry=".8" fill="#ff9aa6"/>` +
      reflet(42, 11, 10, 1.8, -6, 0.5) +
      `</g></g>`;
  }

  /* ---------- Tortue de mer : vert tendre, carapace bombée à écailles claires bordées de vert foncé,
     plastron crème, grande nageoire avant et petites pattes arrière en mosaïque, tête ronde aux grands yeux ---------- */
  {
    const S = "M14.6 27C15.6 15 28.6 7.4 44 7.4C58 7.4 66.4 15 67.4 24.6C67.6 27 66.2 28.6 63.2 29C48 31.4 30.4 31.6 17.4 30.2C15.6 30 14.6 28.8 14.6 27Z";
    const hex = (x, y, rx, ry, g) => {
      let d = "";
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + 0.52 + ((g * 7 + k * 3) % 5) * 0.04, j = 1 + (((g * 5 + k * 11) % 7) - 3) * 0.035;
        d += (k ? "L" : "M") + f1(x + Math.cos(a) * rx * j) + " " + f1(y + Math.sin(a) * ry * j);
      }
      return d + "Z";
    };
    const cel = [[24.6, 12.8, 6.2, 5], [35.2, 9.8, 6.2, 4.6], [45.8, 9.4, 6.2, 4.6], [56.2, 11.8, 6, 4.8], [64.6, 17.8, 4, 4], [18.4, 21, 5.4, 4.6], [29, 19.6, 6, 4.8], [39.8, 18.8, 6.2, 4.8], [50.6, 19, 6.2, 4.8], [60.8, 21.6, 5.2, 4.2], [17.6, 27.8, 3.8, 2.1], [25, 28, 4.2, 2.2], [32.8, 28.3, 4.2, 2.2], [40.6, 28.4, 4.2, 2.2], [48.4, 28.4, 4.2, 2.2], [56.2, 28.1, 4.2, 2.2], [63.4, 27.2, 3.4, 2]];
    const mos = `<pattern id="ZoToE" width="3" height="2.6" patternUnits="userSpaceOnUse"><path d="M0 1.3L.75 0H2.25L3 1.3L2.25 2.6H.75Z" stroke="#3f7a22" stroke-width=".28" fill="none" opacity=".55"/></pattern>`;
    D.zv_tortue =
      "<defs>" +
      deg("ZoToB", [[0, "#9ccc5a"], [1, "#c8e488"]]) + rad("ZoToC", [[0, "#f0fac8"], [0.55, "#d4ee96"], [1, "#a8d464"]], 0.45, 0.4, 0.7) +
      `<clipPath id="ZoToK"><path d="${S}"/></clipPath>` +
      deg("ZoToP", [[0, "#7cd050"], [1, "#4aa838"]]) +
      mos +
      iris("ZoToI", "#3a3a32", "#14140e", "#07070c") +
      "</defs>" +
      `<g class="zvW tShy">` +
      /* pattes arrière et petite queue */
      `<path d="M15.6 26.6L9.6 28.4L15.8 29.8Z" fill="#5cb840"/>` +
      ondule("M22.4 29.6C19.4 33.6 14.6 36.6 10.4 37.2C9.4 36.2 10.4 34.6 12.6 33.4C15.8 31.8 18.6 30.4 20.2 29Z", "url(#ZoToP)", 2.2, 0.6, "100% 0", `<path d="M22.4 29.6C19.4 33.6 14.6 36.6 10.4 37.2C9.4 36.2 10.4 34.6 12.6 33.4C15.8 31.8 18.6 30.4 20.2 29Z" fill="url(#ZoToE)"/>`) +
      /* cou et tête */
      `<path d="M61 21.6C65.6 17.6 70.6 15.2 74.6 16C79.8 17 82.8 21.2 82 25.2C81.2 29.4 76.8 31.2 72.4 30.6C68.4 30 64.6 28.2 62.4 26.2Z" fill="url(#ZoToP)"/>` +
      `<path d="M61 21.6C65.6 17.6 70.6 15.2 74.6 16C79.8 17 82.8 21.2 82 25.2C81.2 29.4 76.8 31.2 72.4 30.6C68.4 30 64.6 28.2 62.4 26.2Z" fill="url(#ZoToE)"/>` +
      `<ellipse cx="76.6" cy="18.6" rx="3.4" ry="1.4" fill="#c8f0a0" opacity=".55" transform="rotate(-12 76.6 18.6)"/>` +
      /* carapace */
      `<path d="${S}" fill="url(#ZoToB)"/><g clip-path="url(#ZoToK)">` +
      cel.map(([x, y, a, b], i) => `<path d="${hex(x, y, a * 1.12, b * 1.12, i)}" fill="url(#ZoToC)" stroke="#5f8f2a" stroke-width="1" stroke-linejoin="round"/>`).join("") +
      `<g fill="none" stroke="#b8dc78" stroke-width=".5" opacity=".9">${cel.map(([x, y, a, b], i) => (b > 2.2 ? `<path d="${hex(x, y, a * 0.55, b * 0.5, i)}"/>` : "")).join("")}</g>` +
      `<path d="M15 9Q40 2 68 10V13Q40 6 15 13Z" fill="#fff" opacity=".22"/></g>` +
      `<path d="${S}" stroke="#7aa840" stroke-width=".6" fill="none" opacity=".6"/>` +
      /* plastron crème */
      `<path d="M15.4 28.6C30 31.8 50 31.6 66.8 27.6C66.6 30.6 64.4 33.2 60.4 33.8C46 36 30.4 35.8 19.4 33.4C16.6 32.6 15.4 31 15.4 28.6Z" fill="#f2eeb0"/>` +
      `<path d="M17 31.4Q40 35 64 31.6" stroke="#d8d090" stroke-width=".5" fill="none" opacity=".8"/>` +
      /* grande nageoire avant */
      ondule("M54.4 30.4C56.6 36.6 54.6 44.6 47.6 50.8C45.4 52.4 43.6 51.4 44.4 48.8C46.6 42.4 47.6 36.6 49.4 31Z", "url(#ZoToP)", 2, 0, "80% 0", `<path d="M54.4 30.4C56.6 36.6 54.6 44.6 47.6 50.8C45.4 52.4 43.6 51.4 44.4 48.8C46.6 42.4 47.6 36.6 49.4 31Z" fill="url(#ZoToE)"/><path d="M52.6 32Q53 40 47.6 47.6" stroke="#a8e080" stroke-width=".9" fill="none" opacity=".6" stroke-linecap="round"/>`) +
      `<ellipse cx="78.2" cy="26.4" rx="1.8" ry="1.1" fill="#ff9a9a" opacity=".7"/>` +
      `<path d="M80.4 26.8q.8 .8 1.6 .3" stroke="#2a3a18" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
      oeil(75.8, 21.6, 2.8, "ZoToI", "#14140e") +
      reflet(36, 10.6, 10, 1.6, -6, 0.5) +
      `</g>`;
  }

  /* ---------- Méduse : cloche rose translucide, bord rose vif, grands yeux et joues sur la cloche,
     bras buccaux pâles et froncés au centre, longs tentacules fins ---------- */
  {
    const tent = (x0, dx, y1, s) => {
      let d = `M${x0} 14.6`, x = x0;
      for (let y = 14.6, k = 0; y < y1; y += 6, k++) d += `Q${f1(x + (k % 2 ? -1.6 : 1.6) * s)} ${f1(y + 3)} ${f1((x += dx))} ${f1(y + 6)}`;
      return `<path d="${d}"/>`;
    };
    const bras = (x0, s, y1) => {
      let d = `M${x0 - 1.6} 15`, g = "";
      const P = [];
      for (let y = 15, k = 0; y <= y1; y += 3, k++) P.push([f1(x0 + Math.sin(k * 0.9 + s) * 1.6), y, 1.8 - (y - 15) / (y1 - 15) * 0.9]);
      P.forEach(([x, y, w]) => (d += `L${f1(x - w)} ${y}`));
      P.slice().reverse().forEach(([x, y, w]) => (d += `L${f1(x + w)} ${y}`));
      P.forEach(([x, y, w], i) => (g += `<ellipse cx="${f1(x + (i % 2 ? w : -w))}" cy="${y}" rx="1" ry=".8"/>`));
      return `<path d="${d}Z"/><g>${g}</g>`;
    };
    D.zv_meduse =
      "<defs>" +
      rad("ZoMeB", [[0, "#ffd2ee"], [0.55, "#ff9ad8"], [1, "#ff6ec4"]], 0.42, 0.3, 0.8) +
      deg("ZoMeR", [[0, "#ff88cc"], [1, "#ff3aa8"]]) +
      iris("ZoMeI", "#3a2a3a", "#160f18", "#07070c") +
      "</defs>" +
      `<g transform="${cadre(0.78)}"><g class="zvW tPulse">` +
      /* tentacules fins */
      ondule("M0 0Z", "none", 1, 0, "50% 0",
        `<g stroke="#ff74c4" stroke-width=".75" fill="none" stroke-linecap="round" opacity=".9">${tent(27.6, -0.3, 52, 1) + tent(32, 0.2, 55, -1) + tent(51.6, -0.1, 54, 1) + tent(56.6, 0.3, 50, -1)}</g>`) +
      ondule("M0 0Z", "none", 1.3, 0.5, "50% 0",
        `<g stroke="#ff8ad0" stroke-width=".65" fill="none" stroke-linecap="round" opacity=".85">${tent(29.6, 0.1, 47, -1) + tent(35, -0.2, 53, 1) + tent(49, 0.2, 51, -1) + tent(54.4, -0.2, 46, 1)}</g>`) +
      /* bras buccaux froncés */
      ondule("M0 0Z", "none", 1.8, 0.2, "50% 0", `<g fill="#ffd2ec" opacity=".9">${bras(39.6, 0, 40) + bras(44.4, 1.6, 43)}</g>`) +
      /* cloche */
      `<ellipse cx="42" cy="15" rx="16.4" ry="2.6" fill="#ffc0e4" opacity=".75"/>` +
      `<path d="M25.2 15.2C25 3.4 32.8 -6.2 42 -6.2C51.2 -6.2 59 3.4 58.8 15.2Z" fill="url(#ZoMeB)" opacity=".95"/>` +
      `<g fill="none" stroke="#ffe0f4" stroke-width=".8" opacity=".6"><circle cx="37" cy="1.6" r="2.4"/><circle cx="47" cy="1.6" r="2.4"/><circle cx="42" cy="-1.4" r="2.2"/></g>` +
      `<path d="M28 12Q42 9 56 12" stroke="#ffb8e2" stroke-width="1.2" fill="none" opacity=".5"/>` +
      `<ellipse cx="42" cy="14.8" rx="17.6" ry="2.2" fill="none" stroke="url(#ZoMeR)" stroke-width="2.4"/>` +
      `<path d="M27 13.6Q42 12.2 57 13.6" stroke="#ffd0ee" stroke-width=".6" fill="none" opacity=".8"/>` +
      `<ellipse cx="34.2" cy="10" rx="2" ry="1.1" fill="#ff7aa8" opacity=".7"/><ellipse cx="49.8" cy="10" rx="2" ry="1.1" fill="#ff7aa8" opacity=".7"/>` +
      oeil(37.2, 6.6, 2.8, "ZoMeI", "#14101a") +
      oeil(46.8, 6.6, 2.8, "ZoMeI", "#14101a") +
      `<path d="M40.8 9.6q1.2 1 2.4 0" stroke="#c83a8a" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
      reflet(34, -1.4, 4.4, 1.8, -40, 0.65) +
      `</g></g>`;
  }

  Object.assign(FSH, Object.fromEntries(Object.entries(D).map(([k, s]) => [k, () => s])));
})();
