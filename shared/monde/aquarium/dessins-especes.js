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

  /* ---------- Poisson-coffre jaune : corps en boîte arrondie, jaune vif à pois noirs, petite queue ---------- */
  {
    const K = "M70 24C70 15 63 12.5 52 12.5C41 12.5 34 15 33 22L33 32C34 39 41 41.5 52 41.5C63 41.5 70 38 70 31Z";
    const pois = [];
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 8; i++) {
        const x = 36 + i * 4.4 + (r % 2) * 2.2, y = 15.5 + r * 4.6;
        x < 68 && pois.push([x, y, 0.75]);
      }
    D.zn_coffre =
      "<defs>" +
      deg("ZcfB", [[0, "#e8b000"], [0.35, "#ffd21a"], [0.8, "#ffe46a"], [1, "#fff2b0"]]) +
      `<clipPath id="ZcfK"><path d="${K}"/></clipPath>` +
      deg("ZcfT", [[0, "#f4f8a8"], [1, "#d8e070"]], 1, 0) +
      iris("ZcfI", "#d8e8ff", "#3a4a8a", "#0a0e1e") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M33.5 24C28 19 22 17 18.5 18C20.5 22 21 25 21 27C21 29 20.5 32 18.5 36C22 37 28 35 33.5 30Z",
        0.6,
        "url(#ZcfT)",
        rayons(33, 27, [[19, 18.6], [20.6, 23], [21, 27], [20.6, 31], [19, 35.4]], "#a8a840", 0.4),
      ) +
      ondule("M44 13C46 9.4 49.6 8.6 52.6 9.2L53 12.6Z", "#f8e880", 1.4) +
      ondule("M44 41C46 44.6 49.6 45.4 52.6 44.8L53 41.4Z", "#f8e880", 1.4, 0.3, "30% 0") +
      `<path d="${K}" fill="url(#ZcfB)"/><g clip-path="url(#ZcfK)">` +
      `<path d="M33 21Q51 17 70 21M33 33Q51 37 70 33" stroke="#e0a000" stroke-width=".9" fill="none" opacity=".55"/>` +
      points(pois, "#1a1a14", 0.9) +
      `<path d="M34 37Q52 44 70 37V44H34Z" fill="#fff6c8" opacity=".6"/></g>` +
      pec("M62 28C59.4 29.4 57.6 31.4 57.4 33.4C59.6 32.8 61.4 31 62.6 29.4Z", "#f8f0a0", 0.35) +
      `<ellipse cx="70.6" cy="30.4" rx="2.4" ry="2" fill="#ff9a6a"/><ellipse cx="71" cy="30.4" rx="1" ry=".8" fill="#7a2a1a"/>` +
      oeil(63.4, 20.6, 4.4, "ZcfI", "#14141e") +
      reflet(46, 16, 9, 2.2, -4, 0.65) +
      `</g>`;
  }

  /* ---------- Rascasse volante : rayée rouge et blanc, épines en plumes, grandes pectorales en éventail ---------- */
  {
    const K = "M77 27C76 18 66 14 54 14C43 14 35 20 31 22.5L31 31.5C35 34 43 39.5 54 39.5C66 39.5 76 35 77 27Z";
    const epines = [];
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 3.6, h = 15 + Math.sin((i / 8) * Math.PI) * 9 - i * 0.6;
      epines.push(
        `<path d="M${x} 16Q${f1(x - 1.6)} ${f1(16 - h * 0.6)} ${f1(x - 3)} ${f1(16 - h)}" stroke="#f4ece4" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M${x} 16Q${f1(x - 1.6)} ${f1(16 - h * 0.6)} ${f1(x - 3)} ${f1(16 - h)}" stroke="#b02a1e" stroke-width="1.1" stroke-dasharray="1.4 1.3" fill="none"/>`,
      );
    }
    /* pectorale en éventail : secteur autour de l'attache, rayons rouges posés dessus */
    const P0 = [58, 28], A = (a, r) => [f1(P0[0] - Math.cos(a) * r), f1(P0[1] + Math.sin(a) * r)];
    const arc = [], pect = [];
    for (let i = 0; i <= 8; i++) {
      const a = 0.3 + i * 0.16, r = 21 + Math.sin(i * 1.7) * 1.4;
      arc.push(A(a, r));
      pect.push(`M${P0[0]} ${P0[1]}L${A(a, r - 0.6).join(" ")}`);
    }
    const fan = `M${P0.join(" ")}L${arc.map((p) => p.join(" ")).join("L")}Z`;
    D.zn_rascasse =
      "<defs>" +
      deg("ZrcB", [[0, "#9a2418"], [0.45, "#c8402c"], [0.8, "#e8765a"], [1, "#f6b8a0"]]) +
      `<clipPath id="ZrcK"><path d="${K}"/></clipPath>` +
      deg("ZrcW", [[0, "#fff2ec", 0.85], [1, "#f4c8b8", 0.55]], 1, 0) +
      iris("ZrcI", "#ffd0b0", "#c8301a", "#3a0606") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M32 23C27 19 20 17.5 16 18C17.6 22 18 25 18 27C18 29 17.6 32 16 36C20 36.5 27 35 32 31Z",
        1.2,
        "#f6ece4",
        points([[20, 21, 0.5], [23, 23, 0.5], [21, 27, 0.5], [24, 29, 0.5], [20, 33, 0.5], [26, 25, 0.45], [26, 31, 0.45]], "#b02a1e", 0.75),
      ) +
      `<g class="zvSail" style="animation-duration:3s;transform-origin:50% 100%">${epines.join("")}</g>` +
      `<path d="${K}" fill="url(#ZrcB)"/><g clip-path="url(#ZrcK)">` +
      `<g fill="#fbf2ea"><path d="M66 12H70.6L67.4 42H63Z"/><path d="M57.4 12H61.6L58.6 42H54.4Z"/><path d="M49 12H53L50.4 42H46.4Z"/><path d="M41 12H44.6L42.6 42H39Z"/><path d="M33.6 12H37L35.6 42H32.4Z"/></g>` +
      `<path d="M31 35Q54 42 77 30V42H31Z" fill="#fff" opacity=".2"/></g>` +
      `<g class="zvRip" style="animation-duration:2.6s;transform-origin:95% 10%"><path d="${fan}" fill="url(#ZrcW)"/><path d="${pect.join("")}" stroke="#c0341e" stroke-width="1.1" fill="none" stroke-dasharray="3 1.4" opacity=".85"/></g>` +
      `<path class="zvGill" d="M69 18Q65.6 25 68.4 33" stroke="#7a1a10" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".55"/>` +
      `<path d="M73.4 19.4l2.4-3.6M70.4 18.6l.8-4" stroke="#b02a1e" stroke-width=".9" stroke-linecap="round"/>` +
      oeil(71.4, 22.4, 3.2, "ZrcI", "#2a0806") +
      bouche("M76.8 27.6q-1.4 1 -3 .4", "#5a0a0a") +
      reflet(51, 17, 9, 1.8, -6, 0.5) +
      `</g>`;
  }

  /* ---------- Chirurgien bleu : bleu roi, palette noire avec ovale bleu, queue jaune bordée de noir ---------- */
  {
    const K = "M76 27C75 16 63 11 50 11C38 11 31 20 28 22L28 32C31 34 38 43 50 43C63 43 75 38 76 27Z";
    D.zn_chirurgien =
      "<defs>" +
      deg("ZchB", [[0, "#1838b8"], [0.45, "#2a5ae8"], [0.85, "#4a8af4"], [1, "#8ab8ff"]]) +
      ecl("ZchS", "#a8c8ff", 0.14) +
      `<clipPath id="ZchK"><path d="${K}"/></clipPath>` +
      deg("ZchT", [[0, "#ffe050"], [1, "#ffc81a"]], 1, 0) +
      iris("ZchI", "#c8e0ff", "#2a4aa8", "#060a1e") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M29 22.5C24 15 17 11.5 12 11C14.4 18 15.6 23 15.8 27C15.6 31 14.4 36 12 43C17 42.5 24 39 29 31.5Z",
        1,
        "url(#ZchT)",
        `<path d="M29 22.5C24 15 17 11.5 12 11M29 31.5C24 39 17 42.5 12 43" stroke="#14141e" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
          rayons(28.5, 27, [[13, 13], [15, 20], [15.8, 27], [15, 34], [13, 41]], "#c89a10", 0.5),
      ) +
      ondule("M33 16C40 8 54 6.5 66 10L63 14C53 11.5 42 12 35 19Z", "#1a2a8a", 2.4, 0, "30% 100%", `<path d="M33 16C40 8 54 6.5 66 10" stroke="#101420" stroke-width="1.2" fill="none" stroke-linecap="round"/>`) +
      ondule("M35 38C42 46 52 47 60 44.4L58.6 41.4C51 42.4 43 40.6 37 35.6Z", "#1a2a8a", 2.4, 0.5, "30% 0", `<path d="M35 38C42 46 52 47 60 44.4" stroke="#101420" stroke-width="1.2" fill="none" stroke-linecap="round"/>`) +
      `<path d="${K}" fill="url(#ZchB)"/><g clip-path="url(#ZchK)"><rect x="26" y="9" width="52" height="36" fill="url(#ZchS)"/>` +
      `<path d="M66 15C58 12 44 12.5 36 17C32 20 29.5 24 28 27C32 25 34 24.6 37 25.6C42 30 50 33 60 32C68 31 70 26 69 21C68.5 18 67.6 16 66 15Z" fill="#0e1430"/>` +
      `<ellipse cx="51" cy="22.6" rx="10" ry="4.6" fill="#3a78ff" transform="rotate(3 51 22.6)"/><ellipse cx="49" cy="21.4" rx="5" ry="1.4" fill="#fff" opacity=".25"/>` +
      `<path d="M30 35Q52 46 76 31V46H30Z" fill="#7ab0ff" opacity=".45"/></g>` +
      `<path d="M31.6 26.4l3.2 -1.2 1 1.8 -3.4 1.2Z" fill="#ffd21a"/>` +
      pec("M62 29C58 31 55 34 54.4 37C57.6 36.2 60.6 33.6 62.6 30.8Z", "#ffd84a", 0.6) +
      oeil(67.4, 21.4, 3.4, "ZchI", "#060a1e") +
      bouche("M75.6 28.6q-1.4 .9 -2.8 .2", "#0a1440") +
      reflet(46, 14.6, 9, 1.8, -8, 0.5) +
      `</g>`;
  }

  /* ---------- Gramma royal : avant magenta, arrière jaune, point noir sur la dorsale, trait à travers l'œil ---------- */
  {
    const K = "M75 26C74 18 64 14.5 52 14.5C41 14.5 33 20 30 22L30 31C33 33 41 38.5 52 38.5C64 38.5 74 34 75 26Z";
    D.zn_gramma =
      "<defs>" +
      deg("ZgrM", [[0, "#ffd21a"], [0.42, "#ffe02a"], [0.5, "#d43ac8"], [1, "#b42ab8"]], 1, 0) +
      deg("ZgrO", [[0, "#000", 0.18], [0.5, "#000", 0], [1, "#fff", 0.22]]) +
      ecl("ZgrS", "#fff", 0.15) +
      `<clipPath id="ZgrK"><path d="${K}"/></clipPath>` +
      deg("ZgrT", [[0, "#fff38a"], [1, "#ffd21a"]], 1, 0) +
      iris("ZgrI", "#fff6b0", "#e8b81a", "#3a2a06") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M31 22C25.6 16.6 18.6 15 15 15.6C16.8 20 17.4 24 17.4 26.5C17.4 29 16.8 33 15 37.4C18.6 38 25.6 36.4 31 31Z",
        0.8,
        "url(#ZgrT)",
        rayons(30.5, 26.5, [[15.5, 16], [17, 21], [17.4, 26.5], [17, 32], [15.5, 37]], "#c8a010", 0.45),
      ) +
      ondule("M38 16.4C42 10.6 52 9 63 11.6L61 15.6C53 13.6 45 14 40 18.6Z", "#e8c81a", 2.2, 0, "30% 100%", `<path d="M58 11.4C60 10.8 62 11 63 11.6L61.6 14.8C60 14.2 58.6 14 57.6 14.2Z" fill="#c83ac0"/><circle cx="57" cy="13.2" r="1.7" fill="#16101e"/>`) +
      ondule("M38 36.6C42 42 48 43.4 54 42.4L53.4 38.6C48 39.4 43 38.6 40 35.4Z", "#f0d020", 2.2, 0.4, "30% 0") +
      `<path d="${K}" fill="url(#ZgrM)"/><g clip-path="url(#ZgrK)"><rect x="28" y="12" width="50" height="29" fill="url(#ZgrS)"/><rect x="28" y="12" width="50" height="29" fill="url(#ZgrO)"/>` +
      `<path d="M78 21.6L60 18.4" stroke="#1a0e24" stroke-width="1.3" opacity=".85"/></g>` +
      pec("M62 29C59 30.6 56.6 33 56 35.4C58.8 34.6 61 32.6 62.6 30.4Z", "#e85ae0", 0.5) +
      oeil(67.6, 21.2, 3.2, "ZgrI", "#1a0e24") +
      bouche("M74.8 27q-1.4 .9 -2.8 .2", "#4a0a40") +
      reflet(48, 17, 8, 1.6, -6, 0.6) +
      `</g>`;
  }

  /* ---------- Poisson-papillon : disque jaune, bande noire dans l'œil, faux œil près de la queue, museau pointu ---------- */
  {
    const K = "M70 25C70 15 60 8.5 48 8.5C37 8.5 31 17 29.5 22L29.5 31C31 36 37 44.5 48 44.5C60 44.5 70 36 70 28L76.6 26.6Z";
    D.zn_papillon =
      "<defs>" +
      deg("ZppB", [[0, "#f0b800"], [0.35, "#ffd21a"], [0.8, "#ffe560"], [1, "#fff2b0"]]) +
      ecl("ZppS", "#c89a00", 0.16) +
      `<clipPath id="ZppK"><path d="${K}"/></clipPath>` +
      deg("ZppT", [[0, "#fff4a0"], [1, "#f2d040"]], 1, 0) +
      iris("ZppI", "#fff", "#c8c0a0", "#2a2410") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M30.5 21.6C26 18 21 17 18 17.4C19.4 21 19.8 24.4 19.8 26.5C19.8 28.6 19.4 32 18 35.6C21 36 26 35 30.5 31.4Z",
        0.9,
        "url(#ZppT)",
        rayons(30, 26.5, [[18.5, 18], [19.5, 22.5], [19.8, 26.5], [19.5, 30.5], [18.5, 35]], "#b89a10", 0.45),
      ) +
      ondule("M32 18C34 8 44 2 54 2.6C60 3.4 64 6.4 65.6 10.4C58 8 46 9 36 21Z", "#ffd21a", 2.6, 0, "30% 100%", `<path d="M36 13.6C40 7.4 48 4.4 55 5" stroke="#1a1a14" stroke-width="1.2" fill="none" opacity=".75"/>`) +
      ondule("M32 35C34 45 42 50.4 52 50C58 49.6 62 47 63.6 43C56 45 45 44 36 32Z", "#ffd21a", 2.6, 0.5, "30% 0", `<path d="M36 40C40 46 47 48.6 54 48.2" stroke="#1a1a14" stroke-width="1.2" fill="none" opacity=".75"/>`) +
      `<path d="${K}" fill="url(#ZppB)"/><g clip-path="url(#ZppK)"><rect x="28" y="6" width="50" height="41" fill="url(#ZppS)"/>` +
      `<path d="M64.6 4L68.6 4L64.4 46H60.4Z" fill="#16140e"/><path d="M68.6 4L69.8 4L65.6 46H64.4Z" fill="#fff" opacity=".9"/>` +
      `<path d="M30 33Q48 48 70 32V48H30Z" fill="#fff6c8" opacity=".5"/></g>` +
      `<circle cx="37.6" cy="21.6" r="3.6" fill="#16140e"/><circle cx="37.6" cy="21.6" r="4.6" fill="none" stroke="#fff" stroke-width="1" opacity=".9"/><circle cx="38.4" cy="20.6" r=".8" fill="#fff" opacity=".6"/>` +
      `<path d="M70 25.6L76.6 26.6L70 27.8Z" fill="#f0c000"/>` +
      pec("M58 30C55 31.6 52.6 34 52 36.4C54.8 35.6 57 33.6 58.6 31.4Z", "#fff0a0", 0.5) +
      oeil(66.6, 21.8, 3, "ZppI", "#16140e") +
      reflet(46, 12, 9, 2, -10, 0.55) +
      `</g>`;
  }

  /* ---------- Poisson volant : dos bleu nuit, ventre argent, grandes pectorales en ailes déployées ---------- */
  {
    const K = "M79 25.6C78 21 67 18.6 54 18.6C42 18.6 33 22 29 23.6L29 28.4C33 30 42 33.4 54 33.4C67 33.4 78 30 79 25.6Z";
    const ail = [];
    [[51, 14.6], [46, 10.4], [41, 7], [36, 4.4], [31.4, 2.8]].forEach(([x, y]) => ail.push(`M60 25L${x} ${y}`));
    D.zn_volant =
      "<defs>" +
      deg("ZvoB", [[0, "#0e2460"], [0.42, "#1a3a80"], [0.56, "#9ab0d8"], [1, "#f2f6fc"]]) +
      ecl("ZvoS", "#8aa8e8", 0.16) +
      `<clipPath id="ZvoK"><path d="${K}"/></clipPath>` +
      deg("ZvoW", [[0, "#dfe8ff", 0.92], [0.6, "#a8c4f0", 0.75], [1, "#6a8ad0", 0.55]], 1, 0) +
      deg("ZvoT", [[0, "#7aa0e8"], [1, "#2a4a9a"]], 1, 0) +
      iris("ZvoI", "#d8e4ff", "#2a3a7a", "#060a1a") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M30 24C24 18 17 14 12 13C14.4 18.6 16 22.6 16.6 26C15.6 30 13 34.6 9 40C15 39.4 24 34 30 28Z",
        0.6,
        "url(#ZvoT)",
        rayons(29.5, 26, [[12.5, 14], [15, 20], [16.4, 26], [14, 33], [10, 39]], "#0e2460", 0.4),
      ) +
      `<g class="zvRip" style="animation-duration:2.2s;transform-origin:100% 100%"><path d="M61 24.6C52 14 40 4 28 1.6C26 6 34 14 44 20.6C49 23.4 55 25 61 26Z" fill="url(#ZvoW)"/><path d="${ail.join("")}" stroke="#4a6ab8" stroke-width=".6" fill="none" opacity=".7"/></g>` +
      `<path d="${K}" fill="url(#ZvoB)"/><g clip-path="url(#ZvoK)"><rect x="27" y="17" width="54" height="18" fill="url(#ZvoS)"/>` +
      `<path d="M30 25.4Q54 23 79 25" stroke="#c8d8f4" stroke-width=".8" fill="none" opacity=".6"/></g>` +
      `<path d="M44 32.6C40 37 34 40 29 40.6C33 36 38 33.6 44 32Z" fill="#a8c0ec" opacity=".9"/>` +
      oeil(71.6, 24, 3.2, "ZvoI", "#060a1a") +
      bouche("M78.8 26.2q-1.3 .8 -2.6 .1", "#0a1a40") +
      reflet(52, 20.4, 10, 1.2, -2, 0.5) +
      `</g>`;
  }

  /* ---------- Flowerhorn : bosse rouge sur le front (kok), corps rose à perles, ventre crème, ligne de taches noires ---------- */
  {
    const K = "M76 30C76.6 24 75 17 70 13C64 9.6 58 12 52 13.6C42 14.4 34 20 30 22.6L30 33C34 36 42 42 53 42C65 42 75.4 37 76 30Z";
    D.zn_flowerhorn =
      "<defs>" +
      deg("ZflB", [[0, "#d83a52"], [0.45, "#f0647a"], [0.72, "#ffc0b0"], [1, "#fff0e0"]]) +
      `<clipPath id="ZflK"><path d="${K}"/></clipPath>` +
      deg("ZflT", [[0, "#ffd0d8"], [1, "#e8607a"]], 1, 0) +
      `<radialGradient id="ZflH" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#ff7a8a"/><stop offset=".7" stop-color="#ee2e48"/><stop offset="1" stop-color="#c41a34"/></radialGradient>` +
      iris("ZflI", "#ffe0e0", "#c82a3a", "#2a0608") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M31 23C24 16 15 16 12.6 26.5C15 37 24 38 31 32.4Z",
        1.2,
        "url(#ZflT)",
        points(semis(9, 15, 28, 20, 34, 0.35, 0.55, 7), "#fff", 0.8) + rayons(30.5, 27.6, [[14, 19], [12.8, 24], [12.8, 30], [14, 35]], "#c83a52", 0.4),
      ) +
      ondule("M36 18C40 11 50 9.6 58 11.8L55.6 15.6C49 14.4 42 15.6 38 20Z", "#e8607a", 2.2, 0, "30% 100%", points([[44, 14, 0.4], [49, 12.6, 0.4], [53, 12.8, 0.4]], "#fff", 0.8)) +
      ondule("M38 38C42 44.6 50 46 57 44L56 40.4C50 41.4 44 40.4 40 36Z", "#f0748a", 2.2, 0.4, "30% 0") +
      `<path d="${K}" fill="url(#ZflB)"/><g clip-path="url(#ZflK)">` +
      points(semis(46, 32, 72, 15, 33, 0.3, 0.5, 11), "#fff", 0.85) +
      `<g fill="#1e1018"><ellipse cx="38" cy="28" rx="1.4" ry="1.1"/><ellipse cx="43.4" cy="27.6" rx="1.6" ry="1.3"/><ellipse cx="49" cy="27.4" rx="1.7" ry="1.4"/><ellipse cx="54.6" cy="27.6" rx="1.6" ry="1.3"/><ellipse cx="60" cy="28" rx="1.4" ry="1.1"/></g>` +
      `<path d="M30 36Q53 46 76 32V46H30Z" fill="#fff6ea" opacity=".5"/></g>` +
      `<path d="M58 15C58 7 64 2.6 70 3.2C76 3.8 78.4 9.6 77.4 15.6C76.6 20 73 22 68 21.6C62 21 58 19 58 15Z" fill="url(#ZflH)"/><ellipse cx="66" cy="7.4" rx="4.6" ry="2" fill="#fff" opacity=".35" transform="rotate(-14 66 7.4)"/>` +
      pec("M64 31C60.6 32.6 58 35.4 57.4 38C60.4 37.2 62.8 35 64.6 32.4Z", "#ffb0b8", 0.6) +
      oeil(70.4, 24, 3.3, "ZflI", "#1e0608") +
      bouche("M76 30.4q-1.5 1 -3 .3", "#7a1020") +
      reflet(46, 17.6, 8, 1.6, -8, 0.5) +
      `</g>`;
  }

  /* ---------- Channa aristonei : long corps bleu moucheté, longues dorsale et anale, œil cerclé d'orange ---------- */
  {
    const K = "M80 25.6C79.6 21.6 72 18.6 60 18.4C46 18.2 34 21 26 23.6L26 29C34 31.6 46 34 60 33.6C72 33.4 79.6 30 80 25.6Z";
    D.zn_channa =
      "<defs>" +
      deg("ZcnB", [[0, "#0e2a50"], [0.4, "#1e5a96"], [0.68, "#5aa0d0"], [1, "#d8ecf6"]]) +
      `<clipPath id="ZcnK"><path d="${K}"/></clipPath>` +
      deg("ZcnF", [[0, "#2a6ab0"], [1, "#163e7a"]]) +
      iris("ZcnI", "#fff0c8", "#ff8a30", "#3a1404") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M27 23.6C21 18.6 13 17.6 9 20.6C7.6 24 7.6 29 9 32.4C13 35.4 21 34 27 29Z",
        1.3,
        "url(#ZcnF)",
        `<path d="M9 20.6C7.6 24 7.6 29 9 32.4" stroke="#ff8a30" stroke-width="1.4" fill="none" stroke-linecap="round"/>` + rayons(26.5, 26.4, [[10, 20.4], [8.6, 24], [8.6, 29], [10, 32.6]], "#0a2040", 0.4),
      ) +
      ondule("M27 23C32 15.6 48 13.6 66 16.4L64 19C48 17.6 34 19.4 28 24Z", "url(#ZcnF)", 2.6, 0, "30% 100%", `<path d="M27 23C32 15.6 48 13.6 66 16.4" stroke="#ff9a4a" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".85"/>`) +
      ondule("M27 29.6C33 36.4 45 38 57 36.4L56 33.4C45 34 35 32.6 28 28.6Z", "url(#ZcnF)", 2.6, 0.5, "30% 0", `<path d="M27 29.6C33 36.4 45 38 57 36.4" stroke="#ff9a4a" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".85"/>`) +
      `<path d="${K}" fill="url(#ZcnB)"/><g clip-path="url(#ZcnK)">` +
      points(semis(60, 28, 76, 18.6, 29, 0.25, 0.5, 5), "#0a1a30", 0.75) +
      points(semis(26, 30, 74, 19, 26, 0.25, 0.4, 9), "#9ad0ff", 0.7) +
      `<path d="M27 30.6Q52 36 80 27.6V36H27Z" fill="#f0f8ff" opacity=".4"/></g>` +
      pec("M66 28C62.6 29.6 60 32 59.4 34.6C62.6 33.8 65 31.6 66.6 29.4Z", "#3a7ac0", 0.6) +
      oeil(73.4, 23.2, 2.9, "ZcnI", "#2a1004") +
      `<circle cx="73.4" cy="23.2" r="2.9" fill="none" stroke="#ff8a30" stroke-width=".9"/>` +
      bouche("M80 26.4q-1.5 .8 -3 .1", "#06142a") +
      reflet(54, 20.4, 12, 1.2, -2, 0.45) +
      `</g>`;
  }

  /* ---------- Poisson à main rouge : rouge grumeleux, nageoires-mains qui « marchent », leurre sur le front ---------- */
  {
    const K = "M72 27C72 18 64 13 54 13.6C45 14 38 19 34 23L34 31C38 34.6 45 38.4 54 38.4C64 38.4 72 35 72 27Z";
    D.zn_mainrouge =
      "<defs>" +
      `<radialGradient id="ZmrB" cx=".55" cy=".35" r=".8"><stop offset="0" stop-color="#ff9aa0"/><stop offset=".55" stop-color="#ec5a64"/><stop offset="1" stop-color="#b8303e"/></radialGradient>` +
      `<clipPath id="ZmrK"><path d="${K}"/></clipPath>` +
      iris("ZmrI", "#fff2c0", "#e0a020", "#2a1a04") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue("M35 24C30 20.6 23 20.6 20 23C18.6 25.4 18.6 28.6 20 31C23 33.4 30 33.4 35 30Z", 1.4, "#ec6a74", rayons(34.5, 27, [[21, 23], [19.6, 25.6], [19.6, 28.4], [21, 31]], "#a8202e", 0.4)) +
      ondule("M42 17C44 11 52 8.6 60 10.6L58.6 14.4C53 13.4 47 14.6 44 18.6Z", "#e85a66", 2.4) +
      `<path d="${K}" fill="url(#ZmrB)"/><g clip-path="url(#ZmrK)">` +
      points(semis(40, 36, 71, 15, 37, 0.5, 1.1, 13), "#c83a48", 0.55) +
      points(semis(24, 36, 71, 15, 30, 0.35, 0.7, 17), "#ffc8c8", 0.6) +
      `</g>` +
      `<g class="zvRip" style="animation-duration:1.6s;transform-origin:50% 0"><path d="M50 36C49 41 47 44.6 44 46.4M54 36.6C54 41 53 44.6 51 46.8" stroke="#d83a48" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#d83a48"><path d="M41.4 46.6l2.6-1.6 2.4 1.6-1.6 1.2z"/><path d="M48.4 47l2.6-1.6 2.4 1.6-1.6 1.2z"/></g></g>` +
      `<path d="M63 16C64 11 67 8.4 70 8.6" stroke="#d83a48" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="70.6" cy="8.4" r="1.6" fill="#ff8a90"/>` +
      oeil(66.6, 22.4, 3.6, "ZmrI", "#2a0a0e") +
      `<path d="M71.6 29.4q-1.4 1 -3 .5" stroke="#7a1420" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M71.6 29.4l1.4-.4" stroke="#7a1420" stroke-width=".9" stroke-linecap="round"/>` +
      reflet(52, 17, 7, 1.6, -10, 0.45) +
      `</g>`;
  }

  /* ---------- Poisson kombucha : une bouteille dorée qui nage, étiquette, bouchon à la place de la bouche ---------- */
  {
    const K = "M70 22C70 18 66 15.4 60 15.4H40C35 15.4 31 19 31 23V31C31 35 35 38.6 40 38.6H60C66 38.6 70 36 70 32Z";
    D.zn_kombucha =
      "<defs>" +
      deg("ZkbB", [[0, "#b8761a"], [0.3, "#e0962e"], [0.55, "#f4c060"], [0.8, "#e8a23a"], [1, "#b8701a"]]) +
      `<clipPath id="ZkbK"><path d="${K}"/></clipPath>` +
      deg("ZkbT", [[0, "#fff0b0"], [1, "#d8d06a"]], 1, 0) +
      iris("ZkbI", "#ffe8b8", "#8a5a1a", "#1a0e04") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue("M32 23C26 18 19 16 15.6 17C17.4 21 18 24.6 18 27C18 29.4 17.4 33 15.6 37C19 38 26 36 32 31Z", 0.9, "url(#ZkbT)", rayons(31.5, 27, [[16, 17.6], [17.6, 22], [18, 27], [17.6, 32], [16, 36.4]], "#a89a2a", 0.4)) +
      `<path d="${K}" fill="url(#ZkbB)"/><g clip-path="url(#ZkbK)">` +
      points(semis(14, 33, 68, 18, 36, 0.4, 0.9, 21), "#fff6d0", 0.45) +
      `<path d="M32 20.6Q50 17.4 69 20.4" stroke="#fff6d8" stroke-width="2.2" fill="none" opacity=".55"/></g>` +
      `<rect x="40" y="21" width="15" height="12" rx="1.6" fill="#f8f4e6"/><rect x="40" y="21" width="15" height="2.2" fill="#d8c8a0" opacity=".6"/><circle cx="47.5" cy="27.4" r="3.4" fill="#7ab84a"/><circle cx="47.5" cy="27.4" r="1.6" fill="#f8f4e6"/><path d="M42 31.4h11" stroke="#c8b890" stroke-width=".7"/>` +
      `<path d="M70 21.6H75.6C76.6 21.6 77.4 22.4 77.4 23.4V30.6C77.4 31.6 76.6 32.4 75.6 32.4H70Z" fill="#d89a34"/><rect x="76.6" y="20.4" width="4" height="13.2" rx="1.2" fill="#c8a04a"/><path d="M77.6 22v10M79.4 22v10" stroke="#9a7428" stroke-width=".6"/>` +
      pec("M61 31C58.6 32.4 56.8 34.4 56.4 36.4C58.6 35.8 60.4 34 61.6 32.2Z", "#f4d080", 0.5) +
      oeil(64.6, 23.6, 3.4, "ZkbI", "#1a0e04") +
      reflet(48, 17.6, 12, 1.4, 0, 0.6) +
      `</g>`;
  }

  /* ---------- Poisson-limace bosselé : grosse tête rose, corps qui s'effile, yeux cerclés de bleu ---------- */
  {
    const K = "M74 27C74 17 66 13 58 13C50 13 44 18 38 22C32 24.6 22 25.6 14 26.6C22 28.4 32 29.6 38 32C44 36 50 40 58 40C66 40 74 36 74 27Z";
    D.zn_limace =
      "<defs>" +
      `<radialGradient id="ZlmB" cx=".7" cy=".38" r=".75"><stop offset="0" stop-color="#ffe4ec"/><stop offset=".5" stop-color="#f8b0c0"/><stop offset="1" stop-color="#e488a0"/></radialGradient>` +
      `<clipPath id="ZlmK"><path d="${K}"/></clipPath>` +
      iris("ZlmI", "#e0f0ff", "#4a7ac8", "#081028") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      `<g class="zvTail" style="animation-duration:1.6s;transform-origin:100% 50%"><path d="M16 26.6C12 24 8 24 6 25.6C8 26.6 8 27.4 6 28.4C8 29.6 12 29.6 16 27.4Z" fill="#f4b8c8"/></g>` +
      `<path d="${K}" fill="url(#ZlmB)"/><g clip-path="url(#ZlmK)">` +
      `<g fill="#fff" opacity=".35"><circle cx="56" cy="18" r="2.6"/><circle cx="62" cy="16.6" r="2"/><circle cx="50" cy="22" r="2.2"/><circle cx="47" cy="30" r="1.8"/><circle cx="58" cy="34" r="2.4"/></g>` +
      `<path d="M38 32C46 38 58 41 74 33V42H38Z" fill="#ffd8e0" opacity=".5"/></g>` +
      pec("M58 30C54 31 51 33.6 50.4 36.4C53.6 35.6 56.6 33.4 58.6 31.4Z", "#ffc8d4", 0.7) +
      `<circle cx="66" cy="22.6" r="5.6" fill="#7ab0e8" opacity=".9"/>` +
      oeil(66, 22.6, 4.2, "ZlmI", "#0a1430") +
      `<ellipse cx="72.6" cy="30.4" rx="2.4" ry="1.6" fill="#f088a4"/><path d="M73.6 31q-1.4 .9 -2.8 .2" stroke="#a83a5a" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="61" cy="29.6" rx="2.6" ry="1.4" fill="#ff8aa8" opacity=".5"/>` +
      reflet(60, 16, 7, 2, -14, 0.6) +
      `</g>`;
  }

  /* ---------- Poisson-chauve-souris à lèvres rouges : corps plat brun moucheté, pattes-nageoires, corne, lèvres rouges ---------- */
  {
    const K = "M74 28C74 22 70 19 63 18.6C54 18 44 20 36 23C30 25 24 26 18 26.6C24 27.6 30 29 36 31C44 34 54 36 63 35.6C70 35.2 74 33 74 28Z";
    D.zn_levres =
      "<defs>" +
      deg("ZlvB", [[0, "#6a5240"], [0.5, "#8e7260"], [1, "#c8b09a"]]) +
      `<clipPath id="ZlvK"><path d="${K}"/></clipPath>` +
      iris("ZlvI", "#f0ffe0", "#4aa04a", "#0a1a06") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      `<g class="zvTail" style="animation-duration:1.4s;transform-origin:100% 50%"><path d="M19 26.6C15 23 10 22.6 8 24.6C9.4 26 9.4 27.6 8 29C10 31 15 30.6 19 27.6Z" fill="#7a6250"/></g>` +
      `<g class="zvRip" style="animation-duration:1.6s;transform-origin:50% 0"><path d="M52 34L50 42.6L56 43.4M60 34.6L60.6 42.6L66 42.6" stroke="#6a5240" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 33L41 38.6" stroke="#6a5240" stroke-width="2.2" stroke-linecap="round"/></g>` +
      `<path d="${K}" fill="url(#ZlvB)"/><g clip-path="url(#ZlvK)">` +
      points(semis(34, 22, 72, 19, 34, 0.35, 0.8, 23), "#f4eade", 0.75) +
      points(semis(18, 26, 70, 20, 33, 0.3, 0.6, 29), "#3a2a1e", 0.5) +
      `</g>` +
      `<path d="M72 24.6L79 21.6L74 27Z" fill="#8e7260"/>` +
      `<circle cx="66" cy="21.6" r="4.4" fill="#2a2a1a"/>` +
      oeil(66, 21.6, 3.4, "ZlvI", "#2a2a1a") +
      `<circle cx="66" cy="21.6" r="3.4" fill="none" stroke="#5ad05a" stroke-width=".8"/>` +
      `<path d="M73.4 28.6C76.4 27.6 78.6 28.6 78.4 30.4C78.2 32.2 75.6 32.8 73.2 31.8C72.4 31 72.4 29.4 73.4 28.6Z" fill="#e82838"/><path d="M73.4 30.2Q75.6 30.8 78.2 30.2" stroke="#8a0a14" stroke-width=".7" fill="none"/><ellipse cx="75.2" cy="29.2" rx="1.4" ry=".5" fill="#fff" opacity=".6"/>` +
      reflet(54, 21, 9, 1.4, -4, 0.45) +
      `</g>`;
  }

  /* ---------- Pompidou : poisson-chien doré au pelage doux, tache brune, museau de chien, truffe noire, oreille tombante, barbe noire ---------- */
  {
    const K = "M70 27C69 18 60 13.5 48 13.5C37 13.5 27 20 21 25.6L21 30.4C27 36 37 42 48 42C60 42 69 36.4 70 27Z";
    const poils = [];
    for (let i = 0; i < 15; i++) {
      const y = 15.5 + i * 1.8, x0 = 23 + Math.abs(i - 7) * 1.4;
      poils.push(`M${x0} ${f1(27 + (y - 27) * 0.4)}Q${f1(44)} ${f1(y - 0.8)} ${f1(68 - Math.abs(i - 7) * 0.9)} ${f1(y + (i - 7) * 0.15)}`);
    }
    D.zn_pompidou =
      "<defs>" +
      deg("ZpoB", [[0, "#c07a30"], [0.4, "#e8a454"], [0.72, "#f8d49a"], [1, "#fff4e0"]]) +
      `<clipPath id="ZpoK"><path d="${K}"/></clipPath>` +
      deg("ZpoT", [[0, "#ffe0a8"], [0.6, "#f0b060"], [1, "#d08a3a"]], 1, 0) +
      deg("ZpoM", [[0, "#ffd8a0"], [1, "#e8a860"]]) +
      iris("ZpoI", "#5a5a6a", "#1a1a26", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M22.5 25.4C17 19 10 16.4 6 17.4C8.6 21.6 10 24.8 10.4 27.8C10 30.8 8.6 34 6 38.2C10 39.2 17 36.6 22.5 30.6Z",
        0.45,
        "url(#ZpoT)",
        rayons(22, 28, [[7, 18], [9, 22.6], [10.4, 27.8], [9, 33], [7, 37.4]], "#c08040", 0.45),
      ) +
      ondule("M40 14.2C41.6 10.6 45 9.4 48 9.8C48.6 11.2 48.8 12.6 48.8 13.8Z", "#e8a454", 2, 0) +
      `<path d="${K}" fill="url(#ZpoB)"/><g clip-path="url(#ZpoK)">` +
      `<g stroke="#a86420" stroke-width=".45" fill="none" opacity=".35" stroke-linecap="round">${poils.map((d) => `<path d="${d}"/>`).join("")}</g>` +
      `<g stroke="#fff6e0" stroke-width=".35" fill="none" opacity=".45" stroke-linecap="round">${poils.slice(8).map((d) => `<path d="${d}" transform="translate(0 .9)"/>`).join("")}</g>` +
      `<ellipse cx="41" cy="22.4" rx="7.4" ry="5" fill="#a8641e" opacity=".45"/>` +
      `<path d="M21 33Q44 44 70 32V44H21Z" fill="#fffaf0" opacity=".45"/></g>` +
      `<path class="zvGill" d="M57.6 17.6Q56 25.6 57.4 34" stroke="#b06a24" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>` +
      pec("M53 31.6C50 32.6 47.6 35 47.2 37.4C49.8 36.6 52 34.8 53.6 33Z", "#f0b060", 0.5) +
      /* oreille tombante */
      `<path d="M61.4 14.6C63.6 12.6 67.2 13 68.4 15.6C69.4 18.4 68.2 22.6 66.4 24.4C64.6 22.6 62.4 19.6 61.4 17Z" fill="#3a2a22"/><path d="M62.6 15C64.4 13.8 66.6 14.2 67.4 16" stroke="#6a4a3a" stroke-width=".7" fill="none" opacity=".7"/>` +
      /* barbe noire en touffes */
      `<g fill="#26201e"><circle cx="66.4" cy="33" r="2.6"/><circle cx="70" cy="34.6" r="2.8"/><circle cx="73.6" cy="33.4" r="2.5"/><circle cx="68" cy="37" r="2.4"/><circle cx="71.6" cy="38.2" r="2.3"/><circle cx="65" cy="36.2" r="1.8"/></g>` +
      `<g fill="#4a3e3a" opacity=".8"><circle cx="69.4" cy="33.6" r="1"/><circle cx="72.8" cy="32.8" r=".9"/><circle cx="70.6" cy="37.2" r=".8"/></g>` +
      /* museau de chien */
      `<path d="M66 23.4C68 20.4 73 19.6 76.4 21.4C79.6 23 80 27.6 77.6 30.4C75 32.8 69.4 32.8 67 30.6C65.2 28.8 64.8 25.4 66 23.4Z" fill="url(#ZpoM)"/>` +
      `<ellipse cx="72" cy="23.2" rx="3.4" ry="1.2" fill="#fff" opacity=".45"/>` +
      `<path d="M78.6 27.2Q76 29.8 72.6 29.4" stroke="#8a5424" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".8"/>` +
      `<ellipse cx="79.4" cy="24.2" rx="2.6" ry="2.2" fill="#26201e"/><ellipse cx="78.8" cy="23.4" rx="1" ry=".6" fill="#fff" opacity=".55"/>` +
      `<circle cx="61.6" cy="22.2" r="5.2" fill="#8a5a2a"/>` +
      oeil(61.6, 22.2, 4.2, "ZpoI", "#5a3818") +
      reflet(44, 17, 9, 1.8, -8, 0.7) +
      `</g>`;
  }

  /* ---------- Poisson-scie : corps de requin gris ardoise, ventre crème, deux dorsales, larges pectorales, long rostre plat à dents ---------- */
  {
    const K = "M58 25.4C54 20 44 18.4 34 19.6C26 20.6 19 23 13 25.2L13 28.8C19 30.6 26 33.6 34 34.2C44 35 54 33.4 58.6 29.8C59.6 28.2 59.4 26.6 58 25.6Z";
    let dents = "";
    for (let x = 61.6; x < 82; x += 1.9) dents += `M${f1(x)} 25.6l.5 -1.3l.5 1.3M${f1(x)} 28.8l.5 1.3l.5 -1.3`;
    D.zn_scie =
      "<defs>" +
      deg("ZscB", [[0, "#4e606e"], [0.45, "#7a8e9c"], [0.62, "#b8c6ce"], [0.7, "#f4f0e4"], [1, "#fffaf0"]]) +
      `<clipPath id="ZscK"><path d="${K}"/></clipPath>` +
      deg("ZscF", [[0, "#8a9eac"], [1, "#5a6e7c"]]) +
      deg("ZscR", [[0, "#8a9cab"], [0.5, "#b4c2cc"], [1, "#e8e6dc"]]) +
      iris("ZscI", "#5a5a66", "#1a1a24", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue("M14 25.4C10 20 6 13 3.4 9.6C4 15 5.2 21 6.4 26C6 28.4 5.6 30.4 5 32.6C8 31.4 11.4 30 14 28.8Z", 0.8, "url(#ZscF)", rayons(13.4, 27, [[4.2, 11], [5.4, 18], [6.4, 26], [5.4, 31.6]], "#3a4a56", 0.35)) +
      ondule("M38 20.8C40 16 43.4 10.6 46.4 9.2C46.8 13 46.6 17.6 46.2 20.4Z", "url(#ZscF)", 2.4, 0, "30% 100%", rayons(39, 20.6, [[45.6, 10.6], [46.2, 15], [46.2, 19.6]], "#4a5a66", 0.35)) +
      ondule("M22.6 23C24 19.6 26.4 16.6 28.4 15.8C28.8 18.4 28.6 20.8 28.2 22.4Z", "url(#ZscF)", 2.4, 0.3) +
      `<path d="M22 31.6C23 34 25 35.6 27.4 36C27.4 34.4 27 33 26.4 32Z" fill="#6a7e8c"/>` +
      `<path d="${K}" fill="url(#ZscB)"/><g clip-path="url(#ZscK)"><path d="M13 27.4Q34 26.4 60 27.8" stroke="#fff" stroke-width=".5" fill="none" opacity=".35"/></g>` +
      /* rostre plat bordé de dents */
      `<path d="${dents}" fill="#fffaf0" stroke="#e8e4d6" stroke-width=".25" stroke-linejoin="round"/>` +
      `<path d="M56.8 25.6C60 25.8 70 26 82.6 26.2C83.4 26.4 83.4 28.2 82.6 28.4C70 28.6 60 28.8 56.8 29.2Z" fill="url(#ZscR)"/>` +
      `<path d="M58 26.8L82 27" stroke="#fff" stroke-width=".35" opacity=".6"/>` +
      `<g stroke="#5a6a76" stroke-width=".55" stroke-linecap="round" opacity=".7"><path d="M50.2 26.2v4.2M51.8 25.8v4.4M53.4 25.6v4.2"/></g>` +
      ondule("M45.4 30.8C43 33.6 39.6 36.4 34.4 37.8C36.6 35 38.6 32.8 40.6 31.4Z", "#7a8e9c", 2, 0.2, "100% 0", rayons(44.8, 31, [[35.6, 37.2], [38.4, 35], [41, 32.6]], "#4a5a66", 0.35)) +
      `<circle cx="55.4" cy="23.6" r="2.7" fill="#c89a3a"/>` +
      oeil(55.4, 23.6, 2.2, "ZscI", "#c89a3a") +
      `<circle cx="57.8" cy="29.8" r=".6" fill="#fff" opacity=".8"/>` +
      reflet(38, 22.4, 10, 1.2, -3, 0.5) +
      `</g>`;
  }

  /* ---------- Napoléon : grand corps vert-bleu à écailles bordées, bosse, grosses lèvres, dédale bleu sur la tête ---------- */
  {
    const K = "M78 29C78.6 24 77 20.6 74.4 17.4C74 11 69 5.6 61 6.4C50 7.6 36 14 24 22.6L24 31.4C34 39.6 46 45.4 57 46C67 46.4 75 39 78 29Z";
    const ec = [];
    for (let r = 0; r < 9; r++)
      for (let i = 0; i < 9; i++) {
        const x = 27 + i * 4 + (r % 2) * 2, y = 11 + r * 4;
        x < 62 && ec.push([x, y]);
      }
    D.zn_napoleon =
      "<defs>" +
      deg("ZnaB", [[0, "#1e6a6a"], [0.4, "#2f8f86"], [0.75, "#58b49c"], [1, "#9ad8b8"]]) +
      `<linearGradient id="ZnaH" gradientUnits="userSpaceOnUse" x1="55" y1="0" x2="68" y2="0"><stop offset="0" stop-color="#7ad4b4" stop-opacity="0"/><stop offset="1" stop-color="#9ae0c4"/></linearGradient>` +
      `<clipPath id="ZnaK"><path d="${K}"/></clipPath>` +
      deg("ZnaT", [[0, "#9adcc8"], [0.55, "#4aa89a"], [1, "#2a7a7a"]], 1, 0) +
      deg("ZnaF", [[0, "#5ab8a8", 0.85], [1, "#2a8a86", 0.85]]) +
      iris("ZnaI", "#f0e8a0", "#c87a2a", "#2a1206") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M25 22.6C20 17 13 14 8 14C10.6 20 11.6 24.4 11.8 27C11.6 29.6 10.6 34 8 40C13 40 20 37 25 31.4Z",
        1.1,
        "url(#ZnaT)",
        rayons(24.6, 27, [[9, 15.4], [10.6, 20.6], [11.8, 27], [10.6, 33.4], [9, 38.6]], "#1e6a6a", 0.45),
      ) +
      ondule("M25.4 21.8C31 14.2 41 7.8 53 4L60.4 5.8C49 7.6 37 13 28 22.8Z", "url(#ZnaF)", 2.6, 0, "50% 100%", rayons(56, 7, [[28.6, 19.6], [34, 14], [41, 9.6], [48, 6.4]], "#1e5a5a", 0.4)) +
      ondule("M29 34C35 41 43 45.4 54 46.4L52 49.6C42 48.8 33 44.4 27.4 36.4Z", "url(#ZnaF)", 2.6, 0.4, "50% 0", rayons(53, 48, [[29, 36], [35, 41.6], [43, 46]], "#1e5a5a", 0.4)) +
      `<path d="${K}" fill="url(#ZnaB)"/><g clip-path="url(#ZnaK)">` +
      `<g fill="#7ad0b4" stroke="#14504e" stroke-width=".55" opacity=".45">${ec.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join("")}</g>` +
      `<rect x="50" y="4" width="34" height="46" fill="url(#ZnaH)"/>` +
      `<g stroke="#2a6ad0" stroke-width=".8" fill="none" opacity=".75" stroke-linecap="round"><path d="M62 12Q66 14 64 18T66 24T63 30"/><path d="M66 10Q70 12.4 68 16"/><path d="M68.6 27Q72 29 70 33T73 38"/><path d="M63 34Q66 37 64 41"/><path d="M72 16Q75 17 74.6 20"/></g>` +
      `<path d="M24 34Q48 46 78 34V48H24Z" fill="#c8f0dc" opacity=".3"/></g>` +
      `<path d="M58.4 9.4C64 6 71 7.4 73.6 13.4" stroke="#b8ecd0" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/>` +
      `<path class="zvGill" d="M59.6 15Q56 27 59.4 39" stroke="#14504e" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/>` +
      `<g stroke="#1a3a3a" stroke-width="1" stroke-linecap="round" opacity=".8"><path d="M64.8 20.6L60.4 20"/><path d="M64.8 24L60.6 24.6"/></g>` +
      pec("M58 30.6C54 31.6 50.6 34.6 50 37.8C53.6 37 56.6 34.4 58.8 32.2Z", "#6ac4ac", 0.7) +
      oeil(68.4, 22.2, 3, "ZnaI", "#14302e") +
      /* grosses lèvres */
      `<path d="M76.6 27.4C79.6 26.4 82.6 27.4 82.6 29.4C82.6 31.2 79.6 32.2 76.6 31.6C75.4 30.6 75.4 28.4 76.6 27.4Z" fill="#7ad4c0"/><path d="M76.8 29.6Q79.6 30.2 82.4 29.6" stroke="#2a7a6a" stroke-width=".7" fill="none"/><ellipse cx="79.4" cy="28.2" rx="1.6" ry=".5" fill="#fff" opacity=".55"/>` +
      reflet(44, 15, 10, 2, -14, 0.5) +
      `</g>`;
  }

  /* ---------- Lamantin : énorme, gris brun velouté, plis et algues, queue en pagaie, museau moustachu, nageoire à ongles ---------- */
  {
    const K = "M78 30C78.6 24.6 76 20 72 18.6C66 13 56 10.4 44 10.6C30 11 20 17 16 24.6L16 31.4C20 38 30 43.6 44 44C56 44.2 66 41.4 72 38.6C76 37 77.6 33.6 78 30Z";
    D.zn_lamantin =
      "<defs>" +
      deg("ZlaB", [[0, "#6a645c"], [0.45, "#8e877c"], [0.8, "#aaa398"], [1, "#c4beb2"]]) +
      `<clipPath id="ZlaK"><path d="${K}"/></clipPath>` +
      deg("ZlaT", [[0, "#a8a296"], [1, "#7a7468"]], 1, 0) +
      iris("ZlaI", "#5a5a66", "#1a1a24", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue("M17 24.6C13 22.4 8 20.6 4.4 21.6C1.6 23 1 27.6 1.6 29.6C2.4 33.6 7.4 35 11.6 33.6C14 32.8 16 31.8 17 31Z", 2, "url(#ZlaT)", `<path d="M5 24Q3.6 27.6 5.4 31.4" stroke="#6a645c" stroke-width=".6" fill="none" opacity=".5"/>`) +
      `<path d="${K}" fill="url(#ZlaB)"/><g clip-path="url(#ZlaK)">` +
      `<g stroke="#5a544c" stroke-width=".8" fill="none" opacity=".3" stroke-linecap="round">${[22, 28, 34, 40, 46, 52, 58, 64]
        .map((x, i) => `<path d="M${x} 9Q${x + 2.4} ${17 + (i % 2)} ${x - 0.6} 26T${x + 1} 45"/>`)
        .join("")}</g>` +
      `<g fill="#8aaa5a" opacity=".45"><ellipse cx="38" cy="15.4" rx="4" ry="2"/><ellipse cx="54" cy="14.6" rx="2.6" ry="1.6"/><ellipse cx="29" cy="20" rx="2" ry="1.4"/></g>` +
      points(semis(16, 22, 68, 14, 38, 0.3, 0.55, 41), "#4e4840", 0.35) +
      `<path d="M16 33Q44 46 78 33V46H16Z" fill="#d8d2c6" opacity=".4"/></g>` +
      `<path d="M66 18.6Q63.4 26 65.6 33" stroke="#5a544c" stroke-width=".8" fill="none" opacity=".35"/>` +
      /* nageoire à ongles */
      ondule("M60 33.4C58 37 57.6 41 59.4 44C62 46 66 45.8 67.4 44.4C66 41.4 64 37.4 62.6 33.8Z", "#8e877c", 2.4, 0, "50% 0", `<g fill="#f4efe4"><ellipse cx="61.6" cy="44.8" rx=".8" ry=".55"/><ellipse cx="63.6" cy="45.3" rx=".8" ry=".55"/><ellipse cx="65.6" cy="45.1" rx=".8" ry=".55"/></g>`) +
      /* museau moustachu */
      `<path d="M72 21.6C76.4 21 80.4 23.4 81 27.4C81.6 31.4 79.6 34.6 75.8 35C72.6 35.4 70 33 69.6 29.8C69.2 26.2 69.8 22.4 72 21.6Z" fill="#a49e92"/>` +
      `<path d="M74 34.4Q77.6 36.6 80.4 33.4" stroke="#6a645c" stroke-width=".8" fill="none" stroke-linecap="round"/>` +
      points([[75.4, 28.6, 0.35], [77, 28, 0.35], [78.6, 28.6, 0.35], [76, 30.4, 0.35], [77.8, 30.2, 0.35], [79.4, 30.6, 0.35], [76.8, 32, 0.35], [78.6, 32.2, 0.35]], "#3e3a34", 0.8) +
      `<g stroke="#ece6da" stroke-width=".35" opacity=".8" stroke-linecap="round"><path d="M79.6 30.2l3 -.8M79.8 31.4l3 .4M79.2 32.6l2.6 1.2"/></g>` +
      `<ellipse cx="79" cy="23.6" rx=".9" ry=".5" fill="#3e3a34"/>` +
      oeil(70.2, 23.2, 2.4, "ZlaI", "#2a2620") +
      `<ellipse cx="74.8" cy="25" rx="3" ry="1" fill="#fff" opacity=".3"/>` +
      reflet(44, 15.6, 12, 2.2, -4, 0.45) +
      `</g>`;
  }

  /* ---------- Bébé requin-baleine : bleu gris, pois blancs et fin quadrillage, ventre blanc, tête plate, grande bouche, fentes ---------- */
  {
    const K = "M80 27C80 21 76 17.4 69 15.6C58 12.8 42 13.8 30 18.6C25 20.6 21 23.4 18 25.6L18 29.4C22 32.6 28 36 36 38C48 40.8 64 40.4 73 37.6C78.4 35.6 80 31.6 80 27Z";
    const pois = [];
    for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) pois.push([f1(23 + i * 4.3 + (r % 2) * 2.1), f1(16.4 + r * 3.6), 0.62]);
    D.zn_requinb =
      "<defs>" +
      deg("ZrqB", [[0, "#24405a"], [0.45, "#3a5a78"], [0.66, "#6a8aa4"], [0.7, "#f2f6fa"], [1, "#ffffff"]]) +
      `<clipPath id="ZrqK"><path d="${K}"/></clipPath>` +
      deg("ZrqT", [[0, "#5a7a96"], [1, "#2a4660"]], 1, 0) +
      iris("ZrqI", "#5a5a66", "#1a1a24", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      queue(
        "M19 25.6C15 20 10 12 6 6.6C5.4 12 6.6 19 8.6 25.4C8.6 28.4 7.4 32 5.4 36.6C9.4 35.2 14.6 32.4 19 29.4Z",
        1.4,
        "url(#ZrqT)",
        points([[8, 10, 0.5], [9.4, 14.6, 0.5], [11.6, 19, 0.5], [9, 20.4, 0.45], [13.4, 23.4, 0.5], [9, 31.4, 0.5], [11.4, 29.4, 0.45], [7.4, 34, 0.45]], "#fff", 0.85),
      ) +
      ondule("M42 14.4C44.4 9.6 48.4 5.6 51.6 4.6C51.8 8.6 51.4 12 50.8 14Z", "#3a5a78", 2.6, 0, "30% 100%", rayons(43, 14.4, [[51, 6], [51.2, 10], [50.8, 13.6]], "#9ab8d0", 0.4)) +
      `<path d="M27 33C26 35.4 24.6 37.2 22.6 38C24 35.6 24.6 34 24.8 32.4Z" fill="#3a5a78"/>` +
      `<path d="${K}" fill="url(#ZrqB)"/><g clip-path="url(#ZrqK)">` +
      `<g stroke="#c8daea" stroke-width=".3" fill="none" opacity=".45">${[17, 20.6, 24.2, 27.8, 31.4].map((y) => `<path d="M18 ${y}Q50 ${y - 1.4} 80 ${y}"/>`).join("")}${[26, 32, 38, 44, 50, 56, 62, 68].map((x) => `<path d="M${x} 12V32"/>`).join("")}</g>` +
      `<g stroke="#9ab8d0" stroke-width=".7" fill="none" opacity=".6" stroke-linecap="round"><path d="M24 22Q46 17 74 18.4"/><path d="M22 26.4Q46 23 70 24.4"/></g>` +
      points(pois.filter(([x, y]) => y < 30 || x < 60), "#fff", 0.92) +
      `</g>` +
      `<g stroke="#1e3048" stroke-width=".9" stroke-linecap="round" opacity=".75"><path d="M58 26.6Q57.4 29.6 58.2 32.4"/><path d="M60.2 26.4Q59.6 29.6 60.4 32.6"/><path d="M62.4 26.4Q61.8 29.6 62.6 32.6"/><path d="M64.6 26.6Q64 29.6 64.8 32.4"/></g>` +
      ondule("M57 33.4C54.6 36.6 51 39.4 46.6 41C47.6 38.4 49.6 35.4 52.4 33.6Z", "#4a6a88", 2.2, 0.2, "100% 0", rayons(56.4, 33.6, [[47.6, 40.4], [50, 37.6], [52.8, 35]], "#c8daea", 0.4)) +
      /* grande bouche droite à l'avant */
      `<path d="M80 27.2C80.4 29.4 79.6 31.4 77.6 32.6L71 32.8C74.6 31.6 78.4 30 80 27.2Z" fill="#1a2838"/><path d="M71.4 32.6Q76 32 79.4 29.6" stroke="#f2f6fa" stroke-width=".5" fill="none" opacity=".6"/>` +
      oeil(73.6, 25.2, 2.4, "ZrqI", "#1a2838") +
      reflet(48, 16.2, 13, 1.6, -3, 0.45) +
      `</g>`;
  }

  /* ---------- Seiche : manteau ovale brun rosé, nageoire-jupe ondulante crème, gros œil cerclé d'or, bras courts vers l'avant ---------- */
  {
    const K = "M66 26.6C66 20 60 16.4 48 16.4C36 16.4 22 18.6 15 22.6C12.4 24.4 12.4 28.8 15 30.6C22 34.6 36 37 48 37C60 37 66 33.2 66 26.6Z";
    let jupe = "M14 30.4";
    for (let i = 0; i < 12; i++) {
      const x = 15 + i * 4.2, y = 33.4 + (i < 6 ? i * 0.55 : (12 - i) * 0.45), y2 = 33.4 + (i + 1 < 6 ? (i + 1) * 0.55 : (11 - i) * 0.45);
      jupe += `Q${f1(x + 2.1)} ${f1(y + 4.6)} ${f1(x + 4.2)} ${f1(y2)}`;
    }
    const zig = Array.from({ length: 11 }, (_, i) => `${i ? "L" : "M"}${f1(17 + i * 4.4)} ${i % 2 ? 34.6 : 32.2}`).join("");
    D.zn_seiche =
      "<defs>" +
      deg("ZseB", [[0, "#7a4a42"], [0.45, "#a8706a"], [0.8, "#c89c90"], [1, "#e8d0c4"]]) +
      `<clipPath id="ZseK"><path d="${K}"/></clipPath>` +
      deg("ZseA", [[0, "#f6e8da"], [1, "#d8b8a4"]], 1, 0) +
      iris("ZseI", "#5a5a66", "#1a1a24", "#07070c") +
      "</defs>" +
      `<g class="zvW tWiggle">` +
      ondule(jupe + "L66 32L66 30Z", "#f0e2d2", 1.4, 0, "50% 0", `<path d="${jupe}" stroke="#d8c0ac" stroke-width=".5" fill="none" opacity=".7"/>`) +
      ondule("M17 21.4C24 16.6 36 14 48 14C56 14 61 15.4 63 18L60 18.4C52 16.6 34 16.6 18 22.6Z", "#f0e2d4", 1.6, 0.3, "50% 100%") +
      `<path d="${K}" fill="url(#ZseB)"/><g clip-path="url(#ZseK)">` +
      `<g fill="#5e3630" opacity=".3"><path d="M22 20.6Q26 24 30 20.6Q34 24 38 20.4Q42 24 46 20.2Q50 23.6 54 20.4"/></g>` +
      points(semis(22, 18, 60, 18, 32, 0.35, 0.8, 47), "#f4dcd0", 0.5) +
      `<path d="M14 30Q38 38 66 30V40H14Z" fill="#f0dcd0" opacity=".55"/><path d="${zig}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".75" stroke-linejoin="round"/></g>` +
      /* bras courts vers l'avant */
      `<g class="zvRip" style="animation-duration:1.8s;transform-origin:0 50%"><path d="M68 23.6L82.6 21.6L69.4 25.6L83.4 24.8L69.6 27.4L83 28.6L69.2 29.4L81.6 32L68 31Z" fill="url(#ZseA)" stroke="#e8d0bc" stroke-width=".4" stroke-linejoin="round"/></g>` +
      `<path d="M62 21.6C66 20.6 70 22.6 70.4 26.6C70.6 30.6 67 32.6 62.6 32C60 31.6 59 21.8 62 21.6Z" fill="#b88078"/>` +
      `<circle cx="64.6" cy="25.6" r="4" fill="#d8a83a"/>` +
      oeil(64.6, 25.6, 3.2, "ZseI", "#d8a83a") +
      reflet(40, 19.2, 11, 1.4, -3, 0.5) +
      `</g>`;
  }

  Object.assign(FSH, Object.fromEntries(Object.entries(D).map(([k, s]) => [k, () => s])));
  /* outils partagés avec dessins-origine.js (espèces d'origine redessinées) */
  window.ZDES = { f1, deg, ecl, iris, oeil, rayons, bouche, reflet, queue, ondule, pec, points, semis };
})();
