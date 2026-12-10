const AQPD = 144e6;
const AQPW = 0;
const AQPT = [
  { id: "ulve", n: "Laitue de mer", p: 60, d: 5, h: 130, w: 19, x: 0, s: "Feuilles tendres et froissées" },
  {
    id: "caulerpa",
    n: "Raisin de mer",
    p: 90,
    d: 7,
    h: 150,
    w: 20,
    x: 12,
    s: "Petites perles vertes en grappes",
  },
  { id: "halimeda", n: "Halimède", p: 130, d: 9, h: 140, w: 19, x: 24, s: "Disques clairs empilés" },
  { id: "zostere", n: "Zostère marine", p: 170, d: 11, h: 190, w: 23, x: 34, s: "Herbier de longues lames" },
  { id: "dulse", n: "Dulse", p: 220, d: 14, h: 180, w: 22, x: 47, s: "Algue rouge aux lobes souples" },
  { id: "sargasse", n: "Sargasse", p: 280, d: 16, h: 220, w: 23, x: 58, s: "Rameaux et flotteurs dorés" },
  { id: "posidonie", n: "Posidonie", p: 350, d: 18, h: 250, w: 24, x: 70, s: "Grandes lames sombres" },
  { id: "laminaire", n: "Laminaire", p: 450, d: 21, h: 300, w: 26, x: 78, s: "Forêt de kelp ondulant" },
];
const aqpO = (e) => {
  const o = window.AQG2 ? e.pl2 || (e.pl2 = {}) : e.pl || (e.pl = {});
  for (const k in o)
    o[k] &&
      typeof o[k] === "object" &&
      o[k]._i !== k &&
      Object.defineProperty(o[k], "_i", { value: k, enumerable: false, configurable: true, writable: true });
  return o;
};
const aqpR = (e, t) => {
  const a = 43758.5453 * Math.sin(127.1 * e + 311.7 * t);
  return a - Math.floor(a);
};
const aqpS = (e) => {
  let t = 0;
  for (const a of e) t = (31 * t + a.charCodeAt(0)) >>> 0;
  return t;
};
const aqpG = (e, t, a = Date.now()) => {
  if (typeof UNL === "function" && UNL()) return 1;
  if (a <= e.t) return e.g;
  const s = 1 / (864e5 * t.d),
    n = Math.max(0, Math.min(a, e.f + AQPD) - e.t),
    o = a - e.t - n;
  return Math.min(1, e.g + 2 * n * s + o * s);
};
/* une plante adulte n’a plus besoin d’être nourrie : jamais affamée, non nourrissable */
const aqpA = (e, t = Date.now()) => {
  const P = AQPT.find((x) => x.id === e._i);
  return !!P && aqpG(e, P, t) >= 1;
};
const aqpHg = (e, t = Date.now()) => t > e.f + AQPD && !aqpA(e, t);
const aqpCan = (e, t = Date.now()) => e.f + AQPD - t <= AQPW && !aqpA(e, t);
const aqpL = (e) => 0.1 + 0.9 * Math.pow(e, 0.85);
const aqpPt = (e, t, a, s, n, o, i) => [
  (1 - i) * (1 - i) * e + 2 * (1 - i) * i * a + i * i * n,
  (1 - i) * (1 - i) * t + 2 * (1 - i) * i * s + i * i * o,
];
const aqpF = (e) => e.toFixed(1);
function aqpRib(e, t, a, s, n, o, i) {
  const r = [],
    l = [];
  for (let c = 0; c <= 16; c++) {
    const d = c / 16,
      f = aqpPt(e, t, a, s, n, o, d),
      u = aqpPt(e, t, a, s, n, o, Math.min(1, d + 0.02)),
      h = aqpPt(e, t, a, s, n, o, Math.max(0, d - 0.02));
    let p = u[0] - h[0],
      m = u[1] - h[1];
    const b = Math.hypot(p, m) || 1;
    ((p /= b), (m /= b));
    const g = -m,
      E = p,
      y = Math.max(
        0.4,
        ((i.a || 1) + ((i.b || 1) - (i.a || 1)) * d + (i.g || 0) * Math.pow(Math.sin(Math.PI * d), 0.7)) *
          (1 + (i.r || 0) * Math.sin(d * (i.f || 10))),
      ),
      v = (i.v || 0) * Math.sin(d * (i.f || 10) * 0.6) * d;
    (r.push([f[0] + g * (y + v), f[1] + E * (y + v)]), l.push([f[0] - g * (y - v), f[1] - E * (y - v)]));
  }
  const c = (e) => aqpF(e[0]) + " " + aqpF(e[1]);
  return "M" + r.map(c).join("L") + "L" + l.reverse().map(c).join("L") + "Z";
}
const AQPD_ = {
  ulve: (e, t, a) => {
    const s = aqpL(e),
      n = 2 + Math.round(4 * e),
      o = t - 3;
    for (let e = 0; e < n; e++) {
      const i = e / (n - 1),
        r = 24 + 52 * i + 8 * (aqpR(e, 1) - 0.5),
        l = (0.5 + 0.35 * aqpR(e, 2)) * t * s * (1 - 0.35 * Math.abs(i - 0.5) * 2),
        c = 26 * (i - 0.5) + 10 * (aqpR(e, 3) - 0.5);
      a(
        e,
        `<path d="${aqpRib(r, o, r + 0.2 * c, o - 0.55 * l, r + c, o - l, { a: 1.5, b: 0.8, g: 9 + 3 * aqpR(e, 4), r: 0.14, f: 16, v: 2 })}" fill="${e % 2 ? "#6cc46f" : "#58b862"}" stroke="#3d8f4b" stroke-width=".7" stroke-linejoin="round"/><path d="M${aqpF(r)} ${o}Q${aqpF(r + 0.2 * c)} ${aqpF(o - 0.55 * l)} ${aqpF(r + 0.95 * c)} ${aqpF(o - 0.92 * l)}" stroke="#a6e3a2" stroke-width=".8" fill="none" opacity=".6"/>`,
      );
    }
  },
  caulerpa: (e, t, a) => {
    const s = aqpL(e),
      n = 2 + Math.round(3 * e),
      o = t - 3;
    a(
      0,
      `<path d="M8 ${o}Q50 ${o - 5} 92 ${o}" stroke="#2f7d3c" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="${aqpF(0.4 + 0.6 * s)}"/>`,
    );
    for (let e = 0; e < n; e++) {
      const i = 18 + (64 * e) / (n - 1) + 6 * (aqpR(e, 1) - 0.5),
        r = (0.55 + 0.4 * aqpR(e, 2)) * t * s,
        l = 18 * (aqpR(e, 3) - 0.5),
        c = Math.max(2, Math.round((11 * s * r) / (0.7 * t)));
      let d = `<path d="M${aqpF(i)} ${o}Q${aqpF(i + l)} ${aqpF(o - 0.5 * r)} ${aqpF(i + 0.6 * l)} ${aqpF(o - r)}" stroke="#2f7d3c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      for (let e = 1; e <= c; e++) {
        const t = e / (c + 1),
          a = aqpPt(i, o, i + l, o - 0.5 * r, i + 0.6 * l, o - r, t),
          s = e % 2 ? -1 : 1,
          n = 3.6 - 1.3 * t,
          f = a[0] + 6 * s,
          u = a[1] - 2.4;
        d += `<path d="M${aqpF(a[0])} ${aqpF(a[1])}l${4 * s} -2" stroke="#2f7d3c" stroke-width="1"/><circle cx="${aqpF(f)}" cy="${aqpF(u)}" r="${aqpF(n)}" fill="#6fcb72" stroke="#3f9a4e" stroke-width=".6"/><circle cx="${aqpF(f - 0.9)}" cy="${aqpF(u - 0.9)}" r="${aqpF(0.35 * n)}" fill="#d4f5cf" opacity=".7"/>`;
      }
      const f = aqpPt(i, o, i + l, o - 0.5 * r, i + 0.6 * l, o - r, 1);
      ((d += `<circle cx="${aqpF(f[0])}" cy="${aqpF(f[1] - 2)}" r="2.6" fill="#7fd882" stroke="#3f9a4e" stroke-width=".6"/>`),
        a(e, d));
    }
  },
  halimeda: (e, t, a) => {
    const s = aqpL(e),
      n = 2 + Math.round(2 * e),
      o = t - 3;
    for (let e = 0; e < n; e++) {
      const i = 26 + (48 * e) / (n - 1),
        r = (0.5 + 0.4 * aqpR(e, 2)) * t * s,
        l = 26 * (aqpR(e, 3) - 0.5),
        c = Math.max(3, Math.round(r / 7));
      let d = "";
      for (let e = 0; e < c; e++) {
        const t = (e + 0.5) / c,
          a = aqpPt(i, o, i + 0.4 * l, o - 0.55 * r, i + l, o - r, t),
          s = 2 * (1 - t) * (0.4 * l) + 2 * t * (0.6 * l),
          n = 2 * (1 - t) * (0.55 * -r) + 2 * t * (0.45 * -r),
          f = 7.5 - 4.5 * t;
        d += `<ellipse cx="${aqpF(a[0])}" cy="${aqpF(a[1])}" rx="${aqpF(f)}" ry="3.2" transform="rotate(${aqpF((180 * Math.atan2(n, s)) / Math.PI + 90)} ${aqpF(a[0])} ${aqpF(a[1])})" fill="${e % 2 ? "#bfe5a8" : "#a9d995"}" stroke="#7fb878" stroke-width=".6"/>`;
      }
      a(e, d);
    }
  },
  zostere: (e, t, a) => {
    const s = aqpL(e),
      n = 4 + Math.round(8 * e),
      o = t - 3;
    a(
      0,
      `<path d="M12 ${o}L88 ${o}" stroke="#8a7a52" stroke-width="2" stroke-linecap="round" opacity="${aqpF(0.3 + 0.5 * s)}"/>`,
    );
    for (let e = 0; e < n; e++) {
      const i = e / (n - 1),
        r = 16 + 68 * i + 6 * (aqpR(e, 1) - 0.5),
        l = (0.55 + 0.4 * aqpR(e, 2)) * t * s,
        c = 22 * (i - 0.5) + 14 * (aqpR(e, 3) - 0.5);
      a(
        e,
        `<path d="M${aqpF(r)} ${o}Q${aqpF(r + 0.3 * c + 10 * (aqpR(e, 5) - 0.5))} ${aqpF(o - 0.55 * l)} ${aqpF(r + c)} ${aqpF(o - l)}" stroke="${e % 3 ? "#4fb36b" : "#7bd88f"}" stroke-width="${aqpF(2.2 + 1.2 * aqpR(e, 4))}" fill="none" stroke-linecap="round"/>`,
      );
    }
  },
  dulse: (e, t, a) => {
    const s = aqpL(e),
      n = 2 + Math.round(2 * e),
      o = t - 3;
    for (let e = 0; e < n; e++) {
      const i = e / (n - 1),
        r = 28 + 44 * i,
        l = (0.5 + 0.35 * aqpR(e, 2)) * t * s,
        c = 40 * (i - 0.5);
      let d = `<path d="${aqpRib(r, o, r + 0.3 * c, o - 0.5 * l, r + c, o - l, { a: 1.4, b: 2, g: 12, r: 0.1, f: 12 })}" fill="#a83a58" stroke="#7a2640" stroke-width=".7"/><path d="M${aqpF(r)} ${o}Q${aqpF(r + 0.3 * c)} ${aqpF(o - 0.5 * l)} ${aqpF(r + 0.95 * c)} ${aqpF(o - 0.95 * l)}" stroke="#d98aa0" stroke-width=".8" fill="none" opacity=".6"/>`;
      if (s > 0.4) {
        const t = aqpPt(r, o, r + 0.3 * c, o - 0.5 * l, r + c, o - l, 0.55),
          a = e % 2 ? -1 : 1;
        d += `<path d="${aqpRib(t[0], t[1], t[0] + 0.3 * c + 12 * a, t[1] - 0.25 * l, t[0] + 22 * a + 0.3 * c, t[1] - 0.45 * l * s, { a: 1, b: 1.6, g: 7, r: 0.1, f: 10 })}" fill="#c4566f" stroke="#7a2640" stroke-width=".6"/>`;
      }
      a(e, d);
    }
  },
  sargasse: (e, t, a) => {
    const s = aqpL(e),
      n = t - 3,
      o = 0.92 * t * s,
      i = Math.max(2, Math.round(3 + 8 * e));
    a(
      0,
      `<path d="M50 ${n}Q64 ${aqpF(n - 0.5 * o)} 44 ${aqpF(n - o)}" stroke="#7d6a25" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    );
    for (let e = 0; e < i; e++) {
      const t = 0.22 + (0.78 * (e + 0.5)) / i,
        r = aqpPt(50, n, 64, n - 0.5 * o, 44, n - o, t),
        l = e % 2 ? -1 : 1,
        c = (10 + 10 * aqpR(e, 1)) * (1.1 - 0.5 * t) * Math.min(1, 1.4 * s),
        d = r[0] + l * c,
        f = r[1] - 0.5 * c,
        u = r[0] + l * c * 0.55,
        h = r[1] - 0.1 * c + 2.5;
      a(
        e + 1,
        `<path d="M${aqpF(r[0])} ${aqpF(r[1])}Q${aqpF(r[0] + l * c * 0.5)} ${aqpF(r[1] - 0.1 * c)} ${aqpF(d)} ${aqpF(f)}" stroke="#7d6a25" stroke-width="1.3" fill="none"/><path d="${aqpRib(d, f, d + 5 * l, f - 6, d + 8 * l, f - 14 * Math.min(1, 1.3 * s), { a: 0.8, b: 0.4, g: 3.2, r: 0.1, f: 9 })}" fill="#9a8a30" stroke="#6f5f1c" stroke-width=".5"/><circle cx="${aqpF(u)}" cy="${aqpF(h)}" r="2.7" fill="#d2a843" stroke="#9c7a24" stroke-width=".6"/><circle cx="${aqpF(u - 0.8)}" cy="${aqpF(h - 0.9)}" r=".8" fill="#f6e8b0"/>`,
      );
    }
  },
  posidonie: (e, t, a) => {
    const s = aqpL(e),
      n = 4 + Math.round(6 * e),
      o = t - 3;
    a(
      0,
      `<path d="M30 ${o}Q50 ${o - 5} 70 ${o}" stroke="#6b5a3a" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    );
    for (let e = 0; e < n; e++) {
      const i = e / (n - 1),
        r = 24 + 52 * i + 6 * (aqpR(e, 1) - 0.5),
        l = (0.55 + 0.4 * aqpR(e, 2)) * t * s,
        c = 30 * (i - 0.5) + 10 * (aqpR(e, 3) - 0.5);
      a(
        e,
        `<path d="${aqpRib(r, o, r + 0.2 * c, o - 0.6 * l, r + c, o - l, { a: 2.3, b: 1.8, g: 0.8 })}" fill="${e % 2 ? "#2f8a55" : "#3f9f62"}" stroke="#256c43" stroke-width=".5"/>`,
      );
    }
  },
  laminaire: (e, t, a) => {
    const s = aqpL(e),
      n = t - 3,
      o = 1 + Math.round(2 * e);
    let i = "";
    for (let e = 0; e < 7; e++)
      i += `<path d="M${aqpF(34 + 5.4 * e)} ${n}q${aqpF(1.6 * (e - 3))} -7 ${aqpF(2.4 * (e - 3))} -12" stroke="#7a5a22" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    a(0, i);
    for (let e = 0; e < o; e++) {
      const i = o > 1 ? 38 + (24 * e) / (o - 1) : 50,
        r = t * (0.3 + 0.06 * aqpR(e, 2)) * s,
        l = n - 12 - r,
        c = 18 * (e - (o - 1) / 2) + 8 * (aqpR(e, 3) - 0.5),
        d = t * (0.45 + 0.1 * aqpR(e, 4)) * s,
        f = e % 2 ? -1 : 1;
      a(
        e + 1,
        `<path d="M${aqpF(i)} ${n - 8}Q${aqpF(i + 0.3 * c)} ${aqpF(n - 12 - 0.5 * r)} ${aqpF(i + c)} ${aqpF(l)}" stroke="#8a6a2a" stroke-width="${aqpF(3.4 * (0.5 + 0.5 * s))}" fill="none" stroke-linecap="round"/><path d="${aqpRib(i + c, l, i + c + 8 * f, l - 0.5 * d, i + c + 4 * f, l - d, { a: 2, b: 1, g: 10, r: 0.18, f: 15, v: 3 })}" fill="#b0842e" stroke="#7d5c1c" stroke-width=".6" stroke-linejoin="round"/><path d="M${aqpF(i + c)} ${aqpF(l)}Q${aqpF(i + c + 8 * f)} ${aqpF(l - 0.5 * d)} ${aqpF(i + c + 4 * f)} ${aqpF(l - 0.95 * d)}" stroke="#dcb866" stroke-width=".8" fill="none" opacity=".6"/>`,
      );
    }
  },
};
function aqpSVG(e, t) {
  const a = ["", ""];
  return (
    AQPD_[e.id](t, e.h, (e, t) => {
      a[e % 2] += t;
    }),
    `<g class="s1">${a[0]}</g><g class="s2">${a[1]}</g>`
  );
}
function aqPlHTML(e, t) {
  return AQPT.filter((t) => aqpO(e)[t.id])
    .map((a) => {
      const s = aqpO(e)[a.id],
        n = aqpG(s, a, t),
        o = aqpHg(s, t);
      return `<svg class="pl${o ? " hg" : ""}" data-id="${a.id}" data-q="${Math.round(80 * n) + (o ? "h" : "")}" viewBox="0 0 100 ${a.h}" style="left:${a.x}%;width:${a.w}%;aspect-ratio:100/${a.h};--sd:${(5 + (aqpS(a.id) % 4)).toFixed(1)}s" role="img" aria-label="${a.n}"><g class="pg">${aqpSVG(a, n)}</g></svg>`;
    })
    .join("");
}
const aqpSig = (e, t = Date.now()) =>
  AQPT.map((a) => {
    const s = aqpO(e)[a.id];
    return s ? Math.floor(100 * aqpG(s, a, t)) + (aqpHg(s, t) ? "h" : "") + (aqpCan(s, t) ? "c" : "") : "-";
  }).join(",");
const aqpGain = (e) => Math.max(1, Math.round(Math.round(0.1 * e.p) / 4));
const aqpPv = (e, t, a) => {
  if (window.aqpPv2) return aqpPv2(e, t, a);
  const s = Math.min(e.h, 170);
  return `<svg viewBox="0 ${e.h - s} 100 ${s}" class="plv${a ? " hg" : ""}" aria-hidden="true">${aqpSVG(e, t)}</svg>`;
};
function aqPlInv(e) {
  const t = Date.now(),
    a = aqpO(e),
    s = AQPT.filter((e) => a[e.id]);
  if (!s.length) return "";
  const n = s.filter((e) => aqpCan(a[e.id], t)).length;
  return (
    '<h3 class="aqh">Plantes</h3><p class="aqc">Nourris-les toutes les 40 h : chaque repas les fait pousser 2× plus vite pendant 40 h. Une fois adultes, elles n’ont plus besoin d’être nourries.</p>' +
    (n > 1 ? `<button class="btn aqpa" data-a="aqpa">Nourrir toutes (${n})</button>` : "") +
    s
      .map((e) => {
        const s = a[e.id],
          n = aqpG(s, e, t),
          o = aqpHg(s, t),
          i = aqpCan(s, t),
          r = Math.floor(100 * n),
          l = n >= 1,
          c = s.f + AQPD - t,
          d = (1 - n) * e.d * 864e5 * (o ? 1 : 0.5),
          f =
            (l
              ? "Adulte · plus besoin de la nourrir"
              : (o ? "À nourrir · pousse normalement" : "Nourrie · pousse 2× plus vite") +
                " · " +
                r +
                " % · ~" +
                aqFmtD(d)) + (l && o ? " · a faim" : ""),
          u = l
            ? ""
            : i
              ? `<button class="sb buy" data-a="aqpf" data-v="${e.id}">Nourrir</button>`
              : `<button class="sb" disabled>Dans ${aqFmtD(c - AQPW)}</button>`;
        return `<div class="ai${o ? " plh" : ""}"><div class="ap sq plp">${aqpPv(e, n, o)}</div><div class="atx"><b>${e.n}</b><small>${f}</small>${l ? "" : `<div class="aqm-bar"><i style="width:${r}%"></i></div>`}</div>${u}</div>`;
      })
      .join("")
  );
}
function aqPl() {
  const e = $("#aql");
  if (!e) return;
  const t = aqRead(),
    a = Date.now(),
    s = aqpO(t),
    n = AQPT.filter((e) => !s[e.id]);
  ((e.dataset.ps = aqpSig(t, a)),
    (e.innerHTML =
      '<p class="aqc">Rajoute de la vie à ton aquarium !</p>' +
      (n.length
        ? '<div class="aqcar">' +
          n
            .map(
              (e) =>
                `<div class="ai"><div class="ap sq plp">${aqpPv(e, 1, 0)}</div><div class="atx"><b>${e.n}</b><small>${e.s} · adulte en ${e.d} j · +${frN(aqpGain(e))} 🫧 par repas</small></div><button class="sb buy ${!UNL() && fl < e.p ? "low" : ""}" data-a="aqpb" data-v="${e.id}">Acheter · ${e.p} 🫧</button></div>`,
            )
            .join("") +
          "</div>"
        : '<p class="aqc">Tu as toutes les plantes. Retrouve-les dans l’inventaire.</p>')));
}
function aqPlBuy(e) {
  const t = AQPT.find((t) => t.id === e),
    a = aqRead();
  if (((mt = "m-aq"), !t || aqpO(a)[e])) return;
  if (!spend(t.p)) return;
  const s = Date.now();
  ((aqpO(a)[e] = { g: 0.03, t: s, f: s }), aqSave(a));
  try {
    const L = st.get("aq:pbl", []),
      K = "function" == typeof AK ? AK() : "aq";
    (L.push({ i: e, k: K, g: window.AQG2 ? 1 : 0, p: t.p }), st.set("aq:pbl", L.slice(-60)));
  } catch (x) {}
  (msg(t.n + " plantée ! Nourris-la toutes les 40 h pour qu’elle pousse 2× plus vite."),
    sfx(660, 0.18),
    aquaRefresh());
}
function aqPlRefund() {
  try {
    const L = st.get("aq:pbl", []);
    if (!Array.isArray(L) || !L.length) return;
    let n = 0,
      g = 0;
    const R = L.filter((x) => {
      const A = st.get(x.k || "aq", null);
      if (!A || !A.f) return !0;
      const O = x.g ? A.pl2 : A.pl;
      if (O && O[x.i]) return !0;
      (n++, (g += +x.p || 0));
      return !1;
    });
    if (n) {
      ((fl += g), st.set("fl", fl), st.set("aq:pbl", R));
      try {
        chip();
      } catch (e) {}
      try {
        msg(
          "🌿 " +
            n +
            " plante" +
            (n > 1 ? "s" : "") +
            " disparue" +
            (n > 1 ? "s" : "") +
            " remboursée" +
            (n > 1 ? "s" : "") +
            " : +" +
            g +
            " 🫧",
        );
      } catch (e) {}
    }
  } catch (e) {}
}
function aqPlFeed(e) {
  const t = aqRead(),
    a = Date.now();
  let s = 0;
  mt = "m-aq";
  let n = Math.min(999, +t.r || 0);
  if (
    (AQPT.forEach((o) => {
      const i = aqpO(t)[o.id];
      if (!i || (e && e !== o.id) || !aqpCan(i, a)) return;
      const r = aqpG(i, o, a);
      (r >= 1 && (n += 1e3 * aqpGain(o)), (i.g = r), (i.t = a), (i.f = a), s++);
    }),
    !s)
  )
    return;
  const o = Math.floor(n / 1e3);
  ((n -= 1e3 * o),
    n ? (t.r = n) : delete t.r,
    o && ((fl += o), st.set("fl", fl), chip()),
    aqSave(t),
    sfx(600, 0.15),
    msg(
      (s > 1 ? "Tes plantes sont nourries." : "Plante nourrie : elle reprend son rythme.") +
        (o ? " +" + o + " 🫧" : ""),
    ),
    aquaRefresh(),
    document.querySelectorAll(".tank .pl").forEach((t) => {
      (e && t.dataset.id !== e) || (t.classList.add("fd"), setTimeout(() => t.classList.remove("fd"), 1600));
    }));
}
function aqPlTick() {
  const e = aqRead(),
    t = Date.now();
  let a = 0;
  if (
    (document.querySelectorAll(".tank .pl").forEach((a) => {
      const s = AQPT.find((e) => e.id === a.dataset.id),
        n = s && aqpO(e)[s.id];
      if (!n) return;
      const o = aqpG(n, s, t),
        i = aqpHg(n, t),
        r = Math.round(80 * o) + (i ? "h" : "");
      if ((a.classList.toggle("hg", i), a.dataset.q !== r)) {
        a.dataset.q = r;
        const e = a.querySelector(".pg");
        e && (e.innerHTML = aqpSVG(s, o));
      }
    }),
    AQPT.forEach((s) => {
      const n = aqpO(e)[s.id];
      n && aqpHg(n, t) && a++;
    }),
    a)
  ) {
    const e = $("#nav .ndot");
    e && (e.hidden = !1);
  }
  const s = $("#aql");
  ("plant" === aqTab || "inv" === aqTab) && s && s.dataset.ps && s.dataset.ps !== aqpSig(e, t) && aqPanel();
}
const aqStatus1 = (aqStatus = function () {
  aqStatus0();
  const e = aqRead();
  aqRewards(e);
  try {
    const t = e.f.meduse,
      a = t && t.on && t.gl && Date.now() - t.gt < 18e4 && Date.now() - t.gt >= 0 ? Math.min(3, t.gl) : 0;
    document.querySelectorAll(".tank .fx[data-id=meduse]").forEach((e) => {
      (e.classList.toggle("glow", a > 0), a ? (e.dataset.gl = a) : delete e.dataset.gl);
    });
  } catch (e) {}
  const t = $(".aqst");
  if (!t) return;
  t.classList.toggle("open", !!window.AQLV);
  {
    const e = $(".aqh1");
    e &&
      (e.classList.toggle("on", !!window.AQLV),
      e.getAttribute("aria-expanded") !== (window.AQLV ? "true" : "false") &&
        e.setAttribute("aria-expanded", window.AQLV ? "true" : "false"));
  }
  let a = t.querySelector(".aqlv");
  a || ((a = document.createElement("div")), (a.className = "aqlv"), t.appendChild(a));
  const s = aqLvHTML(e);
  a.dataset.h !== s && ((a.innerHTML = s), (a.dataset.h = s));
});
aqStatus = function () {
  aqStatus1();
  try {
    aqPlTick();
  } catch (e) {}
};
