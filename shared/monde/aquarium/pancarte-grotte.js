/* Pancarte, bulles et barre taillées dans la pierre, dans la Grotte abyssale seulement (choisi sur maquette le 25 déc. 2026,
   avec le décor « La voûte », fonds-grotte.js). Mêmes places, mêmes tailles, mêmes boutons : seule la matière change.
   Trois dalles dessinées une fois au démarrage, une par taille, en images étirées par le milieu (border-image) : aucun élément
   ni calque de plus, et rien n'est redessiné quand le texte change. Les règles : pancarte-grotte.css. */
{
  const P = {
      j: { a: "#3d7288", b: "#255468", c: "#173e51", lev: "#0c2a39", hl: "#c9f6f6", mo: ["#7ffbea", "#a5ecff", "#d5c0ff"] },
      n: { a: "#33478a", b: "#1b2a5e", c: "#101a42", lev: "#0a1130", hl: "#a9bcff", mo: ["#5ff4e4", "#7fd4ff", "#b79bff"] },
    },
    f = (v) => +v.toFixed(1);
  /* w × h : la dalle ; R : rayon des coins ; marges autour, dans l'image : 6 px de côté et en haut, 14 px en bas */
  const dalle = (C, s, w, h, R, am, pi, mo) => {
    let k = s * 991 + 7;
    const r = () => (k = (k * 16807) % 2147483647) / 2147483647,
      B = [],
      seg = (x0, y0, x1, y1) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 17));
        for (let i = 0; i < n; i++) B.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
      },
      arc = (cx, cy, a0) => {
        for (let i = 0; i < 4; i++) B.push([cx + R * Math.cos(a0 + (i * Math.PI) / 8), cy + R * Math.sin(a0 + (i * Math.PI) / 8)]);
      };
    seg(R, 0, w - R, 0);
    arc(w - R, R, -Math.PI / 2);
    seg(w, R, w, h - R);
    arc(w - R, h - R, 0);
    seg(w - R, h, R, h);
    arc(R, h - R, Math.PI / 2);
    seg(0, h - R, 0, R);
    arc(R, R, Math.PI);
    const L = B.map(([x, y]) => [x + (r() - 0.5) * 2 * am, y + (r() - 0.5) * 2 * am]),
      m = (a, b) => f((a[0] + b[0]) / 2) + " " + f((a[1] + b[1]) / 2),
      d = "M" + m(L[L.length - 1], L[0]) + L.map((p, i) => `Q${f(p[0])} ${f(p[1])} ${m(p, L[(i + 1) % L.length])}`).join("") + "Z";
    let fac = "", vie = "", pic = "";
    for (let i = 0; i < w / 26; i++) {
      const x = f(r() * w), y = f(r() * h);
      fac += `<ellipse cx="${x}" cy="${y}" rx="${f(12 + r() * 26)}" ry="${f(4 + r() * 9)}" transform="rotate(${Math.round(-14 + r() * 20)} ${x} ${y})" fill="url(#f)"/>`;
    }
    /* petites concrétions sous la pancarte : [x, longueur, demi-largeur] */
    for (const [x, l, q] of pi) pic += `<path d="M${f(x - q * 1.5)} ${h - 1.5}Q${f(x - q * 0.35)} ${f(h + l * 0.3)} ${x} ${h + l}Q${f(x + q * 0.35)} ${f(h + l * 0.3)} ${f(x + q * 1.5)} ${h - 1.5}Z" fill="${C.c}"/>`;
    /* lueurs vivantes en grappe : [x, y, combien, largeur] */
    for (const [X, Y, n, e] of mo)
      for (let i = 0; i < n; i++) {
        const x = f(X + (r() - 0.5) * e), y = f(Y + (r() - 0.5) * 7), c = C.mo[Math.floor(r() * r() * 3)], z = 0.6 + r() * 0.9, o = (R, c, a) => `<circle cx="${x}" cy="${y}" r="${f(R)}" fill="${c}" opacity="${a}"/>`;
        vie += o(z * 3.6, c, 0.12) + o(z * 2, c, 0.3) + o(z, "#f2fffd", 1);
      }
    const g = (id, t) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${t.map(([p, c, a = 1]) => `<stop offset="${p}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
    return (
      "url('data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w + 12}" height="${h + 20}" viewBox="-6 -6 ${w + 12} ${h + 20}"><defs>${g("d", [[0, C.a], [0.55, C.b], [1, C.c]])}${g("f", [[0, C.hl, 0.13], [0.5, C.hl, 0], [1, C.lev, 0.2]])}${g("h", [[0, C.hl, 0.85], [0.35, C.hl, 0.12], [1, C.hl, 0]])}<clipPath id="c"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${C.lev}" transform="translate(0 3)"/>${pic}<path d="${d}" fill="url(#d)"/><g clip-path="url(#c)">${fac}<path d="${d}" fill="none" stroke="url(#h)" stroke-width="3.4"/></g>${vie}</svg>`,
      ).replace(/'/g, "%27") +
      "')"
    );
  };
  const s = document.createElement("style"),
    v = (C) =>
      `--grp:${dalle(C, 3, 212, 50, 24, 1.5, [[64, 9, 5], [77, 6, 4], [138, 8, 5], [188, 7, 4]], [[16, 50, 4, 26], [199, 50, 5, 26]])};` +
      `--grc:${dalle(C, 5, 80, 38, 18, 1.2, [], [[68, 37, 4, 20]])};` +
      `--grb:${dalle(C, 8, 364, 66, 22, 1.7, [], [[36, 0, 8, 58], [335, 1, 7, 48]])}`;
  s.textContent = `.aqfs{${v(P.j)}}body[data-tx="n"] .aqfs{${v(P.n)}}`;
  document.head.appendChild(s);
}
