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

  /* petite étoile à 4 branches (scintillement) */
  const scint = (x, y, r, c, o = 0.9) =>
    `<path d="M${x} ${f1(y - r)}Q${f1(x + r * 0.18)} ${f1(y - r * 0.18)} ${f1(x + r)} ${y}Q${f1(x + r * 0.18)} ${f1(y + r * 0.18)} ${x} ${f1(y + r)}Q${f1(x - r * 0.18)} ${f1(y + r * 0.18)} ${f1(x - r)} ${y}Q${f1(x - r * 0.18)} ${f1(y - r * 0.18)} ${x} ${f1(y - r)}Z" fill="${c}" opacity="${o}"/>`;
  /* étoile à 5 branches */
  const etoile5 = (x, y, R, r, a0 = -Math.PI / 2) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = a0 + (k * Math.PI) / 5, q = k % 2 ? r : R;
      d += (k ? "L" : "M") + f1(x + Math.cos(a) * q) + " " + f1(y + Math.sin(a) * q);
    }
    return d + "Z";
  };

  /* ---------- Betta royal : petit corps bleu nuit semé de points bleu clair, immense voile en demi-lune
     (dorsale + queue + anale) bleu roi à rayons et bord festonné, longues pelviennes bleu clair ---------- */
  {
    const cx = 37, cy = 25.6;
    let bord = "";
    const N = 64;
    for (let k = 0; k <= N; k++) {
      const a = (0.62 - (k / N) * 1.24) * Math.PI + Math.PI, fest = 1 + 0.035 * Math.cos(k * 1.05);
      const x = cx + Math.cos(a) * 32 * fest, y = cy + Math.sin(a) * 25.4 * fest;
      bord += (k ? "L" : "") + f1(x) + " " + f1(y);
    }
    const voile = `M58 20C52 10 46 4.8 40 3.4L${bord}C44 48.4 52 42 60 32.6Z`;
    const rays = [];
    for (let k = 0; k < 26; k++) {
      const a = (-0.6 + (k / 25) * 1.2) * Math.PI + Math.PI;
      rays.push([f1(cx + Math.cos(a) * 30), f1(cy + Math.sin(a) * 24)]);
    }
    const K = "M75.4 25.4C74.6 20.4 68.6 17.4 58.6 17.8C48 18.2 40 21.4 34.4 25.4C40 29.4 48 32.8 58.6 33.2C68.6 33.6 74.6 30.4 75.4 25.4Z";
    const pts = [];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 13; i++) pts.push([f1(37 + i * 2.6 + (r % 2) * 1.3), f1(19.6 + r * 2.4), 0.42]);
    D.zv_royal =
      "<defs>" +
      rad("ZoRoV", [[0, "#1e3cc8"], [0.55, "#2c56e4"], [0.9, "#3a6af0"], [1, "#5a8cff"]], 0.62, 0.5, 0.62) +
      deg("ZoRoB", [[0, "#121c5a"], [0.5, "#1c2e8a"], [1, "#2e4cb8"]]) +
      `<clipPath id="ZoRoK"><path d="${K}"/></clipPath>` +
      deg("ZoRoP", [[0, "#5aa8ff"], [1, "#a8dcff"]]) +
      iris("ZoRoI", "#3a3a4a", "#121218", "#07070c") +
      "</defs>" +
      `<g class="zvW tFlare">` +
      ondule(voile, "url(#ZoRoV)", 2.6, 0, "75% 50%", rayons(cx, cy, rays, "#8ab8ff", 0.5, 0.4) + `<path d="M${bord}" stroke="#7aa4ff" stroke-width=".8" fill="none" opacity=".6"/><path d="M38 4Q35 26 38 48" stroke="#1a34b0" stroke-width="1.4" fill="none" opacity=".45"/>`) +
      /* longues pelviennes */
      ondule("M57.6 32C58.6 38 59 44 60.6 48.6C61.4 49 62 48.6 61.8 47.6C61 42.6 60.6 37.4 60 32Z", "url(#ZoRoP)", 1.6, 0.3, "50% 0") +
      `<path d="${K}" fill="url(#ZoRoB)"/><g clip-path="url(#ZoRoK)">` +
      points(pts, "#7ad4ff", 0.85) +
      `<path d="M62 17Q71 18 76 25.4L76 17Z" fill="#0e1648" opacity=".6"/>` +
      `<path d="M34 30.4Q55 36 76 28V35H34Z" fill="#4a6ad8" opacity=".35"/></g>` +
      `<path class="zvGill" d="M65.6 19.4Q62.8 25.6 65.4 31.4" stroke="#d8303e" stroke-width="1.1" fill="none" stroke-linecap="round"/>` +
      oeil(69.6, 23.6, 3, "ZoRoI", "#0a0a12") +
      `<ellipse cx="75.6" cy="25.8" rx=".8" ry=".6" fill="#ff7a9a"/>` +
      reflet(52, 20, 8, 1.2, -4, 0.35) +
      `</g>`;
  }

  /* ---------- Poisson cristal : corps translucide irisé (rose, blanc, cyan) qui luit, hérissé d'éclats de cristal
     roses et cyan sur le dos, le ventre et la queue, œil cerclé de lavande, petite pointe rose sur la tête ---------- */
  {
    const K = "M77 26C75.4 19.6 68 15.4 56 15C44 14.6 34 18.6 27.4 24.4L27.4 28C34 33.6 44 37.6 56 37.4C68 37.2 75.4 32.4 77 26Z";
    const eclat = (x, y, a, h, w, c) => {
      const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      return `<path d="M${f1(x + nx * w)} ${f1(y + ny * w)}L${f1(x + ca * h)} ${f1(y + sa * h)}L${f1(x - nx * w)} ${f1(y - ny * w)}Z" fill="${c}"/><path d="M${f1(x + nx * w * 0.2)} ${f1(y + ny * w * 0.2)}L${f1(x + ca * h)} ${f1(y + sa * h)}" stroke="#fff" stroke-width=".45" opacity=".8"/>`;
    };
    const R = "#ff9ee2", C = "#8eeaff", L = "#c8b8ff";
    const dos = [[36, 19.6, -1.95, 11, 2.2, C], [40.6, 17.6, -1.85, 15, 2.4, R], [45.6, 16.2, -1.75, 13, 2.3, C], [50.6, 15.6, -1.68, 16, 2.4, R], [55.6, 15.4, -1.62, 12, 2.2, L], [60.6, 15.8, -1.55, 13, 2.2, R], [65, 16.8, -1.45, 8, 1.8, C]];
    const ventre = [[38, 33.4, 1.95, 8, 1.8, R], [44, 35.6, 1.85, 10, 2, C], [50, 36.8, 1.78, 9, 2, R], [56, 37.2, 1.7, 7, 1.8, L], [62, 36, 1.6, 5.4, 1.5, C]];
    const queue_ = [[28, 26, -2.55, 21, 2.2, R], [28, 26, -2.8, 19, 2, C], [28, 26, -3.0, 20, 2.1, L], [28, 26, 3.14, 18, 2, R], [28, 26, 2.95, 20, 2.1, C], [28, 26, 2.75, 19, 2, R], [28, 26, 2.5, 21, 2.2, L]];
    const face = (pts, c, o) => `<path d="M${pts.map(([x, y]) => x + " " + y).join("L")}Z" fill="${c}" opacity="${o}"/>`;
    D.zv_cristalf = "";
    D.crys =
      "<defs>" +
      rad("ZoCrH", [[0, "#ffffff", 0.9], [0.5, "#e8f8ff", 0.5], [1, "#c8f0ff", 0]]) +
      deg("ZoCrB", [[0, "#ffc6ec"], [0.3, "#fff4fb"], [0.55, "#d8fbff"], [0.8, "#b8f0ff"], [1, "#e8d4ff"]], 1, 0) +
      `<clipPath id="ZoCrK"><path d="${K}"/></clipPath>` +
      iris("ZoCrI", "#4a3a7a", "#16122a", "#07070c") +
      "</defs>" +
      `<g class="zvW tFlare">` +
      `<ellipse cx="54" cy="26" rx="30" ry="17" fill="url(#ZoCrH)"/>` +
      queue("M28 24C24 24 22 25 22 26C22 27 24 28 28 28Z", 1, "#ffd8f2", queue_.map((e) => eclat(...e)).join("")) +
      ondule("M0 0Z", "none", 1.8, 0, "50% 100%", dos.map((e) => eclat(...e)).join("")) +
      ondule("M0 0Z", "none", 1.8, 0.5, "50% 0", ventre.map((e) => eclat(...e)).join("")) +
      `<path d="${K}" fill="url(#ZoCrB)"/><g clip-path="url(#ZoCrK)">` +
      face([[34, 16], [44, 15], [40, 26]], "#fff", 0.5) +
      face([[44, 15], [56, 14.4], [50, 25]], "#ffb8e8", 0.45) +
      face([[56, 14.4], [68, 16.4], [60, 25]], "#a8f0ff", 0.45) +
      face([[30, 26], [40, 26], [36, 36]], "#a8ecff", 0.5) +
      face([[40, 26], [50, 25], [48, 38]], "#ffffff", 0.55) +
      face([[50, 25], [60, 25], [58, 38]], "#ffc8ee", 0.5) +
      face([[60, 25], [70, 22], [68, 36]], "#e0d0ff", 0.45) +
      `<path d="M30 26L40 26L50 25L60 25L70 22" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/>` +
      `<path d="M27 31Q52 42 78 30V40H27Z" fill="#ffe0f6" opacity=".45"/></g>` +
      `<path d="${K}" stroke="#ffffff" stroke-width=".7" fill="none" opacity=".75"/>` +
      eclat(64.4, 16.4, -1.4, 5.4, 1.4, "#ff7ad2") +
      pec("M58 28.6C55 29.6 53 31.8 52.6 34C55 33.4 57.2 31.6 58.6 29.6Z", "#c8f4ff", 0.5) +
      `<circle cx="69" cy="23.8" r="4.4" fill="#9a8af0"/>` +
      oeil(69, 23.8, 3.5, "ZoCrI", "#2a2050") +
      `<path d="M76.4 27.2q-1.2 .9 -2.4 .2" stroke="#c84aa0" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
      scint(18, 6, 2.6, "#fff") + scint(76, 8, 2, "#fff", 0.8) + scint(70, 44, 2.2, "#fff", 0.8) +
      reflet(50, 18, 10, 1.6, -4, 0.7) +
      `</g>`;
  }

  /* ---------- Poisson-lanterne : corps rond brun violacé semé de points pâles, grande bouche aux petites dents,
     œil cerclé de vert menthe, leurre au bout d'une tige recourbée qui luit, nageoires grises translucides ---------- */
  {
    const K = "M70.6 27C70.6 15 61 6.6 47.4 7C36 7.4 27.4 17 21.4 26.2L21.4 28.6C27.4 37.6 36 45.4 47.6 45.8C61 46.2 70.6 39 70.6 27Z";
    const pts = [];
    for (let r = 0; r < 7; r++)
      for (let i = 0; i < 9; i++) {
        const x = 28 + i * 4.6 + (r % 2) * 2.3, y = 12 + r * 4.6 + Math.sin(i * 0.7) * 0.6;
        Math.hypot((x - 47) / 23, (y - 26.6) / 18.6) < 0.92 && pts.push([f1(x), f1(y), 0.42]);
      }
    const dents = [60, 62, 64, 66, 68].map((x, i) => `<path d="M${x} ${f1(33.2 - i * 0.35)}l.9 1.5l.9 -1.6Z"/>`).join("");
    D.zv_lanterne =
      "<defs>" +
      deg("ZoLaB", [[0, "#3e3248"], [0.3, "#54443e"], [0.7, "#7a5e50"], [1, "#94766a"]]) +
      `<clipPath id="ZoLaK"><path d="${K}"/></clipPath>` +
      deg("ZoLaF", [[0, "#a8acb4", 0.85], [1, "#7a8088", 0.85]], 1, 0) +
      rad("ZoLaL", [[0, "#d8fff2", 0.95], [0.35, "#9af0d6", 0.55], [1, "#9af0d6", 0]]) +
      iris("ZoLaI", "#3a3a3a", "#121212", "#07070c") +
      "</defs>" +
      `<g transform="${cadre(0.92)}"><g class="zvW tPuff">` +
      queue("M22 25C17 20 11 17 6.6 17.6C9 22 9.6 25 9.6 27.4C9.6 29.8 9 32.8 6.6 37.2C11 37.8 17 34.8 22 30Z", 0.9, "url(#ZoLaF)", rayons(21.6, 27.4, [[8, 18.6], [9.4, 23], [9.6, 27.4], [9.4, 31.8], [8, 36.2]], "#5a5e66", 0.45)) +
      ondule("M30 12.6C27.6 7.6 28.4 3 31.2 1.6C33 4.6 35 8 36.4 10.4Z", "url(#ZoLaF)", 2, 0, "70% 100%") +
      ondule("M32 42C29.6 46.6 30.4 50.2 33.4 51C34.6 48.4 36.4 45.6 37.6 43.6Z", "url(#ZoLaF)", 2, 0.4, "70% 0") +
      /* tige du leurre et lumière */
      `<path d="M51.4 7.4C51.4 0 56 -5 61 -5C65.4 -5 67.8 -2 68 1.4" stroke="#4a3a34" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
      `<circle cx="68.2" cy="3.4" r="11" fill="url(#ZoLaL)"/><circle cx="68.2" cy="3.4" r="2.8" fill="#9af0d8"/><circle cx="67.4" cy="2.6" r=".8" fill="#fff" opacity=".9"/>` +
      `<path d="${K}" fill="url(#ZoLaB)"/><g clip-path="url(#ZoLaK)">` +
      `<path d="M26 18C36 9 54 6 70 16L70 8H26Z" fill="#6a5a9a" opacity=".35"/>` +
      points(pts, "#e0d0c0", 0.55) +
      `<path d="M21 34Q46 50 72 34V48H21Z" fill="#a8887a" opacity=".35"/></g>` +
      pec("M47.6 30C44.6 30.8 42.6 33 42.4 35.4C45 35 47.2 33.2 48.4 31Z", "#8a8e96", 0.6) +
      /* grande bouche et petites dents */
      `<path d="M57.6 33.4Q64 34.6 70.4 31.4Q64 36.6 57.6 33.4Z" fill="#2a1a1a"/>` +
      `<g fill="#fff">${dents}</g>` +
      `<ellipse cx="60.2" cy="30" rx="2.4" ry="1.3" fill="#c87a7a" opacity=".55"/>` +
      `<circle cx="61.6" cy="20.6" r="4.6" fill="#8ae8cc"/>` +
      oeil(61.6, 20.6, 3.7, "ZoLaI", "#141414") +
      reflet(42, 12.6, 10, 2, -12, 0.25) +
      `</g></g>`;
  }

  /* ---------- Lumignon étoilé : petit poisson rond tout blanc qui luit, paillettes dorées, nageoires lavande,
     leurre lavande au bout duquel brille une étoile jaune, grand œil noir, petite bouche rose ---------- */
  {
    const pail = semis(22, 41, 70, 13, 43, 0.5, 0.9, 61).filter(([x, y]) => Math.hypot(x - 55, y - 28) < 16.4 && Math.hypot(x - 64.6, y - 25.6) > 5.4);
    D.lumignon =
      "<defs>" +
      rad("ZoLmH", [[0, "#ffffff", 0.95], [0.55, "#f4f8ff", 0.55], [1, "#e8f0ff", 0]]) +
      rad("ZoLmB", [[0, "#ffffff"], [0.75, "#fbfaff"], [1, "#ece8fb"]], 0.42, 0.38, 0.62) +
      deg("ZoLmT", [[0, "#efe8ff"], [1, "#c8b8f4"]], 1, 0) +
      rad("ZoLmS", [[0, "#fff8c8", 0.9], [1, "#fff8c8", 0]]) +
      iris("ZoLmI", "#3a3a4a", "#121218", "#07070c") +
      "</defs>" +
      `<g transform="${cadre(0.9)}"><g class="zvW tFlare">` +
      `<circle cx="54" cy="28" r="26" fill="url(#ZoLmH)"/>` +
      queue("M39 23C33 15 24 11 17 12C20.4 18 21.4 24 21.4 28C21.4 32 20.4 38 17 44C24 45 33 41 39 33Z", 1, "url(#ZoLmT)", rayons(38.6, 28, [[18.4, 13], [20.4, 18.6], [21.4, 24], [21.6, 28], [21.4, 32], [20.4, 37.4], [18.4, 43]], "#a898e0", 0.5)) +
      ondule("M50 11C51.4 7.6 54.4 6.4 57 7C57 8.6 57.2 10 57.4 11.4Z", "#d8ccf8", 1.6, 0, "30% 100%") +
      ondule("M49 44.6C50.4 48 53.4 49.4 56 48.8C56 47.2 56.2 45.8 56.4 44.6Z", "#d8ccf8", 1.6, 0.4, "30% 0") +
      `<path d="M57 10.4C57 3 60 -1.6 64.6 -2.6" stroke="#d0c4f6" stroke-width="1.1" fill="none" stroke-linecap="round"/>` +
      `<circle cx="66" cy="-3" r="6" fill="url(#ZoLmS)"/>` +
      `<path d="${etoile5(66, -3, 3.4, 1.5)}" fill="#ffd84a" stroke="#f0b828" stroke-width=".4" stroke-linejoin="round"/>` +
      `<circle cx="55" cy="28" r="17.6" fill="url(#ZoLmB)"/>` +
      `<g fill="#ffe27a">${pail.map(([x, y, r]) => scint(x, y, r, "#ffe27a", 0.85)).join("")}</g>` +
      `<path d="M52.6 23.6Q49.6 28.6 52.4 34" stroke="#d8d0f4" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/>` +
      pec("M58.4 30.4C56.4 32.4 55.6 34.8 56.2 36.8C58.2 35.6 59.4 33.4 59.4 31Z", "#d0c4f6", 0.6) +
      `<ellipse cx="67.6" cy="32.4" rx="2.2" ry="1.2" fill="#ffb4c8" opacity=".55"/>` +
      oeil(65, 25.6, 4.1, "ZoLmI", "#0c0c12") +
      `<ellipse cx="72.4" cy="29.6" rx="1" ry=".8" fill="#ff8aa8"/>` +
      scint(30, 8, 2, "#fff", 0.9) + scint(76, 44, 1.8, "#fff", 0.8) +
      `</g></g>`;
  }

  /* ---------- Platy corail : rouge corail sur le dos, crème au ventre, tirets blancs, queue en éventail rose pâle,
     petites nageoires pâles, grand œil noir ---------- */
  {
    const K = "M75 27C74 19 65 13.4 53 13.4C42 13.4 34 19 29 25L29 30C34 35.4 42 40.6 53 40.6C65 40.6 74 35 75 27Z";
    const tirets = semis(34, 34, 70, 16, 31, 0.6, 1.1, 13).filter(([x, y]) => y < 33 - (x - 34) * 0.1 && Math.hypot(x - 66, y - 23) > 5.6);
    D.zv_platy =
      "<defs>" +
      deg("ZoPlB", [[0, "#ec4630"], [0.32, "#ff6e4e"], [0.62, "#ffb898"], [0.85, "#fff0e2"], [1, "#fff8f0"]]) +
      `<clipPath id="ZoPlK"><path d="${K}"/></clipPath>` +
      deg("ZoPlT", [[0, "#ffe6e0"], [1, "#ffc4b8"]], 1, 0) +
      iris("ZoPlI", "#3a3a40", "#121216", "#07070c") +
      "</defs>" +
      `<g class="zvW tRoll">` +
      queue("M30 24.6C25 18 17 14 11 15C8.4 20 7.6 24 7.6 27.6C7.6 31.2 8.4 35 11 40C17 41 25 37 30 30.4Z", 0.8, "url(#ZoPlT)", rayons(29.6, 27.5, [[11.4, 16], [9, 20.6], [8, 25], [8, 30], [9, 34.4], [11.4, 39]], "#f08a80", 0.5)) +
      ondule("M47 14C48.6 9.4 52 6.6 54.6 6.4C55.4 8.6 56 11.4 56.4 13.6Z", "#ffc8bc", 1.8, 0, "30% 100%", `<path d="M50 13L52.6 8.4M53 13.4L54.4 8" stroke="#f08a80" stroke-width=".4" opacity=".5"/>`) +
      ondule("M44 39.4C45 43 47.4 44.6 49.8 44.4C50 42.8 50.2 41.4 50.4 40.2Z", "#ffd4c8", 1.8, 0.3, "30% 0") +
      `<path d="${K}" fill="url(#ZoPlB)"/><g clip-path="url(#ZoPlK)">` +
      `<g fill="#fff" opacity=".85">${tirets.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${f1(r * 0.6)}" ry=".32"/>`).join("")}</g>` +
      `<path d="M29 33Q52 44 76 32V42H29Z" fill="#fff6ee" opacity=".5"/></g>` +
      `<path class="zvGill" d="M62 19Q58.4 26.6 61.6 34" stroke="#e86a50" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".55"/>` +
      pec("M60.4 30C57.6 31.2 55.6 33.6 55.4 35.8C58 35.2 60 33.2 61.2 31.2Z", "#ffd8cc", 0.5) +
      `<ellipse cx="66.6" cy="30.6" rx="2" ry="1.1" fill="#ff9a9a" opacity=".5"/>` +
      oeil(66.4, 23.2, 4, "ZoPlI", "#0c0c12") +
      `<ellipse cx="75" cy="27.8" rx=".9" ry=".7" fill="#ff8a96"/>` +
      reflet(48, 17.4, 9, 2, -6, 0.5) +
      `</g>`;
  }

  /* ---------- Gourami perlé : gris brun semé de perles blanches, ligne noire ondulée, gorge et ventre orange,
     grandes nageoires grises translucides perlées, œil cerclé d'orange, longs filaments jaune orangé ---------- */
  {
    const K = "M74.4 21.6C72.6 14.6 64.6 10.4 52.6 10.8C42 11.2 34 15.6 30 21L30 29.6C34 34.6 42 38 52.6 38.2C64.6 38.4 72.6 33 74.4 26Z";
    const perles = [];
    for (let r = 0; r < 10; r++)
      for (let i = 0; i < 17; i++) perles.push([f1(31.4 + i * 2.6 + (r % 2) * 1.3), f1(12.4 + r * 2.6), 0.42]);
    let ligne = "M32 23.4";
    for (let x = 32, k = 0; x < 70; x += 2.4, k++) ligne += `Q${f1(x + 1.2)} ${f1(23.4 - (x - 32) * 0.08 + (k % 2 ? 1 : -1))} ${f1(x + 2.4)} ${f1(23.4 - (x + 2.4 - 32) * 0.08)}`;
    D.zv_gourami =
      "<defs>" +
      deg("ZoGoB", [[0, "#6e645c"], [0.35, "#8e847c"], [0.7, "#bdb6b0"], [1, "#e4e0dc"]]) +
      `<clipPath id="ZoGoK"><path d="${K}"/></clipPath>` +
      rad("ZoGoO", [[0, "#ffa860", 0.95], [0.6, "#ffb878", 0.6], [1, "#ffc890", 0]], 0.5, 0.5, 0.5) +
      deg("ZoGoF", [[0, "#d4d4d2", 0.9], [1, "#a8a6a4", 0.85]]) +
      iris("ZoGoI", "#3a3030", "#121010", "#07070c") +
      "</defs>" +
      `<g class="zvW tRoll">` +
      queue("M31 21.6C25 15.6 17 13 11 14C8 19 7.4 23 7.4 26C7.4 29 8 33 11 38C17 39 25 36 31 30Z", 0.9, "url(#ZoGoF)", points(semis(14, 10, 28, 16, 36, 0.35, 0.6, 5), "#fff", 0.8) + rayons(30.6, 26, [[11, 15], [8.6, 20], [7.8, 26], [8.6, 32], [11, 37]], "#8a8884", 0.35)) +
      ondule("M40 13C40 6 45 2.6 51 2.8C55 3 57.4 6 57.4 11L52 11Z", "url(#ZoGoF)", 2.2, 0, "50% 100%", points(semis(8, 42, 56, 4, 11, 0.3, 0.5, 9), "#fff", 0.75)) +
      ondule("M31 30C36 36 44 41 52 43.4C56 44.4 60 43.4 62 37.4L52 37.6Z", "url(#ZoGoF)", 2.2, 0.4, "50% 0", `<path d="M33 32Q44 42 60 41" stroke="#8a8884" stroke-width=".4" fill="none" opacity=".5"/>` + points(semis(9, 36, 58, 37, 42, 0.3, 0.5, 11), "#fff", 0.75)) +
      `<path d="${K}" fill="url(#ZoGoB)"/><g clip-path="url(#ZoGoK)">` +
      `<ellipse cx="62" cy="34" rx="15" ry="9" fill="url(#ZoGoO)"/>` +
      points(perles, "#fff", 0.8) +
      `<path d="${ligne}" stroke="#3a322e" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/>` +
      `<path d="M30 33Q52 41 76 31V40H30Z" fill="#f4f0ec" opacity=".3"/></g>` +
      `<path class="zvGill" d="M63 15Q59.6 23 62.6 32" stroke="#5a504a" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".5"/>` +
      /* longs filaments (pelviennes) */
      ondule("M0 0Z", "none", 2, 0.2, "0 0", `<g stroke="#ffc060" stroke-width=".8" fill="none" stroke-linecap="round"><path d="M55.4 35.4C57 41 60 46 66.4 50.4"/><path d="M56.4 35.2C58.6 40.6 62 45 68.6 48.6"/></g>`) +
      pec("M59 26.4C56 27.4 54 29.8 53.8 32C56.4 31.4 58.4 29.4 59.6 27.4Z", "#cfcac4", 0.5) +
      `<circle cx="68.2" cy="18.8" r="4.4" fill="#e0782e"/>` +
      oeil(68.2, 18.8, 3.4, "ZoGoI", "#141010") +
      `<ellipse cx="74.6" cy="23.6" rx=".9" ry=".7" fill="#ff9aa0"/>` +
      reflet(48, 14.4, 9, 1.6, -6, 0.35) +
      `</g>`;
  }

  /* ---------- outils du lot 3 ---------- */
  /* contour d'un corps de poisson d'après profil() de especes-3d.js : G = [x0, x1, xc, H, pf, pb] (unités 3D),
     échelle s, origine (ox, oy) ; dessous × 0,92 comme bodyGeo. X(x), Y(y) = passage en coordonnées du dessin. */
  const corps = (G, s, ox, oy, n = 40) => {
    const [x0, x1, xc, H, pf, pb] = G;
    const pr = (x) => {
      if (x < x0 || x > x1) return 0;
      const fr = x >= xc, u = Math.min(1, Math.abs(x - xc) / (fr ? x1 - xc : xc - x0)), p = fr ? pf : pb;
      return H * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
    };
    const T = [], B = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * (0.5 - 0.5 * Math.cos((Math.PI * i) / n)), h = pr(x);
      T.push(f1(ox + x * s) + " " + f1(oy - h * s));
      B.push(f1(ox + x * s) + " " + f1(oy + h * 0.92 * s));
    }
    return { d: "M" + T.join("L") + "L" + B.reverse().join("L") + "Z", pr, X: (x) => f1(ox + x * s), Y: (y) => f1(oy - y * s) };
  };
  /* courbe lisse (Catmull-Rom → Bézier) par des points, fermée ou non */
  const cr = (P, z = 1) => {
    const n = P.length, q = (v) => f1(v[0]) + " " + f1(v[1]), g = (i) => P[z ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = "M" + q(P[0]);
    for (let i = 0; i < (z ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += "C" + q([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + " " + q([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + " " + q(p2);
    }
    return d + (z ? "Z" : "");
  };
  /* point d'une Bézier cubique */
  const bz = (a, b, c, d, t) => [0, 1].map((j) => (1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * d[j]);
  /* gros yeux noirs brillants des bébés et des mammifères (K.eye) */
  const mignon = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#0b0d16"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.74)}" fill="#1c2236"/><g class="zvLook"><circle cx="${f1(x + r * 0.08)}" cy="${f1(y + r * 0.08)}" r="${f1(r * 0.5)}" fill="#05060c"/></g><ellipse cx="${f1(x + r * 0.3)}" cy="${f1(y - r * 0.36)}" rx="${f1(r * 0.36)}" ry="${f1(r * 0.28)}" fill="#fff" transform="rotate(-25 ${f1(x + r * 0.3)} ${f1(y - r * 0.36)})"/><circle cx="${f1(x - r * 0.36)}" cy="${f1(y + r * 0.38)}" r="${f1(r * 0.14)}" fill="#fff" opacity=".85"/>`;

  /* ---------- Bébé pingouin : gros corps en œuf de duvet gris argenté, tête noire posée dessus, masque blanc
     autour de l'œil jusqu'au bec, petit bec noir entrouvert, aileron court, petites pattes sombres ---------- */
  {
    const B = [];
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * Math.PI * 2, s = Math.sin(a), rx = s > 0 ? 16.2 : 15, f = 1 + 0.008 * Math.sin(a * 17) + 0.005 * Math.sin(a * 29 + 1);
      B.push([42 + Math.cos(a) * rx * f, 31 + s * 17.4 * f]);
    }
    const duvet = semis(46, 28, 57, 16, 47, 0.7, 1.6, 33).filter(([x, y]) => Math.hypot((x - 42) / 15, (y - 31) / 17) < 0.92);
    D.zv_bebeping =
      "<defs>" +
      rad("ZoBpB", [[0, "#e4eaf2"], [0.45, "#bcc6d4"], [0.85, "#97a3b6"], [1, "#7e8aa0"]], 0.64, 0.3, 0.78) +
      `<clipPath id="ZoBpK"><path d="${cr(B)}"/></clipPath>` +
      rad("ZoBpH", [[0, "#4a4a56"], [0.5, "#1c1c24"], [1, "#0c0c10"]], 0.66, 0.26, 0.7) +
      `<clipPath id="ZoBpT"><ellipse cx="43.8" cy="11.2" rx="10.2" ry="9.6"/></clipPath>` +
      rad("ZoBpM", [[0, "#ffffff"], [0.7, "#f4f4f2"], [1, "#d8dadf"]], 0.55, 0.4, 0.65) +
      "</defs>" +
      `<g class="zvW tBob">` +
      /* pattes */
      `<ellipse cx="44.4" cy="48.8" rx="3.6" ry="1.1" fill="#26262c"/><ellipse cx="47.8" cy="48.5" rx="3.8" ry="1.2" fill="#3a3a42"/>` +
      /* corps de duvet */
      `<path d="${cr(B)}" fill="url(#ZoBpB)"/><g clip-path="url(#ZoBpK)">` +
      `<g fill="#f2f5fa" opacity=".13">${duvet.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.7)}" transform="rotate(${(i * 37) % 60 - 30} ${x} ${y})"/>`).join("")}</g>` +
      
      `<g stroke="#f4f6fa" stroke-width=".45" fill="none" opacity=".3" stroke-linecap="round">${semis(18, 34, 56, 18, 44, 0, 1, 5).map(([x, y]) => `<path d="M${x} ${y}q1 -.9 2 0"/>`).join("")}</g>` +
      `<path d="M26 40Q42 54 58 40V50H26Z" fill="#5a6070" opacity=".22"/></g>` +
      `<path d="${cr(B)}" stroke="#7c8290" stroke-width=".5" fill="none" opacity=".5"/>` +
      /* aileron */
      pec("M41 22.6C38.2 26 37.6 31.6 39 37.2C39.6 38.6 40.8 38.4 41.2 37C42.4 32 42.8 26.6 42.4 23Z", "#aab4c4", 1.4, "50% 0") +
      `<path d="M38.6 27Q38 32 39.4 37" stroke="#8a96aa" stroke-width=".5" fill="none" opacity=".6"/>` +
      /* tête noire et masque blanc */
      `<ellipse cx="43.8" cy="11.2" rx="10.2" ry="9.6" fill="url(#ZoBpH)"/><g clip-path="url(#ZoBpT)">` +
      `<path d="M42 12.4C42.4 8 46.4 5.4 50.6 5.8C54.2 6.2 55.4 9 55.4 11.4C55.4 14.6 53.4 17.2 49.4 17.4C45.4 17.6 41.8 16 42 12.4Z" fill="url(#ZoBpM)"/>` +
      `<path d="M36 4Q44 1 52 4" stroke="#6a6a78" stroke-width="1.4" fill="none" opacity=".35" stroke-linecap="round"/></g>` +
      /* bec entrouvert */
      `<path d="M52.8 11.4L57.8 12.3L52.9 13.3Z" fill="#15161a"/><path d="M52.9 13.5L57 13.9L52.7 14.6Z" fill="#2a2b32"/>` +
      `<ellipse cx="47.4" cy="14.6" rx="2" ry="1.1" fill="#ffb4c4" opacity=".55"/>` +
      mignon(50.4, 10.6, 3.5) +
      `</g>`;
  }

  /* ---------- Bébé phoque : blanchon tout rond, fourrure blanche duveteuse (ventre bleuté), grosse tête ronde,
     grands yeux noirs humides, coussinets de moustaches, truffe noire, nageoire avant griffue, nageoires arrière ---------- */
  {
    const X = (x) => f1(47.2 + x * 68), Y = (y) => f1(27 - y * 68);
    const poils = semis(40, 18, 76, 15, 38, 0, 1, 17).filter(([x, y]) => Math.hypot((x - 40.4) / 24, (y - 27) / 13) < 0.9 || Math.hypot((x - 66.2) / 12, (y - 24.6) / 11.4) < 0.85);
    const arr = (y2, o) => `<path d="M21 ${f1(25.6 + o)}C16 ${f1(25 + o)} 10.6 ${f1(y2 - 2.2)} 6.6 ${y2}C9.4 ${f1(y2 + 2.6 * Math.sign(o))} 15 ${f1(28.6 + o)} 21 ${f1(28.4 + o)}Z" fill="url(#ZoPhN)" stroke="#c4d0e0" stroke-width=".5"/><path d="M19 ${f1(26.9 + o)}L9.6 ${f1(y2 + 0.2 * Math.sign(o))}" stroke="#c4d0e0" stroke-width=".45" opacity=".8"/>`;
    D.zv_phoque =
      "<defs>" +
      `<linearGradient id="ZoPhB" gradientUnits="userSpaceOnUse" x1="0" y1="11" x2="0" y2="41"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f4f4f0"/><stop offset=".78" stop-color="#e2e8f2"/><stop offset="1" stop-color="#c8d4e8"/></linearGradient>` +
      `<clipPath id="ZoPhK"><ellipse cx="40.4" cy="27" rx="24.5" ry="13.6"/><ellipse cx="66.2" cy="24.6" rx="12.9" ry="12.2"/></clipPath>` +
      deg("ZoPhN", [[0, "#f4f6fa"], [1, "#d4dde9"]]) +
      rad("ZoPhP", [[0, "#ffffff"], [0.7, "#eef0f2"], [1, "#d6dbe2"]], 0.4, 0.35, 0.7) +
      "</defs>" +
      `<g class="zvW tRoll">` +
      /* nageoires arrière en éventail */
      `<g class="zvTail" style="animation-duration:1.4s;transform-origin:100% 50%">${arr(21.6, -0.8) + arr(31.6, 0.8)}</g>` +
      /* corps et tête */
      `<g stroke="#c4d0e0" stroke-width="1.2"><ellipse cx="40.4" cy="27" rx="24.5" ry="13.6"/><ellipse cx="66.2" cy="24.6" rx="12.9" ry="12.2"/></g>` +
      `<g fill="url(#ZoPhB)"><ellipse cx="40.4" cy="27" rx="24.5" ry="13.6"/><ellipse cx="66.2" cy="24.6" rx="12.9" ry="12.2"/></g>` +
      `<g clip-path="url(#ZoPhK)">` +
      `<g stroke="#b8c6da" stroke-width=".5" fill="none" opacity=".45" stroke-linecap="round">${poils.map(([x, y], i) => `<path d="M${x} ${y}q-1.4 ${i % 2 ? 0.5 : -0.5} -2.6 0"/>`).join("")}</g>` +
      `<g fill="#fff" opacity=".6"><ellipse cx="36" cy="17.4" rx="10" ry="2.4" transform="rotate(-4 36 17.4)"/><ellipse cx="63" cy="15.6" rx="5" ry="2" transform="rotate(-14 63 15.6)"/></g>` +
      `<path d="M18 33Q44 46 72 33V44H18Z" fill="#a8b8d4" opacity=".25"/></g>` +
      /* nageoire avant griffue */
      pec(`M${X(0.1)} 34.6C58.6 34.4 63.4 35.6 66.6 37.4C67.4 38.2 67 39.4 65.8 39.4C62 39.2 57.8 37.8 ${X(0.1)} 37Z`, "url(#ZoPhN)", 1.1, "0 30%") +
      `<g fill="#4a4240"><ellipse cx="66.6" cy="38.6" rx=".55" ry=".45"/><ellipse cx="65.4" cy="39.2" rx=".55" ry=".45"/><ellipse cx="64.2" cy="39.3" rx=".5" ry=".42"/></g>` +
      /* museau : coussinets, truffe, moustaches */
      `<ellipse cx="75.8" cy="28.2" rx="3.6" ry="2.8" fill="url(#ZoPhP)"/><ellipse cx="${X(0.44)}" cy="${Y(-0.01)}" rx="3.7" ry="2.9" fill="url(#ZoPhP)"/>` +
      `<g fill="#8a8480" opacity=".7"><circle cx="76.4" cy="27.6" r=".3"/><circle cx="77.8" cy="28.6" r=".3"/><circle cx="76.8" cy="29.2" r=".3"/><circle cx="78.6" cy="27.2" r=".3"/></g>` +
      `<g stroke="#cfcac2" stroke-width=".38" fill="none" stroke-linecap="round"><path d="M78.6 26.9Q81 26 83.6 25.4"/><path d="M79 28Q81.4 27.9 83.8 28.2"/><path d="M78.6 29Q81 29.8 83.2 30.8"/></g>` +
      `<ellipse cx="${X(0.488)}" cy="${Y(0.024)}" rx="1.9" ry="1.4" fill="#1d1a1c"/><ellipse cx="80" cy="24.9" rx=".6" ry=".35" fill="#fff" opacity=".7"/>` +
      `<path class="zvM" d="M80.4 26.8Q80.6 29 79 30" stroke="#8a8480" stroke-width=".45" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="72" cy="27" rx="2.4" ry="1.3" fill="#ffb4c4" opacity=".5"/>` +
      `<ellipse cx="74.6" cy="20.6" rx="5" ry="4.6" fill="#dde4ee" opacity=".6"/>` +
      mignon(+X(0.41), +Y(0.1), 3.9) +
      `</g>`;
  }

  /* ---------- Béluga : blanc nacré (ventre bleuté), melon rond qui déborde du front, court rostre, sourire,
     crête dorsale à peine marquée, pectorales en palette, caudale horizontale ---------- */
  {
    const C = corps([-0.78, 0.46, -0.06, 0.25, 1.7, 1.5], 50, 52.5, 25);
    let crete = "";
    for (let x = -0.55; x <= 0.12; x += 0.05) crete += (crete ? "L" : "M") + C.X(x) + " " + f1(+C.Y(C.pr(x)) + 1.4);
    const fl = (y2, o) => `<path d="M17.4 ${f1(25 + o * 0.6)}C13 ${f1(25 + o * 2.4)} 8.6 ${f1(y2 - o * 2.4)} 4.6 ${y2}C8 ${f1(y2 + o * 2.6)} 13 ${f1(25 + o * 3)} 17.4 ${f1(25 + o * 1.6)}Z" fill="#e2eaf2" stroke="#b0c2d2" stroke-width=".5"/>`;
    D.zv_beluga =
      "<defs>" +
      `<linearGradient id="ZoBeB" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="37"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#f7f8f6"/><stop offset=".68" stop-color="#e4ecf4"/><stop offset="1" stop-color="#c2d4e8"/></linearGradient>` +
      `<clipPath id="ZoBeK"><path d="${C.d}"/><ellipse cx="69" cy="22" rx="10" ry="8.5"/><ellipse cx="76.5" cy="28" rx="4" ry="2.5"/></clipPath>` +
      deg("ZoBeN", [[0, "#ffe6f4", 0], [0.5, "#ffe6f4", 0.5], [1, "#e6f0ff", 0]], 1, 0) +
      "</defs>" +
      `<g class="zvW tBob">` +
      `<g class="zvTail" style="animation-duration:2.2s;transform-origin:100% 50%">${fl(20.4, -1) + fl(29.6, 1)}</g>` +
      /* contour puis corps, melon et rostre d'un seul blanc */
      `<g stroke="#a8bccd" stroke-width="1.3"><path d="${C.d}"/><ellipse cx="69" cy="22" rx="10" ry="8.5"/><ellipse cx="76.5" cy="28" rx="4" ry="2.5"/></g>` +
      `<g fill="url(#ZoBeB)"><path d="${C.d}"/><ellipse cx="69" cy="22" rx="10" ry="8.5"/><ellipse cx="76.5" cy="28" rx="4" ry="2.5"/></g>` +
      `<g clip-path="url(#ZoBeK)">` +
      `<path d="M14 20Q40 12 66 15L66 22Q40 19 14 26Z" fill="url(#ZoBeN)"/>` +
      `<path d="${crete}" stroke="#d2dde8" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".7"/>` +
      `<path d="M58 15.6C62 12.6 68 12.4 72 14.6C68 13.8 63 14.2 58 17Z" fill="#fff" opacity=".9"/>` +
      `<path d="M14 30Q44 41 80 30V40H14Z" fill="#9fb2c6" opacity=".25"/></g>` +
      /* pectorale en palette */
      pec("M63 31C60.6 33.8 56.4 36.8 52.6 38.4C51 39 50.4 37.8 51.4 36.8C54.4 34 58 31.6 61.6 30.2Z", "#d6e4f0", 1.4, "100% 0") +
      `<path d="M63 31C60.6 33.8 56.4 36.8 52.6 38.4C51 39 50.4 37.8 51.4 36.8" stroke="#a8bccd" stroke-width=".5" fill="none"/>` +
      /* sourire et joue */
      `<path class="zvM" d="M71.8 29Q75.4 30.8 79 28.2" stroke="#8a98a8" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="72.4" cy="27.6" rx="2.2" ry="1.1" fill="#ffb4c8" opacity=".55"/>` +
      mignon(+C.X(0.37), +C.Y(0), 2.8) +
      reflet(50, 15.4, 10, 1.4, -4, 0.6) +
      `</g>`;
  }

  /* ---------- Diable bleu du Sud : ovale bleu roi (dos bleu nuit, ventre clair) à écailles nettes, trait sombre
     dans l'œil cerclé d'or, dorsale translucide aux pointes orangées, ventrale pointue liserée de blanc,
     anale ronde et queue fourchue translucides à rayons clairs ---------- */
  {
    const s = 44, C = corps([-0.62, 0.56, 0, 0.3, 1.6, 1.4], s, 53.5, 25), P = (x, y) => [+C.X(x), +C.Y(y)];
    const hf = (u) => 0.14 + 0.12 * (1 - Math.abs(u - 0.35)), dp = (tx, ty) => {
      const u = tx / 256, x = -0.6 + 0.78 * u;
      return P(x, C.pr(x) * 0.78 + hf(u) * (1 - ty / 256));
    };
    /* dorsale : bord arrière arrondi puis épines (texture dorsE) */
    const DO = [];
    for (let k = 0; k <= 6; k++) DO.push(dp(...bz([0, 256], [0, 120], [20, 40], [60, 30], k / 6)));
    const tips = [], bases = [];
    for (let x = 60; x < 250; x += 24) {
      DO.push(dp(x + 12, 6 + (x / 256) * 40), dp(x + 24, 40 + (x / 256) * 50));
      tips.push([dp(x + 4, 30 + (x / 256) * 44), dp(x + 12, 6 + (x / 256) * 40), dp(x + 20, 30 + (x / 256) * 46)]);
      bases.push(dp(x + 12, 14 + (x / 256) * 40));
    }
    DO.push(dp(256, 230), dp(256, 256));
    const q = (v) => f1(v[0]) + " " + f1(v[1]);
    const dors = "M" + DO.map(q).join("L") + "Z";
    /* anale : lobe rond sous l'arrière du ventre */
    const AN = [[0, 0], [0.08, 0.75], [0.3, 1], [0.6, 0.85], [0.85, 0.5], [1, 0]].map(([u, h]) => {
      const x = -0.48 + 0.36 * u;
      return P(x, -(C.pr(x) * 0.92 * 0.78 + 0.2 * h));
    });
    /* queue fourchue (texture fourche) : x 0 = bout, 256 = base ; y 0 = haut */
    const Q = (tx, ty) => P(-1.08 + (tx / 256) * 0.5, 0.28 - (ty / 256) * 0.56);
    const qq = (...a) => q(Q(...a));
    const queueD = `M${qq(256, 104)}C${qq(200, 60)} ${qq(80, 4)} ${qq(6, 2)}C${qq(60, 70)} ${qq(90, 110)} ${qq(104, 128)}C${qq(90, 146)} ${qq(60, 186)} ${qq(6, 254)}C${qq(80, 252)} ${qq(200, 196)} ${qq(256, 152)}Z`;
    const base = Q(256, 128), [ex, ey] = P(0.4, 0.06);
    D.zv_devil =
      "<defs>" +
      deg("ZoDvB", [[0, "#0a22a0"], [0.32, "#1238c8"], [0.62, "#2a6ae8"], [0.85, "#3c90f6"], [1, "#62bcff"]]) +
      `<clipPath id="ZoDvK"><path d="${C.d}"/></clipPath>` +
      ecl("ZoDvS", "#071a70", 0.55, 1.9, 1.7) +
      `<pattern id="ZoDvC" width="1.9" height="1.7" patternUnits="userSpaceOnUse"><circle cx=".95" cy=".55" r=".5" fill="#6ab8ff" opacity=".45"/><circle cx="0" cy="1.4" r=".5" fill="#6ab8ff" opacity=".45"/><circle cx="1.9" cy="1.4" r=".5" fill="#6ab8ff" opacity=".45"/></pattern>` +
      deg("ZoDvF", [[0, "#5a96ee", 0.8], [1, "#3a6ad8", 0.5]]) +
      deg("ZoDvT", [[0, "#cfe8ff", 0.6], [1, "#5aaaf0", 0.75]], 1, 0) +
      iris("ZoDvI", "#2a2a44", "#0c0c18", "#05050a") +
      "</defs>" +
      `<g class="zvW tDart">` +
      queue(queueD, 0.8, "url(#ZoDvT)", rayons(f1(base[0]), f1(base[1]), [[80, 8], [40, 24], [30, 60], [104, 128], [30, 196], [40, 232], [80, 248]].map(([a, b]) => Q(a, b).map(f1)), "#eaf6ff", 0.55, 0.35)) +
      ondule(dors, "url(#ZoDvF)", 1.8, 0, "50% 100%", rayons(...P(-0.2, 0.04).map(f1), [dp(14, 150), dp(36, 60), ...bases].map((v) => v.map(f1)), "#e0f0ff", 0.55, 0.35) + `<g fill="#ffaa3c">${tips.map((t) => `<path d="M${t.map(q).join("L")}Z"/>`).join("")}</g>`) +
      ondule(cr(AN, 0) + "Z", "url(#ZoDvF)", 1.8, 0.5, "50% 0", rayons(...P(-0.3, -0.18).map(f1), AN.slice(1, -1).map((v) => v.map(f1)), "#d8ecff", 0.5, 0.35)) +
      `<path d="${C.d}" fill="url(#ZoDvB)"/><g clip-path="url(#ZoDvK)">` +
      `<path d="M20 4H64.4C67 14 67 36 64.4 46H20Z" fill="url(#ZoDvC)"/><path d="M20 4H64.4C67 14 67 36 64.4 46H20Z" fill="url(#ZoDvS)"/>` +
      `<path d="M${q(P(0.36, 0.064))}L${q(P(0.6, -0.02))}" stroke="#091558" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M20 34Q50 44 80 32V44H20Z" fill="#8ad0ff" opacity=".3"/></g>` +
      `<path d="M66.2 20.4Q63.6 25 66.2 29.6" stroke="#0a1c80" stroke-width=".7" fill="none" opacity=".55" stroke-linecap="round"/>` +
      pec("M66 27.6C63.2 28.2 61 30 60.4 32C62.8 31.8 64.8 30.4 66.4 28.6Z", "#9cd0ff", 0.5) +
      /* ventrale pointue liserée de blanc */
      `<g class="zvPec" style="animation-duration:1.2s;transform-origin:50% 0"><path d="M60 33.2L63.4 33.6L63.8 47.6Z" fill="#2864dc"/><path d="M60 33.2L63.8 47.6" stroke="#ecfaff" stroke-width=".55" stroke-linecap="round"/></g>` +
      `<ellipse cx="73.6" cy="28.2" rx="2.2" ry="1.4" fill="#b39af2" opacity=".45"/>` +
      `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="4.1" fill="#f2c14a"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="4.1" fill="none" stroke="#c88a1a" stroke-width=".4"/>` +
      oeil(f1(ex), f1(ey), 3.1, "ZoDvI", "#06060c") +
      `<ellipse cx="78" cy="26" rx=".9" ry=".7" fill="#9fb8f0"/>` +
      reflet(48, 15, 9, 1.6, -8, 0.4) +
      `</g>`;
  }

  /* ---------- Mandarin : corps orange parcouru de lignes bleu turquoise cernées de noir, visage jaune-vert,
     œil cerclé de rouge orangé, 1re dorsale noire liserée de bleu, 2e dorsale, anale et queue ronde orange
     à rayons et bord bleu, pectorale translucide en éventail, ventrale bleue ---------- */
  {
    const s = 48, C = corps([-0.62, 0.55, 0.12, 0.26, 1.8, 1.3], s, 55.4, 24), P = (x, y) => [+C.X(x), +C.Y(y)];
    const q = (v) => f1(v[0]) + " " + f1(v[1]);
    /* nageoire collée au corps (texture d1) : de xa (arrière) à xb, hauteur h, en haut ou en bas */
    const d1 = (xa, xb, h, bas) => {
      const m = (tx, ty) => {
        const x = xa + ((xb - xa) * tx) / 256, y = C.pr(x) * (bas ? 0.92 : 1) * 0.78 + h * (1 - ty / 256);
        return P(x, bas ? -y : y);
      };
      const L = [m(256, 256), m(0, 256)];
      for (let k = 1; k <= 8; k++) L.push(m(...bz([0, 256], [0, 100], [40, 10], [120, 10], k / 8)));
      for (let k = 1; k <= 8; k++) L.push(m(...bz([120, 10], [200, 10], [250, 100], [256, 240], k / 8)));
      return { d: "M" + L.map(q).join("L") + "Z", m, L };
    };
    const D1 = d1(-0.02, 0.16, 0.2, 0), D2 = d1(-0.52, -0.08, 0.16, 0), A = d1(-0.52, -0.04, 0.14, 1);
    const ray = (F, n, c, o, w) => rayons(...F.m(128, 330).map(f1), F.L.slice(3, -1).filter((_, i) => i % Math.max(1, Math.round(14 / n)) === 0).map((v) => v.map(f1)), c, o, w);
    const QP = (tx, ty) => P(-1.07 + (tx / 256) * 0.5, 0.26 - (ty / 256) * 0.52), Q = (tx, ty) => q(QP(tx, ty)), qb = QP(256, 128);
    const QB = [[[256, 96], [180, 20], [40, 10], [10, 90]], [[10, 90], [0, 140], [10, 200], [40, 240]], [[40, 240], [140, 250], [220, 200], [256, 160]]]
      .flatMap((c, j) => [0.25, 0.5, 0.75, 1].slice(0, j === 2 ? 2 : 4).map((t) => QP(...bz(...c, t))))
      .slice(1)
      .map(([x, y]) => [f1(qb[0] + (x - qb[0]) * 0.9), f1(qb[1] + (y - qb[1]) * 0.9)]);
    const queueD = `M${Q(256, 96)}C${Q(180, 20)} ${Q(40, 10)} ${Q(10, 90)}C${Q(0, 140)} ${Q(10, 200)} ${Q(40, 240)}C${Q(140, 250)} ${Q(220, 200)} ${Q(256, 160)}Z`;
    const [ex, ey] = P(0.36, 0.12);
    /* lignes sinueuses du corps */
    const L1 = [[24, 22], [32, 19], [40, 21.6], [47, 18], [55, 17.4], [62, 14.6]], L2 = [[25, 27], [33, 25], [40, 27.4], [48, 24], [56, 25.6], [63, 21], [69, 22.4]],
      L3 = [[28, 31.4], [36, 30.4], [44, 33], [51, 30], [58, 32.6], [66, 28.4], [73, 30.4]], L4 = [[38, 35.6], [47, 37], [55, 35.8], [62, 36.8]], L5 = [[44, 14.6], [50, 12.4], [57, 11.6]];
    const bou = [[42, 22.6, 2.8, 1.6, -20], [53, 21.4, 2.6, 1.5, 15], [60, 30, 2.4, 1.4, -10], [34, 34, 2.2, 1.2, 10], [64, 17.4, 2.2, 1.3, -25], [49, 28.4, 1.8, 1.1, 0], [30, 25, 1.6, 1, 20], [57, 36.6, 2, 1, 0]];
    const lignes = (c, w, f) =>
      `<g stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round">${[L1, L2, L3, L4, L5].map((L) => `<path d="${cr(L, 0)}"/>`).join("")}</g><g fill="${f || c}" stroke="${c}" stroke-width="${f1(w * 0.45)}">${bou.map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${f1(a + (f ? 0 : w * 0.3))}" ry="${f1(b + (f ? 0 : w * 0.3))}" transform="rotate(${r} ${x} ${y})"/>`).join("")}</g>`;
    D.zv_mandarin =
      "<defs>" +
      deg("ZoMaB", [[0, "#f26014"], [0.45, "#fb7a20"], [1, "#ff9a40"]]) +
      `<clipPath id="ZoMaK"><path d="${C.d}"/></clipPath>` +
      rad("ZoMaV", [[0, "#d8f040", 0.95], [0.55, "#a8e040", 0.85], [1, "#a8e040", 0]], 0.5, 0.5, 0.5) +
      deg("ZoMaO", [[0, "#ff6e1e", 0.95], [1, "#fa5a14", 0.85]]) +
      deg("ZoMaN", [[0, "#2a2a3c"], [1, "#14141e"]]) +
      deg("ZoMaP", [[0, "#9ad8f4", 0.35], [1, "#4a8ed8", 0.2]], 1, 0) +
      iris("ZoMaI", "#3a2a2a", "#140e10", "#07070c") +
      "</defs>" +
      `<g class="zvW tBob">` +
      queue(queueD, 0.9, "url(#ZoMaO)", rayons(f1(qb[0]), f1(qb[1]), QB, "#e8380e", 0.6, 0.5) + `<path d="${queueD}" stroke="#1e5ae6" stroke-width="1.5" fill="none" stroke-linejoin="round"/>`) +
      /* anale et 2e dorsale orange à lignes bleues */
      ondule(A.d, "url(#ZoMaO)", 2, 0.4, "50% 0", ray(A, 7, "#e8380e", 0.5, 0.4) + `<g stroke="#2896ff" stroke-width=".7" fill="none" opacity=".9"><path d="${cr([A.m(30, 120), A.m(110, 150), A.m(190, 110), A.m(240, 140)], 0)}"/><path d="${cr([A.m(40, 200), A.m(120, 215), A.m(230, 200)], 0)}"/></g><path d="${A.d}" stroke="#1e5ae6" stroke-width=".9" fill="none"/>`) +
      ondule(D2.d, "url(#ZoMaO)", 2, 0, "50% 100%", ray(D2, 8, "#e8380e", 0.5, 0.4) + `<g stroke="#2896ff" stroke-width=".7" fill="none" opacity=".9"><path d="${cr([D2.m(20, 160), D2.m(90, 130), D2.m(170, 160), D2.m(240, 130)], 0)}"/><path d="${cr([D2.m(40, 90), D2.m(120, 60), D2.m(200, 90)], 0)}"/><path d="${cr([D2.m(20, 225), D2.m(130, 210), D2.m(240, 225)], 0)}"/></g><path d="${D2.d}" stroke="#1e5ae6" stroke-width=".9" fill="none"/>`) +
      /* 1re dorsale noire liserée de bleu */
      ondule(D1.d, "url(#ZoMaN)", 1.6, 0.2, "50% 100%", ray(D1, 5, "#ff8c28", 0.5, 0.35) + `<path d="${D1.d}" stroke="#1e6ef0" stroke-width="1" fill="none"/>`) +
      `<path d="${C.d}" fill="url(#ZoMaB)"/><g clip-path="url(#ZoMaK)">` +
      `<ellipse cx="74" cy="29" rx="11" ry="8" fill="url(#ZoMaV)"/>` +
      lignes("#0c0e1e", 3.4) + lignes("#1e90f4", 1.9, "#2aa8f0") +
      `<g stroke="#3ad8d0" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".9"><path d="M69 26Q73 24.6 77 26.4"/><path d="M70 31Q74.4 29.4 79 31.2"/><path d="M75.4 22Q78.4 21.6 80.6 23.6"/></g>` +
      `<path d="M24 32Q52 42 82 30V40H24Z" fill="#c83a0a" opacity=".25"/></g>` +
      `<path d="${C.d}" stroke="#c84a10" stroke-width=".4" fill="none" opacity=".5"/>` +
      /* pectorale translucide en éventail et ventrale bleue */
      pec(`M${q(P(0.16, 0.06))}C52 14.6 44.6 18 44.4 24.4C44.6 30 50.4 33.6 ${q(P(0.16, -0.12))}Z`, "url(#ZoMaP)", 0.4, "100% 50%") +
      `<g stroke="#1e3c8c" stroke-width=".35" opacity=".45" fill="none">${[17.6, 21, 24.4, 27.8, 31].map((y) => `<path d="M62.6 24.6L45.6 ${y}"/>`).join("")}</g>` +
      `<g class="zvPec" style="animation-duration:.9s;transform-origin:30% 0"><path d="M63 33.2C61.4 36.6 61.6 39.6 63.4 41.6C64.8 39.2 66.2 36.4 66.4 33.6Z" fill="#1e5ae6"/><path d="M64 34.4L63.4 40.4M65.2 34.4L64.4 39.4" stroke="#ff8c28" stroke-width=".5" opacity=".9"/></g>` +
      `<ellipse cx="76.4" cy="26" rx="2" ry="1.3" fill="#ff9a80" opacity=".45"/>` +
      `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="4.3" fill="#e2401a"/>` +
      oeil(f1(ex), f1(ey), 3.3, "ZoMaI", "#0c0c14") +
      `<ellipse cx="81.6" cy="25.6" rx=".9" ry=".7" fill="#7fc0ff"/>` +
      reflet(52, 14.6, 8, 1.4, -6, 0.45) +
      `</g>`;
  }

  /* ---------- Raie manta (vue de dessus, tête à droite) : dos noir bleuté, taches blanches en chevron sur les
     épaules, ailes triangulaires pointues, lobes céphaliques enroulés devant la bouche, petits yeux sur les côtés,
     longue queue fine ---------- */
  {
    const S = 20, ox = 45, oy = 25, P = (x, z) => [ox + x * S, oy + z * 1.25 * S];
    const av = (z, sg) => {
      const az = Math.abs(z);
      return sg * 0.4 * Math.sqrt(Math.max(0, 1 - z * z)) * (1 - 0.9 * Math.pow(az, 1.6)) - 0.36 * Math.pow(az, 1.8) + 0.06;
    };
    const aile = (sd) => {
      const L = [];
      for (let k = 0; k <= 24; k++) {
        const z = sd * Math.sin(((k / 24) * Math.PI) / 2);
        L.push(P(av(z, 1), z));
      }
      for (let k = 24; k >= 0; k--) {
        const z = sd * Math.sin(((k / 24) * Math.PI) / 2);
        L.push(P(av(z, -1), z));
      }
      return "M" + L.map((v) => f1(v[0]) + " " + f1(v[1])).join("L") + "Z";
    };
    /* tache en chevron : du point (0,2 ; 0,15) vers (-0,1 ; 0,51), plus fine au bout */
    const chev = (sd) => {
      const a = P(0.2, sd * 0.15), b = P(-0.1, sd * 0.51), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const w0 = 1.5, w1 = 0.9;
      return cr([[a[0] + nx * w0, a[1] + ny * w0], [(a[0] + b[0]) / 2 + nx * 1.3, (a[1] + b[1]) / 2 + ny * 1.3], [b[0] + nx * w1, b[1] + ny * w1], [b[0] + dx / l * 0.8, b[1] + dy / l * 0.8], [b[0] - nx * w1, b[1] - ny * w1], [(a[0] + b[0]) / 2 - nx * 1.2, (a[1] + b[1]) / 2 - ny * 1.2], [a[0] - nx * w0, a[1] - ny * w0], [a[0] - dx / l * 0.9, a[1] - dy / l * 0.9]]);
    };
    const bande = (() => {
      const L = [];
      for (let k = -6; k <= 6; k++) L.push(P(av(k / 60, 1), k / 60));
      for (let k = 6; k >= -6; k--) L.push(P(av(k / 60, -1), k / 60));
      return "M" + L.map((v) => f1(v[0]) + " " + f1(v[1])).join("L") + "Z";
    })();
    const moit = (sd) =>
      `<g class="zvFlap" style="animation-duration:2.6s;transform-origin:50% ${sd < 0 ? "100%" : "0"}"><path d="${aile(sd)}" fill="url(#ZoMtB)"/>` +
      `<path d="${aile(sd)}" fill="url(#ZoMtM)" opacity=".5"/><path d="${aile(sd)}" stroke="#3a4c8a" stroke-width=".45" fill="none" opacity=".6"/>` +
      `<path d="${chev(sd)}" fill="#dfe7f2"/><path d="${chev(sd)}" fill="url(#ZoMtM)" opacity=".25"/></g>`;
    const [hx, hy] = P(0.46, 0);
    D.zv_manta =
      "<defs>" +
      `<radialGradient id="ZoMtB" gradientUnits="userSpaceOnUse" cx="${f1(ox + 0.2 * S)}" cy="${oy}" r="26"><stop offset="0" stop-color="#28345f"/><stop offset=".45" stop-color="#151d3a"/><stop offset="1" stop-color="#0a0e1e"/></radialGradient>` +
      `<pattern id="ZoMtM" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="2" r="1.1" fill="#5a78c0" opacity=".35"/><circle cx="5.2" cy="5.4" r=".8" fill="#5a78c0" opacity=".3"/><circle cx="5.6" cy="1.2" r=".3" fill="#bcd0ff" opacity=".6"/></pattern>` +
      iris("ZoMtI", "#3a4470", "#10142a", "#05050c") +
      "</defs>" +
      `<g class="zvW tLoop">` +
      /* longue queue fine */
      `<path class="zvWhip" style="animation-duration:2.2s;transform-origin:100% 50%" d="M${f1(ox - 0.28 * S)} 24.4Q${f1(ox - 0.6 * S)} 25.4 ${f1(ox - 0.96 * S)} 25.6L${f1(ox - 0.96 * S)} 25.9Q${f1(ox - 0.6 * S)} 25.9 ${f1(ox - 0.28 * S)} 25.6Z" fill="#16203a"/>` +
      moit(-1) + moit(1) +
      `<path d="${bande}" fill="url(#ZoMtB)"/>` +
      /* lobes céphaliques enroulés et bouche */
      `<path d="M${f1(hx - 1)} 21.6C${f1(hx + 2.6)} 20.8 ${f1(hx + 4.4)} 21.6 ${f1(hx + 4.2)} 23C${f1(hx + 4)} 24 ${f1(hx + 2.6)} 24 ${f1(hx + 2.4)} 23.2C${f1(hx + 1.6)} 22.6 ${f1(hx)} 22.8 ${f1(hx - 1)} 23.2Z" fill="#16203a"/>` +
      `<path d="M${f1(hx - 1)} 28.4C${f1(hx + 2.6)} 29.2 ${f1(hx + 4.4)} 28.4 ${f1(hx + 4.2)} 27C${f1(hx + 4)} 26 ${f1(hx + 2.6)} 26 ${f1(hx + 2.4)} 26.8C${f1(hx + 1.6)} 27.4 ${f1(hx)} 27.2 ${f1(hx - 1)} 26.8Z" fill="#16203a"/>` +
      `<path class="zvM" d="M${f1(hx + 0.4)} 23.4Q${f1(hx + 1.4)} 25 ${f1(hx + 0.4)} 26.6" stroke="#05070e" stroke-width="1" fill="none" stroke-linecap="round"/>` +
      `<g stroke="#2a3a6a" stroke-width=".4" fill="none"><path d="M${f1(hx + 2.8)} 22.2q.8 .5 .4 1.2"/><path d="M${f1(hx + 2.8)} 27.8q.8 -.5 .4 -1.2"/></g>` +
      /* petits yeux sur les côtés de la tête */
      `<circle cx="${P(0.37, -0.128).map(f1).join('" cy="')}" r="1.75" fill="#2e3a66"/>` + oeil(...P(0.37, -0.128).map(f1), 1.4, "ZoMtI", "#05050c") +
      `<circle cx="${P(0.37, 0.128).map(f1).join('" cy="')}" r="1.75" fill="#2e3a66"/>` + oeil(...P(0.37, 0.128).map(f1), 1.4, "ZoMtI", "#05050c") +
      reflet(f1(ox + 0.1 * S), 19.6, 4.6, 0.9, -40, 0.25) +
      `</g>`;
  }

  /* ---------- outils du lot 4 ---------- */
  /* contour d'une toile de nageoire (coordonnées de texture 0–256, comme les canvas de especes-3d.js) :
     segs = [départ, puis [x, y] (ligne) ou [[c1], [c2], [p]] (Bézier)], m(tx, ty) → point du dessin */
  const trace = (segs, m, n = 8) => {
    const L = [m(...segs[0])];
    let p = segs[0];
    segs.slice(1).forEach((s) => {
      if ("number" == typeof s[0]) L.push(m(...s)), (p = s);
      else {
        for (let k = 1; k <= n; k++) L.push(m(...bz(p, s[0], s[1], s[2], k / n)));
        p = s[2];
      }
    });
    return L;
  };
  const chemin = (L) => "M" + L.map((v) => f1(v[0]) + " " + f1(v[1])).join("L") + "Z";
  /* nageoire collée au corps (finCorps) : de xa (arrière) à xb, hauteur libre h(u), en haut ou en bas */
  const toile = (C, xa, xb, h, bas, segs) => {
    const m = (tx, ty) => {
      const u = tx / 256, x = xa + (xb - xa) * u, y = C.pr(x) * (bas ? 0.92 : 1) * 0.78 + h(u) * (1 - ty / 256);
      return [+C.X(x), +C.Y(bas ? -y : y)];
    };
    const L = trace(segs, m);
    return { d: chemin(L), L, m };
  };
  /* nageoire plane : rectangle (x0, y0) – (x1, y1) en unités 3D, texture posée dessus (y 0 = haut) */
  const plane = (C, x0, x1, y0, y1, segs) => {
    const m = (tx, ty) => [+C.X(x0 + ((x1 - x0) * tx) / 256), +C.Y(y1 - ((y1 - y0) * ty) / 256)];
    const L = trace(segs, m);
    return { d: chemin(L), L, m };
  };
  const pts = (L, k = 2, a = 1, b = 1) => L.slice(a, L.length - b).filter((_, i) => i % k === 0).map((v) => v.map(f1));
  /* formes de toiles partagées (P.SH de especes-3d.js) */
  const SHQ = [[256, 110], [[200, 80], [110, 0], [40, 10]], [[0, 30], [40, 100], [100, 128]], [[40, 156], [0, 226], [40, 246]], [[110, 256], [200, 176], [256, 146]]];
  const SHD = [[0, 256], [[60, 240], [140, 150], [200, 40]], [[215, 10], [250, 30], [256, 256]]];
  const SHA = [[40, 0], [[60, 120], [140, 240], [200, 230]], [[240, 220], [250, 120], [256, 0]]];
  const SHP = [[256, 90], [[180, 40], [40, 40], [10, 128]], [[40, 220], [180, 216], [256, 166]]];
  /* aile d'une raie vue de dessus : bord d'attaque av(z, 1), bord de fuite av(z, -1), z de 0 à ±1 */
  const aileR = (av, P, sd, z0 = 0, z1 = 1, n = 24) => {
    const L = [];
    for (let k = 0; k <= n; k++) {
      const z = sd * (z0 + (z1 - z0) * Math.sin(((k / n) * Math.PI) / 2));
      L.push(P(av(z, 1), z));
    }
    for (let k = n; k >= 0; k--) {
      const z = sd * (z0 + (z1 - z0) * Math.sin(((k / n) * Math.PI) / 2));
      L.push(P(av(z, -1), z));
    }
    return chemin(L);
  };

  /* ---------- Raie aurore (vue de dessus, tête à droite) : grandes ailes en croissant, cyan au centre, bleu
     puis violet au bout, voiles d'aurore pastel, paillettes, joues roses, gros yeux noirs, petites cornes
     turquoise, longue queue fine au bout lumineux ---------- */
  {
    const S = 23.5, ox = 48, oy = 25, P = (x, z) => [ox + x * S, oy + z * 1.05 * S];
    const av = (z, sg) => sg * 0.42 * Math.sqrt(Math.max(0, 1 - z * z)) - 0.42 * z * z + 0.08 * (1 - Math.abs(z));
    const voiles = (sd) =>
      [0.6, 1.9, 3.2].map((k, i) => {
        const L = [];
        for (let x = -0.9; x <= 0.5; x += 0.1) {
          const z = sd * ((k + i * 0.3) - 3 * x) / 9;
          L.push(P(x, z));
        }
        return `<path d="${cr(L, 0)}" stroke="${["#a8ffd8", "#ffc8f0", "#c8f0ff"][i]}" stroke-width="${[2.6, 2, 2.2][i]}" fill="none" stroke-linecap="round" opacity=".45"/>`;
      }).join("");
    const moit = (sd) =>
      `<g class="zvFlap" style="animation-duration:2.8s;transform-origin:50% ${sd < 0 ? "100%" : "0"}"><path d="${aileR(av, P, sd)}" fill="url(#ZoRaB)"/>` +
      `<g clip-path="url(#ZoRaK${sd < 0 ? "h" : "b"})">${voiles(sd)}${points(semis(26, 30, 62, sd < 0 ? 1 : 26, sd < 0 ? 24 : 49, 0.25, 0.55, sd < 0 ? 3 : 8), "#fff", 0.85)}</g>` +
      `<path d="${aileR(av, P, sd)}" stroke="#b8f4ff" stroke-width=".6" fill="none" opacity=".7"/></g>`;
    const [qx, qy] = P(-1.45, 0), [ex, ey] = P(0.36, -0.152), [fx, fy] = P(0.36, 0.152);
    const corne = (sd) => {
      const L = [[0, 0], [0.08, 0], [0.13, 0.02], [0.12, 0.02]].map(([x, z]) => P(0.4 + 0.955 * x + 0.296 * z * sd * 0, 0.13 * sd / 1.05 + sd * (0.296 * x + 0.955 * z) / 1.05));
      return `<path d="${cr(L, 0)}" stroke="#2ab8b0" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    };
    D.raieaur =
      "<defs>" +
      `<linearGradient id="ZoRaB" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(oy - 1.05 * S)}" x2="0" y2="${f1(oy + 1.05 * S)}">${[[0, "#a070ff"], [0.105, "#6b74f9"], [0.204, "#2680f2"], [0.327, "#26ace6"], [0.45, "#26d9d9"], [0.5, "#34e6dc"], [0.55, "#26d9d9"], [0.673, "#26ace6"], [0.796, "#2680f2"], [0.895, "#6b74f9"], [1, "#a070ff"]].map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>` +
      `<clipPath id="ZoRaKh"><path d="${aileR(av, P, -1)}"/></clipPath><clipPath id="ZoRaKb"><path d="${aileR(av, P, 1)}"/></clipPath>` +
      rad("ZoRaL", [[0, "#ffffff", 0.95], [0.35, "#b8fff2", 0.7], [1, "#b8fff2", 0]]) +
      "</defs>" +
      `<g class="zvW tLoop">` +
      /* longue queue fine au bout lumineux */
      `<g class="zvWhip" style="animation-duration:2.4s;transform-origin:100% 50%"><path d="M${f1(ox - 0.3 * S)} 24.6Q${f1(ox - 0.9 * S)} 24.8 ${f1(qx)} ${f1(qy - 1.3)}" stroke="#2aa8b8" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${f1(qx)}" cy="${f1(qy - 1.3)}" r="4" fill="url(#ZoRaL)"/><circle cx="${f1(qx)}" cy="${f1(qy - 1.3)}" r="1" fill="#fff"/></g>` +
      corne(-1) + corne(1) +
      moit(-1) + moit(1) +
      `<path d="${aileR(av, P, 1, 0, 0.12, 6)}" fill="url(#ZoRaB)"/><path d="${aileR(av, P, -1, 0, 0.12, 6)}" fill="url(#ZoRaB)"/>` +
      `<ellipse cx="${f1(ox + 0.08 * S)}" cy="${oy}" rx="7" ry="2.6" fill="#c8fff6" opacity=".35"/>` +
      `<ellipse cx="${f1(ex - 2.4)}" cy="${f1(ey - 2)}" rx="2" ry="1.2" fill="#ffa8c2" opacity=".6"/><ellipse cx="${f1(fx - 2.4)}" cy="${f1(fy + 2)}" rx="2" ry="1.2" fill="#ffa8c2" opacity=".6"/>` +
      mignon(f1(ex), f1(ey), 2.3) + mignon(f1(fx), f1(fy), 2.3) +
      scint(f1(ox - 0.3 * S), 8, 1.6, "#fff") + scint(f1(ox - 0.1 * S), 44, 1.4, "#fff", 0.8) +
      `</g>`;
  }

  /* ---------- Poisson-clown : orange vif, trois bandes blanches bordées de noir (tête courbe, milieu en pointe
     vers l'avant, queue), nageoires rondes orange au bord noir liseré de blanc, œil cerclé d'orange ---------- */
  {
    const C = corps([-0.6, 0.55, 0.02, 0.3, 1.7, 1.4], 52, 50.8, 25);
    /* bande : centre xc(ht) (ht 0 = ventre, 1 = dos), demi-largeur w */
    const bande = (xc, w) => {
      const Lg = [], Rg = [];
      for (let k = 0; k <= 16; k++) {
        const ht = 1 - k / 16, x = xc(ht), y = (2 * ht - 1) * C.pr(x) * (ht < 0.5 ? 0.92 : 1);
        Lg.push([+C.X(x - w), +C.Y(y * 1.15)]);
        Rg.push([+C.X(x + w), +C.Y(y * 1.15)]);
      }
      return cr([...Lg, ...Rg.reverse()]);
    };
    const B1 = (ht) => 0.28 - 0.5 * (ht - 0.5) ** 2, B2 = (ht) => -0.06 + 0.16 * (1 - Math.abs(ht - 0.5) * 2) - 0.1 * ht, B3 = () => -0.5;
    const DO = toile(C, -0.56, 0.16, () => 0.2, 0, [[256, 256], [0, 256], [[0, 90], [50, 30], [100, 40]], [[130, 60], [150, 90], [165, 70]], [[190, 30], [240, 60], [256, 200]]]);
    const AN = toile(C, -0.48, -0.12, () => 0.18, 1, [[256, 256], [0, 256], [[0, 80], [80, 10], [150, 30]], [[220, 50], [250, 150], [256, 210]]]);
    const QU = plane(C, -0.9, -0.5, -0.22, 0.22, [[256, 100], [[180, 30], [40, 10], [14, 110]], [[2, 150], [30, 240], [110, 236]], [[190, 230], [230, 180], [256, 156]]]);
    const bord = (d) => `<path d="${d}" stroke="#14100c" stroke-width="1.3" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width=".35" fill="none" opacity=".9"/>`;
    const nag = (F, bx, by) => rayons(f1(bx), f1(by), pts(F.L, 2, 2, 1), "#c85000", 0.35, 0.4) + bord(F.d);
    const [ex, ey] = [+C.X(0.42), +C.Y(0.07)];
    const pecD = "M63.2 29.2C60 27.6 56.4 28.4 55.2 31C55.6 33.8 59.6 34.6 63 32.4Z", venD = "M57 36.6C55 38.6 54.6 41.6 56 43.6C58 42.4 59.6 39.8 59.4 37Z";
    D.zv_clown =
      "<defs>" +
      deg("ZoClB", [[0, "#f25e08"], [0.4, "#fb7410"], [0.8, "#ff931f"], [1, "#ffa640"]]) +
      `<clipPath id="ZoClK"><path d="${C.d}"/></clipPath>` +
      deg("ZoClF", [[0, "#ff8c1e"], [1, "#ff7814"]]) +
      ecl("ZoClS", "#c84a00", 0.18, 1.9, 1.7) +
      iris("ZoClI", "#3a2a22", "#120c0a", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(QU.d, 0.7, "url(#ZoClF)", nag(QU, +C.X(-0.5), 25)) +
      ondule(DO.d, "url(#ZoClF)", 1.6, 0, "50% 100%", nag(DO, +C.X(-0.2), +C.Y(0.05))) +
      ondule(AN.d, "url(#ZoClF)", 1.6, 0.4, "50% 0", nag(AN, +C.X(-0.3), +C.Y(-0.05))) +
      `<path d="${C.d}" fill="url(#ZoClB)"/><g clip-path="url(#ZoClK)"><rect x="18" y="8" width="66" height="36" fill="url(#ZoClS)"/>` +
      [[B1, 0.055], [B2, 0.07], [B3, 0.035]].map(([b, w]) => `<path d="${bande(b, w + 0.02)}" fill="#120c08"/><path d="${bande(b, w)}" fill="#fdfaf4"/>`).join("") +
      `<path d="M18 33Q50 42 82 31V44H18Z" fill="#ffd0a0" opacity=".25"/></g>` +
      `<path d="${C.d}" stroke="#14100c" stroke-width=".5" fill="none" opacity=".35"/>` +
      /* ventrale et pectorale rondes */
      pec(venD, "#ff8018", 0.9, "50% 0") + `<path d="${venD}" stroke="#14100c" stroke-width=".8" fill="none"/>` +
      pec(pecD, "#ff8a1e", 0.5, "100% 30%") + `<path d="${pecD}" stroke="#14100c" stroke-width=".8" fill="none"/>` +
      `<ellipse cx="${C.X(0.44)}" cy="${C.Y(-0.06)}" rx="2.2" ry="1.3" fill="#ff9a8c" opacity=".55"/>` +
      `<circle cx="${ex}" cy="${ey}" r="4.4" fill="#f08a2a"/>` +
      oeil(ex, ey, 3.4, "ZoClI", "#0c0a0a") +
      `<ellipse cx="${C.X(0.55)}" cy="${C.Y(-0.04)}" rx=".9" ry=".7" fill="#f07a40"/>` +
      reflet(48, 13.4, 9, 1.6, -6, 0.45) +
      `</g>`;
  }

  /* ---------- Combattant lilas : corps lavande à écailles irisées bleu-violet pailletées, immense caudale en D,
     longues dorsale et anale qui flottent (lilas → rose, bord clair), deux rubans ventraux roses ---------- */
  {
    const C = corps([-0.62, 0.56, -0.04, 0.21, 1.6, 1.4], 40, 60, 25);
    const VB = [[256, 256], [0, 256], [[-6, 150], [4, 40], [40, 8]], [[110, 0], [200, 90], [256, 200]]];
    const DO = toile(C, -0.66, 0, (u) => 0.08 + 0.34 * Math.pow(1 - u, 0.7), 0, VB);
    const AN = toile(C, -0.66, 0.16, (u) => 0.08 + 0.42 * Math.pow(1 - u, 0.6), 1, VB);
    const QU = plane(C, -1.455, -0.505, -0.525, 0.525, [[256, 112], [[170, 30], [60, -20], [14, 30]], [[-8, 90], [-8, 166], [14, 226]], [[60, 276], [170, 226], [256, 144]]]);
    const voile = (F, bx, by, id) => rayons(f1(bx), f1(by), pts(F.L, 1, 2, 1), "#8250b4", 0.35, 0.4) + `<path d="${F.d}" stroke="#ffd6f6" stroke-width=".8" fill="none" opacity=".8"/>`;
    const pail = semis(40, 38, 74, 18, 32, 0.25, 0.45, 41);
    const [ex, ey] = [+C.X(0.4), +C.Y(0.05)];
    D.zv_betta =
      "<defs>" +
      deg("ZoBtT", [[0, "#d6b0f6", 0.95], [0.5, "#c696f0", 0.8], [1, "#f68cce", 0.6]], 1, 0) +
      `<radialGradient id="ZoBtV" gradientUnits="userSpaceOnUse" cx="44" cy="25" r="26"><stop offset=".3" stop-color="#d6b0f6" stop-opacity=".95"/><stop offset=".65" stop-color="#c696f0" stop-opacity=".82"/><stop offset="1" stop-color="#f68cce" stop-opacity=".65"/></radialGradient>` +
      deg("ZoBtC", [[0, "#8e6ccc"], [0.45, "#a888d8"], [0.8, "#d4c0ec"], [1, "#e8dcf4"]]) +
      `<clipPath id="ZoBtK"><path d="${C.d}"/></clipPath>` +
      `<pattern id="ZoBtS" width="1.6" height="1.5" patternUnits="userSpaceOnUse"><circle cx=".8" cy=".5" r=".45" fill="#7f8ef4" opacity=".45"/><circle cx="0" cy="1.25" r=".45" fill="#c49eff" opacity=".45"/><circle cx="1.6" cy="1.25" r=".45" fill="#c49eff" opacity=".45"/></pattern>` +
      ecl("ZoBtE", "#5a3a8a", 0.3, 1.6, 1.5) +
      deg("ZoBtR", [[0, "#dc96f0", 0.9], [0.8, "#f696d2", 0.85], [1, "#fff0fa", 0.95]]) +
      "</defs>" +
      `<g class="zvW tFlare">` +
      queue(QU.d, 1.6, "url(#ZoBtT)", rayons(+C.X(-0.505), 25, pts(QU.L, 1, 1, 1), "#8250b4", 0.35, 0.4) + `<path d="${QU.d}" stroke="#ffd6f6" stroke-width=".9" fill="none" opacity=".85"/>`) +
      ondule(AN.d, "url(#ZoBtV)", 2.4, 0.5, "50% 0", voile(AN, +C.X(-0.2), +C.Y(-0.05))) +
      ondule(DO.d, "url(#ZoBtV)", 2.4, 0, "50% 100%", voile(DO, +C.X(-0.3), +C.Y(0.05))) +
      /* rubans ventraux */
      `<g class="zvPec" style="animation-duration:1.4s;transform-origin:50% 0"><path d="M${C.X(0.16)} ${C.Y(-0.16)}C65 35 64 41 63.4 45.4C63.6 46.6 65.2 46.6 65.4 45.2C66 41 66.6 35.4 ${f1(+C.X(0.16) + 1.6)} ${C.Y(-0.15)}Z" fill="url(#ZoBtR)"/></g>` +
      `<path d="${C.d}" fill="url(#ZoBtC)"/><g clip-path="url(#ZoBtK)">` +
      `<rect x="34" y="14" width="40" height="22" fill="url(#ZoBtS)"/><rect x="34" y="14" width="40" height="22" fill="url(#ZoBtE)"/>` +
      `<path d="M72 14Q78 18 84 24V14Z" fill="#b48ee0" opacity=".5"/>` +
      points(pail, "#fff", 0.75) +
      `<path d="M34 30Q58 36 84 28V38H34Z" fill="#fff" opacity=".3"/></g>` +
      `<path class="zvGill" d="M${C.X(0.29)} ${C.Y(0.1)}Q${C.X(0.26)} 25 ${C.X(0.29)} ${C.Y(-0.1)}" stroke="#7a58a8" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".6"/>` +
      pec(`M${C.X(0.24)} ${C.Y(-0.06)}C69 26.4 66.6 27.6 66 29.6C67.8 29.8 69.6 29 ${f1(+C.X(0.24) + 0.4)} ${C.Y(-0.1)}Z`, "#f4ecfc", 0.5) +
      `<ellipse cx="${C.X(0.45)}" cy="${C.Y(-0.05)}" rx="1.8" ry="1.1" fill="#ffa8c8" opacity=".6"/>` +
      mignon(ex, ey, 2.8) +
      bouche(`M${f1(+C.X(0.56) - 0.2)} ${f1(+C.Y(0.005) - 0.4)}q-1.2 1 -2.4 .4`, "#c86a90") +
      reflet(48, 19.4, 7, 1.1, -4, 0.55) +
      `</g>`;
  }

  /* ---------- Néon bleu : petit banc de trois, dos olive, bande bleu électrique pailletée de l'œil à
     l'adipeuse, rouge vif à l'arrière du ventre, ventre argenté, nageoires presque transparentes ---------- */
  {
    const C = corps([-0.66, 0.58, -0.04, 0.19, 1.5, 1.4], 50, 50, 25);
    const QU = plane(C, -0.938, -0.56, -0.198, 0.198, SHQ);
    const DO = toile(C, -0.16, 0.04, () => 0.2, 0, SHD.map((s) => ("number" == typeof s[0] ? s : s)));
    const AN = toile(C, -0.39, -0.05, () => 0.1, 1, [[0, 256], [[60, 240], [140, 150], [200, 40]], [[215, 10], [250, 30], [256, 256]]]);
    /* bande bleue : ht 0,58–0,74 (sous le dos), de x −0,45 à 0,36 */
    const bandeB = (() => {
      const H = [], B = [];
      for (let k = 0; k <= 20; k++) {
        const x = -0.47 + (0.83 * k) / 20, w = 0.08 * (0.6 + 0.4 * Math.min(1, Math.max(0, (x + 0.45) / 0.55))), h = C.pr(x);
        H.push([+C.X(x), +C.Y((2 * (0.66 + w) - 1) * h)]);
        B.push([+C.X(x), +C.Y((2 * (0.66 - w) - 1) * h)]);
      }
      return cr([...H, ...B.reverse()]);
    })();
    const rouge = (() => {
      const L = [];
      for (let k = 0; k <= 14; k++) {
        const x = -0.7 + (0.62 * k) / 14, h = C.pr(x);
        L.push([+C.X(x), +C.Y((2 * (0.52 + 0.34 * Math.min(1, Math.max(0, (-0.36 - x) / 0.12))) - 1) * h)]);
      }
      return `M${C.X(-0.08)} 40L${C.X(-0.72)} 40L` + cr(L, 0).slice(1) + "Z";
    })();
    const [ex, ey] = [+C.X(0.36), +C.Y(0.035)];
    const tr = (cls, d) => `<path class="${cls}" d="${d}"/>`;
    const un = (dt) =>
      `<g class="zvW tWiggle">` +
      queue(QU.d, 0.6 + dt, "url(#ZoNeF)", rayons(+C.X(-0.56), 25, pts(QU.L, 2, 1, 1), "#f0f4fa", 0.5, 0.5)) +
      ondule(DO.d, "url(#ZoNeF)", 1.4, dt, "50% 100%") +
      ondule(AN.d, "url(#ZoNeF)", 1.4, dt + 0.3, "50% 0") +
      `<path d="M${C.X(-0.46)} ${C.Y(0.12)}Q${C.X(-0.42)} ${C.Y(0.2)} ${C.X(-0.38)} ${C.Y(0.12)}Z" fill="#e8ecf2" opacity=".6"/>` +
      `<path d="${C.d}" fill="url(#ZoNeB)"/><g clip-path="url(#ZoNeK)">` +
      `<path d="${rouge}" fill="#e01218"/>` +
      `<path d="${bandeB}" fill="url(#ZoNeL)"/><path d="${bandeB}" fill="url(#ZoNeG)"/>` +
      `<path d="M10 31Q50 38 90 30V40H10Z" fill="#fff" opacity=".35"/></g>` +
      `<path d="${C.d}" stroke="#9aa2b0" stroke-width=".4" fill="none" opacity=".5"/>` +
      `<path class="zvGill" d="M${C.X(0.29)} ${C.Y(0.1)}Q${C.X(0.26)} 25 ${C.X(0.29)} ${C.Y(-0.1)}" stroke="#d0d6e0" stroke-width=".6" fill="none" opacity=".8"/>` +
      pec(`M${C.X(0.24)} ${C.Y(-0.07)}C64 27.6 62 28.6 61.4 30.2C63 30.4 64.6 29.6 ${f1(+C.X(0.24) + 0.4)} ${C.Y(-0.1)}Z`, "#eef2f8", 0.4) +
      `<circle cx="${ex}" cy="${ey}" r="3.6" fill="#4f8fff"/>` +
      mignon(ex, ey, 2.7) +
      `<ellipse cx="${C.X(0.57)}" cy="${C.Y(-0.01)}" rx=".8" ry=".6" fill="#e89aa0"/>` +
      `</g>`;
    void tr;
    D.zv_neon =
      "<defs>" +
      deg("ZoNeB", [[0, "#4d4533"], [0.18, "#7a7361"], [0.42, "#a8a294"], [0.56, "#eeedeb"], [1, "#f6f6f4"]]) +
      `<clipPath id="ZoNeK"><path d="${C.d}"/></clipPath>` +
      deg("ZoNeL", [[0, "#0024d1"], [0.5, "#127aff"], [1, "#2aa8ff"]], 1, 0) +
      `<pattern id="ZoNeG" width="1.4" height="1.2" patternUnits="userSpaceOnUse"><circle cx=".4" cy=".4" r=".28" fill="#bfe8ff" opacity=".8"/><circle cx="1.1" cy=".95" r=".2" fill="#fff" opacity=".6"/></pattern>` +
      deg("ZoNeF", [[0, "#ecf0f6", 0.55], [1, "#c8d2e0", 0.3]], 1, 0) +
      "</defs>" +
      `<g transform="translate(30 -3) scale(.62)">${un(0)}</g><g transform="translate(0 11) scale(.58)">${un(0.15)}</g><g transform="translate(26 21) scale(.66)">${un(0.3)}</g>`;
  }

  /* ---------- Loutre de mer : long corps de fourrure brun foncé, tête et cou crème, petites oreilles sombres,
     gros nez noir, coussinets de moustaches blancs, pattes avant courtes, pattes arrière palmées, queue aplatie ---------- */
  {
    const s = 57, X = (x) => f1(45.4 + x * s), Y = (y) => f1(26 - y * s);
    const E = [[-0.06, 0, 0.4, 0.155], [0.31, 0.025, 0.16, 0.135], [0.46, 0.045, 0.135, 0.12]];
    const ell = E.map(([x, y, a, b]) => `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${f1(a * s)}" ry="${f1(b * s)}"/>`).join("");
    const poils = semis(70, 14, 66, 18, 34, 0, 1, 23).filter(([x, y]) => Math.hypot((x - 42) / 22, (y - 26) / 8.4) < 0.92);
    const touffes = semis(26, 62, 80, 17, 30, 0, 1, 29).filter(([x, y]) => Math.hypot((x - 71.6) / 7.4, (y - 23.4) / 6.6) < 0.92 || Math.hypot((x - 63.1) / 8.6, (y - 24.6) / 7.2) < 0.85);
    D.zv_loutre =
      "<defs>" +
      `<linearGradient id="ZoLoB" gradientUnits="userSpaceOnUse" x1="${X(0.24)}" y1="0" x2="${X(0.42)}" y2="0"><stop offset="0" stop-color="#5a3c26"/><stop offset=".55" stop-color="#b89a74"/><stop offset="1" stop-color="#ecdcba"/></linearGradient>` +
      `<clipPath id="ZoLoK">${ell}</clipPath>` +
      deg("ZoLoD", [[0, "#2a1a10", 0.75], [0.45, "#3b2719", 0.35], [1, "#3b2719", 0]]) +
      rad("ZoLoP", [[0, "#ffffff"], [0.7, "#f4ecde"], [1, "#d8c8ac"]], 0.4, 0.35, 0.7) +
      "</defs>" +
      `<g class="zvW tBob">` +
      /* queue aplatie et pattes arrière palmées */
      `<g class="zvTail" style="animation-duration:1.6s;transform-origin:100% 50%"><path d="M${X(-0.42)} 24.2C16 23.6 8 24.4 3.2 25.8C8 27.4 16 28 ${X(-0.42)} 27.6Z" fill="#4a3020"/>` +
      `<path d="M${X(-0.38)} 28.4C20 28 15.6 28.6 11.6 30C11 30.6 11.8 31.2 13 31C17 30.8 20.6 30.8 ${X(-0.38)} 30.4Z" fill="#2c1c12"/><path d="M${X(-0.36)} 29.2C21 30 17 31.6 13.6 33C13.2 33.6 14 34 15 33.6C18.4 32.6 21.6 31.6 ${X(-0.34)} 30.6Z" fill="#22160e"/></g>` +
      /* corps, cou et tête */
      `<g fill="url(#ZoLoB)">${ell}</g><g clip-path="url(#ZoLoK)">` +
      `<rect x="10" y="10" width="${f1(+X(0.32) - 10)}" height="30" fill="#543824" opacity=".55"/>` +
      `<rect x="10" y="14" width="62" height="12" fill="url(#ZoLoD)"/>` +
      `<g stroke="#7a5a3e" stroke-width=".45" fill="none" opacity=".55" stroke-linecap="round">${poils.map(([x, y], i) => `<path d="M${x} ${y}q-1.4 ${i % 2 ? 0.4 : -0.4} -2.6 .2"/>`).join("")}</g>` +
      `<g stroke="#fff6e4" stroke-width=".45" fill="none" opacity=".55" stroke-linecap="round">${touffes.map(([x, y], i) => `<path d="M${x} ${y}q-1 ${i % 2 ? 0.5 : -0.5} -2 .2"/>`).join("")}</g>` +
      `<ellipse cx="38" cy="19.6" rx="14" ry="1.6" fill="#8a6a4a" opacity=".45"/>` +
      `<path d="M14 30Q42 38 70 30V40H14Z" fill="#2a1a10" opacity=".3"/></g>` +
      /* oreilles */
      `<ellipse cx="${X(0.42)}" cy="${Y(0.155)}" rx="1.4" ry="1.6" fill="#2c1c12"/><ellipse cx="${f1(+X(0.42) - 1.6)}" cy="${f1(+Y(0.155) + 0.4)}" rx="1.2" ry="1.4" fill="#22160e"/>` +
      /* patte avant */
      pec(`M${X(0.28)} ${Y(-0.08)}C64 33.6 66 34.4 67.2 34.2C68 33.8 67.8 32.6 66.8 32.2C65.6 31.8 64.2 31.6 ${X(0.3)} ${Y(-0.07)}Z`, "#2c1c12", 1.2, "0 0") +
      /* museau : coussinets, nez, moustaches */
      `<ellipse cx="${f1(+X(0.575) - 1.2)}" cy="${f1(+Y(0) + 0.3)}" rx="2.6" ry="2.1" fill="url(#ZoLoP)"/><ellipse cx="${X(0.575)}" cy="${Y(0)}" rx="2.6" ry="2.1" fill="url(#ZoLoP)"/>` +
      `<g fill="#8a7a66" opacity=".7"><circle cx="78.2" cy="25.4" r=".28"/><circle cx="79.4" cy="26.2" r=".28"/><circle cx="78.4" cy="26.8" r=".28"/></g>` +
      `<g stroke="#faf6ee" stroke-width=".38" fill="none" stroke-linecap="round"><path d="M79.4 25.6Q81.6 24.8 83.8 24.2"/><path d="M79.8 26.4Q82 26.4 84 26.8"/><path d="M79.4 27.2Q81.4 28 83.4 29"/></g>` +
      `<ellipse cx="${X(0.618)}" cy="${Y(0.03)}" rx="1.7" ry="1.3" fill="#16100c"/><ellipse cx="80.4" cy="23.8" rx=".6" ry=".35" fill="#fff" opacity=".6"/>` +
      `<path class="zvM" d="M80.6 25.6Q80.8 27.4 79.4 28.2" stroke="#6a5444" stroke-width=".45" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="73.6" cy="25.4" rx="2" ry="1.1" fill="#ffaab4" opacity=".5"/>` +
      mignon(+X(0.55), +Y(0.08), 2.4) +
      `</g>`;
  }

  /* ---------- Koï céleste : corps nacré blanc à grandes taches rouge orangé sur le dos, paillettes dorées,
     joue rose, barbillons crème, grandes nageoires blanches translucides teintées de pêche, tache orange
     à la base de la queue ---------- */
  {
    const C = corps([-0.85, 0.7, 0.08, 0.34, 2, 1.5], 36, 56.7, 25);
    const QU = plane(C, -1.52, -0.62, -0.5, 0.5, SHQ);
    const DO = plane(C, -0.42, 0.14, 0.21, 0.51, SHD);
    const AN = plane(C, -0.49, -0.27, -0.41, -0.19, SHA);
    /* pectorale (rotateZ -0,55 puis vue de côté rétrécie) : de (0,28 ; −0,15) vers l'arrière et le bas */
    const pecL = trace(SHP, (tx, ty) => {
      const lx = -0.5 + (tx / 256) * 0.5, ly = 0.15 - (ty / 256) * 0.3, c = Math.cos(-0.55), sn = Math.sin(-0.55);
      const x = (lx * c - ly * sn) * Math.cos(0.85), y = lx * sn + ly * c;
      return [+C.X(0.28 + x), +C.Y(-0.15 + y)];
    });
    const venL = trace(SHP, (tx, ty) => {
      const lx = -0.28 + (tx / 256) * 0.28, ly = 0.09 - (ty / 256) * 0.18, c = Math.cos(-0.6), sn = Math.sin(-0.6);
      return [+C.X(-0.08 + (lx * c - ly * sn) * Math.cos(0.7)), +C.Y(-0.24 + lx * sn + ly * c)];
    });
    const voile = (F, bx, by) => rayons(f1(bx), f1(by), pts(F.L, 2, 1, 1), "#ebaa96", 0.45, 0.45);
    const tache = "M45 13.6C50 12 56 12.4 60.6 14.4C63.4 15.6 64 18 62.4 19.8C61 21.2 58.4 20.6 57 22.6C55.6 24.8 52.4 25.6 49.8 24.2C47.8 23.2 45.6 24.4 43.4 23.6C40.6 22.6 41 19.6 42.8 18.6C44.4 17.6 42.6 15 45 13.6Z";
    const tache2 = "M32 17.6C34.6 16.4 37.6 16.6 39 18.2C40 19.6 38.6 21.4 36.6 21.6C34.4 21.8 31.4 21.4 30.8 19.8C30.4 18.8 31 18 32 17.6Z";
    const tache3 = "M64 13.6C66 13 68 13.6 68.6 14.8C68.8 15.8 67.6 16.6 66.2 16.6C64.8 16.6 63.4 16 63.4 15C63.4 14.4 63.6 13.8 64 13.6Z";
    const or = semis(30, 30, 72, 14, 34, 0.3, 0.55, 51).filter(([x, y]) => y < 33);
    const [ex, ey] = [+C.X(0.46), +C.Y(0.08)];
    D.koiciel =
      "<defs>" +
      deg("ZoKoB", [[0, "#ece6dc"], [0.25, "#fbf8f2"], [0.7, "#fffdf8"], [1, "#f1ece4"]]) +
      `<clipPath id="ZoKoK"><path d="${C.d}"/></clipPath>` +
      `<radialGradient id="ZoKoF" gradientUnits="userSpaceOnUse" cx="${C.X(-0.4)}" cy="25" r="34"><stop offset=".2" stop-color="#fffdfa" stop-opacity=".95"/><stop offset="1" stop-color="#ffd6c4" stop-opacity=".62"/></radialGradient>` +
      rad("ZoKoO", [[0, "#ee8030", 0.85], [1, "#ee8030", 0]]) +
      deg("ZoKoR", [[0, "#ff5a10"], [1, "#ff7a3a"]]) +
      rad("ZoKoH", [[0, "#ffffff", 0.95], [0.6, "#fff4d8", 0.45], [1, "#fff4d8", 0]]) +
      ecl("ZoKoS", "#c8a890", 0.22, 1.9, 1.7) +
      iris("ZoKoI", "#2a2a30", "#0e0e12", "#06060a") +
      "</defs>" +
      `<g class="zvW tRoll">` +
      `<ellipse cx="50" cy="25" rx="30" ry="16" fill="url(#ZoKoH)"/>` +
      queue(QU.d, 1.6, "url(#ZoKoF)", `<ellipse cx="${C.X(-0.64)}" cy="25" rx="7" ry="6" fill="url(#ZoKoO)"/>` + voile(QU, +C.X(-0.62), 25) + `<path d="${QU.d}" stroke="#ffe8dc" stroke-width=".6" fill="none" opacity=".8"/>`) +
      ondule(DO.d, "url(#ZoKoF)", 2, 0, "50% 100%", voile(DO, +C.X(-0.1), +C.Y(0.16))) +
      ondule(AN.d, "url(#ZoKoF)", 2, 0.4, "50% 0", voile(AN, +C.X(-0.3), +C.Y(-0.16))) +
      pec(chemin(venL), "url(#ZoKoF)", 0.9, "100% 0") +
      `<path d="${C.d}" fill="url(#ZoKoB)"/><g clip-path="url(#ZoKoK)">` +
      `<rect x="26" y="10" width="44" height="30" fill="url(#ZoKoS)"/>` +
      `<path d="${tache}" fill="url(#ZoKoR)"/><path d="${tache2}" fill="url(#ZoKoR)" opacity=".9"/><path d="${tache3}" fill="url(#ZoKoR)" opacity=".85"/>` +
      `<path d="${tache}" stroke="#ff9a6a" stroke-width=".6" fill="none" opacity=".6"/>` +
      `<g fill="#ffd36a">${or.map(([x, y, r]) => scint(x, y, f1(r * 1.6), "#ffd36a", 0.85)).join("")}</g>` +
      `<path d="M20 30Q52 42 84 30V42H20Z" fill="#e8e0d4" opacity=".4"/></g>` +
      `<path d="${C.d}" stroke="#d8cec2" stroke-width=".5" fill="none" opacity=".7"/>` +
      `<path class="zvGill" d="M${C.X(0.34)} ${C.Y(0.14)}Q${C.X(0.31)} 25 ${C.X(0.34)} ${C.Y(-0.14)}" stroke="#c8b8a8" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".7"/>` +
      pec(chemin(pecL), "url(#ZoKoF)", 0.6, "100% 0") + `<path d="${chemin(pecL)}" stroke="#ffe4d6" stroke-width=".4" fill="none"/>` +
      `<ellipse cx="${C.X(0.5)}" cy="${C.Y(-0.06)}" rx="2.6" ry="1.6" fill="#ffa89e" opacity=".55"/>` +
      oeil(ex, ey, 2.6, "ZoKoI", "#0a0a10") +
      /* bouche et barbillons */
      `<ellipse cx="${C.X(0.695)}" cy="${C.Y(-0.03)}" rx="1.1" ry=".9" fill="#d07a74"/>` +
      `<g stroke="#f6e4d8" stroke-width=".8" fill="none" stroke-linecap="round"><path d="M${C.X(0.66)} ${C.Y(-0.06)}q.8 1.4 -.4 2.8"/><path d="M${f1(+C.X(0.66) - 0.8)} ${C.Y(-0.065)}q.6 1.2 -.6 2.4" opacity=".7"/></g>` +
      reflet(46, 15.6, 9, 1.4, -6, 0.6) +
      `</g>`;
  }

  /* ---------- outils des crustacés ---------- */
  const ell = (x, y, a, b, f, plus = "") => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${f}"${plus}/>`;
  /* patte en tube : points du dessin, épaisseur w, couleur c (bout plus fin) */
  const membre = (L, w, c, o = 1) => `<path d="${cr(L, 0)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  /* taches claires/sombres semées dans une ellipse */
  const taches = (n, cx, cy, a, b, r0, r1, g, c, o) =>
    `<g fill="${c}" opacity="${o}">${semis(n, cx - a, cx + a, cy - b, cy + b, r0, r1, g)
      .filter(([x, y]) => Math.hypot((x - cx) / a, (y - cy) / b) < 0.95)
      .map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * (0.55 + (i % 3) * 0.2))}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`)
      .join("")}</g>`;

  /* ---------- Crabe (vu de face, un peu d'en haut) : large carapace orange rouge tachetée de brun, dessous
     crème, deux pinces levées, huit pattes articulées, yeux noirs sur pédoncules ---------- */
  {
    const leg = (i, m) => {
      const X = (x) => (m ? 84 - x : x);
      const L = [[24.8 + i * 0.4, 28.4 - i * 2.4], [17.4 - i * 0.6, 22.4 - i * 2.6], [13.6 - i * 1.1, 27 - i * 2.8], [11.2 - i * 1.4, 36.4 - i * 3.2]];
      return membre(L.map(([x, y]) => [X(x), y]), 2.3 - i * 0.12, i > 1 ? "#b83e1c" : "#d8502a");
    };
    const pince = (m) => {
      const X = (x) => (m ? 84 - x : x), s = m ? -1 : 1;
      return (
        membre([[X(31), 30], [X(26.6), 25.6], [X(25.6), 20.6]], 3.2, "#d8502a") +
        `<g class="zvPec" style="animation-duration:${m ? 1.1 : 1.3}s;transform-origin:50% 100%">` +
        `<path d="M${X(29.4)} 18.6C${X(30.2)} 14 ${X(27.6)} 10.4 ${X(24.6)} 10.8C${X(21.2)} 11.2 ${X(19.6)} 14.6 ${X(20.6)} 18C${X(21.6)} 21.4 ${X(28.6)} 22 ${X(29.4)} 18.6Z" fill="url(#ZoCbP)"/>` +
        `<path d="M${X(21.6)} 12.6C${X(20)} 8.4 ${X(21)} 4.6 ${X(23.6)} 3.4C${X(24.4)} 6 ${X(24.2)} 9 ${X(23.8)} 11.4Z" fill="#e45a30"/>` +
        `<path d="M${X(26.6)} 11.2C${X(26.8)} 7.4 ${X(28.8)} 4.8 ${X(31.2)} 4.6C${X(31.2)} 7.6 ${X(30)} 10.6 ${X(28.6)} 12.6Z" fill="#e45a30"/>` +
        `<path d="M${X(22.4)} 7Q${X(23)} 5.4 ${X(23.6)} 4.2M${X(28.8)} 6.4Q${X(29.6)} 5.4 ${X(30.6)} 5" stroke="#ffb08a" stroke-width=".6" fill="none" stroke-linecap="round"/>` +
        ell(X(23.6), 14, 2, 1.2, "#ffa07a", ` opacity=".7" transform="rotate(${-30 * s} ${X(23.6)} 14)"`) +
        `</g>`
      );
    };
    D.zv_crabe =
      "<defs>" +
      deg("ZoCbB", [[0, "#c8401e"], [0.5, "#e65c2e"], [0.68, "#ee8a5a"], [0.78, "#f8d0a4"], [1, "#f2c896"]]) +
      `<clipPath id="ZoCbC"><ellipse cx="42" cy="25" rx="19.6" ry="10.4"/></clipPath>` +
      rad("ZoCbP", [[0, "#ff8a5c"], [0.6, "#e0542a"], [1, "#b83e1c"]], 0.4, 0.3, 0.7) +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      [3, 2, 1, 0].map((i) => leg(i, 0) + leg(i, 1)).join("") +
      /* yeux sur pédoncules (derrière la carapace) */
      membre([[39.4, 18], [38.6, 13], [37.6, 9.4]], 1.6, "#d8502a") + membre([[44.6, 18], [45.4, 13], [46.4, 9.4]], 1.6, "#d8502a") +
      /* carapace */
      ell(42, 25, 19.6, 10.4, "url(#ZoCbB)") +
      `<g clip-path="url(#ZoCbC)">${taches(26, 42, 20.4, 18, 6.4, 0.9, 2.2, 13, "#9e331a", 0.6)}` +
      `<ellipse cx="36" cy="18.4" rx="9" ry="2.6" fill="#fff" opacity=".22"/><path d="M22 28Q42 33 62 28" stroke="#c8501e" stroke-width=".6" fill="none" opacity=".45"/></g>` +
      `<ellipse cx="42" cy="25" rx="19.6" ry="10.4" fill="none" stroke="#a8381a" stroke-width=".5" opacity=".5"/>` +
      `<path d="M39.2 31.2Q42 32.6 44.8 31.2" stroke="#8a2a14" stroke-width=".7" fill="none" stroke-linecap="round"/>` +
      ell(33.4, 27.4, 2.2, 1.2, "#ff9a8c", ` opacity=".55"`) + ell(50.6, 27.4, 2.2, 1.2, "#ff9a8c", ` opacity=".55"`) +
      pince(0) + pince(1) +
      mignon(37.4, 8.2, 3) + mignon(46.6, 8.2, 3) +
      `</g>`;
  }

  /* ---------- Crevette nettoyeuse (de profil) : corps segmenté jaune orangé translucide, dos rouge partagé
     par une fine ligne blanche, queue en éventail (lobe central rouge, bouts blancs), longues antennes
     blanches, petites pattes et pinces pâles, gros yeux noirs ---------- */
  {
    const X = (x) => f1(39 + x * 70), Y = (y) => f1(28 - y * 70);
    const SEG = [[0.12, 0.03, 0.15, 0.075], [-0.04, 0.035, 0.06, 0.07], [-0.13, 0.03, 0.055, 0.062], [-0.21, 0.015, 0.05, 0.054], [-0.28, -0.005, 0.045, 0.045], [-0.34, -0.025, 0.04, 0.036]];
    const ant = (a, k, o) => {
      const L = [[0, 0], [0.12, 0.08], [0.3, 0.12], [0.55, 0.02], [0.7, -0.12]].map(([x, y]) => {
        const c = Math.cos(a), s = Math.sin(a);
        return [+X(0.25 + (x * c - y * s) * k), +Y(0.05 + (x * s + y * c) * k)];
      });
      return membre(L, 0.45, "#fdfcf8", o);
    };
    const lobe = (a, c) => {
      const L = [[0, -0.012], [-0.07, -0.02], [-0.14, -0.01], [-0.15, 0.004], [-0.07, 0.016], [0, 0.012]].map(([x, y]) => {
        const cs = Math.cos(a), s = Math.sin(a);
        return [+X(-0.36 + x * cs - y * s), +Y(-0.03 + x * s + y * cs)];
      });
      return `<path d="${cr(L)}" fill="${c}"/>`;
    };
    const segs = SEG.slice().reverse().map(([x, y, a, b], i) => {
      const cx = +X(x), cy = +Y(y), A = a * 70, B = b * 70, id = `ZoCvS${i}`;
      return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${f1(A)}" ry="${f1(B)}"/></clipPath>` + ell(cx, cy, A, B, "url(#ZoCvB)", ` opacity=".94"`) +
        `<g clip-path="url(#${id})">${ell(cx, cy - B * 0.95, A * 1.1, B * 0.62, "#db2a22")}<path d="M${f1(cx - A)} ${f1(cy - B * 0.86)}Q${cx} ${f1(cy - B * 1.12)} ${f1(cx + A)} ${f1(cy - B * 0.86)}" stroke="#fff" stroke-width=".9" fill="none"/>${ell(cx - A * 0.2, cy + B * 0.2, A * 0.6, B * 0.35, "#fff", ` opacity=".25"`)}</g>`;
    });
    D.zv_crevette =
      "<defs>" + deg("ZoCvB", [[0, "#ffc070"], [0.5, "#ffd18c"], [1, "#fff0d0"]]) + "</defs>" +
      `<g class="zvW tBob">` +
      /* antennes : derrière, puis devant */
      `<g class="zvRip" style="animation-duration:2.6s;transform-origin:0 100%">${ant(0.55, 0.62, 0.75) + ant(0.35, 0.56, 0.8) + ant(0.15, 0.5, 0.85)}</g>` +
      /* queue en éventail */
      `<g class="zvTail" style="animation-duration:1s;transform-origin:100% 50%">${lobe(0.45, "#ffd890") + lobe(-0.45, "#ffd890") + lobe(0.22, "#ffe0a8") + lobe(-0.22, "#ffe0a8") + lobe(0, "#d8302a")}` +
      `<g fill="#fff">${ell(+X(-0.49), +Y(-0.03), 1.2, 0.8, "#fff")}${ell(+X(-0.47), +Y(0.035), 1, 0.7, "#fff")}${ell(+X(-0.47), +Y(-0.095), 1, 0.7, "#fff")}</g></g>` +
      /* pattes et petites pinces */
      `<g class="zvRip" style="animation-duration:1.2s;transform-origin:50% 0">${[0, 1, 2, 3, 4].map((i) => membre([[+X(0.12 - i * 0.04), +Y(-0.04)], [+X(0.14 - i * 0.04), +Y(-0.08)], [+X(0.16 - i * 0.04), +Y(-0.14)]], 0.8, "#ffe2c8")).join("")}</g>` +
      membre([[+X(0.2), +Y(-0.04)], [+X(0.26), +Y(-0.06)], [+X(0.32), +Y(-0.04)]], 0.8, "#ffe2c8") + membre([[+X(0.2), +Y(-0.05)], [+X(0.27), +Y(-0.08)], [+X(0.33), +Y(-0.07)]], 0.8, "#ffd8b8") +
      segs.join("") +
      `<ellipse cx="${X(0.16)}" cy="${Y(0.0)}" rx="2" ry="1.1" fill="#ff9a8c" opacity=".55"/>` +
      `<g class="zvRip" style="animation-duration:2.2s;animation-delay:.4s;transform-origin:0 100%">${ant(-0.1, 0.5, 0.95) + ant(-0.25, 0.46, 0.9) + ant(0.05, 0.54, 0.95)}</g>` +
      mignon(+X(0.22), +Y(0.06), 3) +
      `</g>`;
  }

  /* ---------- Bernard-l'ermite (de profil) : grosse coquille d'escargot crème à bandes brunes en spirale,
     tête, pattes et pinces rouges ponctuées de blanc (grosse pince droite), yeux noirs sur pédoncules ---------- */
  {
    const X = (x) => f1(41.6 + x * 80), Y = (y) => f1(32 - y * 80);
    const COQ = [];
    for (let i = 5; i >= 0; i--) {
      const k = i / 5, a = k * 4.2, r = 0.17 * (1 - 0.75 * k) * 1.3;
      COQ.push([-0.04 + 1.3 * (-0.12 - 0.12 * k + Math.cos(a) * 0.05 * k), 1.3 * (0.1 + 0.12 * k + Math.sin(a) * 0.04 * k), r, i]);
    }
    const bandes = (x, y, r, i) => {
      const cx = +X(x), cy = +Y(y), R = r * 80;
      return `<g stroke="#9e6b47" stroke-width="${f1(R * 0.2)}" fill="none" stroke-linecap="round" opacity=".9"><path d="M${f1(cx - R * 0.55)} ${f1(cy - R * 0.85)}Q${f1(cx + R * 0.25)} ${f1(cy - R * 0.1)} ${f1(cx - R * 0.15)} ${f1(cy + R * 0.95)}"/>${i ? "" : `<path d="M${f1(cx + R * 0.15)} ${f1(cy - R * 0.98)}Q${f1(cx + R * 0.95)} ${f1(cy - R * 0.1)} ${f1(cx + R * 0.5)} ${f1(cy + R * 0.85)}"/>`}</g>`;
    };
    const coq = COQ.map(([x, y, r, i]) => `<clipPath id="ZoBrK${i}"><circle cx="${X(x)}" cy="${Y(y)}" r="${f1(r * 80)}"/></clipPath><circle cx="${X(x)}" cy="${Y(y)}" r="${f1(r * 80)}" fill="url(#ZoBrC)"/><g clip-path="url(#ZoBrK${i})">${bandes(x, y, r, i)}</g><circle cx="${X(x)}" cy="${Y(y)}" r="${f1(r * 80)}" fill="none" stroke="#c8b08a" stroke-width="${i ? 0.8 : 0.4}" opacity="${i ? 0.35 : 0.6}" stroke-dasharray="${i ? f1(r * 80 * 2.4) + " 99" : "none"}" transform="rotate(${i ? 100 : 0} ${X(x)} ${Y(y)})"/>`).join("");
    const leg = (x, o) => membre([[+X(x), +Y(0)], [+X(x + 0.015), +Y(0.053)], [+X(x + 0.035), +Y(0.015)], [+X(x + 0.045), +Y(-0.075)]], 2, "url(#ZoBrR)", o);
    const pince = (s, dy, o) => {
      const px = 0.08 + 0.17 * 0.96, py = 0.035 + dy, Xp = +X(px), Yp = +Y(py), a = 0.07 * s * 80, b = 0.045 * s * 80;
      return `<g opacity="${o}">` + membre([[+X(0.06), +Y(0.01 + dy)], [+X(0.12), +Y(0.05 + dy)], [Xp - a * 0.6, Yp]], 2.4 * s, "#d23a22") +
        ell(Xp, Yp, a, b, "url(#ZoBrR)") +
        `<g class="zvPec" style="animation-duration:${s > 1 ? 1.2 : 1}s;transform-origin:0 50%"><path d="M${f1(Xp + a * 0.6)} ${f1(Yp - b * 0.7)}C${f1(Xp + a * 1.6)} ${f1(Yp - b * 1.1)} ${f1(Xp + a * 2.1)} ${f1(Yp - b * 0.4)} ${f1(Xp + a * 2)} ${f1(Yp - b * 0.1)}C${f1(Xp + a * 1.5)} ${f1(Yp - b * 0.3)} ${f1(Xp + a)} ${f1(Yp - b * 0.1)} ${f1(Xp + a * 0.7)} ${f1(Yp)}Z" fill="#e4442a"/></g>` +
        `<path d="M${f1(Xp + a * 0.6)} ${f1(Yp + b * 0.6)}C${f1(Xp + a * 1.4)} ${f1(Yp + b * 0.9)} ${f1(Xp + a * 1.9)} ${f1(Yp + b * 0.5)} ${f1(Xp + a * 1.9)} ${f1(Yp + b * 0.2)}C${f1(Xp + a * 1.4)} ${f1(Yp + b * 0.3)} ${f1(Xp + a)} ${f1(Yp + b * 0.3)} ${f1(Xp + a * 0.7)} ${f1(Yp + b * 0.1)}Z" fill="#c8301e"/>` +
        points(semis(7, Xp - a * 0.8, Xp + a * 0.8, Yp - b * 0.6, Yp + b * 0.6, 0.35, 0.6, s * 10), "#fff4ec", 0.9) + `</g>`;
    };
    D.zv_bernard =
      "<defs>" +
      `<radialGradient id="ZoBrC" gradientUnits="userSpaceOnUse" cx="${X(-0.24)}" cy="${Y(0.26)}" r="26"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f5e6c7"/><stop offset="1" stop-color="#d8c4a0"/></radialGradient>` +
      rad("ZoBrR", [[0, "#ff7050"], [0.6, "#db3824"], [1, "#a82414"]], 0.4, 0.3, 0.7) +
      "</defs>" +
      `<g class="zvW tShy">` +
      /* antennes et yeux sur pédoncules (derrière la tête) */
      membre([[+X(0.1), +Y(0.05)], [+X(0.18), +Y(0.1)], [+X(0.28), +Y(0.09)]], 0.5, "#d23a22") + membre([[+X(0.1), +Y(0.04)], [+X(0.2), +Y(0.07)], [+X(0.3), +Y(0.04)]], 0.5, "#d23a22") +
      membre([[+X(0.11), +Y(0.06)], [+X(0.118), +Y(0.11)], [+X(0.125), +Y(0.14)]], 1.4, "#d23a22") + membre([[+X(0.09), +Y(0.06)], [+X(0.095), +Y(0.11)], [+X(0.1), +Y(0.135)]], 1.2, "#b82a18") +
      mignon(+X(0.098), +Y(0.142), 2.4) +
      /* pattes de l'autre côté et petite pince */
      leg(-0.02, 0.8) + leg(0.05, 0.8) + pince(0.85, -0.02, 0.9) +
      coq +
      /* tête, pattes et grosse pince */
      ell(+X(0.06), +Y(0.03), 5.6, 4, "url(#ZoBrR)") + points(semis(8, 39, 51, 26, 32, 0.35, 0.6, 3), "#fff4ec", 0.9) +
      leg(-0.01, 1) + leg(0.06, 1) + pince(1.25, 0, 1) +
      mignon(+X(0.125), +Y(0.148), 2.8) +
      `</g>`;
  }

  /* ---------- Homard (vu de dessus, tête à droite) : carapace brun olive mouchetée de sombre, abdomen en
     anneaux et queue en éventail, grosse pince broyeuse et pince fine, six pattes, longues antennes rouge orangé,
     pinces et pattes orangées, petits yeux noirs ---------- */
  {
    const S = 50, ox = 37.6, oy = 25, P = (x, z) => [f1(ox + x * S), f1(oy + z * S)];
    const ry = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    const ABD = [0, 1, 2, 3, 4].map((i) => [-0.14 - 0.068 * i, 0.07, 0.085 - 0.008 * i]);
    const lobe = (a) => {
      const L = [[0, -0.03], [-0.07, -0.04], [-0.15, -0.02], [-0.16, 0.01], [-0.08, 0.04], [0, 0.03]].map(([x, z]) => {
        const [u, v] = ry(x, z, a);
        return P(-0.482 + u, v).map(Number);
      });
      return `<path d="${cr(L)}" fill="url(#ZoHoB)"/><path d="${cr(L)}" fill="none" stroke="#a8844c" stroke-width=".4" opacity=".7"/>`;
    };
    const ant = (sd) => membre([[0, 0], [0.15, 0.04], [0.3, 0.12], [0.4, 0.25], [0.35, 0.45]].map(([x, z]) => P(0.3 + x * 0.95, sd * (0.03 + z)).map(Number)), 0.8, "#e8603a");
    const patte = (x, z, sd) => membre([[0, 0], [0.02, 0.11], [0.04, 0.2], [0.05, 0.26]].map(([u, v]) => P(x + u * 0.75, sd * (z + v * 0.75)).map(Number)), 1.5, "#9a4a22");
    const pince = (sd, s) => {
      const a = -0.15 * sd, T = (x, z) => {
        const [u, v] = ry(x, sd * z, a);
        return P(0.22 + u, sd * 0.08 + v).map(Number);
      };
      const [px, pz] = T(0.17, 0.08), rx = 0.07 * s * S, rz = 0.05 * s * S, [fx, fz] = T(0.2 + 0.11 * s, 0.08), [gx, gz] = T(0.2 + 0.1 * s, 0.08 + 0.025 * s);
      return membre([T(0, 0), T(0.06, 0.06), T(0.13, 0.08)], 2.6 * s, "#5a4220") +
        ell(px, pz, rx, rz, "url(#ZoHoB)", ` transform="rotate(${f1(-a * 57.3 * sd * 0)} ${px} ${pz})"`) +
        `<path d="M${f1(px + rx * 0.5)} ${f1(pz - rz * 0.55)}Q${f1((px + fx) / 2 + 1)} ${f1(pz - rz * 0.8)} ${f1(fx)} ${f1(fz - rz * 0.25)}Q${f1((px + fx) / 2 + 2)} ${f1(pz - rz * 0.05)} ${f1(px + rx * 0.7)} ${f1(pz)}Z" fill="#c0562a"/>` +
        `<g class="zvPec" style="animation-duration:${s > 1.4 ? 1.4 : 1.1}s;transform-origin:0 50%"><path d="M${f1(px + rx * 0.6)} ${f1(pz + rz * 0.1)}Q${f1((px + gx) / 2 + 2)} ${f1(pz + rz * 0.2)} ${f1(gx)} ${f1(gz + rz * 0.35 * sd)}Q${f1((px + gx) / 2)} ${f1(pz + rz * 0.85)} ${f1(px + rx * 0.4)} ${f1(pz + rz * 0.6)}Z" fill="#a8461e"/></g>` +
        taches(9, px, pz, rx * 0.8, rz * 0.7, 0.4, 0.8, s * 7, "#2a1f0c", 0.55);
    };
    D.zv_homard =
      "<defs>" + rad("ZoHoB", [[0, "#8a6c36"], [0.6, "#5e4822"], [1, "#3a2c12"]], 0.4, 0.35, 0.75) + "</defs>" +
      `<g class="zvW tWiggle">` +
      `<g class="zvRip" style="animation-duration:2.8s;transform-origin:0 50%">${ant(-1) + ant(1)}</g>` +
      [[0.12, 0.08], [0.05, 0.09], [-0.02, 0.09]].map(([x, z]) => patte(x, z, -1) + patte(x, z, 1)).join("") +
      `<g class="zvTail" style="animation-duration:1.6s;transform-origin:100% 50%">${lobe(0.95) + lobe(-0.95) + lobe(0.5) + lobe(-0.5) + lobe(0)}</g>` +
      ABD.slice().reverse().map(([x, a, b]) => {
        const [cx, cz] = P(x, 0);
        return ell(cx, cz, a * S, b * S, "url(#ZoHoB)") + `<path d="M${f1(+cx + a * S * 0.55)} ${f1(+cz - b * S * 0.9)}Q${f1(+cx + a * S * 0.9)} ${cz} ${f1(+cx + a * S * 0.55)} ${f1(+cz + b * S * 0.9)}" stroke="#3a2c12" stroke-width=".6" fill="none"/>`;
      }).join("") +
      taches(14, ...P(-0.28, 0).map(Number), 14, 3.6, 0.35, 0.7, 4, "#2a1f0c", 0.5) +
      pince(1, 1.5) + pince(-1, 1.25) +
      /* céphalothorax et rostre */
      `<path d="M${P(0.3, -0.016).join(" ")}L${P(0.39, 0).join(" ")}L${P(0.3, 0.016).join(" ")}Z" fill="#5a4220"/>` +
      ell(...P(0.1, 0).map(Number), 0.2 * S, 0.1 * S, "url(#ZoHoB)") +
      taches(16, ...P(0.08, 0).map(Number), 8.4, 4, 0.35, 0.8, 9, "#2a1f0c", 0.55) +
      `<path d="M${P(-0.02, -0.07).join(" ")}Q${P(0.04, 0).join(" ")} ${P(-0.02, 0.07).join(" ")}" stroke="#3a2c12" stroke-width=".6" fill="none" opacity=".7"/>` +
      `<ellipse cx="${P(0.06, 0)[0]}" cy="${f1(oy - 2.4)}" rx="6" ry="1.2" fill="#fff" opacity=".25"/>` +
      mignon(...P(0.285, -0.04).map(Number), 1.8) + mignon(...P(0.285, 0.04).map(Number), 1.8) +
      `</g>`;
  }


  /* =====================================================================================
     PACK POUPONNIÈRE — dessins 2D des 4 bébés, d'après leurs modèles 3D (bébés de especes-3d.js) :
     même construction que les adultes, gros yeux mignon(), couleurs enfantines. Clés FSH.zn_b* (defs « Zb »).
     ===================================================================================== */
  /* Pépite, bébé clown : orange vif bonbon, corps court et rond, UNE bande blanche derrière la tête,
     nageoires rondes au bord sombre, ventre pêche, joue rose */
  {
    const C = corps([-0.49, 0.45, 0.016, 0.33, 2.1, 1.9], 56, 46, 25);
    const band = (w) => {
      const Lg = [], Rg = [];
      for (let k = 0; k <= 16; k++) {
        const ht = 1 - k / 16, x = 0.2 - 0.42 * (ht - 0.5) ** 2, y = (2 * ht - 1) * C.pr(x) * (ht < 0.5 ? 0.92 : 1);
        Lg.push([+C.X(x - w), +C.Y(y * 1.12)]);
        Rg.push([+C.X(x + w), +C.Y(y * 1.12)]);
      }
      return cr([...Lg, ...Rg.reverse()]);
    };
    const DO = toile(C, -0.4, 0.1, () => 0.17, 0, [[256, 256], [0, 256], [[0, 80], [80, 0], [160, 16]], [[220, 36], [252, 120], [256, 200]]]);
    const AN = toile(C, -0.36, -0.08, () => 0.13, 1, [[256, 256], [0, 256], [[0, 80], [80, 10], [150, 30]], [[220, 50], [250, 150], [256, 210]]]);
    const QU = plane(C, -0.76, -0.44, -0.2, 0.2, [[256, 100], [[180, 30], [40, 10], [14, 110]], [[2, 150], [30, 240], [110, 236]], [[190, 230], [230, 180], [256, 156]]]);
    const bord = (d) => `<path d="${d}" stroke="#4a220c" stroke-width="1.1" fill="none" stroke-linejoin="round" opacity=".85"/>`;
    const pecD = `M${C.X(0.12)} ${C.Y(-0.04)}C${f1(+C.X(0.12) - 4)} ${f1(+C.Y(-0.04) - 1)} ${f1(+C.X(0.12) - 7.6)} ${f1(+C.Y(-0.04) + 2.6)} ${f1(+C.X(0.12) - 6.4)} ${f1(+C.Y(-0.04) + 5)}C${f1(+C.X(0.12) - 3)} ${f1(+C.Y(-0.04) + 5.6)} ${f1(+C.X(0.12) + 0.4)} ${f1(+C.Y(-0.04) + 3)} ${C.X(0.12)} ${C.Y(-0.04)}Z`;
    const [ex, ey] = [+C.X(0.31), +C.Y(0.07)];
    D.zn_bclown =
      "<defs>" +
      deg("ZbClB", [[0, "#ff7608"], [0.4, "#ff9220"], [0.72, "#ffb050"], [1, "#ffd8a4"]]) +
      `<clipPath id="ZbClK"><path d="${C.d}"/></clipPath>` +
      deg("ZbClF", [[0, "#ff9a2a"], [1, "#ff8418"]]) +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(QU.d, 0.6, "url(#ZbClF)", rayons(+C.X(-0.46), 25, pts(QU.L, 2, 2, 1), "#c85000", 0.3, 0.4) + bord(QU.d)) +
      ondule(DO.d, "url(#ZbClF)", 1.4, 0, "50% 100%", bord(DO.d)) +
      ondule(AN.d, "url(#ZbClF)", 1.4, 0.4, "50% 0", bord(AN.d)) +
      `<path d="${C.d}" fill="url(#ZbClB)"/><g clip-path="url(#ZbClK)">` +
      `<path d="${band(0.072)}" fill="#7a3410" opacity=".35"/><path d="${band(0.05)}" fill="#fffaf2"/>` +
      `<path d="M14 34Q48 44 82 32V46H14Z" fill="#ffe6c4" opacity=".35"/></g>` +
      `<path d="${C.d}" stroke="#4a220c" stroke-width=".5" fill="none" opacity=".3"/>` +
      pec(pecD, "#ff9426", 0.5, "100% 20%") + `<path d="${pecD}" stroke="#4a220c" stroke-width=".7" fill="none" opacity=".8"/>` +
      `<ellipse cx="${C.X(0.36)}" cy="${C.Y(-0.13)}" rx="2.6" ry="1.6" fill="#ff7c8c" opacity=".55"/>` +
      mignon(ex, ey, 5.2) +
      bouche(`M${f1(+C.X(0.44) - 0.2)} ${C.Y(-0.06)}q-1.4 1.1 -2.8 .3`, "#b0441c") +
      reflet(40, 12.4, 8, 1.8, -10, 0.5) +
      `</g>`;
  }

  /* Boulette, bébé globe : jaune canard bien vif, ventre crème, quelques taches orangées, grands yeux noirs,
     petit sourcil inquiet, nageoires pâles translucides, petites lèvres */
  {
    const K = "M70.4 26C70.4 14.6 60.6 8.4 47.6 8.4C35.6 8.4 26.6 15.4 22.4 24.6L22.4 28C26.6 36.8 35.6 43.6 47.8 43.6C60.6 43.6 70.4 37.4 70.4 26Z";
    const taches = semis(14, 30, 62, 11, 22, 0.7, 1.2, 33).filter(([x, y]) => Math.hypot(x - 58, y - 18.4) > 7.4);
    D.zn_bglobe =
      "<defs>" +
      deg("ZbGlB", [[0, "#ffcc10"], [0.35, "#ffdc2a"], [0.58, "#ffe25a"], [0.7, "#fff4cc"], [1, "#fffbe8"]]) +
      `<clipPath id="ZbGlK"><path d="${K}"/></clipPath>` +
      deg("ZbGlT", [[0, "#fff6b8", 0.95], [1, "#f2e070", 0.8]], 1, 0) +
      "</defs>" +
      `<g class="zvW tPuff">` +
      queue("M23.4 25C19.4 20.4 14.6 18.4 11 19C13.2 22.4 13.8 24.8 13.8 26.6C13.8 28.4 13.2 30.8 11 34.2C14.6 34.8 19.4 32.8 23.4 28.4Z", 0.7, "url(#ZbGlT)", rayons(23, 26.6, [[11.8, 19.8], [13.2, 23], [13.8, 26.6], [13.2, 30.2], [11.8, 33.4]], "#d0b840", 0.45)) +
      ondule("M38 12C38.8 9.4 40.8 8 43 8.2C43.2 9.4 43.4 10.4 43.4 11.2Z", "#fff0a0", 1.4, 0, "30% 100%") +
      ondule("M38.6 41.6C39.6 45 42 46.8 44.6 46.8C44.8 45.2 44.8 43.6 44.8 42.6Z", "#fff6c8", 1.4, 0.3, "30% 0") +
      `<path d="${K}" fill="url(#ZbGlB)"/><g clip-path="url(#ZbGlK)">` +
      points(taches, "#ff9a1e", 0.7) +
      `<path d="M22 36Q48 47 72 35V46H22Z" fill="#fff" opacity=".45"/></g>` +
      pec("M54.6 29C51.4 29.6 49.2 31.8 48.8 34C51.4 33.6 53.8 32 55.4 30Z", "#fff2a8", 0.4) +
      `<ellipse cx="63.4" cy="27.8" rx="2.6" ry="1.6" fill="#ff8c8c" opacity=".5"/>` +
      mignon(58, 18.4, 5.6) +
      `<path d="M54 10.6Q57.4 9.2 61 11" stroke="#c4740e" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
      `<path d="M69.4 24.8C71.6 24.6 72.6 26 72.4 27.2C72.2 28.6 70.8 29 69.4 28.6Z" fill="#fff4de" stroke="#e8c48c" stroke-width=".4"/>` +
      reflet(42, 13.4, 9, 2.2, -8, 0.6) +
      `</g>`;
  }

  /* Sieste, bébé hippocampe : rose bonbon, grosse tête ronde, très grand œil, museau court au bout rond,
     petite couronne, corps dodu annelé semé de points blancs et de petites épines, queue enroulée */
  {
    const T = tube(
      [[47, 13], [42.4, 19.6], [41, 27.6], [43.6, 34.6], [44, 40.6], [42.4, 45.6], [43, 50.2], [46.8, 52.4], [50, 50.2], [49, 47.2], [46.6, 48.2]],
      [5.6, 7.6, 8.4, 7.8, 6.2, 4.6, 3.6, 3, 2.4, 1.8, 1.2],
    );
    const anneaux = T.P.map((p, i) => (i % 3 || i > T.P.length - 6 ? "" : `<path d="M${f1(T.L[i][0])} ${f1(T.L[i][1])}Q${f1(p[0] + T.N[i][1] * 1.2)} ${f1(p[1] - T.N[i][0] * 1.2)} ${f1(T.R[i][0])} ${f1(T.R[i][1])}"/>`)).join("");
    const duvet = T.P.map((p, i) => {
      if (i % 3 || i < 2 || i > 56) return "";
      const [nx, ny] = T.N[i], b = T.L[i], h = 1.6;
      return `<path d="M${f1(b[0])} ${f1(b[1])}l${f1(nx * h)} ${f1(ny * h)}"/>`;
    }).join("");
    const pts2 = semis(26, 36, 52, 16, 46, 0.25, 0.45, 7);
    D.zn_bhippo =
      "<defs>" +
      deg("ZbHiB", [[0, "#f48cb8"], [0.6, "#f9a8ca"], [1, "#ffd0e2"]], 1, 0) +
      `<clipPath id="ZbHiK"><path d="${T.d}"/></clipPath>` +
      "</defs>" +
      `<g class="zvW tBob">` +
      `<g stroke="#ffc6dc" stroke-width=".7" stroke-linecap="round">${duvet}</g>` +
      ondule("M42 24C36.6 22.6 34.4 26.4 36 30.6C38 30.4 40.6 29.4 42 27.6Z", "#ffd6e6", 1.2, 0, "100% 50%") +
      `<path d="${T.d}" fill="url(#ZbHiB)"/><g clip-path="url(#ZbHiK)">` +
      `<g stroke="#e078a4" stroke-width=".55" fill="none" opacity=".6">${anneaux}</g>` +
      points(pts2, "#fff", 0.75) +
      `<path d="M46 18Q52 30 48 44" stroke="#ffe2ee" stroke-width="2.4" fill="none" opacity=".5"/></g>` +
      /* couronne, tête, museau */
      `<path d="M45 0.4L46.6 -4.4L48.4 -0.2L50.6 -4L51.6 0.6Z" fill="#f48cb8"/>` +
      `<path d="M56 6.4L65.6 5.8C66.6 5.8 66.6 9.8 65.6 9.8L56 10.6Z" fill="#f290bc"/>` +
      `<circle cx="66.4" cy="7.8" r="2.6" fill="#f290bc"/>` +
      `<circle cx="50" cy="7.6" r="8.6" fill="#f69ac2"/>` +
      `<ellipse cx="47.6" cy="4.4" rx="4" ry="2" fill="#fff" opacity=".35" transform="rotate(-20 47.6 4.4)"/>` +
      `<ellipse cx="54.6" cy="12.4" rx="2.4" ry="1.5" fill="#ff6f8e" opacity=".45"/>` +
      mignon(52.4, 6.6, 4.4) +
      `</g>`;
  }

  /* Frisbee, bébé raie : disque rond bleu ciel semé de taches blanches, vu de trois quarts (dessus + ventre
     blanc), deux grands yeux sur le dessus, joues roses, sourire, longue queue fine */
  {
    const H = "M8 27C13 17.4 27 11.6 43 11.6C59 11.6 72 16.6 77 25.4C72.6 30.6 59.4 33.6 43 33.6C26.8 33.6 13.2 31.6 8 27Z";
    const V = "M8 27C13.2 31.6 26.8 33.6 43 33.6C59.4 33.6 72.6 30.6 77 25.4C76.6 30.4 62 37.6 43 37.6C24.6 37.6 10.4 33.4 8 27Z";
    const taches = semis(30, 14, 70, 14, 31, 0.6, 1.2, 12).filter(([x, y]) => Math.hypot(x - 58, y - 19) > 5.4 && Math.hypot(x - 66.4, y - 20.4) > 4.4);
    D.zn_braie =
      "<defs>" +
      `<radialGradient id="ZbRaB" gradientUnits="userSpaceOnUse" cx="50" cy="20" r="38"><stop offset="0" stop-color="#a6dcf6"/><stop offset=".55" stop-color="#78b8e2"/><stop offset="1" stop-color="#5694c6"/></radialGradient>` +
      `<clipPath id="ZbRaK"><path d="${H}"/></clipPath>` +
      "</defs>" +
      `<g class="zvW tBob">` +
      `<path class="zvWhip" style="animation-duration:2s;transform-origin:100% 50%" d="M12 28.4Q4 30.4 -1 36.6L-.2 37.2Q5 31.6 12.6 30Z" fill="#4e88b4"/>` +
      `<path d="${V}" fill="#f4f8fb"/><path d="${V}" fill="#c8dcea" opacity=".35"/>` +
      `<path d="${H}" fill="url(#ZbRaB)"/><g clip-path="url(#ZbRaK)">` +
      points(taches, "#f2fbff", 0.85) +
      `<path d="M20 16Q44 8 70 16" stroke="#cdeefc" stroke-width="2" fill="none" opacity=".45"/></g>` +
      `<ellipse cx="55" cy="26.6" rx="2.6" ry="1.4" fill="#ff8ca8" opacity=".5"/><ellipse cx="70.6" cy="26.2" rx="2" ry="1.2" fill="#ff8ca8" opacity=".5"/>` +
      bouche("M60.8 29.4q2.6 1.8 5.4 .2", "#2c5a7c") +
      mignon(58, 19, 4.4) + mignon(66.4, 20.4, 3.6) +
      reflet(36, 15.4, 9, 1.6, -6, 0.5) +
      `</g>`;
  }

  delete D.zv_cristalf;
  Object.assign(FSH, Object.fromEntries(Object.entries(D).map(([k, s]) => [k, () => s])));
})();
