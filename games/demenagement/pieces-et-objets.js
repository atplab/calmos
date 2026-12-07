const DU = 21;
const DZ = 24;
const dSh = (e, t) => {
  const a = parseInt(e.slice(1), 16);
  return (
    "#" +
    [a >> 16, (a >> 8) & 255, 255 & a]
      .map((e) => Math.max(0, Math.min(255, Math.round(e * t))))
      .map((e) => e.toString(16).padStart(2, "0"))
      .join("")
  );
};
const dHull = (e) => {
  const t = e.slice().sort((e, t) => e[0] - t[0] || e[1] - t[1]),
    a = (e, t, a) => (t[0] - e[0]) * (a[1] - e[1]) - (t[1] - e[1]) * (a[0] - e[0]),
    s = [],
    n = [];
  for (const e of t) {
    for (; s.length > 1 && a(s[s.length - 2], s[s.length - 1], e) <= 0;) s.pop();
    s.push(e);
  }
  for (const e of t.reverse()) {
    for (; n.length > 1 && a(n[n.length - 2], n[n.length - 1], e) <= 0;) n.pop();
    n.push(e);
  }
  return s.slice(0, -1).concat(n.slice(0, -1));
};
const dIn = (e, t) => {
  let a = !1;
  for (let s = 0, n = t.length - 1; s < t.length; n = s++) {
    const [o, i] = t[s],
      [r, l] = t[n];
    i > e[1] != l > e[1] && e[0] < ((r - o) * (e[1] - i)) / (l - i) + o && (a = !a);
  }
  return a;
};
const dCen = (e) => [e.reduce((e, t) => e + t[0], 0) / e.length, e.reduce((e, t) => e + t[1], 0) / e.length];
const dClamp = (e, t) => {
  if (dIn(e, t)) return e;
  const a = dCen(t);
  let s = e;
  for (let e = 0; e < 24 && !dIn(s, t); e++) s = [s[0] + 0.15 * (a[0] - s[0]), s[1] + 0.15 * (a[1] - s[1])];
  return s;
};
function dNew(e, t, a, s, n, o, i) {
  const r = 21 * t + 18,
    l = 24 * a + 18,
    c = (e, t, a = 0) => [r + 21 * (e - t), l + (21 * (e + t)) / 2 - 24 * a],
    d = {
      P: c,
      OX: r,
      OY: l,
      ch: [],
      W: e,
      D: t,
      Hh: a,
      s: "",
      zs: [],
      st: [],
      vw: Math.round(21 * (e + t) + 36),
      vh: Math.round(24 * a + (21 * (e + t)) / 2 + 44),
      pg: (e, t, a, s) => {
        d.s += `<polygon points="${((e) => e.map((e) => e[0].toFixed(1) + "," + e[1].toFixed(1)).join(" "))(e)}" fill="${t}"${a ? ` stroke="${a}" stroke-width="${s || 0.8}" stroke-linejoin="round"` : ""}/>`;
      },
      ln: (e, t, a, s) => {
        d.s += `<line x1="${e[0].toFixed(1)}" y1="${e[1].toFixed(1)}" x2="${t[0].toFixed(1)}" y2="${t[1].toFixed(1)}" stroke="${a}" stroke-width="${s || 1}" stroke-linecap="round"/>`;
      },
    };
  if (
    (d.pg([c(0, t), c(e, t), c(e, t, -0.4), c(0, t, -0.4)], dSh(o, 0.72)),
    d.pg([c(e, 0), c(e, t), c(e, t, -0.4), c(e, 0, -0.4)], dSh(o, 0.56)),
    d.pg([c(0, 0), c(e, 0), c(e, t), c(0, t)], o),
    i)
  )
    for (let a = 0; a < e; a++)
      for (let e = 0; e < t; e++)
        (a + e) % 2 && d.pg([c(a, e), c(a + 1, e), c(a + 1, e + 1), c(a, e + 1)], i);
  return (
    d.pg([c(0, 0), c(0, t), c(0, t, a), c(0, 0, a)], s),
    d.pg([c(0, 0), c(e, 0), c(e, 0, a), c(0, 0, a)], n),
    d.pg([c(0, t, 0), c(-0.35, t, 0), c(-0.35, t, a), c(0, t, a)], dSh(s, 0.62)),
    d.pg([c(e, 0, 0), c(e, -0.35, 0), c(e, -0.35, a), c(e, 0, a)], dSh(n, 0.6)),
    d.pg([c(0, 0, a), c(0, t, a), c(-0.35, t, a), c(-0.35, 0, a)], dSh(s, 0.8)),
    d.pg([c(0, 0, a), c(e, 0, a), c(e, -0.35, a), c(0, -0.35, a)], dSh(n, 0.8)),
    d.ln(c(0, 0, 0), c(0, 0, a), dSh(s, 0.6), 1.4),
    (d.qL = (e, t, a, s) => [c(0, e, a), c(0, t, a), c(0, t, s), c(0, e, s)]),
    (d.qR = (e, t, a, s) => [c(e, 0, a), c(t, 0, a), c(t, 0, s), c(e, 0, s)]),
    (d.zone = (e, t, a, s) => {
      d.zs.push({ k: e, top: t, hull: a || t, a: s || "b", ci: d.ch.length - 1 });
    }),
    d.zone("floor", [c(0, 0), c(e, 0), c(e, t), c(0, t)], null, "b"),
    d.zone("wall", d.qL(0, t, 0.2, a - 0.2), null, "c"),
    d.zone("wall", d.qR(0, e, 0.2, a - 0.2), null, "c"),
    (d.box = (e, t, a, s, n, o, i, r = {}) => {
      (s > 0.05 || n > 0.05) && d.ch.push({ at: d.s.length, x: e, y: t, z: a, w: s, d: n, h: o });
      const l = [c(e, t, a + o), c(e + s, t, a + o), c(e + s, t + n, a + o), c(e, t + n, a + o)],
        f = [c(e, t + n, a), c(e + s, t + n, a), c(e + s, t + n, a + o), c(e, t + n, a + o)],
        u = [c(e + s, t, a), c(e + s, t + n, a), c(e + s, t + n, a + o), c(e + s, t, a + o)],
        h = r.st || dSh(i, 0.62);
      return (
        r.noL || d.pg(f, r.l || i, h),
        r.noR || d.pg(u, r.r || dSh(i, 0.8), h),
        d.pg(l, r.t || dSh(i, 1.12), h),
        { top: l, hull: dHull([...l, ...f, ...u]), L: f, R: u }
      );
    }),
    (d.cyl = (e, t, a, s, n, o) => {
      d.ch.push({ at: d.s.length, x: e - s, y: t - s, z: a, w: 2 * s, d: 2 * s, h: n });
      const [i, r] = c(e, t, a),
        l = 21 * s * 1.41,
        f = l / 2,
        u = 24 * n;
      d.s += `<path d="M${(i - l).toFixed(1)} ${r.toFixed(1)}v${-u.toFixed(1)}a${l.toFixed(1)} ${f.toFixed(1)} 0 0 1 ${(2 * l).toFixed(1)} 0v${u.toFixed(1)}a${l.toFixed(1)} ${f.toFixed(1)} 0 0 1 ${(-2 * l).toFixed(1)} 0z" fill="${o}" stroke="${dSh(o, 0.62)}" stroke-width=".8"/><ellipse cx="${i.toFixed(1)}" cy="${(r - u).toFixed(1)}" rx="${l.toFixed(1)}" ry="${f.toFixed(1)}" fill="${dSh(o, 1.12)}" stroke="${dSh(o, 0.62)}" stroke-width=".8"/>`;
    }),
    d
  );
}
const DIT = {
  teddy: [
    "Toutou",
    '<ellipse cx="16" cy="22.5" rx="8" ry="7" fill="#c98f5e"/><circle cx="16" cy="12" r="7.4" fill="#d9a06c"/><circle cx="10" cy="6.4" r="2.8" fill="#d9a06c"/><circle cx="22" cy="6.4" r="2.8" fill="#d9a06c"/><circle cx="10" cy="6.4" r="1.3" fill="#f1d3ad"/><circle cx="22" cy="6.4" r="1.3" fill="#f1d3ad"/><ellipse cx="16" cy="14.4" rx="3.4" ry="2.6" fill="#f1d3ad"/><circle cx="13" cy="11" r=".95" fill="#3a2a22"/><circle cx="19" cy="11" r=".95" fill="#3a2a22"/><ellipse cx="16" cy="13.2" rx="1.1" ry=".8" fill="#3a2a22"/><ellipse cx="8.4" cy="21.5" rx="2.4" ry="3.6" fill="#c98f5e"/><ellipse cx="23.6" cy="21.5" rx="2.4" ry="3.6" fill="#c98f5e"/><ellipse cx="16" cy="23" rx="4.4" ry="4" fill="#e3b68a"/>',
    ["bed", "crib", "shelf", "sofa"],
  ],
  pillow: [
    "Oreiller",
    '<path d="M3 11q13-5 26 0l-1 11q-12 5-24 0z" fill="#f5f2ff"/><path d="M3 11q13-5 26 0l-1 11q-12 5-24 0z" fill="none" stroke="#c9c2e6" stroke-width="1.2"/><path d="M9 14q7-3 14 0" stroke="#dcd6f2" stroke-width="1.2" fill="none"/>',
    ["bed", "crib", "sofa"],
  ],
  computer: [
    "Ordinateur",
    '<rect x="4" y="3" width="24" height="17" rx="2.5" fill="#e9e3cf"/><rect x="7" y="6" width="18" height="11" rx="1.5" fill="#34406e"/><path d="M9 9h8M9 12h5" stroke="#8fb6f0" stroke-width="1.2"/><rect x="12" y="20" width="8" height="4" fill="#d3ccb3"/><rect x="7" y="24" width="18" height="3.5" rx="1.5" fill="#e9e3cf"/>',
    ["desk"],
  ],
  lamp: [
    "Lampe",
    '<path d="M9 5h14l3 11H6z" fill="#ffd978"/><path d="M9 5h14l1 4H8z" fill="#ffe9a8"/><rect x="15" y="16" width="2" height="9" fill="#8d7a63"/><ellipse cx="16" cy="27" rx="6" ry="2.2" fill="#8d7a63"/>',
    ["desk", "side", "shelf", "tv", "dresser", "coffee"],
  ],
  books: [
    "Livres",
    '<rect x="4" y="14" width="24" height="5.5" rx="1" fill="#d96f6f"/><rect x="6" y="19.5" width="22" height="5.5" rx="1" fill="#6f9fd9"/><rect x="3" y="8.5" width="22" height="5.5" rx="1" fill="#7fc48a"/><path d="M7 11h8M9 22h8M8 16.5h9" stroke="#fff8" stroke-width="1"/>',
    ["shelf", "desk", "side", "coffee"],
  ],
  shirt: [
    "Chemise",
    '<path d="M10 6l-6 5 3 4 3-2v13h12V13l3 2 3-4-6-5-3 2q-3 2-6 0z" fill="#cf4e55"/><path d="M13 8l3 3 3-3" fill="#e57a80"/><path d="M10 17h12M10 22h12M16 11v17M10 12v16M22 12v16" stroke="#a63a41" stroke-width=".9" opacity=".6"/>',
    ["wardrobe"],
  ],
  poster: [
    "Affiche",
    '<rect x="6" y="2" width="20" height="28" rx="1.5" fill="#f3efe6"/><rect x="8" y="4" width="16" height="15" fill="#7a8fe0"/><circle cx="16" cy="11" r="4" fill="#ffd978"/><path d="M8 19q4-5 8-1t8-3v4H8z" fill="#4a5db0"/><rect x="9" y="22" width="14" height="2" fill="#c9c2b0"/><rect x="11" y="26" width="10" height="1.6" fill="#d8d2c2"/>',
    ["wall"],
  ],
  clock: [
    "Réveil",
    '<ellipse cx="16" cy="17" rx="10.5" ry="10.5" fill="#f4efe0" stroke="#d95f5f" stroke-width="3"/><path d="M16 17V10M16 17l5 3" stroke="#3a3350" stroke-width="1.8" stroke-linecap="round"/><circle cx="9.5" cy="5.5" r="3" fill="#d95f5f"/><circle cx="22.5" cy="5.5" r="3" fill="#d95f5f"/><path d="M8 28l3-4M24 28l-3-4" stroke="#d95f5f" stroke-width="2" stroke-linecap="round"/>',
    ["side", "desk", "shelf", "dresser"],
  ],
  frame: [
    "Cadre",
    '<rect x="3" y="4" width="26" height="24" rx="1.5" fill="#b88a58"/><rect x="6" y="7" width="20" height="18" fill="#cfe5f5"/><path d="M6 25l6-8 5 5 4-4 5 7z" fill="#79b58d"/><circle cx="21" cy="12" r="2.4" fill="#ffd978"/>',
    ["wall", "shelf", "dresser", "side"],
  ],
  plant: [
    "Plante",
    '<path d="M16 17Q8 14 7 5q8 1 9 12z" fill="#69b87a"/><path d="M16 17Q24 14 25 6q-8 0-9 11z" fill="#4fa266"/><path d="M16 18Q15 9 16 3q3 7 0 15z" fill="#7cca8b"/><path d="M9 18h14l-2 10q-5 2-10 0z" fill="#d98c63"/><rect x="8" y="16.5" width="16" height="3" rx="1" fill="#e9a37b"/>',
    ["shelf", "side", "desk", "tv", "counter", "table", "coffee", "sink", "dresser", "ptable"],
  ],
  toothbrush: [
    "Brosse à dents",
    '<rect x="12" y="2" width="4.4" height="26" rx="2" transform="rotate(18 16 15)" fill="#5bb7e8"/><rect x="18" y="2.5" width="5" height="9" rx="1.2" transform="rotate(18 16 15)" fill="#fff"/><path d="M19.2 4h3M19.2 6h3M19.2 8h3" stroke="#e86f8a" stroke-width="1" transform="rotate(18 16 15)"/>',
    ["sink"],
  ],
  soap: [
    "Savon",
    '<rect x="5" y="12" width="22" height="13" rx="5" fill="#f4c8d8"/><rect x="5" y="12" width="22" height="7" rx="4" fill="#fbe0ea"/><circle cx="23" cy="8" r="3.2" fill="#e9f6ff" stroke="#b9dcf2"/><circle cx="26" cy="12" r="1.8" fill="#e9f6ff" stroke="#b9dcf2"/>',
    ["sink", "tub"],
  ],
  towel: [
    "Serviette",
    '<rect x="5" y="3" width="22" height="3.4" rx="1.6" fill="#a9a9b8"/><path d="M8 6h16l1.5 21H6.5z" fill="#5fa9e0"/><path d="M7 21h18v3H7zM7 15h18" fill="#7fc0ee"/><path d="M8 11h16" stroke="#7fc0ee" stroke-width="2"/>',
    ["rail"],
  ],
  shampoo: [
    "Shampoing",
    '<rect x="9" y="9" width="14" height="19" rx="4" fill="#58c0b0"/><rect x="12" y="3" width="8" height="7" rx="2" fill="#e9f6f3"/><rect x="11" y="15" width="10" height="7" rx="1.5" fill="#e9f6f3"/><circle cx="16" cy="18.5" r="2" fill="#58c0b0"/>',
    ["tub", "sink"],
  ],
  paper: [
    "Papier toilette",
    '<ellipse cx="16" cy="9" rx="9.5" ry="4" fill="#fff"/><path d="M6.5 9v14c0 2.2 4.2 4 9.5 4s9.5-1.8 9.5-4V9" fill="#f1eee6"/><ellipse cx="16" cy="9" rx="9.5" ry="4" fill="#fff" stroke="#e2dccf"/><ellipse cx="16" cy="9" rx="3.2" ry="1.4" fill="#c6a982"/><path d="M7 16q9 4 18 0M7 21q9 4 18 0" stroke="#e2dccf" stroke-width="1" fill="none"/>',
    ["toilet", "rail"],
  ],
  duck: [
    "Canard",
    '<ellipse cx="14" cy="21" rx="10" ry="6.5" fill="#ffd54a"/><circle cx="21" cy="11" r="6.4" fill="#ffd54a"/><path d="M26 11.4l5 1.4-5 2z" fill="#f0883e"/><circle cx="22.6" cy="9.4" r="1.1" fill="#3a3030"/><path d="M6 20q6-5 10-1" stroke="#f0b92a" stroke-width="1.6" fill="none"/>',
    ["tub", "shelf", "bed", "sink"],
  ],
  mirror: [
    "Miroir",
    '<rect x="6" y="2" width="20" height="27" rx="10" fill="#7c6a58"/><rect x="8.4" y="4.4" width="15.2" height="22" rx="8" fill="#cfe6f4"/><path d="M12 8q4-2 8 0M11 13l5-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>',
    ["wall"],
  ],
  bathmat: [
    "Tapis de bain",
    '<path d="M3 14q13-6 26 0l-3 10q-10 4-20 0z" fill="#8fd0c8"/><path d="M3 14q13-6 26 0l-1 4q-12-5-24 0z" fill="#a9ded7"/><path d="M8 21q8 3 16 0" stroke="#6bb8ae" stroke-width="1.2" fill="none"/>',
    ["floor"],
  ],
  pot: [
    "Casserole",
    '<path d="M5 13h22l-2 12q-9 3-18 0z" fill="#9aa6b8"/><ellipse cx="16" cy="13" rx="11" ry="3.4" fill="#c4cedc"/><ellipse cx="16" cy="13.4" rx="8.5" ry="2.2" fill="#7b889c"/><rect x="26" y="13" width="5" height="2.6" rx="1.2" fill="#6a5a4a"/><path d="M5 13H1.5" stroke="#6a5a4a" stroke-width="2.4"/>',
    ["stove"],
  ],
  pan: [
    "Poêle",
    '<ellipse cx="13" cy="17" rx="11" ry="6" fill="#3e4352"/><ellipse cx="13" cy="16" rx="9" ry="4.4" fill="#5c6376"/><rect x="21" y="15" width="10" height="3.4" rx="1.6" fill="#8a5a36" transform="rotate(-12 21 15)"/>',
    ["stove"],
  ],
  kettle: [
    "Bouilloire",
    '<path d="M8 12q-1 14 2 15h12q3-1 2-15z" fill="#e2e6ee"/><rect x="9" y="8" width="14" height="5" rx="2" fill="#c0c8d6"/><circle cx="16" cy="6.5" r="2" fill="#d96f6f"/><path d="M24 14q6 1 4 8" stroke="#6a5a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M8 16l-4-3" stroke="#c0c8d6" stroke-width="2.4" stroke-linecap="round"/>',
    ["stove", "counter"],
  ],
  toaster: [
    "Grille-pain",
    '<rect x="4" y="11" width="24" height="15" rx="4" fill="#4fa88a"/><rect x="4" y="11" width="24" height="6" rx="3" fill="#6fc4a6"/><rect x="8" y="9" width="7" height="3" rx="1" fill="#2e3a38"/><rect x="17" y="9" width="7" height="3" rx="1" fill="#2e3a38"/><rect x="24" y="17" width="5" height="2.4" rx="1" fill="#2e3a38"/>',
    ["counter", "table"],
  ],
  mug: [
    "Tasse",
    '<path d="M6 8h16v13q0 6-8 6t-8-6z" fill="#f2a65a"/><path d="M22 11q7 0 6 6t-6 4" stroke="#f2a65a" stroke-width="3" fill="none"/><ellipse cx="14" cy="8" rx="8" ry="2.4" fill="#fff3dc"/><ellipse cx="14" cy="8.4" rx="6.4" ry="1.7" fill="#7a4a2e"/>',
    ["counter", "table", "desk", "side", "coffee", "tv", "sink", "ptable", "dresser", "shelf"],
  ],
  fruit: [
    "Fruits",
    '<path d="M4 15h24q-1 12-12 12T4 15z" fill="#b98c5b"/><circle cx="11" cy="11" r="5" fill="#e0524f"/><circle cx="19" cy="10" r="5" fill="#f0a93a"/><circle cx="15" cy="7.5" r="4.6" fill="#8fce5f"/><path d="M11 6.4q1-2 2-2" stroke="#6a3a2a" stroke-width="1.2" fill="none"/>',
    ["table", "counter", "ptable"],
  ],
  plate: [
    "Assiettes",
    '<ellipse cx="16" cy="21" rx="13" ry="5.4" fill="#e9eef6"/><ellipse cx="16" cy="19" rx="13" ry="5.4" fill="#f6f9fd" stroke="#cfd8e6"/><ellipse cx="16" cy="18.6" rx="8" ry="3" fill="#e4eaf4"/><ellipse cx="16" cy="14" rx="11" ry="4.4" fill="#f6f9fd" stroke="#cfd8e6"/><ellipse cx="16" cy="13.7" rx="6.6" ry="2.4" fill="#e4eaf4"/>',
    ["table", "counter"],
  ],
  magnet: [
    "Aimant",
    '<path d="M16 28S4 19 4 11a6.4 6.4 0 0 1 12-3 6.4 6.4 0 0 1 12 3c0 8-12 17-12 17z" fill="#e35d7a"/><path d="M9 10q1-3 4-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>',
    ["fridge"],
  ],
  tv: [
    "Télé",
    '<rect x="2" y="4" width="28" height="19" rx="2.4" fill="#2c303f"/><rect x="4.4" y="6.4" width="23.2" height="14.2" rx="1" fill="#46526e"/><path d="M6 9l8 5" stroke="#6f7fa3" stroke-width="1.2" opacity=".7"/><rect x="11" y="23" width="10" height="3" fill="#2c303f"/><rect x="7" y="26" width="18" height="2.4" rx="1" fill="#2c303f"/>',
    ["tv"],
  ],
  gamepad: [
    "Manette",
    '<path d="M5 12q3-5 8-4h6q5-1 8 4l3 10q0 4-4 3l-4-4h-12l-4 4q-4 1-4-3z" fill="#6c6f88"/><path d="M9 14v5M6.5 16.5h5" stroke="#e8e8f0" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="14.5" r="1.6" fill="#e8667a"/><circle cx="25" cy="17.5" r="1.6" fill="#6fcf9a"/>',
    ["tv", "coffee", "sofa", "side"],
  ],
  remote: [
    "Télécommande",
    '<rect x="11" y="3" width="10" height="26" rx="3" fill="#3f4358" transform="rotate(14 16 16)"/><circle cx="16" cy="9" r="1.8" fill="#e8667a" transform="rotate(14 16 16)"/><g fill="#9aa3c4" transform="rotate(14 16 16)"><circle cx="14" cy="15" r="1.2"/><circle cx="18" cy="15" r="1.2"/><circle cx="14" cy="19" r="1.2"/><circle cx="18" cy="19" r="1.2"/><circle cx="14" cy="23" r="1.2"/><circle cx="18" cy="23" r="1.2"/></g>',
    ["coffee", "sofa", "side", "tv"],
  ],
  book: [
    "Livre",
    '<path d="M3 9q6-3 13 1 7-4 13-1v17q-6-3-13 1-7-4-13-1z" fill="#f5efe0"/><path d="M16 10v17" stroke="#c9b894" stroke-width="1.2"/><path d="M6 13q4-1.4 8 .6M6 17q4-1.4 8 .6M18 13.6q4-2 8-.6M18 17.6q4-2 8-.6" stroke="#b8a888" stroke-width="1" fill="none"/><path d="M3 9q6-3 13 1v17q-7-4-13-1z" fill="none" stroke="#6f87d9" stroke-width="1.6"/>',
    ["coffee", "side", "shelf", "desk", "table", "counter", "sofa", "ptable"],
  ],
  cushion: [
    "Coussin",
    '<path d="M4 8q12-4 24 0 3 8 0 16-12 4-24 0-3-8 0-16z" fill="#e8946c"/><path d="M4 8q12-4 24 0M4 24q12 4 24 0" stroke="#c9774f" stroke-width="1.4" fill="none"/><path d="M10 12l12 8M22 12L10 20" stroke="#f3b693" stroke-width="1.4" opacity=".8"/>',
    ["sofa", "bed"],
  ],
  blanket: [
    "Couverture",
    '<path d="M3 11q13-6 26 0l-1 14q-12 5-24 0z" fill="#8f7fe0"/><path d="M3 11q13-6 26 0l-.3 3q-12-5-25.4 0z" fill="#a89af0"/><path d="M6 17q10 4 20 0M6 21q10 4 20 0" stroke="#7667c8" stroke-width="1.2" fill="none"/>',
    ["sofa", "bed", "crib"],
  ],
  vase: [
    "Vase",
    '<path d="M12 12q-5 6-1 15h10q4-9-1-15z" fill="#6fb6d9"/><path d="M12 6h8l-1 6h-6z" fill="#8fcbe6"/><path d="M16 6q-3-4-6-3M16 6q0-5 3-5M16 6q3-3 6-1" stroke="#69b87a" stroke-width="1.6" fill="none"/><circle cx="10" cy="3" r="2" fill="#f08aa8"/><circle cx="19" cy="1.4" r="2" fill="#f4c24a"/><circle cx="22" cy="5" r="2" fill="#f08aa8"/>',
    ["side", "coffee", "shelf", "tv", "table", "dresser", "ptable"],
  ],
  quilt: [
    "Édredon",
    '<path d="M2 12q14-7 28 0l-1 13q-13 5-26 0z" fill="#7fb8c9"/><path d="M2 12q14-7 28 0v3q-14-6-28 0z" fill="#a3d0de"/><path d="M10 12v15M16 11v16M22 12v15" stroke="#5f9aad" stroke-width="1.1"/>',
    ["bed"],
  ],
  perfume: [
    "Parfum",
    '<rect x="8" y="12" width="16" height="15" rx="4" fill="#e9a0c8"/><rect x="12" y="6" width="8" height="6" rx="1.5" fill="#f3d4e6"/><rect x="13.5" y="2.5" width="5" height="4" rx="1.4" fill="#c9a96c"/><rect x="11" y="16" width="10" height="6" rx="1" fill="#fbe6f1"/>',
    ["dresser", "side", "sink"],
  ],
  jewel: [
    "Boîte à bijoux",
    '<rect x="4" y="14" width="24" height="13" rx="3" fill="#8e5fb0"/><path d="M4 17q12-9 24 0v-3q-12-9-24 0z" fill="#a87bc9"/><circle cx="16" cy="19" r="2.2" fill="#ffd978"/><circle cx="16" cy="9.6" r="1.8" fill="#9fe0f4"/>',
    ["dresser", "side"],
  ],
  blocks: [
    "Cubes",
    '<rect x="3" y="16" width="12" height="12" rx="1.4" fill="#e8667a"/><rect x="15.5" y="16" width="12" height="12" rx="1.4" fill="#5fa9e0"/><rect x="9" y="4" width="12" height="12" rx="1.4" fill="#f4c24a"/><text x="9" y="26" font-size="9" font-weight="700" fill="#fff" font-family="Arial">A</text><text x="21" y="26" font-size="9" font-weight="700" fill="#fff" font-family="Arial">B</text><text x="15" y="14" font-size="9" font-weight="700" fill="#fff" font-family="Arial">C</text>',
    ["floor", "shelf", "crib"],
  ],
  ball: [
    "Ballon",
    '<circle cx="16" cy="16" r="12.5" fill="#f2f2f6" stroke="#cfcfdc" stroke-width="1"/><path d="M16 9l5 3.6-2 6h-6l-2-6z" fill="#3a3d52"/><path d="M16 9V3.6M21 12.6l5-1.8M19 18.6l3.4 4.6M13 18.6l-3.4 4.6M11 12.6L6 10.8" stroke="#3a3d52" stroke-width="1.4"/>',
    ["floor"],
  ],
  train: [
    "Petit train",
    '<rect x="2" y="14" width="13" height="9" rx="2" fill="#e8667a"/><rect x="4" y="8" width="7" height="7" rx="1" fill="#e8667a"/><rect x="15" y="16" width="9" height="7" rx="1.6" fill="#5fa9e0"/><rect x="25" y="16" width="6" height="7" rx="1.6" fill="#f4c24a"/><circle cx="6" cy="25" r="2.6" fill="#3a3d52"/><circle cx="12" cy="25" r="2.6" fill="#3a3d52"/><circle cx="18" cy="25" r="2.2" fill="#3a3d52"/><circle cx="28" cy="25" r="2.2" fill="#3a3d52"/><rect x="6" y="4" width="3" height="5" fill="#8a8aa0"/>',
    ["floor", "shelf"],
  ],
  horse: [
    "Cheval à bascule",
    '<path d="M2 25q14 5 28 0" stroke="#b88a58" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 22l-1-9q-3-6 4-9 4-1 6 2l5 5q4 3 3 9l-2 2-3-4-4 1 1 5z" fill="#d9a06c"/><path d="M12 6q-5 3-3 9" stroke="#8a5a36" stroke-width="2.4" fill="none"/><circle cx="17" cy="8" r="1" fill="#3a2a22"/><path d="M11 6l-1-3 3 1z" fill="#d9a06c"/>',
    ["floor"],
  ],
  nightlight: [
    "Veilleuse",
    '<circle cx="16" cy="13" r="9" fill="#ffe9a8"/><circle cx="16" cy="13" r="12" fill="#ffe9a8" opacity=".3"/><path d="M19 8a5 5 0 1 0 2 8 4 4 0 0 1-2-8z" fill="#f4c24a"/><rect x="11" y="21" width="10" height="4" rx="1.4" fill="#8f7fe0"/><rect x="9" y="25" width="14" height="3" rx="1.4" fill="#6c5cc0"/>',
    ["side", "shelf", "dresser", "desk"],
  ],
  bucket: [
    "Seau",
    '<path d="M7 11h18l-2.4 15q-6.6 2.4-13.2 0z" fill="#e8667a"/><path d="M7 11h18l-.4 3H7.4z" fill="#f08aa0"/><path d="M8 11q8-12 16 0" stroke="#8a8aa0" stroke-width="1.6" fill="none"/>',
    ["sandbox", "floor"],
  ],
  shovel: [
    "Pelle",
    '<rect x="14.4" y="2" width="3.2" height="17" rx="1.4" fill="#b88a58"/><rect x="12" y="1.4" width="8" height="3" rx="1.4" fill="#b88a58"/><path d="M10 19h12l-1 9q-5 2.4-10 0z" fill="#5fa9e0"/><path d="M10 19h12l-.4 3H10.4z" fill="#8fc4f0"/>',
    ["sandbox", "floor"],
  ],
  can: [
    "Arrosoir",
    '<path d="M5 12h16l-1.6 14H6.6z" fill="#5fb08a"/><path d="M21 15l9-7 1.6 2.4-9 7z" fill="#5fb08a"/><path d="M5 14q-4 0-3 5t5 4" stroke="#4a9473" stroke-width="2.4" fill="none"/><path d="M7 12q4-6 12 0" stroke="#4a9473" stroke-width="2.2" fill="none"/><circle cx="31" cy="8.4" r="1.6" fill="#8fd0f0"/>',
    ["flowerbed", "floor", "ptable"],
  ],
  flowerpot: [
    "Pot de fleurs",
    '<path d="M9 18h14l-2 10q-5 1.6-10 0z" fill="#d98c63"/><rect x="8" y="16.5" width="16" height="3.4" rx="1.2" fill="#e9a37b"/><path d="M16 17V8M16 12q-5-1-5-5M16 10q5 0 5-5" stroke="#4fa266" stroke-width="1.8" fill="none"/><circle cx="11" cy="6" r="3.2" fill="#f08aa8"/><circle cx="21" cy="4.6" r="3.2" fill="#f4c24a"/><circle cx="16" cy="6.4" r="3" fill="#f2f2f6"/>',
    ["ptable", "flowerbed", "floor", "table", "shelf"],
  ],
  bike: [
    "Vélo",
    '<circle cx="7" cy="22" r="6" fill="none" stroke="#3a3d52" stroke-width="2"/><circle cx="25" cy="22" r="6" fill="none" stroke="#3a3d52" stroke-width="2"/><path d="M7 22l6-11h8l4 11M13 11l5 11H7M21 11l-1-4h4" stroke="#e8667a" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="11" y="9" width="6" height="2.4" rx="1" fill="#3a3d52"/>',
    ["shed", "floor"],
  ],
  chair: [
    "Chaise de jardin",
    '<path d="M9 4q-2 0-1 6l1 9" stroke="#e9e3d0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M9 11h14v4H9z" fill="#f4efe0"/><path d="M9 4h14v7H9z" fill="#5fa9e0"/><path d="M9 15h14l1 13M9 15l-2 13M23 15v13" stroke="#e9e3d0" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    ["floor"],
  ],
  tree: [
    "Sapin",
    '<path d="M16 2l9 11h-4l7 9h-6l5 6H5l5-6H4l7-9H7z" fill="#3f9a62"/><path d="M16 2l9 11h-4l7 9h-6l5 6H16z" fill="#35875a"/><rect x="14" y="27" width="4" height="4" fill="#8a5a36"/><circle cx="12" cy="14" r="1.6" fill="#e8667a"/><circle cx="20" cy="19" r="1.6" fill="#f4c24a"/><circle cx="11" cy="22" r="1.6" fill="#5fa9e0"/><path d="M16 1l1 2.4 2.6.2-2 1.7.7 2.5-2.3-1.4-2.3 1.4.7-2.5-2-1.7 2.6-.2z" fill="#ffd978"/>',
    ["floor"],
  ],
  gift: [
    "Cadeau",
    '<rect x="4" y="12" width="24" height="16" rx="2" fill="#e8667a"/><rect x="4" y="12" width="24" height="5" rx="1.6" fill="#f08aa0"/><rect x="14" y="12" width="4" height="16" fill="#ffd978"/><path d="M16 12q-7-9-9-4t9 4zM16 12q7-9 9-4t-9 4z" fill="#ffd978"/>',
    ["floor"],
  ],
  gift2: [
    "Cadeau",
    '<rect x="5" y="14" width="22" height="14" rx="2" fill="#5fa9e0"/><rect x="5" y="14" width="22" height="4.4" rx="1.6" fill="#8fc4f0"/><rect x="14.4" y="14" width="3.2" height="14" fill="#fff"/><path d="M16 14q-6-8-8-4t8 4zM16 14q6-8 8-4t-8 4z" fill="#fff"/>',
    ["floor"],
  ],
  garland: [
    "Guirlande",
    '<path d="M2 8q7 12 14 4t14-4" stroke="#3f9a62" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="7" cy="14" r="2" fill="#e8667a"/><circle cx="16" cy="12.6" r="2" fill="#ffd978"/><circle cx="25" cy="10" r="2" fill="#5fa9e0"/><circle cx="11" cy="16" r="1.4" fill="#ffd978"/><circle cx="21" cy="14" r="1.4" fill="#e8667a"/>',
    ["wall"],
  ],
  stocking: [
    "Chaussette",
    '<path d="M9 3h12v14l7 7q2 5-3 5-4 0-6-4l-10-7z" fill="#e8667a"/><rect x="8" y="2" width="14" height="6" rx="2" fill="#fff"/><path d="M22 24q3 3 5 1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    ["wall"],
  ],
  globe: [
    "Boule à neige",
    '<circle cx="16" cy="13" r="10.5" fill="#cfe9fa" stroke="#9fc8e0" stroke-width="1.2"/><path d="M8 19q8-5 16 0v3H8z" fill="#fff"/><path d="M16 9l4 6h-8z" fill="#3f9a62"/><circle cx="11" cy="9" r="1" fill="#fff"/><circle cx="21" cy="12" r="1" fill="#fff"/><rect x="8" y="22" width="16" height="7" rx="2.4" fill="#8f6a46"/>',
    ["desk", "side", "shelf", "sink", "counter", "table", "coffee", "tv", "dresser", "ptable"],
  ],
  candle: [
    "Bougie",
    '<rect x="11" y="11" width="10" height="16" rx="2" fill="#f4efe0"/><rect x="11" y="11" width="10" height="4" rx="2" fill="#fff"/><path d="M16 10V7" stroke="#6a5a4a" stroke-width="1.2"/><path d="M16 1q4 4 0 7-4-3 0-7z" fill="#f4a24a"/><path d="M16 3.6q2 2.4 0 4-2-1.6 0-4z" fill="#ffe9a8"/><ellipse cx="16" cy="28" rx="8" ry="2" fill="#c9774f"/>',
    ["desk", "side", "shelf", "sink", "counter", "table", "coffee", "tv", "dresser", "ptable"],
  ],
  cocoa: [
    "Chocolat chaud",
    '<path d="M6 10h16v11q0 6-8 6t-8-6z" fill="#e8667a"/><path d="M22 13q7 0 6 5t-6 3" stroke="#e8667a" stroke-width="3" fill="none"/><ellipse cx="14" cy="10" rx="8" ry="2.4" fill="#fff3dc"/><ellipse cx="14" cy="10.4" rx="6.4" ry="1.7" fill="#6a3a22"/><circle cx="11" cy="9" r="2" fill="#fff"/><circle cx="16" cy="8.4" r="2" fill="#fff"/><path d="M10 6q-2-3 1-4M16 5q-2-3 1-4" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>',
    ["desk", "side", "shelf", "sink", "counter", "table", "coffee", "tv", "dresser", "ptable"],
  ],
  wreath: [
    "Couronne",
    '<circle cx="16" cy="16" r="11" fill="none" stroke="#3f9a62" stroke-width="6"/><circle cx="16" cy="16" r="11" fill="none" stroke="#35875a" stroke-width="2" stroke-dasharray="3 3"/><circle cx="9" cy="10" r="1.8" fill="#e8667a"/><circle cx="23" cy="12" r="1.8" fill="#e8667a"/><circle cx="18" cy="26" r="1.8" fill="#e8667a"/><path d="M16 27l-4 4 4-1 4 1z" fill="#e8667a"/>',
    ["wall"],
  ],
  cshirt: [
    "Chemise sur cintre",
    '<path d="M16 2.6a2.3 2.3 0 1 1 2.3 2.3L16 6.6 4 14h24L16 6.6" fill="none" stroke="#9aa0ad" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 13l-5 4 2.5 3.5L9 19v10h14V19l2.5 1.5L28 17l-5-4-2.4 1.6q-2.6 1.6-5.2 0z" fill="#4f86d9"/><path d="M13 14.6l3 3 3-3" fill="#8fb4ee"/><path d="M16 17.6V29" stroke="#3a69b8" stroke-width=".9"/>',
    ["wardrobe"],
  ],
  dress: [
    "Robe sur cintre",
    '<path d="M16 2.6a2.3 2.3 0 1 1 2.3 2.3L16 6.6 6 13h20L16 6.6" fill="none" stroke="#9aa0ad" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 12h8l1.6 6L27 30H5l5.4-12z" fill="#d9689a"/><path d="M10.4 18q5.6 2.6 11.2 0" stroke="#b34b7e" stroke-width="1.4" fill="none"/><path d="M12 12h8v2.4h-8z" fill="#ec8db6"/>',
    ["wardrobe"],
  ],
  sweater: [
    "Chandail",
    '<path d="M10 5l-7 6.4 2.6 5.4 3.2-1.6V27h14.4V15.2l3.2 1.6 2.6-5.4L22 5q-3 3.4-6 3.4T10 5z" fill="#e8a24a"/><rect x="8.8" y="24" width="14.4" height="3.2" fill="#cf8a34"/><path d="M12 5q4 5 8 0" fill="none" stroke="#cf8a34" stroke-width="1.6"/><path d="M10 14v8M16 12v10M22 14v8" stroke="#f3c07e" stroke-width="1" opacity=".7"/>',
    ["wardrobe"],
  ],
  socks: [
    "Bas",
    '<path d="M4 3h9v15l5 5q2.4 4.6-2.4 5.4-4 .2-6.4-3.4L4 18z" fill="#8fc4f0"/><rect x="4" y="3" width="9" height="4" fill="#fff"/><path d="M19 7h8v10l3.4 3.6q2 4.4-2.4 5-3.6 0-5.6-3L19 17z" fill="#e8667a"/><rect x="19" y="7" width="8" height="3.6" fill="#fff"/>',
    ["wardrobe"],
  ],
  cutlery: [
    "Ustensiles",
    '<path d="M8 3v9q0 3 2.2 3.6V29h2.6V15.6Q15 15 15 12V3h-1.6v8h-1.2V3h-1.6v8H9.4V3z" fill="#b9c3d2"/><path d="M19 3q4 1 4 9v4h-2V29h-2.6z" fill="#cdd5e1"/><path d="M26.5 3q3 2 2.6 8-.4 3-2.2 3.6V29h-2.6V14.6q-1.8-.6-2.1-3.6-.3-6 2.6-8z" fill="#aab4c4" opacity=".0"/><rect x="10" y="20" width="2.6" height="9" rx="1.2" fill="#8a6a4a"/><rect x="19" y="20" width="2.6" height="9" rx="1.2" fill="#8a6a4a"/>',
    ["kdrawer"],
  ],
  spatula: [
    "Spatule",
    '<rect x="10" y="3" width="12" height="12" rx="3" fill="#e2833f"/><path d="M13 6v6M16 6v6M19 6v6" stroke="#b9612a" stroke-width="1.4" stroke-linecap="round"/><rect x="14.5" y="14" width="3" height="15" rx="1.5" fill="#6b4a35"/>',
    ["kdrawer", "counter"],
  ],
};
((DIT.towel2 = DIT.towel2 || null),
  delete DIT.towel2,
  ["shirt", "cshirt", "dress"].forEach((e) => {
    DIT[e][2] = ["wardrobe"];
  }),
  (DIT.sweater[2] = ["wardrobe", "drawer"]),
  (DIT.socks[2] = ["drawer", "wardrobe"]),
  (DIT.pot[2] = ["stove", "cab"]),
  (DIT.pan[2] = ["stove", "cab"]),
  (DIT.plate[2] = ["table", "counter", "cab"]));
