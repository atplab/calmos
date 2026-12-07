/* Dessins 2D des nouvelles espèces (étape 6 de l'aquarium, déc. 2026) : cartes de la boutique, carte « Niveau N »,
   inventaire… Même construction que les dessins zv_* de dessins-poissons.js (corps en dégradé vertical, écailles,
   nageoires à rayons, œil à iris et 2 reflets, petite bouche), fidèles aux modèles 3D de especes-3d.js.
   viewBox de fishSVG : 0 -8 84 64, tête à droite. Identifiants de defs préfixés « Z » + espèce (uniques). */
(() => {
  if (typeof FSH === "undefined") return;
  const f1 = (n) => +n.toFixed(2);
  /* ---------- outils ---------- */
  const deg = (id, st, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${null != a ? ` stop-opacity="${a}"` : ""}/>`)
      .join("")}</linearGradient>`;
  const ecl = (id, c, o, w = 3, h = 2.6) =>
    `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><path d="M0 ${h}a${w / 2} ${w / 2} 0 0 1 ${w} 0M${-w / 2} ${h / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0M${w / 2} ${h / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0" stroke="${c}" stroke-width=".26" fill="none" opacity="${o}"/></pattern>`;
  const iris = (id, a, b, c) =>
    `<radialGradient id="${id}" cx="0.45" cy="0.4" r="0.6"><stop offset="0" stop-color="${a}"/><stop offset="0.7" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  /* œil : contour sombre, iris en dégradé, pupille qui regarde, 2 reflets */
  const oeil = (x, y, r, I, bord = "#15151f") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${bord}"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.8)}" fill="url(#${I})"/><g class="zvLook"><circle cx="${f1(x + r * 0.12)}" cy="${f1(y + r * 0.05)}" r="${f1(r * 0.42)}" fill="#07070c"/></g><ellipse cx="${f1(x + r * 0.32)}" cy="${f1(y - r * 0.38)}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.2)}" fill="#fff" opacity=".9" transform="rotate(-30 ${f1(x + r * 0.32)} ${f1(y - r * 0.38)})"/><circle cx="${f1(x - r * 0.35)}" cy="${f1(y + r * 0.4)}" r="${f1(r * 0.11)}" fill="#fff" opacity=".7"/>`;
  /* rayons d'une nageoire : traits d'un point d'attache vers des points du bord */
  const rayons = (x, y, pts, c, o = 0.4, w = 0.45) =>
    `<g stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round">${pts
      .map(([a, b]) => `<path d="M${x} ${y}Q${f1((x + a) / 2)} ${f1((y + b) / 2 + (b - y) * 0.08)} ${a} ${b}"/>`)
      .join("")}</g>`;
  const bouche = (d, c = "#3a0a0a") => `<path class="zvM" d="${d}" stroke="${c}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  const reflet = (x, y, rx, ry, a = -6, o = 1) =>
    `<ellipse class="zvSheen" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${a} ${x} ${y})"/>`;
  const queue = (d, s, fill, ray) =>
    `<g class="zvTail" style="animation-duration:${s}s;transform-origin:100% 50%"><path d="${d}" fill="${fill}"/>${ray || ""}</g>`;
  const ondule = (d, fill, s = 2, dl = 0, org = "30% 100%", plus = "") =>
    `<g class="zvRip" style="animation-duration:${s}s;animation-delay:${dl}s;transform-origin:${org}"><path d="${d}" fill="${fill}"/>${plus}</g>`;
  const pec = (d, fill, s = 0.5, org = "85% 15%") =>
    `<path class="zvPec" style="animation-duration:${s}s;transform-origin:${org}" d="${d}" fill="${fill}"/>`;
  const points = (L, c, o = 0.85) => `<g fill="${c}" opacity="${o}">${L.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
  /* petits points pseudo-aléatoires, stables (même dessin à chaque appel) */
  const semis = (n, x0, x1, y0, y1, r0, r1, g = 1) => {
    const L = [];
    let s = g * 9301 + 49297;
    const R = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
    for (let i = 0; i < n; i++) L.push([f1(x0 + R() * (x1 - x0)), f1(y0 + R() * (y1 - y0)), f1(r0 + R() * (r1 - r0))]);
    return L;
  };

  const D = {};

  /* ---------- Rasbora arlequin : petit banc de 3 (6 en 3D), rose saumon, coin noir vers la queue ---------- */
  {
    const K = "M74 27C73 19 62 15 51 15C41 15 33 21 29 23L29 31C33 33 41 38 51 38C62 38 73 34 74 27Z";
    const defs =
      "<defs>" +
      deg("ZrbB", [[0, "#c8603a"], [0.45, "#f08a5a"], [0.8, "#ffc0a0"], [1, "#ffe6d6"]]) +
      ecl("ZrbS", "#fff0e0", 0.22) +
      `<clipPath id="ZrbK"><path d="${K}"/></clipPath>` +
      deg("ZrbT", [[0, "#ffd8c4"], [0.6, "#ff8a5a"], [1, "#e8603a"]], 1, 0) +
      iris("ZrbI", "#ffe6c8", "#d8783a", "#3a140a") +
      "</defs>";
    const un = (dt) =>
      `<g class="zvW tWiggle">` +
      queue(
        "M30.5 23C24 17 15 14 11 15C15 21 17 25 17.5 27C17 29 15 33 11 39C15 40 24 37 30.5 31Z",
        0.7 + dt,
        "url(#ZrbT)",
        rayons(30, 27, [[12, 16], [15, 21], [17.5, 27], [15, 33], [12, 38]], "#c8401a", 0.35),
      ) +
      ondule("M43 16C45 10 51 8.5 55.5 9.5C56.5 11.5 57.2 13.8 57.6 16Z", "#ff7a4a", 1.8, dt) +
      ondule("M42 36.5C44 41 48 42.2 51 41.6C52 39.6 52.6 38.2 53 36.5Z", "#ff8a5a", 1.8, dt + 0.4, "30% 0") +
      `<path d="${K}" fill="url(#ZrbB)"/><g clip-path="url(#ZrbK)"><rect x="27" y="13" width="50" height="27" fill="url(#ZrbS)"/>` +
      `<path d="M55 20.5C57.4 24.5 56.6 30 53 33.6L29 28.6L29 25.6Z" fill="#2a1a2e"/><path d="M55 20.5C57.4 24.5 56.6 30 53 33.6" stroke="#5a2a3a" stroke-width="1" fill="none" opacity=".6"/></g>` +
      `<path class="zvGill" d="M63 19Q59.6 26 63 33" stroke="#a8402a" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".55"/>` +
      pec("M62 31C59 32.5 56.5 34.8 56 36.8C58.5 36 60.8 34 62.6 32Z", "#ffb090") +
      oeil(67.4, 23, 3.1, "ZrbI") +
      bouche("M73.6 27.6q-1.5 0.9 -3 0.2") +
      reflet(48, 18.5, 8, 1.8) +
      `</g>`;
    D.zn_rasbora =
      defs +
      `<g transform="translate(35 -6) scale(.62)">${un(0)}</g><g transform="translate(3 8) scale(.6)">${un(0.15)}</g><g transform="translate(29 21) scale(.68)">${un(0.3)}</g>`;
  }

  /* ---------- Corydoras : dos bombé, ventre plat, beige semé de points noirs, barbillons ---------- */
  {
    const K = "M76 30.5C75.5 22 66 13 53 12C42 11.5 34 18 29 22L29 32C34 35 42 37.5 53 37.5C64 37.5 74.5 36.5 76 30.5Z";
    const dots = [];
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 9; i++) {
        const x = 32 + i * 4.6 + (r % 2) * 2.3, y = 17 + r * 4.6 + (i % 3) * 0.4;
        x < 70 && dots.push([x, f1(y), r === 3 ? 0.55 : 0.75]);
      }
    D.zn_cory =
      "<defs>" +
      deg("ZcoB", [[0, "#9a8458"], [0.4, "#cdb98c"], [0.75, "#ece0c4"], [1, "#faf4e6"]]) +
      ecl("ZcoS", "#6a5a3a", 0.16) +
      `<clipPath id="ZcoK"><path d="${K}"/></clipPath>` +
      deg("ZcoT", [[0, "#eef2d0"], [0.7, "#d6dca6"], [1, "#b8b884"]], 1, 0) +
      iris("ZcoI", "#e8f0c8", "#6a7a3a", "#14180a") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M30 22.5C23 15 14 11 9.5 12C13 19 15.5 24 16 27C15.5 30 13 35 9.5 42C14 43 23 39 30 31.5Z",
        0.9,
        "url(#ZcoT)",
        points([[14, 16, 0.6], [18, 19, 0.6], [21, 22, 0.6], [14, 38, 0.6], [18, 35, 0.6], [21, 32, 0.6], [17, 27, 0.6], [12, 27, 0.5]], "#4a3e2a", 0.7) +
          rayons(29.5, 27, [[10, 13], [14, 20], [16, 27], [14, 34], [10, 41]], "#7a7a4a", 0.35),
      ) +
      `<path d="M35 17.5C35.5 14.5 38 13.5 40 14.5L39.5 17Z" fill="#c8b48a"/>` +
      ondule("M47 13.5C48 6 52 1.5 56 1C56.8 5 57 9.5 57.6 13Z", "#d8c89e", 2.2, 0, "30% 100%", `<path d="M51 6C52.5 3.5 54.6 2 56 1.6L56.4 6.4Z" fill="#2a2418" opacity=".75"/>`) +
      `<path d="${K}" fill="url(#ZcoB)"/><g clip-path="url(#ZcoK)"><rect x="27" y="10" width="51" height="30" fill="url(#ZcoS)"/>` +
      `<path d="M30 25.6Q50 22.6 72 24.6M30 29Q50 27 72 29.6" stroke="#fff6e0" stroke-width=".7" fill="none" opacity=".55"/>` +
      points(dots, "#3a3024", 0.8) +
      `<path d="M30 34.5Q52 39 76 34.5L76 40H30Z" fill="#fffaf0" opacity=".55"/></g>` +
      `<path class="zvGill" d="M65 17Q61.6 25 64.4 33" stroke="#6a5a3a" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".55"/>` +
      pec("M62 32.6C58 34 54 36.6 53 39C57 38.4 60.6 36.4 63 34Z", "#e4d8b4", 0.6) +
      `<path d="M62 32.6L53.4 38.6" stroke="#8a7a5a" stroke-width=".7" stroke-linecap="round"/>` +
      `<g stroke="#c8b48a" stroke-width=".9" fill="none" stroke-linecap="round"><path d="M73.5 34.5q-1 3 -3.2 3.6"/><path d="M75.4 33.6q.4 3.4 -1.4 4.8"/><path d="M71.6 35.2q-2 1.6 -4.2 1.4"/></g>` +
      oeil(67.6, 21.2, 3.7, "ZcoI", "#1a1a14") +
      bouche("M76 31q-1.4 1.2 -3 .8", "#4a3a20") +
      reflet(47, 16.5, 9, 2, -10) +
      `</g>`;
  }

  /* ---------- Ancistrus : brun foncé à pois clairs, grande voile dorsale, ventouse, petits barbillons du museau ---------- */
  {
    const K = "M76.5 32.5C76.5 24 68.5 16 55.5 15C44 14.5 35 20 29 24L29 32C35 35 44 38.5 56 38.5C67 38.5 76.5 37.5 76.5 32.5Z";
    const pois = semis(34, 31, 75, 17, 37, 0.45, 0.85, 3);
    D.zn_ancistrus =
      "<defs>" +
      deg("ZanB", [[0, "#2a2018"], [0.45, "#4a3c2e"], [0.85, "#6a5a48"], [1, "#8a7a64"]]) +
      ecl("ZanS", "#d8c8a0", 0.12) +
      `<clipPath id="ZanK"><path d="${K}"/></clipPath>` +
      deg("ZanT", [[0, "#5a4a3a"], [1, "#3a2e22"]], 1, 0) +
      iris("ZanI", "#e8d8b0", "#8a6a3a", "#1a1008") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M30 23.5C23 19 14 15 10 15.5C12.5 21 13.5 25 13.8 28C13.5 31 12.5 35 10 40.5C14 41 23 37.5 30 32.5Z",
        1.3,
        "url(#ZanT)",
        points([[14, 19, 0.55], [18, 22, 0.5], [21, 25, 0.5], [16, 28, 0.55], [21, 31, 0.5], [18, 34, 0.5], [14, 37, 0.55], [25, 28, 0.45]], "#e8dcc0", 0.8) +
          rayons(29.5, 28, [[10, 16], [12.5, 22], [13.8, 28], [12.5, 34], [10, 40]], "#1a120a", 0.4),
      ) +
      ondule(
        "M36 19.5C37 10 45 3.5 56 3C58.5 6 59.5 10.5 59.6 16.5Z",
        "#4a3c2e",
        2.8,
        0,
        "30% 100%",
        points([[42, 13, 0.6], [47, 9, 0.6], [52, 7, 0.55], [50, 12.5, 0.6], [55, 11, 0.55], [45, 16, 0.5], [56, 6, 0.5]], "#e8dcc0", 0.8) +
          rayons(57, 17, [[38, 18], [42, 11], [48, 6], [53, 3.8], [57, 4]], "#1a120a", 0.35),
      ) +
      `<path d="M33.5 22.5L36 18.6L37.8 21.6Z" fill="#3a2e22"/>` +
      `<path d="${K}" fill="url(#ZanB)"/><g clip-path="url(#ZanK)"><rect x="27" y="13" width="52" height="28" fill="url(#ZanS)"/>` +
      `<path d="M30 30Q52 25.5 75 28" stroke="#8a7a60" stroke-width=".6" fill="none" opacity=".5"/>` +
      points(pois, "#f0e6cc", 0.85) +
      `</g>` +
      pec("M63 33C58 35 53 37.5 51.5 40.5C56.5 40 60.6 37.6 63.6 35Z", "#5a4a3a", 0.7) +
      `<path d="M63 33L51.8 40.2" stroke="#d8c8a0" stroke-width=".7" stroke-linecap="round" opacity=".8"/>` +
      `<ellipse cx="70.5" cy="37.6" rx="5.6" ry="2.2" fill="#8a7ca4"/><ellipse cx="70.8" cy="37.4" rx="3.6" ry="1.2" fill="#5a4a6e"/><ellipse cx="69.4" cy="36.9" rx="2" ry=".5" fill="#fff" opacity=".35"/>` +
      `<g stroke="#d8c8a8" stroke-width="1" fill="none" stroke-linecap="round"><path d="M74.6 27.4q2.2-1 2.6-3"/><path d="M75.8 29.6q2.4 0 3.4-1.6"/><path d="M73 25.2q1.2-1.8 .6-3.6"/></g>` +
      oeil(66.4, 23.6, 2.8, "ZanI", "#120c08") +
      reflet(50, 18, 10, 1.8, -5, 0.55) +
      `</g>`;
  }

  /* ---------- Poisson archer : blanc argent, larges barres noires, nageoires jaunâtres, gouttes qu'il crache ---------- */
  {
    const K = "M79 24.5C74 17.5 64 14 53 14C42 14 34 20 30 22L30 32C34 34 42 40 53 40C64 40 74.5 33.5 79 26.5Z";
    D.zn_archer =
      "<defs>" +
      deg("ZarB", [[0, "#a8ae9e"], [0.35, "#e8ebe2"], [0.75, "#fbfbf6"], [1, "#fffdf2"]]) +
      ecl("ZarS", "#7a8070", 0.16) +
      `<clipPath id="ZarK"><path d="${K}"/></clipPath>` +
      deg("ZarT", [[0, "#f4f6d8"], [1, "#d6dca0"]], 1, 0) +
      iris("ZarI", "#f8f4d0", "#8a8a3a", "#141408") +
      "</defs>" +
      `<g fill="#9adcf4" opacity=".9"><circle cx="80.4" cy="15.6" r="1.1"/><circle cx="81.6" cy="9.6" r="1.4"/><circle cx="82.4" cy="3" r="1.7"/></g><g fill="#fff" opacity=".85"><circle cx="81.9" cy="2.4" r=".55"/><circle cx="81.2" cy="9.1" r=".45"/></g>` +
      `<g class="zvW tWiggle">` +
      queue(
        "M31 22.5C25 18 18 16 14 16.5C15.5 21 16 24.5 16 27C16 29.5 15.5 33 14 37.5C18 38 25 36 31 31.5Z",
        1,
        "url(#ZarT)",
        rayons(30.5, 27, [[14.5, 17], [15.6, 22], [16, 27], [15.6, 32], [14.5, 37]], "#9a9a5a", 0.4),
      ) +
      ondule("M37 17C39 11 44 9.5 49 10.5C49.5 12.5 49.2 14.4 48.6 15.6Z", "#e0e4a8", 2, 0, "30% 100%", `<path d="M40 13C42.6 11 45.6 10.4 48.6 11L48.4 14Z" fill="#1a1a1a" opacity=".7"/>`) +
      ondule("M36 36C38 42 44 44.5 50 43C50.6 40.6 50.4 38.8 49.6 37.4Z", "#e0e4a8", 2, 0.4, "30% 0", `<path d="M40 40.6C43 42.4 46.6 42.8 49.6 41.8L49.8 39.4Z" fill="#1a1a1a" opacity=".7"/>`) +
      `<path d="${K}" fill="url(#ZarB)"/><g clip-path="url(#ZarK)"><rect x="28" y="12" width="53" height="30" fill="url(#ZarS)"/>` +
      `<g fill="#17171a"><path d="M62 12H69.4L67.2 29.6Q66 31 64.8 29.6Z"/><path d="M50 12H58L56.8 35Q55 37 53 35Z"/><path d="M39.6 12H47L46.4 36.4Q44.6 38.4 42.6 36.4Z"/><path d="M30.6 12H36.6L36.6 32.6Q35 34.4 33.2 32.6Z"/></g>` +
      `<path d="M31 35Q54 41.5 79 31" stroke="#fffdf0" stroke-width="3" fill="none" opacity=".6"/></g>` +
      `<path class="zvGill" d="M70 18Q66.8 24.6 69 31.4" stroke="#6a6e60" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".55"/>` +
      pec("M66 30C63 31.6 60.6 34 60 36C62.6 35.4 64.8 33.6 66.6 31.4Z", "#eef0c8", 0.55) +
      oeil(71, 21.2, 3.9, "ZarI", "#16160e") +
      bouche("M79 24.4q-1.4 -1.2 -2.8 -.6", "#3a3a2a") +
      reflet(52, 16.6, 9, 1.8, -6, 0.6) +
      `</g>`;
  }

  /* ---------- Poisson-hachette : dos droit, ventre en carène argentée à lignes ondulées, ailes pectorales ---------- */
  {
    const K = "M78 22C74 18 64 17 50 17C40 17 33 19 29 21L29 26C34 30.5 42 40.5 52 43.5C62 42.5 72 32.5 78 25Z";
    D.zn_hachette =
      "<defs>" +
      deg("ZhaB", [[0, "#7c8490"], [0.25, "#c4cad4"], [0.55, "#eef1f6"], [1, "#fbfcfe"]]) +
      ecl("ZhaS", "#8a929e", 0.18) +
      `<clipPath id="ZhaK"><path d="${K}"/></clipPath>` +
      deg("ZhaT", [[0, "#f4f6fa"], [1, "#cfd4dc"]], 1, 0) +
      deg("ZhaW", [[0, "#ffffff", 0.95], [1, "#dfe6f0", 0.55]], 1, 0) +
      iris("ZhaI", "#eef4ff", "#6a7a9a", "#0e1220") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M30 20.5C25 16.5 19 14.5 15.5 15C17 18.5 17.6 21 17.6 23C17.6 25 17 27.5 15.5 31C19 31.5 25 29.5 30 25.5Z",
        0.8,
        "url(#ZhaT)",
        rayons(29.5, 23, [[16, 15.5], [17.3, 19.5], [17.6, 23], [17.3, 26.5], [16, 30.5]], "#7a828e", 0.4),
      ) +
      ondule("M35 18C36 13.5 39.5 12 42.6 12.6C43 14.2 43 15.6 42.8 17.2Z", "#e4e8ee", 1.8) +
      `<path d="${K}" fill="url(#ZhaB)"/><g clip-path="url(#ZhaK)"><rect x="27" y="15" width="53" height="31" fill="url(#ZhaS)"/>` +
      `<path d="M31 22.6Q52 21 75 22.6" stroke="#30343a" stroke-width="1.1" fill="none" opacity=".7"/>` +
      `<g stroke="#30343a" stroke-width=".8" fill="none" opacity=".55" stroke-linecap="round"><path d="M38 28q3 -1.4 6 0t6 0t6 0t6 0"/><path d="M42 32.4q3 -1.4 6 0t6 0t6 0"/><path d="M46 36.8q3 -1.4 6 0t6 0"/></g>` +
      `<path d="M44 38Q52 44 60 40" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/></g>` +
      `<path class="zvGill" d="M68.6 19.4Q65.4 25 68 31" stroke="#5a626e" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".5"/>` +
      `<path class="zvPec" style="animation-duration:0.6s;transform-origin:95% 70%" d="M64 28C58 25.6 51 24.8 44.6 25.6C50 28.4 57 30.4 63.4 30.8Z" fill="url(#ZhaW)"/>` +
      `<path d="M64 28.6C58 26.6 51.6 26 46 26.4" stroke="#a8b0bc" stroke-width=".5" fill="none" opacity=".7"/>` +
      oeil(71.2, 21.4, 3.8, "ZhaI", "#10141c") +
      bouche("M77.8 21.6q-1.3 -1 -2.6 -.4", "#2a2e3a") +
      reflet(50, 19.4, 10, 1.4, -2, 0.7) +
      `</g>`;
  }

  /* ---------- Poisson-perroquet : turquoise à écailles bordées de rose, bec, queue en croissant ---------- */
  {
    const K = "M76 27C75 16 62 11 50 11C38 11 31 20 28 22L28 32C31 34 38 43 50 43C62 43 75 38 76 27Z";
    const sc = [];
    for (let r = 0; r < 7; r++)
      for (let i = 0; i < 10; i++) {
        const x = 30 + i * 4.4 + (r % 2) * 2.2, y = 12.5 + r * 4.4;
        x < 70 && sc.push(`M${f1(x - 2.2)} ${f1(y)}a2.2 2.2 0 0 0 4.4 0`);
      }
    D.zn_perroquet =
      "<defs>" +
      deg("ZpqB", [[0, "#178a7c"], [0.4, "#3fc8b0"], [0.8, "#86e8d2"], [1, "#c8f6e8"]]) +
      `<clipPath id="ZpqK"><path d="${K}"/></clipPath>` +
      deg("ZpqT", [[0, "#ff9a90"], [0.25, "#3cc0aa"], [1, "#2aa894"]], 1, 0) +
      iris("ZpqI", "#ffe0c8", "#e8603a", "#3a0a0a") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M29 22C24 14 18 9.5 12 8.5C15.5 17 16 22 17.6 27C16 32 15.5 37 12 45.5C18 44.5 24 40 29 32Z",
        1.2,
        "url(#ZpqT)",
        `<path d="M12 8.5C15.5 17 16 22 17.6 27C16 32 15.5 37 12 45.5" stroke="#ff8a80" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
          rayons(28.5, 27, [[13, 10], [15.6, 18], [17.4, 27], [15.6, 36], [13, 44]], "#0e6a5e", 0.35),
      ) +
      ondule("M34 15C40 8.5 52 6.5 64 9.5L62 13C52 11 42 12.5 36 18Z", "#2ab09c", 2.4, 0, "30% 100%", `<path d="M34 15C40 8.5 52 6.5 64 9.5" stroke="#ff8a80" stroke-width="1.3" fill="none" stroke-linecap="round"/>`) +
      ondule("M36 39C42 45.5 50 46.6 58 44.6L56.6 41.6C50 42.6 43 41 38 36.6Z", "#2ab09c", 2.4, 0.5, "30% 0", `<path d="M36 39C42 45.5 50 46.6 58 44.6" stroke="#ff8a80" stroke-width="1.3" fill="none" stroke-linecap="round"/>`) +
      `<path d="${K}" fill="url(#ZpqB)"/><g clip-path="url(#ZpqK)"><path d="${sc.join("")}" stroke="#ff8a80" stroke-width=".7" fill="none" opacity=".75"/>` +
      `<path d="M64 31Q69 33.6 76 31.4M62 26.6Q64 22 68 18" stroke="#ff9ab0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/></g>` +
      `<path class="zvGill" d="M62 16Q58 26 62 37" stroke="#127a6c" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/>` +
      pec("M60 29C55.5 30.6 52 33.8 51.4 36.8C55 36 58.4 33.4 60.8 30.6Z", "#ff9a90", 0.6) +
      `<path d="M72.6 25.2C76.6 24.8 79.2 27.4 78.4 30.2C77.2 32.6 73.6 32.8 72 30.6Z" fill="#e8faf4"/><path d="M73 28.2Q75.6 28.8 78.4 28.2" stroke="#8ad0c0" stroke-width=".7" fill="none"/><path d="M73.4 26Q75.4 25.6 77 26.6" stroke="#fff" stroke-width=".8" fill="none" opacity=".9"/>` +
      `<circle cx="66.6" cy="21.4" r="4.4" fill="#ff8a9a" opacity=".85"/>` +
      oeil(66.6, 21.4, 3.3, "ZpqI", "#2a0e14") +
      reflet(47, 15, 10, 2.2, -8, 0.55) +
      `</g>`;
  }

  Object.assign(FSH, Object.fromEntries(Object.entries(D).map(([k, s]) => [k, () => s])));
})();
