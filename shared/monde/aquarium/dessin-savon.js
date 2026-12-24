/* 47. Poisson savon (idée de l'utilisateur, 24 déc. 2026) : un pain de savon rose marbré, gravé d'une coquille, nageoires en film
   de savon irisé, crête de mousse sur le dos. */
(() => {
  if (!window.ZDES) return;
  const { f1, deg, iris, oeil, rayons, reflet, pec } = ZDES;
  const D = {};
  const cl = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  const hasard = (g) => { let s = g * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280), s / 233280); };
  /* une bulle de savon : bord irisé, reflet en virgule */
  const bulle = (x, y, r, o = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r)})" opacity="${o}"><circle r="1" fill="url(#ZsvU)"/><circle r=".95" fill="none" stroke="url(#ZsvV)" stroke-width=".1"/><path d="M-.66 -.26A.72 .72 0 0 1 -.2 -.68" stroke="#fff" stroke-width=".17" fill="none" stroke-linecap="round"/><circle cx=".42" cy=".5" r=".09" fill="#fff" opacity=".85"/></g>`;
  /* un tas de mousse : liste [x, y, rayon], du fond vers l'avant */
  const boule = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#ZsvM)"/>` + (r > 1.05 ? `<path d="M${f1(x - r * 0.6)} ${f1(y - r * 0.2)}A${f1(r * 0.66)} ${f1(r * 0.66)} 0 0 1 ${f1(x - r * 0.12)} ${f1(y - r * 0.62)}" stroke="#fff" stroke-width="${f1(r * 0.2)}" fill="none" stroke-linecap="round" opacity=".95"/>` : "");
  const mousse = (A) => `<g fill="#bfd2ec">${A.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + 0.2)}"/>`).join("")}</g>` + A.map((b) => boule(...b)).join("");
  /* mousse serrée le long du dos : grosses boules au cœur, petites au bord ; [du fond vers l'avant] */
  const dosY = (x) => 11.4 + 0.012 * (x - 53) ** 2;
  const crete = (g, n, x0, x1, haut, bas, k) => { const R = hasard(g), O = []; for (let i = 0; i < 6000 && O.length < n; i++) { const x = x0 + (x1 - x0) * R(), t = (x - x0) / (x1 - x0), so = Math.sin(Math.PI * t), h = haut * so ** 0.7 * (0.84 + 0.16 * Math.sin(t * 15 + g)), u = R() * (O.length < n * 0.4 ? 0.45 : 1), y = dosY(x) + bas * (0.35 + 0.65 * so) - u * (h + bas), r = Math.max(0.6, k * (0.6 + 0.6 * R()) * (1 - 0.6 * u) * (0.4 + 0.6 * so)); const d = O.map(([a, b, c]) => [Math.hypot(a - x, b - y), c + r]); d.some(([q, m]) => q < m * 0.5) || (O.length > 3 && !d.some(([q, m]) => q < m * 0.8)) || O.push([x, y, r]); } return O.sort((a, b) => a[1] + a[2] - b[1] - b[2]); };
  /* corps : un pain de savon bombé, à peine aminci vers la queue */
  const K = "M77.6 26.6C77.6 19.4 75.4 13.6 69.8 12C61 10 45.4 10.2 36.6 12.2C29.4 14 25.6 19.6 25.4 27C25.6 34.4 29.4 40 36.6 41.8C45.4 43.8 61 44 69.8 42C75.4 40.4 77.6 34 77.6 26.6Z";
  /* le bord biseauté : la même forme, rentrée */
  const K2 = "M74.6 26.8C74.6 21 72.8 16.4 68.6 15.2C60.6 13.4 46 13.6 38 15.2C31.8 16.8 28.6 21.2 28.4 27C28.6 32.8 31.8 37.2 38 38.8C46 40.4 60.6 40.6 68.6 38.8C72.8 37.6 74.6 32.8 74.6 26.8Z";
  const Q = "M28.4 24.4C23.6 20.6 19.4 14.6 13 10.4C8.6 7.6 3.6 7.4 1.6 9.8C-.4 12.4 2.4 16.6 5.4 20.4C7.4 23 8.2 25 8.2 27C8.2 29 7.4 31.2 5.4 33.8C2.4 37.6 -.4 41.8 1.6 44.4C3.6 46.8 8.6 46.4 13 43.6C19.4 39.4 23.6 33.4 28.4 29.6Z";
  const Do = "M62 13C58 6.4 50.4 -.6 39.6 -4.4C36.4 -5.4 34.2 -3.4 34.6 -.4C35 2.4 33.6 5 31.2 7.4C29.6 9.2 30.4 11.6 32.6 13.6Z";
  const An = "M56 41.6C52.4 46.4 46.6 51 39.4 52.8C36.8 53.4 35.2 51.8 35.6 49.6C36 47.4 34.8 45.4 33 43.4C32.2 42.2 32.8 41 34.4 40.4Z";
  const film = (d, g) => `<path d="${d}" fill="url(#${g})"/><path d="${d}" fill="none" stroke="#fff" stroke-width=".65" opacity=".8" stroke-linejoin="round"/>`;
  /* couleurs d'un film de savon, en arcs autour de l'attache de la nageoire */
  const arc = (id, x, y, r, dec = 0) => { const C = ["#ffd9f0", "#ff9fdc", "#c7a8ff", "#8fd8ff", "#a4f5d6", "#fff3a6", "#ffb9a8", "#ff9fdc", "#b9b2ff", "#8fe4ff", "#c8ffe6", "#fff6c4"]; return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${C.map((c, i) => `<stop offset="${f1(0.12 + (0.86 * i) / (C.length - 1))}" stop-color="${C[(i + dec) % C.length]}" stop-opacity="${f1(0.82 - 0.2 * Math.sin((Math.PI * i) / (C.length - 1)))}"/>`).join("")}</radialGradient>`; };
  /* morceaux gardés à part : ils servent aussi au modèle 3D (especes-etoiles-3d.js) */
  const defs = "<defs>" +
    deg("ZsvB", [[0, "#ffe3ea"], [0.28, "#ffc3d2"], [0.62, "#f7a1b8"], [1, "#e07f9e"]]) +
    deg("ZsvC", [[0, "#ffd3de"], [0.5, "#fbb2c6"], [1, "#f49ab4"]]) +
    arc("ZsvF", 31, 27, 34) + arc("ZsvD", 58, 17, 32, 2) + arc("ZsvA", 53, 38, 25, 5) + arc("ZsvP", 66.4, 30.6, 21, 1) +
    `<radialGradient id="ZsvU" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".04"/><stop offset=".62" stop-color="#e2f4ff" stop-opacity=".16"/><stop offset=".84" stop-color="#ffc8ee" stop-opacity=".42"/><stop offset="1" stop-color="#bff0ff" stop-opacity=".78"/></radialGradient>` +
    deg("ZsvV", [[0, "#ffffff"], [0.4, "#ffd9f3"], [0.7, "#b9ecff"], [1, "#fff3bd"]], 1, 1) +
    `<radialGradient id="ZsvM" cx=".4" cy=".34" r=".72"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f7fbff"/><stop offset=".82" stop-color="#d9e8fb"/><stop offset="1" stop-color="#a9c2e6"/></radialGradient>` +
    `<radialGradient id="ZsvO"><stop offset=".5" stop-color="#c2527c" stop-opacity=".42"/><stop offset="1" stop-color="#c2527c" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="ZsvR" gradientUnits="userSpaceOnUse" x1="0" y1="13" x2="0" y2="41"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset=".72" stop-color="#d06a90" stop-opacity=".25"/><stop offset="1" stop-color="#c0527b" stop-opacity=".7"/></linearGradient><linearGradient id="ZsvG" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="8"><stop offset="0" stop-color="#b94f77" stop-opacity=".75"/><stop offset=".45" stop-color="#d77296" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>` +
    cl("ZsvK", K) +
    iris("ZsvI", "#c9f4ff", "#3fa9d8", "#0b3a5c") +
    "</defs>";
  const queue = film(Q, "ZsvF") + rayons(28, 27, [[8, 12.6], [9.4, 20.6], [9.6, 33.4], [8, 41.4]], "#ffffff", 0.55, 0.4);
  const dors = film(Do, "ZsvD") + rayons(54, 13, [[38, -3.4], [35.4, 3], [32.4, 8.6]], "#ffffff", 0.7, 0.5);
  const anal = film(An, "ZsvA") + rayons(50, 41, [[39, 51.6], [36.4, 47.4]], "#ffffff", 0.7, 0.5);
  const corps =
    `<path d="${K}" fill="url(#ZsvB)"/><g clip-path="url(#ZsvK)">` +
    /* biseau */ `<path d="${K2}" fill="url(#ZsvC)"/>` +
    /* marbrures */
    `<g fill="#fff6f3"><path d="M24 31C30 27.6 36 30 41 33.4C46.6 37 52 34.4 57.6 33.2C64 31.8 70 34.8 78 31.4C71.6 38.4 64.6 35.6 58.4 36.8C51.4 38.2 45.4 40.6 39.4 36.4C34.6 33 29.6 31.6 24 34.6Z" opacity=".62"/><path d="M29 21.6C34 16 40.4 16.4 45.4 18.6C51 21 56 18 61.4 16.4C65.4 15.2 69 16.2 72 18.4C67 17.8 63.6 19.2 59.4 20.8C53.4 23 48.6 23.4 43.4 21.4C38.4 19.4 34 19.2 29 21.6Z" opacity=".6"/></g><g fill="#ee7fa1"><path d="M27 36.8C32 34.8 36.4 38 41.4 39.4C47 41 52.4 39 58 38.6C62.6 38.2 67 39.6 71 38.4C66 41.6 60.4 40.4 55 41.2C48.4 42.2 42 42.4 36.8 40C33 38.2 30.4 37 27 36.8Z" opacity=".42"/><path d="M26 29.4C30 23.6 35.6 23 42 25C36.6 25.2 31 25.6 26 29.4Z" opacity=".3"/><path d="M57 26.4C62 24.6 66 27.6 75.6 25.8C70 29 64 28.4 57 26.4Z" opacity=".22"/></g>` +
    `<path d="M27 38C38 43.4 62 44.6 76 36L78 46H24Z" fill="#c95f86" opacity=".22"/><ellipse cx="53" cy="13.4" rx="21" ry="6.4" fill="url(#ZsvO)"/></g>` +
    `<path d="${K2}" fill="none" stroke="url(#ZsvR)" stroke-width=".8"/>` +
    /* coquille gravée dans un ovale */
    `<g transform="translate(46.4 27.2)"><ellipse rx="11.4" ry="8.2" fill="#ee93ae" opacity=".38"/><ellipse rx="11.4" ry="8.2" fill="none" stroke="url(#ZsvG)" stroke-width=".9"/>` +
    `<path d="M0 5.4C-1.6 5.4 -2.6 4.8 -2.8 3.8C-5.6 3 -7.4 .4 -6.4 -1.8C-5.8 -3 -4.8 -3.2 -4 -3C-3.6 -4.6 -2.4 -5 -1.6 -4.6C-1 -5.6 1 -5.6 1.6 -4.6C2.4 -5 3.6 -4.6 4 -3C4.8 -3.2 5.8 -3 6.4 -1.8C7.4 .4 5.6 3 2.8 3.8C2.6 4.8 1.6 5.4 0 5.4Z" fill="#ffd6e0" stroke="#fff" stroke-width=".5"/><path d="M0 4V-4.4M-1.2 3.8L-3.4 -2.6M1.2 3.8L3.4 -2.6M-2.2 3.2L-5.6 -1M2.2 3.2L5.6 -1" stroke="#d9749a" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".75"/></g>`;
  const nPec = film("M63.6 30.4C58.4 29.6 52.4 31.8 48.8 36.6C47.6 38.4 48.8 40 51 39.8C52.6 39.6 53.4 40.4 54.8 41C59.4 42.4 64.4 38.6 65.6 34C66 32 65.2 30.6 63.6 30.4Z", "ZsvP") + rayons(64, 32, [[51.6, 37], [55.4, 39.2], [60, 39]], "#ffffff", 0.6, 0.4);
  D.zo_savon =
    defs +
    `<g class="zvW tWiggle"><g class="zvTail" style="animation-duration:1.3s;transform-origin:100% 50%">${queue}</g>` +
    `<g class="zvRip" style="animation-duration:2.2s;transform-origin:60% 100%">${dors}</g>` +
    `<g class="zvRip" style="animation-duration:2.2s;animation-delay:-.5s;transform-origin:60% 0%">${anal}</g>` +
    /* mousse derrière le dos */
    mousse(crete(7, 60, 34, 68.6, 8.4, 1, 3.3)) +
    corps +
    `<g class="zvPec" style="animation-duration:.6s;transform-origin:90% 20%">${nPec}</g>` +
    oeil(68, 23, 3.6, "ZsvI", "#7a2f4a") +
    `<path d="M64.6 28.2Q66.2 29.6 68.4 29.2" stroke="#ff7fa6" stroke-width="1.6" fill="none" opacity=".35" stroke-linecap="round"/>` +
    `<path class="zvM" d="M77 30.4Q75.2 31.6 73 31" stroke="#a03a62" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
    /* mousse devant : une houppe sur la tête, un reste sous la joue */
    mousse(crete(12, 74, 36, 69.4, 4, 3.9, 2.4)) +
    reflet(37.4, 20.6, 5.2, 1.3, -24, 0.7) + `<path d="M75.6 21.6Q76.4 26 75.4 30" stroke="#fff" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>` +
    `</g>` +
    bulle(80.5, 27.6, 2.6) + bulle(81.4, 17.4, 1.7) + bulle(79, 9.6, 1.2) + bulle(80.2, 3.6, 0.8);
  if (window.ZET) ZET.savon = { defs, K, p: { queue, dors, anal, corps, pec: nPec } };
  FSH.zo_savon = () => D.zo_savon;
})();