const dSpr = (e, t) =>
  `<svg viewBox="0 0 32 32" width="${t}" height="${t}" aria-hidden="true">${DIT[e][1]}</svg>`;
const dWood = "#c58a54";
const dDark = "#8a5a36";
const dWhite = "#f1f2f7";
const dWinR = (e, t, a, s, n, o = "#a9d6f2") => {
  (e.pg(e.qR(t - 0.12, a + 0.12, s - 0.12, n + 0.12), "#f4f1ea", "#cfc8b8"), e.pg(e.qR(t, a, s, n), o));
  const i = (t + a) / 2,
    r = (s + n) / 2;
  (e.ln(e.P(i, 0, s), e.P(i, 0, n), "#f4f1ea", 1.6),
    e.ln(e.P(t, 0, r), e.P(a, 0, r), "#f4f1ea", 1.6),
    e.pg(
      [e.P(t, 0, s), e.P(t + 0.45 * (a - t), 0, s), e.P(t + 0.2 * (a - t), 0, n), e.P(t, 0, n)],
      "#fff",
      null,
    ),
    (e.s = e.s.replace(/(<polygon [^>]*fill="#fff"\/>)$/, '<g opacity=".35">$1</g>')));
};
const dWinL = (e, t, a, s, n, o = "#a9d6f2") => {
  (e.pg(e.qL(t - 0.12, a + 0.12, s - 0.12, n + 0.12), "#f4f1ea", "#cfc8b8"), e.pg(e.qL(t, a, s, n), o));
  const i = (t + a) / 2,
    r = (s + n) / 2;
  (e.ln(e.P(0, i, s), e.P(0, i, n), "#f4f1ea", 1.6), e.ln(e.P(0, t, r), e.P(0, a, r), "#f4f1ea", 1.6));
};
const dDoorR = (e, t, a, s, n) => {
  (e.pg(e.qR(t - 0.1, a + 0.1, 0, s + 0.1), dSh(n, 0.7)), e.pg(e.qR(t, a, 0, s), n, dSh(n, 0.7)));
  const o = e.P(a - 0.25, 0, 0.48 * s);
  e.s += `<circle cx="${o[0].toFixed(1)}" cy="${o[1].toFixed(1)}" r="2.2" fill="#e8d9a8"/>`;
};
const dRug = (e, t, a, s, n, o) => {
  (e.pg([e.P(t, a), e.P(t + s, a), e.P(t + s, a + n), e.P(t, a + n)], o, dSh(o, 0.8), 1),
    e.pg(
      [
        e.P(t + 0.25, a + 0.25),
        e.P(t + s - 0.25, a + 0.25),
        e.P(t + s - 0.25, a + n - 0.25),
        e.P(t + 0.25, a + n - 0.25),
      ],
      dSh(o, 1.12),
    ));
};
const dBed = (e, t, a, s, n, o, i = "#a9744a", r = "#f3f0fa") => {
  e.box(t, a - 0.1, 0, s, 0.3, 1.9, i);
  const l = e.box(t, a, 0, s, n, 0.6, i),
    c = e.box(t + 0.1, a + 0.2, 0.6, s - 0.2, n - 0.3, 0.45, r, { t: dSh(r, 1.04) }),
    d = e.box(t + 0.06, a + 0.4 * n, 1.05, s - 0.12, 0.6 * n - 0.08, 0.16, o, { t: dSh(o, 1.1) });
  e.zone("bed", c.top, dHull([...l.hull, ...c.hull, ...d.hull]));
};
const dDesk = (e, t, a, s, n, o = dWood) => {
  (e.box(t + 0.05, a, 0, 0.22, n, 2, dSh(o, 0.8)), e.box(t + s - 0.27, a, 0, 0.22, n, 2, dSh(o, 0.8)));
  const i = e.box(t, a, 2, s, n, 0.24, o);
  e.zone(
    "desk",
    i.top,
    dHull([
      ...i.hull,
      ...e.box(t, a, 0, 0.01, 0.01, 0.01, o, { noL: 1, noR: 1 }).hull,
      e.P(t + 0.05, a + n, 0),
      e.P(t + s - 0.05, a + n, 0),
    ]),
  );
};
const dChairOf = (e, t, a, s = "#6f8fd8") => {
  (e.box(t + 0.35, a + 0.35, 0, 0.2, 0.2, 0.8, "#555a6a"),
    e.box(t, a, 0.8, 1, 1, 0.25, s),
    e.box(t, a, 1.05, 1, 0.2, 0.9, dSh(s, 0.9)));
};
const dStore = (e, t, a, s, n, o, i, r) => {
  const l = "R" !== o,
    c = l ? 0 : t + s,
    d = l ? a + n : 0,
    f = l ? t : a;
  e.st.push({
    at: e.s.length,
    c: i,
    fp: (t, a, s = 0, n = 0) => (l ? e.P(t + n, d + s, a) : e.P(c + s, t + n, a)),
    parts: r.map((e) => Object.assign({}, e, { u0: f + e.a * (l ? s : n), u1: f + e.b * (l ? s : n) })),
  });
};
const dWard = (e, t, a, s, n, o, i, r = "R") => {
  const l = e.box(t, a, 0, s, n, o, i),
    c = "R" === r ? l.R : l.L,
    d = c[0],
    f = c[1],
    u = c[2],
    h = c[3],
    p = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
  e.ln(p(d, f, 0.5), p(h, u, 0.5), dSh(i, 0.55), 1.2);
  const m = p(p(d, f, 0.44), p(h, u, 0.44), 0.5),
    b = p(p(d, f, 0.56), p(h, u, 0.56), 0.5);
  ((e.s += `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="1.3" fill="#e8d9a8"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="1.3" fill="#e8d9a8"/>`),
    dStore(
      e,
      t,
      a,
      s,
      n,
      r,
      i,
      ("R" === r ? n : s) >= 1.4
        ? [
            { t: "door", k: "wardrobe", a: 0.03, b: 0.5, z0: 0.15, z1: o - 0.2, hg: "l", cap: 3 },
            { t: "door", k: "wardrobe", a: 0.5, b: 0.97, z0: 0.15, z1: o - 0.2, hg: "r", cap: 3 },
          ]
        : [{ t: "door", k: "wardrobe", a: 0.04, b: 0.96, z0: 0.15, z1: o - 0.2, hg: "l", cap: 3 }],
    ));
};
const dShelf = (e, t, a, s, n, o, i = dWood, r = "R") => {
  const l = e.box(t, a, 0, s, n, o, i, { t: dSh(i, 1.12) }),
    c = "R" === r ? l.R : l.L,
    d = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
  for (let t = 1; t < 4; t++) {
    const a = t / 4;
    e.ln(d(c[0], c[3], a), d(c[1], c[2], a), dSh(i, 0.55), 1.6);
  }
  e.zone(
    "shelf",
    c.map((e) => [e[0], e[1]]),
    l.hull,
    "b",
  );
};
const dSide = (e, t, a, s, n, o = 1.25, i = dWood) => {
  const r = e.box(t, a, 0, s, n, o, i);
  e.zone("side", r.top, r.hull);
};
const dDresser = (e, t, a, s, n, o = 1.7, i = dWood, r = "L") => {
  const l = e.box(t, a, 0, s, n, o, i),
    c = "R" === r ? l.R : l.L,
    d = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
  for (let t = 1; t < 3; t++) {
    const a = t / 3;
    e.ln(d(c[0], c[3], a), d(c[1], c[2], a), dSh(i, 0.55), 1.2);
  }
  (e.zone("dresser", l.top, l.hull),
    dStore(
      e,
      t,
      a,
      s,
      n,
      r,
      i,
      [0, 1, 2].map((e) => ({
        t: "drawer",
        k: "drawer",
        a: 0.04,
        b: 0.96,
        z0: (e * o) / 3 + 0.06,
        z1: ((e + 1) * o) / 3 - 0.06,
        cap: 2,
      })),
    ));
};
const dTable = (e, t, a, s, n, o, i = dWood, r = "table") => {
  [
    [0, 0],
    [s - 0.22, 0],
    [0, n - 0.22],
    [s - 0.22, n - 0.22],
  ].forEach(([s, n]) => e.box(t + s, a + n, 0, 0.22, 0.22, o, dSh(i, 0.8)));
  const l = e.box(t, a, o, s, n, 0.22, i);
  e.zone(r, l.top, l.hull);
};
const dSofa = (e, t, a, s, n, o, i = !0) => {
  (e.box(t, a, 0, 0.5, n, 1.7, o), e.box(t + 0.5, a, 0, s - 0.5, 0.4, 1.3, dSh(o, 0.95)));
  const r = e.box(t + 0.5, a + 0.4, 0, s - 0.5, n - 0.8, 0.9, dSh(o, 1.05));
  e.box(t + 0.5, a + n - 0.4, 0, s - 0.5, 0.4, 1.3, dSh(o, 0.9));
  const l = [
    e.P(t + 0.5, a + 0.4, 0.9),
    e.P(t + s, a + 0.4, 0.9),
    e.P(t + s, a + n - 0.4, 0.9),
    e.P(t + 0.5, a + n - 0.4, 0.9),
  ];
  e.zone("sofa", l, dHull([...r.hull, e.P(t, a + n, 1.7), e.P(t, a, 1.7)]));
};
const dTV = (e, t, a, s, n, o = 1.1, i = "#5b4636") => {
  const r = e.box(t, a, 0, s, n, o, i);
  e.zone("tv", r.top, r.hull);
};
const dCounter = (e, t, a, s, n, o = 1.9, i = "#e8e4da", r = "counter", l = "#7a8896") => {
  const c = e.box(t, a, 0, s, n, o, l, { t: i });
  (e.box(t - 0.03, a - 0.03, o, s + 0.06, n + 0.06, 0.18, i),
    e.box(t, a, o + 0.18, 0.001, 0.001, 0.001, i, { noL: 1, noR: 1 }));
  const d = [
    e.P(t, a, o + 0.18),
    e.P(t + s, a, o + 0.18),
    e.P(t + s, a + n, o + 0.18),
    e.P(t, a + n, o + 0.18),
  ];
  return (
    e.zone(r, d, c.hull),
    "counter" === r &&
      dStore(e, t, a, s, n, "L", l, [
        { t: "drawer", k: "kdrawer", a: 0.04, b: 0.96, z0: o - 0.5, z1: o - 0.06, cap: 2 },
        ...(s >= 1.7
          ? [
              { t: "door", k: "cab", a: 0.04, b: 0.5, z0: 0.1, z1: o - 0.6, hg: "l", cap: 2 },
              { t: "door", k: "cab", a: 0.5, b: 0.96, z0: 0.1, z1: o - 0.6, hg: "r", cap: 2 },
            ]
          : [{ t: "door", k: "cab", a: 0.04, b: 0.96, z0: 0.1, z1: o - 0.6, hg: "l", cap: 2 }]),
      ]),
    d
  );
};
const dStove = (e, t, a, s, n, o = 1.9) => {
  const i = e.box(t, a, 0, s, n, o, "#4a4f5c", { t: "#2e323c" }),
    r = [e.P(t, a, o), e.P(t + s, a, o), e.P(t + s, a + n, o), e.P(t, a + n, o)];
  [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ].forEach(([i, r]) => {
    const l = e.P(t + s * i, a + n * r, o);
    e.s += `<ellipse cx="${l[0].toFixed(1)}" cy="${l[1].toFixed(1)}" rx="6" ry="3" fill="#1a1c22" stroke="#555b6c" stroke-width=".8"/>`;
  });
  const l = i.L,
    c = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
  (e.pg(
    [
      c(c(l[0], l[3], 0.2), c(l[1], l[2], 0.2), 0.15),
      c(c(l[0], l[3], 0.2), c(l[1], l[2], 0.2), 0.85),
      c(c(l[0], l[3], 0.7), c(l[1], l[2], 0.7), 0.85),
      c(c(l[0], l[3], 0.7), c(l[1], l[2], 0.7), 0.15),
    ],
    "#6b7385",
    "#2e323c",
  ),
    e.zone("stove", r, i.hull));
};
const dFridge = (e, t, a, s, n, o = 4.4) => {
  const i = e.box(t, a, 0, s, n, o, "#dfe6ee"),
    r = i.L,
    l = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
  (e.ln(l(r[3], r[2], 0) && l(r[0], r[3], 0.62), l(r[1], r[2], 0.62), "#9aa6b6", 1.2),
    e.pg(
      [
        l(l(r[0], r[3], 0.3), l(r[1], r[2], 0.3), 0.1),
        l(l(r[0], r[3], 0.3), l(r[1], r[2], 0.3), 0.14),
        l(l(r[0], r[3], 0.55), l(r[1], r[2], 0.55), 0.14),
        l(l(r[0], r[3], 0.55), l(r[1], r[2], 0.55), 0.1),
      ],
      "#9aa6b6",
    ),
    e.zone(
      "fridge",
      r.map((e) => [e[0], e[1]]),
      i.hull,
      "c",
    ));
};
const dTub = (e, t, a, s, n, o = "#f4f6fa") => {
  const i = e.box(t, a, 0, s, n, 1.3, o),
    r = [
      e.P(t + 0.22, a + 0.22, 1.3),
      e.P(t + s - 0.22, a + 0.22, 1.3),
      e.P(t + s - 0.22, a + n - 0.22, 1.3),
      e.P(t + 0.22, a + n - 0.22, 1.3),
    ];
  (e.pg(r, "#b9d9ec", dSh(o, 0.7)),
    e.pg(
      [
        e.P(t + 0.3, a + 0.3, 1.3),
        e.P(t + s - 0.3, a + 0.3, 1.3),
        e.P(t + s - 0.3, a + 0.55 * n, 1.3),
        e.P(t + 0.3, a + 0.55 * n, 1.3),
      ],
      "#cfe8f6",
    ));
  const l = e.P(t + s - 0.4, a + 0.1, 1.3);
  ((e.s += `<rect x="${(l[0] - 2).toFixed(1)}" y="${(l[1] - 9).toFixed(1)}" width="4" height="9" rx="1.5" fill="#aab4c4"/><rect x="${(l[0] - 6).toFixed(1)}" y="${(l[1] - 11).toFixed(1)}" width="12" height="3" rx="1.5" fill="#aab4c4"/>`),
    e.zone("tub", r, i.hull));
};
const dToilet = (e, t, a, s = "#f6f8fb") => {
  e.box(t, a + 0.15, 0, 0.7, 1.3, 1.9, s);
  const n = e.box(t + 0.7, a, 0, 1, 1.6, 0.9, s),
    o = [
      e.P(t + 0.82, a + 0.12, 0.9),
      e.P(t + 1.58, a + 0.12, 0.9),
      e.P(t + 1.58, a + 1.48, 0.9),
      e.P(t + 0.82, a + 1.48, 0.9),
    ];
  e.pg(o, "#dfe6ee", dSh(s, 0.7));
  const i = e.P(t + 1.2, a + 0.8, 0.9);
  e.s += `<ellipse cx="${i[0].toFixed(1)}" cy="${i[1].toFixed(1)}" rx="9" ry="5" fill="#c9d4e0"/>`;
  const r = [
    e.P(t, a + 0.15, 1.9),
    e.P(t + 0.7, a + 0.15, 1.9),
    e.P(t + 0.7, a + 1.45, 1.9),
    e.P(t, a + 1.45, 1.9),
  ];
  e.zone("toilet", r, dHull([...n.hull, ...r]));
};
const dVanity = (e, t, a, s, n, o = "#9a7050", i = "#f1f2f7") => {
  const r = e.box(t, a, 0, s, n, 1.9, o, { t: i }),
    l = [e.P(t, a, 1.9), e.P(t + s, a, 1.9), e.P(t + s, a + n, 1.9), e.P(t, a + n, 1.9)],
    c = e.P(t + s / 2, a + n / 2, 1.9);
  ((e.s += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="10" ry="5" fill="#cfd9e4" stroke="#aab4c4" stroke-width=".8"/>`),
    e.zone("sink", l, r.hull));
};
const dRail = (e, t, a, s) => {
  (e.ln(e.P(0.08, t, s), e.P(0.08, a, s), "#aab4c4", 2.2),
    e.zone("rail", e.qL(t - 0.1, a + 0.1, s - 1.2, s + 0.3), null, "c"));
};
const dRailR = (e, t, a, s) => {
  (e.ln(e.P(t, 0.08, s), e.P(a, 0.08, s), "#aab4c4", 2.2),
    e.zone("rail", e.qR(t - 0.1, a + 0.1, s - 1.2, s + 0.3), null, "c"));
};
const dUpper = (e, t, a, s = "#e8e4da") => {
  const n = e.box(t, 0, 3.2, a - t, 0.8, 1.4, s).L,
    o = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a],
    i = Math.max(1, Math.round((a - t) / 1.3));
  for (let t = 1; t < i; t++) e.ln(o(n[0], n[1], t / i), o(n[3], n[2], t / i), dSh(s, 0.6), 1);
};
const dCrib = (e, t, a, s, n) => {
  e.box(t, a - 0.1, 0, s, 0.25, 1.6, "#f4efe6");
  const o = e.box(t, a, 0, s, n, 0.6, "#f4efe6"),
    i = e.box(t + 0.1, a + 0.2, 0.6, s - 0.2, n - 0.3, 0.4, "#dfeaf6"),
    r = e.box(t + 0.06, a + 0.45 * n, 0.98, s - 0.12, 0.55 * n - 0.08, 0.14, "#a9d6c8", { t: "#bfe6da" });
  for (let o = 0; o <= 10; o++) {
    const i = a + 0.15 + (o * (n - 0.3)) / 10;
    e.ln(e.P(t + s, i, 0.6), e.P(t + s, i, 1.4), "#e6dccb", 1.4);
  }
  for (let o = 0; o <= 5; o++) {
    const i = t + 0.1 + (o * (s - 0.2)) / 5;
    e.ln(e.P(i, a + n, 0.6), e.P(i, a + n, 1.4), "#e6dccb", 1.4);
  }
  (e.ln(e.P(t + s, a, 1.4), e.P(t + s, a + n, 1.4), "#f4efe6", 2.6),
    e.ln(e.P(t, a + n, 1.4), e.P(t + s, a + n, 1.4), "#f4efe6", 2.6),
    e.box(t, a + n - 0.12, 0, s, 0.12, 0.02, "#f4efe6", { noL: 1, noR: 1 }),
    e.zone("bed", i.top, dHull([...o.hull, ...i.hull, ...r.hull, e.P(t, a + n, 1.4), e.P(t + s, a, 1.4)])));
};
const dChest = (e, t, a, s, n, o = "#5fa9e0") => {
  const i = e.box(t, a, 0, s, n, 0.9, o);
  e.zone("shelf", i.top, i.hull);
};
const dBath = (e) => (t) => {
  (dWinR(t, 3.3, 5.5, 2.3, 4.5),
    dVanity(t, 0, 0.3, 1.6, 2.2, e.cab),
    dTub(t, 2.2, 0, 4.6, 2.2),
    dRailAt(t),
    dToilet(t, 0, 3.6));
};
const dRailAt = (e) => dRail(e, 3.4, 5.2, 3);
const DRM = [
  {
    h: "Condo",
    n: "La chambre",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#c9d3f0", "#b7c3ea", "#d8b58a"],
    b: (e) => {
      (dWinR(e, 3, 4.8, 2.3, 4.4),
        dRug(e, 3.1, 2.8, 2.8, 2.6, "#b9a6e0"),
        dSide(e, 0, 0.1, 0.9, 0.9),
        dBed(e, 0, 1.2, 2.6, 4.2, "#8f7fe0"),
        dDesk(e, 3, 0, 2.2, 1.3),
        dChairOf(e, 3.7, 1.7),
        dWard(e, 5.4, 0, 1.6, 1.3, 4.2, "#d8c9ae", "L"),
        dShelf(e, 0, 5.7, 1.1, 1.3, 3.4, dWood, "R"));
    },
    items: ["teddy", "pillow", "computer", "lamp", "books", "shirt", "poster", "clock"],
  },
  {
    h: "Condo",
    n: "La salle de bain",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#cfe6ee", "#bcd9e4", "#e6eef2", "#cfdde4"],
    b: dBath({ cab: "#a9825a" }),
    items: ["toothbrush", "soap", "towel", "shampoo", "paper", "duck", "mirror", "bathmat"],
  },
  {
    h: "Condo",
    n: "La cuisine",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#efe6d2", "#e2d8c2", "#b98a5a"],
    b: (e) => {
      (dWinL(e, 2.3, 4.5, 2, 4.3),
        dUpper(e, 0.4, 3.3),
        dUpper(e, 3.3, 5.2),
        dRug(e, 1.6, 3, 3.6, 3.2, "#e9c9b0"),
        dCounter(e, 0.4, 0, 1.5, 1.3),
        dStove(e, 1.9, 0, 1.4, 1.3),
        dCounter(e, 3.3, 0, 1.9, 1.3),
        dFridge(e, 5.4, 0, 1.4, 1.3),
        dChairOf(e, 1.3, 3.6, "#e8946c"),
        dTable(e, 2.5, 3.3, 2, 1.8, 1.7),
        dChairOf(e, 4.9, 3.6, "#e8946c"));
    },
    items: ["pot", "kettle", "toaster", "mug", "fruit", "plate", "magnet", "plant", "cutlery"],
  },
  {
    h: "Condo",
    n: "Le salon",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#e8d9c4", "#dccbb2", "#b08e6a"],
    b: (e) => {
      (dWinR(e, 2.9, 4.9, 2.4, 4.4),
        dRug(e, 2.4, 2, 3.6, 3.4, "#8fb0c9"),
        dSide(e, 0, 0.2, 1, 1),
        dSofa(e, 0, 1.8, 2.1, 3.8, "#6f86a8"),
        dTV(e, 2.4, 0, 2.8, 1.2),
        dShelf(e, 5.6, 0, 1.4, 1, 3.4, dWood, "L"),
        dTable(e, 3.3, 2.7, 1.6, 1.7, 0.9, dWood, "coffee"));
    },
    items: ["tv", "gamepad", "remote", "book", "cushion", "plant", "lamp", "frame"],
  },
  {
    h: "Maison",
    n: "La chambre des parents",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#d8e6d8", "#c5d8c8", "#d3ae82"],
    b: (e) => {
      (dWinR(e, 2.8, 4.6, 2.6, 4.5),
        dRug(e, 3.6, 2.8, 3, 3, "#e0bfa0"),
        dSide(e, 0, 0.3, 0.9, 1.1),
        dBed(e, 0, 1.6, 3.2, 4.2, "#7fb8c9", "#8a5a36"),
        dDresser(e, 2.6, 0, 2.2, 1.1),
        dWard(e, 5.3, 0, 1.7, 1.3, 4.2, "#c8b08c", "L"));
    },
    items: [
      "pillow",
      "quilt",
      "lamp",
      "clock",
      "perfume",
      "jewel",
      "shirt",
      "frame",
      "cshirt",
      "dress",
      "sweater",
      "socks",
    ],
  },
  {
    h: "Maison",
    n: "Ta chambre",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#f6d9e4", "#eecbda", "#e7cfae"],
    b: (e) => {
      (dWinR(e, 5.2, 6.6, 2.4, 4.4),
        dRug(e, 2.6, 2.4, 3.2, 3.2, "#b9d9a0"),
        dSide(e, 0, 0.2, 0.9, 0.9),
        dBed(e, 0, 1.2, 2.2, 3.2, "#7fb8c9", "#f4efe6"),
        dShelf(e, 2.8, 0, 2.4, 0.9, 2.8, "#f1e6d4", "L"),
        dChest(e, 5, 4.8, 1.6, 1.1));
    },
    items: ["teddy", "blocks", "ball", "train", "horse", "book", "nightlight", "duck", "pillow", "poster"],
  },
  {
    h: "Maison",
    n: "La salle de bain",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#e9dff4", "#d9cdeb", "#efe9f6", "#dcd2ea"],
    b: dBath({ cab: "#8b6fb0" }),
    items: [
      "toothbrush",
      "soap",
      "towel",
      "shampoo",
      "paper",
      "duck",
      "bathmat",
      "plant",
      "mirror",
      "perfume",
    ],
  },
  {
    h: "Maison",
    n: "La cuisine",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#f3e4c6", "#e8d6b0", "#c59a68"],
    b: (e) => {
      (dWinL(e, 2.3, 4.5, 2, 4.3),
        dUpper(e, 0.4, 3.3, "#8a6a4a"),
        dUpper(e, 3.3, 5.2, "#8a6a4a"),
        dRug(e, 1.6, 3, 3.6, 3.2, "#d98c63"),
        dCounter(e, 0.4, 0, 1.5, 1.3, 1.9, "#d9cdb6", "counter", "#8a6a4a"),
        dStove(e, 1.9, 0, 1.4, 1.3),
        dCounter(e, 3.3, 0, 1.9, 1.3, 1.9, "#d9cdb6", "counter", "#8a6a4a"),
        dFridge(e, 5.4, 0, 1.4, 1.3),
        dChairOf(e, 1.3, 3.6, "#5fa9a0"),
        dTable(e, 2.5, 3.3, 2, 1.8, 1.7),
        dChairOf(e, 4.9, 3.6, "#5fa9a0"));
    },
    items: [
      "pot",
      "pan",
      "mug",
      "plate",
      "fruit",
      "kettle",
      "magnet",
      "book",
      "toaster",
      "plant",
      "cutlery",
      "spatula",
    ],
  },
  {
    h: "Maison",
    n: "Le salon",
    W: 7,
    D: 7,
    Hh: 5.2,
    c: ["#e4e8f4", "#d4daea", "#a98d6c"],
    b: (e) => {
      (dWinR(e, 2.9, 4.9, 2.4, 4.4),
        dRug(e, 2.4, 2, 3.6, 3.4, "#e0a99a"),
        dSide(e, 0, 0.2, 1, 1),
        dSofa(e, 0, 1.8, 2.1, 3.8, "#c97b6a"),
        dTV(e, 2.4, 0, 2.8, 1.2),
        dShelf(e, 5.6, 0, 1.4, 1, 3.4, dWood, "L"),
        dTable(e, 3.3, 2.7, 1.6, 1.7, 0.9, dWood, "coffee"));
    },
    items: ["tv", "remote", "cushion", "blanket", "vase", "book", "plant", "frame", "gamepad", "lamp"],
  },
  {
    h: "Maison",
    n: "La cour",
    W: 7,
    D: 7,
    Hh: 2.2,
    yard: 1,
    c: ["#d9c8a6", "#cdbb98", "#8fcf8a"],
    b: (e) => {
      for (let t = 0.25; t < 7; t += 0.5)
        (e.ln(e.P(0, t, 0.05), e.P(0, t, 2), "#b9a782", 1.1),
          e.ln(e.P(t, 0, 0.05), e.P(t, 0, 2), "#b9a782", 1.1));
      dRug(e, 1, 3, 3.2, 3.4, "#cfc4ae");
      const t = e.box(0.5, 0.5, 0, 3, 1.1, 0.5, "#6b4a35", { t: "#5a3d2c" }),
        a = [e.P(0.7, 0.7, 0.5), e.P(3.3, 0.7, 0.5), e.P(3.3, 1.4, 0.5), e.P(0.7, 1.4, 0.5)];
      (e.pg(a, "#4a3426"),
        [
          [1, 1],
          [1.6, 1.1],
          [2.2, 0.95],
          [2.8, 1.15],
        ].forEach(([t, a], s) => {
          const n = e.P(t, a, 0.5);
          e.s += `<circle cx="${n[0].toFixed(1)}" cy="${(n[1] - 4).toFixed(1)}" r="3" fill="${["#f08aa8", "#f4c24a", "#fff", "#a98fe0"][s]}"/>`;
        }),
        e.zone("flowerbed", a, t.hull));
      const s = e.box(5, 0.4, 0, 1.8, 1.7, 2.4, "#b98a5a");
      (e.pg(
        [e.P(4.9, 0.3, 2.4), e.P(6.9, 0.3, 2.4), e.P(6.9, 2.2, 2.4), e.P(4.9, 2.2, 2.4)].map((e) => e),
        "#8a4a3a",
        "#6a3a2a",
      ),
        e.zone("shed", s.L, dHull([...s.hull]), "c"),
        dTable(e, 1.4, 3.5, 1.6, 1.4, 1.5, "#b98a5a", "ptable"));
      const n = e.box(4.4, 4.2, 0, 2.2, 2.2, 0.55, "#c9a36a"),
        o = [e.P(4.55, 4.35, 0.55), e.P(6.45, 4.35, 0.55), e.P(6.45, 6.25, 0.55), e.P(4.55, 6.25, 0.55)];
      (e.pg(o, "#f0d9a0"), e.zone("sandbox", o, n.hull));
    },
    items: ["ball", "bucket", "shovel", "can", "flowerpot", "bike", "chair", "book", "train", "blocks"],
  },
];
const dPool = ["tree", "gift", "gift2", "garland", "stocking", "wreath", "globe", "candle", "cocoa"];
const DXI = DRM.map((e, t) => dPool.filter((e, a) => a !== t % 9));
function dScene(e, t) {
  const a = DRM[e],
    s = dNew(a.W, a.D, a.Hh, a.c[0], a.c[1], (a.yard, a.c[2]), a.c[3]);
  return (a.yard, a.b(s), s);
}
G.find((e) => "demenage" === e.id).wl = [
  "La chambre est prête. Le lit attend déjà ses premières nuits.",
  "La salle de bain sent le savon frais. Le canard a trouvé son bain.",
  "La cuisine est rangée. Ça sent presque le café du matin.",
  "Le condo est prêt : quatre pièces, et déjà un chez-soi. Mais le temps passe vite…",
  "La chambre des parents est prête. Un grand lit, une fenêtre, un peu de silence.",
  "Ta chambre est prête. Le toutou veille déjà sur tes premières nuits.",
  "La salle de bain est en place, avec un tapis tout doux pour tes petits pieds.",
  "La cuisine fume déjà de promesses : des repas, des rires, des matins.",
  "Le salon est prêt. On y fera des câlins, des histoires et des siestes.",
  "La cour est prête. Les ballons, le sable et les fleurs t’attendent. La petite maison est complète !",
];
const dStory = {
  0: [
    "Année 1 · Le condo",
    "Tes parents emménagent dans leur tout premier condo : quatre pièces, beaucoup de boîtes et la douce lumière de la fin d’été. Toi, tu n’existes pas encore… mais déjà, cet endroit pense à toi. Range chaque objet là où il va.",
  ],
  4: [
    "Année 3 · La petite maison",
    "Deux ans ont passé, et te voilà : tu viens de naître. Le condo est devenu trop petit pour une famille qui grandit. Tes parents choisissent une petite maison, avec deux chambres, un salon, une cuisine, une salle de bain… et une petite cour. Ta toute première chambre t’attend.",
  ],
};
function dmOv(e, t) {
  const a = $("#dmo");
  a && a.remove();
  const s = document.createElement("div");
  ((s.className = "sfr"),
    (s.id = "dmo"),
    s.setAttribute("role", "dialog"),
    s.setAttribute("aria-modal", "true"),
    (s.innerHTML = `<div class="glass sfc">${e}<button class="btn" data-a="dmx">${t || "Commencer"}</button></div>`),
    app.appendChild(s));
}
function pDemen(e) {
  const t = isX("demenage", lv),
    a = t ? xn("demenage", lv) - 1 : lv,
    s = DRM[a],
    n = t ? DXI[a] : s.items,
    o = dScene(a);
  let i = e && e.p ? e.p.filter((e) => n.includes(e[0])) : [],
    r = null,
    l = 0,
    c = !1,
    d = new Set();
  const f = [];
  o.st.forEach((e, t) => e.parts.forEach((a, s) => f.push(Object.assign({ id: t + "." + s, S: e }, a))));
  const u = new Set(e && e.o ? e.o.filter((e) => f.some((t) => t.id === e)) : []);
  ((i = i.filter((e) => !e[6] || f.some((t) => t.id === e[6]))),
    (snap = () => ({ p: i, o: [...u], b: void 0 !== w ? w : void 0, bo: void 0 !== R ? [...R] : void 0 })));
  const h = (e) => e.map((e) => e[0].toFixed(1) + "," + e[1].toFixed(1)).join(" ");
  f.forEach(
    (e) =>
      (e.g = ((e) => {
        const t = e.S.fp,
          { u0: a, u1: s, z0: n, z1: o } = e,
          i = { front: [t(a, n), t(s, n), t(s, o), t(a, o)] };
        if ("door" === e.t) {
          const r = 0.96 * (s - a),
            l = "l" === e.hg ? -1 : 1,
            c = "l" === e.hg ? a : s,
            d = "l" === e.hg ? 0.34 : 1.15,
            f = l * r * Math.sin(d),
            u = r * Math.cos(d);
          ((i.panel = [t(c, n), t(c, n, u, f), t(c, o, u, f), t(c, o)]),
            (i.zone = i.front),
            (i.slots = [...Array(e.cap)].map((i, r) => t((a + s) / 2, o - ((r + 0.5) * (o - n)) / e.cap))),
            (i.an = "c"));
        } else {
          const r = 0.8,
            l = n + 0.06;
          ((i.floor = [t(a, l), t(s, l), t(s, l, r), t(a, l, r)]),
            (i.fr = [t(a, n, r), t(s, n, r), t(s, o, r), t(a, o, r)]),
            (i.sl = [t(a, n), t(a, n, r), t(a, o, r), t(a, o)]),
            (i.sr = [t(s, n), t(s, n, r), t(s, o, r), t(s, o)]),
            (i.panel = i.fr),
            (i.zone = dHull([...i.floor, ...i.fr])),
            (i.slots = [...Array(e.cap)].map((n, o) => t(a + ((o + 1) * (s - a)) / (e.cap + 1), l, 0.5 * r))),
            (i.an = "b"));
        }
        return i;
      })(e)),
  );
  const p = (e) => i.filter((t) => t[6] === e),
    m = () => {
      const e = $("#dmst");
      if (!e) return;
      let t = "";
      ([...new Set(f.map((e) => e.S))]
        .flatMap((e) => {
          const t = f.filter((t) => t.S === e);
          return [
            ...t.filter((e) => !u.has(e.id)),
            ...t.filter((e) => u.has(e.id)).sort((e, t) => e.z0 - t.z0),
          ];
        })
        .forEach((e) => {
          const a = e.g,
            s = e.S.c,
            n = (e, t, a) => [e[0] + (t[0] - e[0]) * a, e[1] + (t[1] - e[1]) * a];
          if (!u.has(e.id)) {
            if (
              ((t += `<polygon class="dmd" data-c="${e.id}" points="${h(a.front)}" fill="${dSh(s, "door" === e.t ? 0.96 : 0.92)}" stroke="${dSh(s, 0.55)}" stroke-width=".9" stroke-linejoin="round"/>`),
              "door" === e.t)
            ) {
              const o = "l" === e.hg ? n(a.front[1], a.front[2], 0.5) : n(a.front[0], a.front[3], 0.5),
                i = n(
                  o,
                  "l" === e.hg ? n(a.front[0], a.front[3], 0.5) : n(a.front[1], a.front[2], 0.5),
                  0.14,
                );
              t += ((e, t) =>
                `<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="1.4" fill="#e8d9a8" stroke="${dSh(t, 0.5)}" stroke-width=".4"/>`)(
                i,
                s,
              );
            } else {
              const e = n(n(a.front[0], a.front[3], 0.5), n(a.front[1], a.front[2], 0.5), 0.4),
                s = n(n(a.front[0], a.front[3], 0.5), n(a.front[1], a.front[2], 0.5), 0.6);
              t += `<line x1="${e[0].toFixed(1)}" y1="${e[1].toFixed(1)}" x2="${s[0].toFixed(1)}" y2="${s[1].toFixed(1)}" stroke="#e8d9a8" stroke-width="1.8" stroke-linecap="round"/>`;
            }
            return;
          }
          const o = p(e.id)
            .map((t) =>
              y(
                t[0],
                t[1],
                t[2],
                t[3],
                (t[4] ? "pop " : "") + (d.has(t[0]) ? "bad" : ""),
                ((e) => ("door" === e.t && "wardrobe" === e.k ? 20 : 15))(e),
              ),
            )
            .join("");
          if ("door" === e.t) {
            ((t += `<polygon points="${h(a.front)}" fill="#3b2a20" stroke="${dSh(s, 0.5)}" stroke-width=".9"/>`),
              n(a.front[3], a.front[2], 0),
              n(a.front[3], a.front[2], 1));
            const i = n(n(a.front[0], a.front[3], 0.88), n(a.front[1], a.front[2], 0.88), 0),
              r = n(n(a.front[0], a.front[3], 0.88), n(a.front[1], a.front[2], 0.88), 1);
            ((t +=
              "wardrobe" === e.k
                ? `<line x1="${i[0].toFixed(1)}" y1="${i[1].toFixed(1)}" x2="${r[0].toFixed(1)}" y2="${r[1].toFixed(1)}" stroke="#b9c3d2" stroke-width="1.6"/>`
                : `<polygon points="${h([n(a.front[0], a.front[3], 0.5), n(a.front[1], a.front[2], 0.5), n(a.front[1], a.front[2], 0.54), n(a.front[0], a.front[3], 0.54)])}" fill="#6b4c38"/>`),
              (t +=
                o +
                `<polygon class="dmd o" data-c="${e.id}" points="${h(a.panel)}" fill="${dSh(s, 1.05)}" stroke="${dSh(s, 0.55)}" stroke-width=".9" stroke-linejoin="round"/>`));
          } else {
            t +=
              `<polygon points="${h(a.front)}" fill="#2e2018"/><polygon points="${h(a.sl)}" fill="${dSh(s, 0.7)}" stroke="${dSh(s, 0.5)}" stroke-width=".6"/><polygon points="${h(a.floor)}" fill="#5a4030" stroke="${dSh(s, 0.5)}" stroke-width=".6"/>` +
              o +
              `<polygon points="${h(a.sr)}" fill="${dSh(s, 0.8)}" stroke="${dSh(s, 0.5)}" stroke-width=".6"/><polygon class="dmd o" data-c="${e.id}" points="${h(a.fr)}" fill="${dSh(s, 0.95)}" stroke="${dSh(s, 0.55)}" stroke-width=".9" stroke-linejoin="round"/>`;
            const i = n(n(a.fr[0], a.fr[3], 0.5), n(a.fr[1], a.fr[2], 0.5), 0.4),
              r = n(n(a.fr[0], a.fr[3], 0.5), n(a.fr[1], a.fr[2], 0.5), 0.6);
            t += `<line x1="${i[0].toFixed(1)}" y1="${i[1].toFixed(1)}" x2="${r[0].toFixed(1)}" y2="${r[1].toFixed(1)}" stroke="#e8d9a8" stroke-width="1.8" stroke-linecap="round"/>`;
          }
        }),
        (e.innerHTML = t));
    },
    b = (e) => {
      for (const t of f.slice().reverse()) {
        const a = t.g,
          s = u.has(t.id);
        if (s && dIn(e, a.panel)) return { c: t, panel: 1 };
        if (s && dIn(e, a.zone)) return { c: t, inside: 1 };
        if (!s && dIn(e, a.front)) return { c: t, closed: 1 };
      }
      return null;
    },
    g = (e, t) => {
      (t ? u.add(e.id) : u.delete(e.id), sfx(t ? 420 : 330, 0.18), vib(6), m(), v(), sv());
    };
  act.dmx = () => {
    const e = $("#dmo");
    e && e.remove();
  };
  const E = () => n.filter((e) => !i.some((t) => t[0] === e)),
    y = (e, t, a, s, n = "", o = 27) =>
      `<svg class="dmp ${n}" data-id="${e}" x="${(t - o / 2).toFixed(1)}" y="${(a - ("c" === s ? o / 2 : 0.937 * o)).toFixed(1)}" width="${o}" height="${o}" viewBox="0 0 32 32"><title>${DIT[e][0]}</title>${DIT[e][1]}</svg>`,
    v = () => {
      const e = $("#dmr");
      (e && e.classList.toggle("hb", d.size > 0), m());
      const t = $("#dml");
      t &&
        (t.innerHTML = i
          .filter((e) => !e[6])
          .sort((e, t) => e[2] - t[2])
          .map((e) => y(e[0], e[1], e[2], e[3], (e[4] ? "pop" : "") + (d.has(e[0]) ? " bad" : "")))
          .join(""));
    },
    A = o.P,
    S = ((L = 7919 * lv + (t ? 77 : 13)), () => (L = (1103515245 * L + 12345) & 2147483647) / 2147483647),
    x = 1.05,
    M = 0.8;
  var L;
  const T = (e, t) =>
      dHull([
        A(e, t),
        A(e + x, t),
        A(e + x, t + x),
        A(e, t + x),
        A(e, t, M),
        A(e + x, t, M),
        A(e + x, t + x, M),
        A(e, t + x, M),
      ]),
    k = (() => {
      const e = Math.max(1, Math.ceil(n.length / 4)),
        t = o.zs
          .filter((e) => "floor" !== e.k && "wall" !== e.k)
          .map((e) => e.hull)
          .concat(f.map((e) => dHull([...e.g.front, ...(e.g.panel || []), ...(e.g.floor || [])]))),
        a = [];
      for (let e = 0.25; e <= s.W - x - 0.2; e += 0.35)
        for (let t = 0.25; t <= s.D - x - 0.2; t += 0.35) a.push([e, t, e + t + 2.5 * S()]);
      a.sort((e, t) => t[2] - e[2]);
      const i = [];
      for (const s of [0, 1])
        for (const [n, o] of a) {
          if (i.length >= e) break;
          i.some(([e, t]) => Math.abs(e - n) < 1.45 && Math.abs(t - o) < 1.45) ||
            (!s &&
              t.some((e) => {
                return (
                  (t = T(n, o)),
                  (a = e),
                  t.some((e) => dIn(e, a)) || a.some((e) => dIn(e, t)) || dIn(dCen(t), a)
                );
                var t, a;
              })) ||
            i.push([n, o]);
        }
      return i.sort((e, t) => e[0] + e[1] - (t[0] + t[1]));
    })();
  let w = (() => {
    if (e && e.b && e.b.length === k.length && e.b.flat().slice().sort().join() === n.slice().sort().join())
      return e.b.map((e) => e.slice());
    const t = k.map(() => []),
      a = n.slice();
    for (let e = a.length - 1; e > 0; e--) {
      const t = Math.floor(S() * (e + 1));
      [a[e], a[t]] = [a[t], a[e]];
    }
    return (a.forEach((e, a) => t[a % k.length].push(e)), t);
  })();
  const R = new Set(e && e.bo ? e.bo : []),
    C = (e) => w[e].filter((e) => !i.some((t) => t[0] === e)),
    O = () => {
      const e = $("#dmbx");
      if (!e) return;
      let t = "";
      const a = "#c8955a";
      (k.forEach(([e, s], n) => {
        const o = C(n);
        if (!o.length) return;
        const i = [A(e, s, M), A(e + x, s, M), A(e + x, s + x, M), A(e, s + x, M)],
          l = [A(e, s + x), A(e + x, s + x), A(e + x, s + x, M), A(e, s + x, M)],
          c = [A(e + x, s), A(e + x, s + x), A(e + x, s + x, M), A(e + x, s, M)],
          d = (e, t, s) =>
            `<polygon points="${h(e)}" fill="${t}" stroke="${s || dSh(a, 0.6)}" stroke-width=".8" stroke-linejoin="round"/>`;
        if (((t += `<g class="dmbx${R.has(n) ? " op" : ""}" data-bx="${n}">`), R.has(n))) {
          const n = (e, t, a, s) => [e, t, [t[0] + a, t[1] + s], [e[0] + a, e[1] + s]];
          t +=
            d(n(i[0], i[1], -7, -11), dSh(a, 1.05)) +
            d(n(i[1], i[2], 9, -9), dSh(a, 0.95)) +
            d(l, a) +
            d(c, dSh(a, 0.82)) +
            d(i, "#5a3d22");
          const f = A(e + x / 2, s + x / 2, M),
            u = o.slice(-4);
          (u.forEach((e, a) => {
            const s = a === u.length - 1,
              n = s ? 30 : 22,
              o = f[1] + 6 - 9 * a;
            t += `<g class="${s ? "dmtop" + (r === e ? " sel" : "") : "dmsk"}" data-id="${e}">${y(e, f[0], o, "b", "", n).replace('class="dmp ', 'class="dmp dmq ')}</g>`;
          }),
            (t += d(n(i[3], i[0], -9, -3), dSh(a, 1.1)) + d(n(i[2], i[3], -2, 10), dSh(a, 1.15))));
        } else {
          t += d(l, a) + d(c, dSh(a, 0.82)) + d(i, dSh(a, 1.12));
          const n = A(e + x / 2, s, M),
            o = A(e + x / 2, s + x, M),
            r = A(e + x / 2, s + x, 0.5);
          t += `<line x1="${n[0].toFixed(1)}" y1="${n[1].toFixed(1)}" x2="${o[0].toFixed(1)}" y2="${o[1].toFixed(1)}" stroke="#e8d2a2" stroke-width="3"/><line x1="${o[0].toFixed(1)}" y1="${o[1].toFixed(1)}" x2="${r[0].toFixed(1)}" y2="${r[1].toFixed(1)}" stroke="#e8d2a2" stroke-width="3"/>`;
        }
        t += "</g>";
      }),
        (e.innerHTML = t));
    },
    I = () => {
      const e = E(),
        t = w.map((e, t) => {
          const a = C(t);
          return R.has(t) && a.length ? a[a.length - 1] : null;
        });
      r && !t.includes(r) && (r = null);
      const a = $("#dmn");
      (a && (a.textContent = e.length ? " · " + e.length + " objet" + (e.length > 1 ? "s" : "") : ""), O());
    };
  frame(
    `<div class="dm"><p class="lit">${t ? "Fêtes · " : s.h + " · "}${s.n}<b id="dmn"></b></p><div class="dmw"><svg id="dmr" viewBox="0 0 ${o.vw} ${o.vh}" role="img" aria-label="${s.n}">${o.s}<g id="dmst"></g><g id="dmbx"></g><g id="dml"></g><g id="dmh"></g></svg></div></div>`,
    1,
  );
  const N = $("#dmr"),
    P = (e) => {
      const t = N.getScreenCTM();
      if (!t) return null;
      const a = new DOMPoint(e.clientX, e.clientY).matrixTransform(t.inverse());
      return [a.x, a.y];
    },
    U = () => $("#dmr") === N && playing,
    q = (e, t) => {
      const a = b(t);
      if (a && a.inside) {
        const t = a.c,
          s = new Set(p(t.id).map((e) => e[7])),
          n = [...Array(t.cap).keys()].find((e) => !s.has(e));
        if (void 0 === n) {
          const e = f.find((e) => e.S === t.S && e !== t && "door" === e.t && "door" === t.t);
          return (
            msg(e && !u.has(e.id) ? "Plus de place de ce côté : ouvre l’autre porte." : "Plus de place ici."),
            sfx(260, 0.2),
            !1
          );
        }
        const o = t.g.slots[n];
        return (
          i.push([e, +o[0].toFixed(1), +o[1].toFixed(1), t.g.an, 1, t.k, t.id, n]),
          (r = null),
          msg(""),
          sfx(520, 0.2),
          vib(8),
          d.delete(e),
          v(),
          I(),
          i.forEach((e) => (e[4] = 0)),
          sv(),
          E().length ||
            setTimeout(() => {
              U() && D();
            }, 350),
          !0
        );
      }
      if (a && a.closed && DIT[e][2].includes(a.c.k))
        return (
          msg(
            "door" === a.c.t
              ? "C’est fermé : touche la porte pour l’ouvrir."
              : "Touche le tiroir pour l’ouvrir.",
          ),
          !1
        );
      const s = [...o.zs].reverse().find((e) => dIn(t, e.hull));
      if (!s) return (msg("Pose-le dans la pièce."), !1);
      const n = dClamp(t, s.top);
      return (
        i.push([e, +n[0].toFixed(1), +n[1].toFixed(1), s.a, 1, s.k]),
        (r = null),
        msg(""),
        sfx(520, 0.2),
        vib(8),
        d.delete(e),
        v(),
        I(),
        i.forEach((e) => (e[4] = 0)),
        sv(),
        E().length ||
          setTimeout(() => {
            U() && D();
          }, 350),
        !0
      );
    },
    D = () => {
      if (!E().length && !c) {
        if (
          ((d = new Set(
            i
              .filter(
                (e) =>
                  !((e) => {
                    let t = e[5];
                    if (!t) {
                      const a = [...o.zs].reverse().find((t) => dIn([e[1], e[2]], t.hull));
                      t = a && a.k;
                    }
                    return !t || DIT[e[0]][2].includes(t);
                  })(e),
              )
              .map((e) => e[0]),
          )),
          i.forEach((e) => {
            d.has(e[0]) && e[6] && u.add(e[6]);
          }),
          v(),
          I(),
          d.size)
        )
          return (
            msg(
              d.size > 1
                ? d.size + " objets ne sont pas au bon endroit : touche-les pour les replacer."
                : "Un objet n’est pas au bon endroit : touche-le pour le replacer.",
            ),
            vib(14),
            void sfx(260, 0.25)
          );
        ((c = !0),
          confetti($("#dmr")),
          setTimeout(() => {
            U() && win();
          }, 900));
      }
    };
  let H = null;
  const G = () => {
      const e = $("#dmg");
      e && e.remove();
    },
    F = document.createElement("div"),
    B = (e) => {
      H &&
        (!H.mv && Math.hypot(e.clientX - H.x, e.clientY - H.y) > 8 && ((H.mv = !0), (r = H.id), O()),
        H.mv &&
          ((e, t, a) => {
            let s = $("#dmg");
            (s ||
              ((s = document.createElement("div")),
              (s.id = "dmg"),
              (s.className = "dmg"),
              document.body.appendChild(s)),
              (s.innerHTML = dSpr(e, 40)),
              (s.style.left = t + "px"),
              (s.style.top = a + "px"));
          })(H.id, e.clientX, e.clientY));
    },
    z = (e) => {
      if (
        (document.removeEventListener("pointermove", B),
        document.removeEventListener("pointerup", z),
        document.removeEventListener("pointercancel", V),
        !H)
      )
        return;
      const t = H;
      if (((H = null), G(), t.mv)) {
        const a = N.getBoundingClientRect();
        if (e.clientX >= a.left && e.clientX <= a.right && e.clientY >= a.top && e.clientY <= a.bottom) {
          const a = P(e);
          a && !q(t.id, a) && ((r = null), I());
        } else ((r = null), I());
      } else ((r = r === t.id ? null : t.id), I(), msg(r ? "Touche l’endroit où le ranger." : ""));
    },
    V = () => {
      (document.removeEventListener("pointermove", B),
        document.removeEventListener("pointerup", z),
        document.removeEventListener("pointercancel", V),
        (H = null),
        G());
    };
  (F.addEventListener("pointerdown", (e) => {
    const t = e.target.closest(".dmi");
    t &&
      ((H = { id: t.dataset.id, x: e.clientX, y: e.clientY, mv: !1 }),
      document.addEventListener("pointermove", B),
      document.addEventListener("pointerup", z),
      document.addEventListener("pointercancel", V));
  }),
    N.addEventListener("pointerdown", (e) => {
      const t = e.target.closest && e.target.closest(".dmp.bad");
      if (!t || H) return;
      e.preventDefault();
      const a = t.dataset.id,
        s = i.findIndex((e) => e[0] === a);
      s < 0 ||
        (i.splice(s, 1),
        w.forEach((e, t) => {
          const s = e.indexOf(a);
          s >= 0 && (e.splice(s, 1), e.push(a), R.add(t));
        }),
        d.delete(a),
        (r = null),
        v(),
        I(),
        sv(),
        (H = { id: a, x: e.clientX, y: e.clientY, mv: !1 }),
        document.addEventListener("pointermove", B),
        document.addEventListener("pointerup", z),
        document.addEventListener("pointercancel", V));
    }),
    N.addEventListener("pointerdown", (e) => {
      const t = e.target.closest && e.target.closest(".dmtop");
      t &&
        !H &&
        (e.preventDefault(),
        ((e, t) => {
          ((H = { id: e, x: t.clientX, y: t.clientY, mv: !1 }),
            document.addEventListener("pointermove", B),
            document.addEventListener("pointerup", z),
            document.addEventListener("pointercancel", V));
        })(t.dataset.id, e));
    }),
    N.addEventListener("pointerup", (e) => {
      if (H) return;
      const t = e.target.closest && e.target.closest(".dmbx:not(.op)");
      if (t)
        return (
          R.add(+t.dataset.bx),
          sfx(300, 0.2),
          setTimeout(() => sfx(420, 0.18), 90),
          vib(8),
          I(),
          sv(),
          void msg("Prends l’objet du dessus et range-le dans la pièce.")
        );
      const a = P(e);
      if (!a) return;
      const s = b(a);
      return s && s.closed
        ? (g(s.c, !0),
          void msg(r ? "" : "door" === s.c.t ? "La porte est ouverte." : "Le tiroir est ouvert."))
        : s && s.panel && !r
          ? (g(s.c, !1), void msg(""))
          : void (r && q(r, a));
    }),
    (act.hint = () => {
      const e = r || E()[0] || [...d][0];
      if (!e || !spend(PXI)) return;
      const t = $("#dmh");
      t &&
        ((t.innerHTML =
          o.zs
            .filter(
              (t) =>
                (DIT[e][2].includes(t.k) && "wall" !== t.k && "floor" !== t.k) ||
                (DIT[e][2].includes(t.k) && ("wall" === t.k || "floor" === t.k)),
            )
            .map(
              (e) =>
                `<polygon class="dmhz" points="${e.hull.map((e) => e[0].toFixed(1) + "," + e[1].toFixed(1)).join(" ")}"/>`,
            )
            .join("") +
          f
            .filter((t) => DIT[e][2].includes(t.k))
            .map((e) => `<polygon class="dmhz" points="${h(u.has(e.id) ? e.g.zone : e.g.front)}"/>`)
            .join("")),
        msg(`Indice : « ${DIT[e][0]} » se range sur la zone qui brille.`),
        clearTimeout(l),
        (l = setTimeout(() => {
          const e = $("#dmh");
          e && (e.innerHTML = "");
        }, 3200)));
    }),
    v(),
    I(),
    e || msg("Touche une boîte pour l’ouvrir."),
    e || t || !dStory[lv] || st.get(ckey("demenage") + ":" + lv, !1)
      ? e ||
        E().length ||
        setTimeout(() => {
          U() && win();
        }, 300)
      : dmOv(`<small>${dStory[lv][0]}</small><p class="sfq">${dStory[lv][1]}</p>`, "Ouvrir les boîtes"),
    e &&
      !E().length &&
      setTimeout(() => {
        U() && D();
      }, 400));
}
