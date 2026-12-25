/* Pancarte, bulles et barre dans la matière de l'aquarium (choisi sur maquette le 25 déc. 2026, avec les nouveaux décors) :
   bois flotté et cordage au Lagon, marbre et or dans l'Atlantide, papier et rameaux fleuris à Sakura, corail au Grand récif. Même principe que la pierre de la
   Grotte abyssale (pancarte-grotte.js) : trois plaques par matière, une par taille, dessinées une fois au démarrage en images
   étirées par le milieu (border-image). Aucun élément ni calque de plus. Les règles : pancarte-matieres.css. */
{
  /* a, b, c : la matière de haut en bas ; lev : tranche et ombre ; hl : reflet ; bo : bordure */
  const M = {
      lagon: {
        j: { a: "#f3dfbd", b: "#e2c597", c: "#c39f70", lev: "#8a6a48", hl: "#fffaf0", bo: "#fff3d6", v: "#ffc4b4" },
        n: { a: "#6f86bd", b: "#4e669f", c: "#374b80", lev: "#182a5a", hl: "#dbe9ff", bo: "#8ea3d2", v: "#a9a3dc" },
      },
      atlantide: {
        j: { a: "#fdfcf3", b: "#e9ebdc", c: "#c9d3c4", lev: "#8a9c90", hl: "#ffffff", bo: "#d9a94a", v: "#8fb0a6" },
        n: { a: "#3f7384", b: "#2b596b", c: "#1b4255", lev: "#082737", hl: "#d6fbf3", bo: "#d9b05c", v: "#a9ded6" },
      },
      zen: {
        j: { a: "#fffaf3", b: "#fdebe3", c: "#f3d0ca", lev: "#8a5358", hl: "#ffffff", bo: "#a8686a", br: "#7b4b4c", fl: ["#fff5f8", "#ffb9cd", "#e0648c"], k: 0.8 },
        n: { a: "#5a4574", b: "#43335f", c: "#2e244a", lev: "#140f2c", hl: "#ffe0f0", bo: "#d99ab8", br: "#8d6a92", fl: ["#ffe6f3", "#e6a9d0", "#a8568f"], k: 0.14 },
      },
      recif: {
        j: { a: "#ffc2b8", b: "#ff9f9b", c: "#ea7d88", lev: "#b2536f", hl: "#fff3ee", br: ["#b48cf0", "#ffb35c", "#3fcab4"] },
        n: { a: "#c0568f", b: "#93417f", c: "#652f70", lev: "#2a1450", hl: "#ffd3ea", br: ["#8a6ce0", "#d98a58", "#3fb8b0"] },
      },
    },
    f = (v) => +v.toFixed(1);
  /* chaque matière dessine dans (dans la plaque) ou sur (par-dessus, ou derrière si sous) ; w × h : la plaque, R : ses coins */
  const DESSIN = {
    lagon(C, r, w, h) {
      let dans = "",
        sur = "";
      /* fibres du bois */
      const n = Math.round(h / 5);
      for (let i = 1; i < n; i++) {
        const y = (i / n) * h + (r() - 0.5) * 2;
        let p = `M0 ${f(y)}`;
        for (let x = 0; x < w; x += 40) p += `Q${x + 20} ${f(y + (r() - 0.5) * 5)} ${x + 40} ${f(y + (r() - 0.5) * 1.5)}`;
        dans += `<path d="${p}" fill="none" stroke="${i % 3 ? C.lev : C.hl}" stroke-opacity="${i % 3 ? 0.13 : 0.3}" stroke-width="${f(0.7 + r())}"/>`;
      }
      if (w > 150) {
        /* cordage aux deux bouts, un coquillage */
        for (const x of [9, w - 9])
          for (let y = 0; y < h + 4; y += 4.6)
            sur += `<ellipse cx="${x}" cy="${f(y)}" rx="4.6" ry="2.1" transform="rotate(-24 ${x} ${f(y)})" fill="${C.bo}" stroke="${C.lev}" stroke-opacity=".45" stroke-width=".7"/>`;
        sur += `<g transform="translate(${w - 30} ${h - 2})" stroke="${C.lev}"><path d="M-9 0A9 8 0 0 1 9 0Q0 5 -9 0Z" fill="${C.v}" stroke-opacity=".5"/><path d="M0 2L-5 -6M0 2V-8M0 2L5 -6" stroke-opacity=".35"/></g>`;
      }
      return { dans, sur };
    },
    atlantide(C, r, w, h, R) {
      let dans = "",
        sur = `<rect x="3.2" y="3.2" width="${w - 6.4}" height="${f(h - 6.4)}" rx="${R - 3}" fill="none" stroke="${C.bo}" stroke-width="1.7"/>`;
      /* veines du marbre */
      for (let i = 0; i < w / 46; i++) {
        let x = r() * w,
          y = r() * h * 0.4,
          p = `M${f(x)} ${f(y - 8)}`;
        for (let j = 0; j < 5; j++) p += `L${f((x += 8 + r() * 14))} ${f((y += 4 + r() * 9))}`;
        dans += `<path d="${p}" fill="none" stroke="${C.v}" stroke-opacity=".34" stroke-width="${f(0.8 + r() * 1.2)}" stroke-linejoin="round"/>`;
      }
      /* frise grecque, sous le nom seulement */
      if (w > 150 && w < 300)
        for (let x = R + 4; x < w - R - 8; x += 11)
          sur += `<path d="M${x} ${f(h - 3.2)}v-4.6h6.4v2.8h-3.2" fill="none" stroke="${C.bo}" stroke-width="1.2" stroke-opacity=".9"/>`;
      return { dans, sur };
    },
    zen(C, r, w, h, R) {
      let dans = "",
        sur = `<rect width="${w}" height="${h}" rx="${R}" fill="none" stroke="${C.bo}" stroke-width="2.4"/>`;
      /* longues fibres du papier */
      for (let i = 0; i < (w * h) / 300; i++) {
        const x = r() * w,
          y = r() * h,
          a = r() * 6.28,
          l = 5 + r() * 13;
        dans += `<path d="M${f(x)} ${f(y)}q${f(Math.cos(a) * l * 0.5 + 2)} ${f(Math.sin(a) * l * 0.5 - 2)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" fill="none" stroke="${i % 3 ? C.hl : C.lev}" stroke-opacity="${i % 3 ? C.k : 0.12}" stroke-width=".8"/>`;
      }
      /* un rameau fleuri dans deux coins */
      const fleur = (x, y, q, a) =>
        `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4]
          .map(
            (i) =>
              `<path d="M0 0C${f(-q * 0.62)} ${f(-q * 0.42)} ${f(-q * 0.46)} ${f(-q * 1.02)} ${f(-q * 0.13)} ${-q}L0 ${f(-q * 0.82)}L${f(q * 0.13)} ${-q}C${f(q * 0.46)} ${f(-q * 1.02)} ${f(q * 0.62)} ${f(-q * 0.42)} 0 0Z" transform="rotate(${a + i * 72})" fill="${C.fl[i % 2 ? 0 : 1]}" stroke="${C.fl[2]}" stroke-opacity=".35" stroke-width=".5"/>`,
          )
          .join("")}<circle r="${f(q * 0.17)}" fill="${C.fl[2]}"/></g>`;
      if (w > 150)
        [
          [w - 4, 3, -1, 1],
          [4, h - 3, 1, -1],
        ].forEach(([x, y, a, b], j) => {
          sur += `<path d="M${x} ${y}q${a * 17} ${-b * 5} ${a * 40} ${b}M${x + a * 16} ${f(y - b * 2.4)}q${a * 8} ${b * 5} ${a * 13} ${f(b * 5.4)}" fill="none" stroke="${C.br}" stroke-width="2.1" stroke-linecap="round"/>${fleur(x + a * 11, y - b, 7.2, 20 + j * 30)}${fleur(x + a * 27, f(y - b * 2.5), 6, 50)}${fleur(x + a * 40, y + b, 4.4, 5)}`;
        });
      return { dans, sur };
    },
    recif(C, r, w, h) {
      let dans = "",
        sous = "";
      /* pores du corail */
      for (let i = 0; i < (w * h) / 210; i++)
        dans += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(0.9 + r() * 1.7)}" fill="${i % 3 ? C.hl : C.lev}" opacity="${i % 3 ? 0.42 : 0.2}"/>`;
      /* petites branches derrière le bord du haut : [x, y, taille] */
      if (w > 150)
        [
          [16, 5, 0.72],
          [w - 20, 4, 0.82],
          [w - 44, 3, 0.55],
        ].forEach(([x, y, s], i) => {
          for (const [a, l] of [
            [-26, 0.8],
            [-4, 1.1],
            [20, 0.86],
            [42, 0.6],
          ]) {
            const q = (a * Math.PI) / 180,
              X = x + Math.sin(q) * 13 * s * l,
              Y = y - Math.cos(q) * 13 * s * l,
              X2 = X + Math.sin(q + 0.6) * 5 * s,
              Y2 = Y + (1 - Math.cos(q + 0.6)) * 3 * s;
            sous += `<path d="M${x} ${y}L${f(X)} ${f(Y)}M${f((x + X) / 2)} ${f((y + Y) / 2)}L${f(X2)} ${f(Y2)}" stroke="${C.br[i]}" stroke-width="${f(3.6 * s)}" stroke-linecap="round"/><circle cx="${f(X)}" cy="${f(Y)}" r="${f(1.5 * s)}" fill="#fff"/>`;
          }
        });
      return { dans, sous };
    },
  };
  /* marges autour de la plaque, dans l'image : 6 px de côté, 12 px en haut, 14 px en bas */
  const plaque = (id, C, s, w, h, R) => {
    let k = s * 991 + 7;
    const r = () => (k = (k * 16807) % 2147483647) / 2147483647,
      { dans, sur = "", sous = "" } = DESSIN[id](C, r, w, h, R),
      forme = `<rect width="${w}" height="${h}" rx="${R}"`,
      g = (id, t) =>
        `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${t.map(([p, c, a = 1]) => `<stop offset="${p}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
    return (
      "url('data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 12}" height="${h + 26}" viewBox="-6 -12 ${w + 12} ${h + 26}"><defs>${g("d", [
          [0, C.a],
          [0.55, C.b],
          [1, C.c],
        ])}${g("h", [
          [0, C.hl, 0.95],
          [0.3, C.hl, 0.15],
          [1, C.hl, 0],
        ])}<clipPath id="c">${forme}/></clipPath></defs>${sous}${forme} y="3" fill="${C.lev}"/>${forme} fill="url(#d)"/><g clip-path="url(#c)">${dans}${forme} fill="none" stroke="url(#h)" stroke-width="3.4"/></g>${sur}</svg>`,
      ).replace(/'/g, "%27") +
      "')"
    );
  };
  const s = document.createElement("style"),
    v = (id, C) => `--mtp:${plaque(id, C, 3, 212, 50, 24)};--mtc:${plaque(id, C, 5, 80, 38, 18)};--mtb:${plaque(id, C, 8, 364, 66, 22)}`,
    ou = (id) => `.aqfs:has(> .tank[data-w="${id}"])`;
  s.textContent = Object.keys(M)
    .map((id) => `${ou(id)}{${v(id, M[id].j)}}body[data-tx="n"] ${ou(id)}{${v(id, M[id].n)}}`)
    .join("");
  document.head.appendChild(s);
}
