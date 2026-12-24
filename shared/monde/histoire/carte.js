function sGeo(e) {
  const t = rng(300 + 91 * e),
    a = 6 * t(),
    s = [0 === e ? [190, 1596] : [195, SH]];
  0 === e && s.push([195, 1452]);
  for (let e = 0; e < 10; e++) {
    const n = 1390 - (1225 * e) / 9,
      o = 195 + Math.sin(1.3 * e + a) * (86 + 16 * t());
    s.push([Math.max(80, Math.min(310, o)), n]);
  }
  s.push([195, 0]);
  const n = [],
    o = [];
  for (let e = 0; e < s.length - 1; e++) {
    const t = s[Math.max(0, e - 1)],
      a = s[e],
      i = s[e + 1],
      r = s[Math.min(s.length - 1, e + 2)];
    o.push(n.length);
    for (let e = 0; e < 14; e++) {
      const s = e / 14,
        o = s * s,
        l = o * s,
        c = (e, t, a, n) =>
          0.5 * (2 * t + (-e + a) * s + (2 * e - 5 * t + 4 * a - n) * o + (3 * t - e - 3 * a + n) * l);
      n.push([c(t[0], a[0], i[0], r[0]), c(t[1], a[1], i[1], r[1])]);
    }
  }
  return (n.push(s[s.length - 1]), o.push(n.length - 1), { P: s, pts: n, ix: o, o: 0 === e ? 2 : 1 });
}
const SIC = {};
function sIsl(e) {
  if (SIC[e]) return SIC[e];
  const t = sGeo(e),
    a = rng(1200 + 57 * e),
    s = t.P.slice(1, t.P.length - 1),
    n = s.map((e, t) => {
      const n = t === s.length - 1;
      return {
        x: e[0] + 26 * (a() - 0.5),
        y: e[1] + 4 + 12 * (a() - 0.5),
        rx: n ? 122 : 90 + 16 * a(),
        ry: n ? 66 : 52 + 9 * a(),
        a: 8 * (a() - 0.5),
        boss: n,
      };
    });
  return (0 === e && n.push({ x: 178, y: 1632, rx: 170, ry: 86, a: -1.5, boss: 0, crash: 1 }), (SIC[e] = n));
}
const SDP = {};
function sPlan(e) {
  if (SDP[e]) return SDP[e];
  const t = CHP[e],
    a = sGeo(e),
    s = sIsl(e),
    n = rng(900 + 131 * e),
    o = Object.keys(t.d),
    i = o.map((e) => t.d[e]),
    r = i.reduce((e, t) => e + t, 0),
    l = () => {
      let e = n() * r,
        t = 0;
      for (; e > i[t];) ((e -= i[t]), t++);
      return o[t];
    },
    c = s.filter((e) => !e.crash),
    d = a.P.slice(1, a.P.length - 1),
    f = d[d.length - 1],
    u = f[0] + (f[0] < 195 ? 62 : -62),
    h = [];
  let p = 0,
    m = 0;
  const b = (e, t, s) => {
      for (let n = 0; n < a.pts.length; n += 2) {
        const o = a.pts[n];
        if (Math.hypot(o[0] - e, o[1] - t) < s) return !1;
      }
      return !0;
    },
    g = (e, t, a) => s.some((s) => ((e - s.x) / (s.rx * a)) ** 2 + ((t - s.y) / (s.ry * a)) ** 2 < 1);
  for (let e = 0; e < 2200 && h.length < 86; e++) {
    const e = l(),
      t = SK[e],
      a = t.s[0] + n() * (t.s[1] - t.s[0]),
      o = (3 * n()) | 0;
    let i, r;
    if (t.air) {
      if (m >= 26) continue;
      if (
        ((i = 410 * n() - 10),
        (r = 30 + 1440 * n()),
        s.some(
          (e) =>
            ((i - e.x) / (1.1 * e.rx + t.w * a * 0.7)) ** 2 +
              ((r - e.y) / (1.7 * e.ry + t.w * a * 0.5)) ** 2 <
            1,
        ))
      )
        continue;
      if (!b(i, r, 40 + t.w * a * 0.9)) continue;
      if (h.some((e) => e.K.air && Math.hypot(e.x - i, e.y - r) < 1.1 * (e.K.w * e.s + t.w * a) + 14))
        continue;
      m++;
    } else {
      if (p >= 58) continue;
      const e = c[(n() * c.length) | 0];
      if (((i = e.x + (2 * n() - 1) * e.rx * 0.84), (r = e.y + (2 * n() - 1) * e.ry * 0.72), !g(i, r, 0.88)))
        continue;
      if (!b(i, r, 32 + t.w * a * 0.72)) continue;
      if (d.some((e) => Math.hypot(e[0] - i, 1.2 * (e[1] - r)) < 52)) continue;
      if (Math.hypot(u - i, 1.2 * (f[1] - r)) < 66) continue;
      if (
        !t.flat &&
        h.some(
          (e) =>
            !e.K.air && !e.K.flat && Math.hypot(e.x - i, 1.5 * (e.y - r)) < 0.85 * (e.K.w * e.s + t.w * a),
        )
      )
        continue;
      p++;
    }
    h.push({ k: e, K: t, s: a, x: i, y: r, v: o });
  }
  return (SDP[e] = h);
}
const SDC = {};
const sPP = (e, t) => {
  const a = t ? "n" : "d",
    s = sPal(e, t);
  return {
    i: e,
    m: a,
    c: s.c,
    r: s.r,
    k: s.k,
    L: s.L,
    fl: s.fl,
    sn: s.sn,
    e: s.e,
    night: t,
    F: `url(#syfo${e}${a})`,
    K: `url(#syrk${e}${a})`,
    R: `url(#syro${e}${a})`,
  };
};
function sDecor(e, t, a) {
  const s = e + (t ? "n" : "d") + a;
  if (void 0 !== SDC[s]) return SDC[s];
  const n = t ? "n" : "d",
    o = sPP(e, t);
  let i = sPlan(e).filter((e) =>
    "g" === a ? !e.K.air : "b" === a ? e.K.air && 0 === e.K.layer : e.K.air && 1 === e.K.layer,
  );
  return (
    "g" === a && (i = i.slice().sort((e, t) => (e.K.flat ? -1 : 0) - (t.K.flat ? -1 : 0) || e.y - t.y)),
    (SDC[s] = i
      .map(
        (e) =>
          `<g transform="translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) scale(${e.s.toFixed(2)})">${e.K.air || e.K.flat ? "" : `<ellipse cx="0" cy="2" rx="${(1.15 * e.K.w).toFixed(1)}" ry="${(0.34 * e.K.w).toFixed(1)}" fill="url(#syshd${n})"/>`}${e.K.f(o, e.v)}</g>`,
      )
      .join(""))
  );
}
const sStar = (e, t, a, s) => (
  (e = +e),
  (t = +t),
  Array.from({ length: 10 }, (n, o) => {
    const i = -Math.PI / 2 + (o * Math.PI) / 5,
      r = o % 2 ? s : a;
    return (e + Math.cos(i) * r).toFixed(1) + "," + (t + Math.sin(i) * r).toFixed(1);
  }).join(" ")
);
const GUYSVG = `<defs><linearGradient id="sygt" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></linearGradient><radialGradient id="sygs" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffc83d"/></radialGradient><radialGradient id="sygg"><stop offset="0" stop-color="#fff3c0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient><radialGradient id="sygb" cx=".36" cy=".26" r=".98"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f7f7fb"/><stop offset="1" stop-color="#cfd3e2"/></radialGradient></defs><g class="gtl"><path d="M-8 6Q-46 24-92 4" stroke="url(#sygt)" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="-60" cy="2" r="2" fill="#fff6c8"/><circle cx="-34" cy="12" r="1.6" fill="#fff6c8"/></g><polygon points="${sStar(0, 4, 17, 8.4)}" fill="url(#sygs)" stroke="#ffc83d" stroke-width="5" stroke-linejoin="round"/><circle class="gng" cx="0" cy="-22" r="40" fill="url(#sygg)"/><g class="gy"><path d="M1 -38Q6 -46 4 -52" stroke="#a79bdc" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="4" cy="-55" r="9" fill="url(#sygg)"/><polygon points="${sStar(4, -55, 5.8, 2.8)}" fill="url(#sygs)" stroke="#ffc83d" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -39C10 -39 15.5 -29 15.5 -19C15.5 -8 9 -2 0 -2C-9 -2 -15.5 -8 -15.5 -19C-15.5 -29 -10 -39 0 -39Z" fill="url(#sygb)"/><ellipse cx="-6.4" cy="-30" rx="3.2" ry="5.4" fill="#fff" opacity=".6" transform="rotate(18 -6.4 -30)"/><path d="M-9.2 -23q3.4 3.2 6.8 0M2.4 -23q3.4 3.2 6.8 0" stroke="#4a4290" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-2.8 -16.4q2.8 2.6 5.6 0" stroke="#7a6cc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#efb63e"><circle cx="-11.8" cy="-18.4" r="1.1"/><circle cx="-9.6" cy="-16" r="1.1"/><circle cx="-12.6" cy="-15.2" r=".9"/><circle cx="11.8" cy="-18.4" r="1.1"/><circle cx="9.6" cy="-16" r="1.1"/><circle cx="12.6" cy="-15.2" r=".9"/></g><circle cx="-14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/><circle cx="14.8" cy="-10" r="4.6" fill="#f6f6fa" stroke="#cbd0e0" stroke-width="1"/></g>`;
const GUYAQ = GUYSVG.split("#ffe27a")
  .join("#bfeaff")
  .split("#fff6c8")
  .join("#e9fbff")
  .split("#fff3c0")
  .join("#d6f3ff");
let SGY = null;
let sBusy = !1;
let sFrag = 0;
let sMT = 0;
const SBOT = 230;
const SDEFS = (e) => {
  const t = "n" === e,
    a = (e) => (t ? scMix(e, "#232a68", 0.34) : e),
    s = (t, s, n, o = 'cx=".35" cy=".3" r=".9"') =>
      `<radialGradient id="${t}${e}" ${o}><stop offset="0" stop-color="${a(s)}"/><stop offset="1" stop-color="${a(n)}"/></radialGradient>`,
    n = (t, s, n, o = 'x1="0" y1="0" x2="0" y2="1"') =>
      `<linearGradient id="${t}${e}" ${o}><stop offset="0" stop-color="${a(s)}"/><stop offset="1" stop-color="${a(n)}"/></linearGradient>`;
  return (
    `<radialGradient id="syshd${e}"><stop offset="0" stop-color="#2a2258" stop-opacity="${t ? 0.5 : 0.3}"/><stop offset="1" stop-color="#2a2258" stop-opacity="0"/></radialGradient>` +
    n("sywd", "#dba46c", "#aa7144", 'x1="0" y1="0" x2="1" y2="0"') +
    s("sywt", "#b8f1f9", "#4fbfe3", 'cx=".4" cy=".35" r=".8"') +
    s("synw", "#ffffff", "#cfe0f6", 'cx=".35" cy=".3" r=".85"') +
    s("symc", "#d9bcff", "#a77be0") +
    s("sysk", "#ffe3ee", "#ffb6cf") +
    s("sypa0", "#ffe0b8", "#ffa87a") +
    s("sypa1", "#cfe8ff", "#7ab4ee") +
    s("sypa2", "#ffd3e6", "#e58ec0") +
    `<radialGradient id="sygl${e}"><stop offset="0" stop-color="${t ? "#ffe9a0" : "#fff3c0"}" stop-opacity="${t ? 0.95 : 0.75}"/><stop offset="1" stop-color="${t ? "#ffe9a0" : "#fff3c0"}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="sycm${e}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset="1" stop-color="#ffd36a" stop-opacity="0"/></linearGradient>` +
    n("sypd0", "#eaf7fb", "#b5d6e2") +
    n("sypd1", "#fff2e6", "#f5cfa8") +
    s("syprl", "#ffffff", "#d8b4cf") +
    s("syprg", "#f1f8fb", "#98b4c4") +
    s("systd", "#fff6c2", "#ffc83d") +
    s("systl", "#f1f3ff", "#aab6e6") +
    s("sysn", "#e3e7f6", "#9ca6cf") +
    `<linearGradient id="syfg${e}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t ? "#12163f" : "#d6d0ff"}" stop-opacity="${t ? 0.5 : 0.55}"/><stop offset=".6" stop-color="${t ? "#12163f" : "#d6d0ff"}" stop-opacity="${t ? 0.4 : 0.45}"/><stop offset="1" stop-color="${t ? "#12163f" : "#d6d0ff"}" stop-opacity="0"/></linearGradient>` +
    (t
      ? `<linearGradient id="syau${e}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6bf0b8"/><stop offset=".55" stop-color="#7aa8ff"/><stop offset="1" stop-color="#f08ad8"/></linearGradient>` +
        ["#8a6cff", "#4fc3e6", "#ff8ccf"]
          .map(
            (e, t) =>
              `<radialGradient id="synb${t}n"><stop offset="0" stop-color="${e}" stop-opacity=".5"/><stop offset="1" stop-color="${e}" stop-opacity="0"/></radialGradient>`,
          )
          .join("")
      : "")
  );
};
const sDefsC = (e, t, a) => {
  const s = "n" === a,
    n = s ? SKN : SKD,
    o = s ? "#0a2a58" : "#3f7090";
  return `<linearGradient id="sygr${e}${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n[e + 1]}"/><stop offset="1" stop-color="${n[e]}"/></linearGradient><radialGradient id="syfo${e}${a}" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="${scLt(t.c[0], 0.3)}"/><stop offset=".5" stop-color="${t.c[0]}"/><stop offset="1" stop-color="${t.c[1]}"/></radialGradient><linearGradient id="syro${e}${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.r[0]}"/><stop offset="1" stop-color="${t.r[1]}"/></linearGradient><radialGradient id="syrk${e}${a}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${t.k[1]}"/><stop offset="1" stop-color="${t.k[0]}"/></radialGradient><linearGradient id="syit${e}${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.L[0]}"/><stop offset="1" stop-color="${t.L[1]}"/></linearGradient><linearGradient id="syund${e}${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${scMix(t.L[1], o, 0.34)}"/><stop offset="1" stop-color="${scMix(t.L[1], o, 0.7)}"/></linearGradient>`;
};
const sPad = (e, t, a, s, n, o) => {
  const i = "n" === o;
  return `<ellipse cx="${e}" cy="${t + 5}" rx="${a}" ry="${s}" fill="${n ? "#e6b08a" : i ? "#3a6a98" : "#8fb8cc"}"/><ellipse cx="${e}" cy="${t}" rx="${a}" ry="${s}" fill="url(#sypd${n ? 1 : 0}${o})"/><ellipse cx="${e}" cy="${t - 1}" rx="${a - 7}" ry="${s - 3.5}" fill="#fff" opacity="${i ? 0.25 : 0.4}"/>`;
};
const sPill = (e, t, a, s, n, o) => {
  const i = "n" === o;
  return `<rect x="${e - (n = n || 22) / 2}" y="${t}" width="${n}" height="15" rx="7.5" fill="${i ? "#161a4a" : "#fff"}" opacity="${i ? 0.84 : 0.95}"/><text x="${e}" y="${t + 11}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${s ? (i ? "#ffd86b" : "#9a6200") : i ? "#aab6f0" : "#5a64a0"}">${a}</text>`;
};
function sNode(e, t, a, s, n) {
  ((t = +t), (a = +a));
  const o = "n" === n,
    i = e <= s.p,
    r = e === s.p,
    l = e > 0 && e % 10 == 0,
    c = e > 0 && e % 5 == 0 && !l;
  if (0 === e)
    return `<g>${sPad(t, a, 30, 11, !0, n)}<path d="M${t + 13} ${a - 4}V${a - 36}" stroke="#a07850" stroke-width="3" stroke-linecap="round"/><path d="M${t + 13} ${a - 36}L${t - 3} ${a - 30}L${t + 13} ${a - 24}Z" fill="#ff8fa3" stroke="#ff8fa3" stroke-width="3" stroke-linejoin="round"/>${sPill(t, a + 2, "Départ", !0, 56, n)}</g>`;
  if (l) {
    const i = r && s.bw < e,
      l = s.bw >= e,
      c = a - 4,
      d = t + (t < 195 ? 62 : -62);
    let f = `<g>${sPad(t, a, 30, 11, l, n)}<ellipse cx="${d}" cy="${a + 2}" rx="34" ry="9" fill="url(#syshd${n})"/>${i ? `<circle cx="${d}" cy="${a - 28}" r="46" fill="#ffb43a" opacity="${o ? 0.3 : 0.25}" class="spulse"/>` : ""}`;
    f += `<path d="M${d - 27} ${c}Q${d - 33} ${c - 36} ${d - 15} ${c - 48}Q${d} ${c - 56} ${d + 15} ${c - 48}Q${d + 33} ${c - 36} ${d + 27} ${c}Z" fill="url(#sysn${n})" stroke="${o ? "#6a76b8" : "#8d97c4"}" stroke-width="2" stroke-linejoin="round"/><g fill="${o ? "#63b87c" : "#86e093"}"><circle cx="${d - 15}" cy="${c - 50}" r="7"/><circle cx="${d}" cy="${c - 55}" r="9"/><circle cx="${d + 14}" cy="${c - 50}" r="7"/></g><ellipse cx="${d - 12}" cy="${c - 36}" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-30 ${d - 12} ${c - 36})"/>`;
    const u = c - 28,
      h = o ? "#2a2f6a" : "#4a5384";
    return (
      (f += l
        ? `<path d="M${d - 14} ${u}q4.5 -5 9 0M${d + 5} ${u}q4.5 -5 9 0" stroke="${h}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${d - 6} ${u + 9}q6 5 12 0" stroke="${h}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${d - 16}" cy="${u + 6}" r="3.6" fill="#ff9fb2" opacity=".75"/><circle cx="${d + 16}" cy="${u + 6}" r="3.6" fill="#ff9fb2" opacity=".75"/><circle cx="${d}" cy="${c - 80}" r="9" fill="url(#syprl${n})" stroke="#e8b8d0" stroke-width="2"/><ellipse cx="${d - 3}" cy="${c - 83}" rx="3" ry="1.8" fill="#fff" opacity=".85"/>`
        : i
          ? `<circle cx="${d - 9}" cy="${u}" r="6.6" fill="#fff"/><circle cx="${d + 9}" cy="${u}" r="6.6" fill="#fff"/><circle cx="${d - 9}" cy="${u + 0.6}" r="3.8" fill="#ffae2e"/><circle cx="${d + 9}" cy="${u + 0.6}" r="3.8" fill="#ffae2e"/><circle cx="${d - 9}" cy="${u + 0.6}" r="1.8" fill="#4a3320"/><circle cx="${d + 9}" cy="${u + 0.6}" r="1.8" fill="#4a3320"/><path d="M${d - 16} ${u - 10}L${d - 4} ${u - 7}M${d + 16} ${u - 10}L${d + 4} ${u - 7}" stroke="${h}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${d}" cy="${u + 13}" rx="3.4" ry="2.6" fill="${h}"/>`
          : `<path d="M${d - 14} ${u}h9M${d + 5} ${u}h9" stroke="${o ? "#4a5499" : "#6a74a6"}" stroke-width="2.4" stroke-linecap="round"/><path d="M${d - 5} ${u + 12}h10" stroke="${o ? "#4a5499" : "#6a74a6"}" stroke-width="2.2" stroke-linecap="round"/>`),
      f + sPill(t, a + 2, e, l, 22, n) + "</g>"
    );
  }
  const d = c ? 20 : 16.5,
    f = a - 13;
  return `<g>${sPad(t, a, c ? 27 : 24, c ? 11 : 10, i, n)}${r ? `<circle cx="${t}" cy="${f}" r="${d + 16}" fill="#fff3b0" opacity="${o ? 0.5 : 0.42}" class="spulse"/>` : ""}${c ? `<circle cx="${t}" cy="${f}" r="${d + 9}" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="0.1 6.4" stroke-linecap="round" opacity=".95"/>` : ""}<circle cx="${t}" cy="${f}" r="${(0.82 * d).toFixed(1)}" fill="url(#${i ? "syprl" : "syprg"}${n})" stroke="${i ? "#e8b8d0" : o ? "#5f86b0" : "#8fb4c8"}" stroke-width="3.5"/><ellipse cx="${t - 4.5}" cy="${f - 6}" rx="4.2" ry="2.3" fill="#fff" opacity=".6" transform="rotate(-30 ${t - 4.5} ${f - 6})"/>${sPill(t, a + 2, e, i, 22, n)}</g>`;
}
function sCrash(e) {
  const t = "n" === e,
    a = sPal(0, t),
    s = sPP(0, t),
    n = scMix(a.L[1], t ? "#1d2150" : "#7a5f6a", 0.5),
    o = scLt(n, t ? 0.14 : 0.3),
    i = scMix(n, t ? "#0c0e30" : "#3a2a40", 0.55),
    r = t ? "#c9d0ff" : "#ffffff",
    l = (t, a, n, o, i) => {
      const r = SK[t];
      return `<g transform="translate(${a} ${n}) scale(${o})">${r.air || r.flat ? "" : `<ellipse cx="0" cy="2" rx="${(1.15 * r.w).toFixed(1)}" ry="${(0.34 * r.w).toFixed(1)}" fill="url(#syshd${e})"/>`}${r.f(s, i || 0)}</g>`;
    },
    c = (e, t, a, s) =>
      `<polygon points="${sStar(0, 0, a, 0.48 * a)}" transform="translate(${e} ${t}) rotate(${s})" fill="url(#sygs)" stroke="#ffc83d" stroke-width="2.4" stroke-linejoin="round"/>`;
  let d = `<ellipse cx="178" cy="1632" rx="130" ry="62" fill="url(#sygl${e})" opacity="${t ? 0.6 : 0.3}"/><ellipse cx="178" cy="1644" rx="96" ry="35" fill="${n}" opacity=".38"/>`;
  return (
    (d += `<path d="M236 1646C268 1652 312 1650 356 1630" fill="none" stroke="${o}" stroke-width="30" stroke-linecap="round" opacity=".5"/><path d="M236 1646C268 1652 312 1650 356 1630" fill="none" stroke="${n}" stroke-width="20" stroke-linecap="round" opacity=".75"/>`),
    (d += [
      [262, 1659, 5, 3],
      [290, 1662, 4, 2.6],
      [318, 1654, 5.5, 3],
      [246, 1632, 4, 2.4],
      [302, 1636, 4.5, 2.6],
    ]
      .map((e) => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}" fill="${n}"/>`)
      .join("")),
    (d += `<ellipse cx="178" cy="1636" rx="67" ry="26" fill="${o}"/><ellipse cx="178" cy="1640" rx="56" ry="20" fill="${i}"/><ellipse cx="178" cy="1639" rx="48" ry="15" fill="url(#sygl${e})" opacity="${t ? 0.95 : 0.7}"/>`),
    (d += l("seagrass", 232, 1630, 1.1) + l("seagrass", 264, 1640, 1) + l("seagrass", 296, 1644, 1.1)),
    (d += `<circle cx="172" cy="1630" r="46" fill="url(#sygl${e})" opacity="${t ? 0.9 : 0.55}" class="spulse"/><g transform="translate(172 1632) rotate(-24)"><polygon points="${sStar(0, 0, 31, 15)}" fill="url(#sygs)" stroke="#ffc83d" stroke-width="6" stroke-linejoin="round"/><path d="M-5 -7L2 0L-3 7" stroke="#c98f1a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><ellipse cx="-7" cy="-12" rx="5" ry="2.6" fill="#fff" opacity=".6" transform="rotate(-30 -7 -12)"/></g>`),
    (d += `<path d="M113 1642A65 25 0 0 0 243 1642" fill="none" stroke="${o}" stroke-width="10" stroke-linecap="round"/><ellipse cx="146" cy="1655" rx="22" ry="7" fill="${n}"/><ellipse cx="204" cy="1657" rx="18" ry="6" fill="${n}"/>`),
    (d += c(250, 1648, 6, 20) + c(300, 1650, 7, -14) + c(334, 1640, 5, 30) + c(128, 1632, 5, -20)),
    (d +=
      l("coral", 58, 1646, 1.15) +
      l("coral", 294, 1588, 0.85) +
      l("shell", 130, 1596, 1) +
      l("stones", 96, 1606, 0.95) +
      l("anemone", 104, 1688, 1, 1) +
      l("anemone", 252, 1690, 0.9) +
      l("rock", 286, 1676, 0.8)),
    (d +=
      l("seagrass", 136, 1692, 1.1) +
      l("seagrass", 214, 1702, 1) +
      l("seagrass", 268, 1670, 1.1) +
      l("seagrass", 78, 1620, 1) +
      l("seagrass", 236, 1606, 1) +
      l("seagrass", 150, 1604, 1) +
      l("seagrass", 72, 1678, 1.1) +
      l("seagrass", 276, 1612, 1)),
    (d += `<circle cx="186" cy="1598" r="11" fill="${r}" opacity=".34"/><circle cx="196" cy="1578" r="15" fill="${r}" opacity=".26" class="spulse"/><circle cx="207" cy="1555" r="19" fill="${r}" opacity=".2"/>`),
    (d +=
      l("bubbles", 64, 1856, 1.2) +
      l("bubbles", 322, 1890, 1) +
      l("bubbles", 342, 1790, 1.1) +
      l("bubbles", 44, 1806, 0.9) +
      l("bubbles", 196, 1912, 1.2) +
      l("bubbles", 352, 1766, 1) +
      l("bubbles", 26, 1744, 0.8)),
    d
  );
}
window.sNT = [
  ["#232a68", "#1d3a7c", "#3a3a8a", "#d6dcff"],
  ["#0f4452", "#0e5a66", "#1a6a7a", "#c8fbff"],
  ["#3a2272", "#4a2a8a", "#6a3aa8", "#e6d6ff"],
  ["#16443a", "#1c5a46", "#2a6a52", "#d2ffe4"],
  ["#5a2150", "#6a2a60", "#8a3a78", "#ffd6f2"],
  ["#2a3a6e", "#34508a", "#4a62a8", "#dbe6ff"],
  ["#5a3524", "#6a4430", "#8a5a3a", "#ffe6c8"],
  ["#12306a", "#0e4a8a", "#1a5ab0", "#c8e4ff"],
];
window.sNS = ["#bff6ff", "#d6fff0", "#ffe6ff", "#e6ffd0", "#ffd9ec", "#dfe8ff", "#ffe8b8", "#cfeaff"];
window.sNL = [
  ["#ffd86b", "#ff9ec8", "#8affff"],
  ["#8affff", "#b8ffcf", "#ffe58a"],
  ["#d6a6ff", "#ff9ec8", "#ffd86b"],
  ["#b8ff8a", "#8affd0", "#ffe58a"],
  ["#ff9ec8", "#ffb87a", "#d6a6ff"],
  ["#a8c4ff", "#8affff", "#ffd86b"],
  ["#ffb87a", "#ffd86b", "#ff9ec8"],
  ["#8ab8ff", "#8affff", "#d6a6ff"],
];
function sNX(e) {
  const n = rng(900 + 13 * e),
    T = sNT[e % 8],
    L = sNL[e % 8],
    id = "synt" + e;
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[2]}" stop-opacity=".5"/><stop offset=".55" stop-color="${T[1]}" stop-opacity=".18"/><stop offset="1" stop-color="${T[0]}" stop-opacity="0"/></linearGradient></defs><rect width="390" height="${SH}" fill="url(#${id})"/>`;
  if (e % 3 === 1 || e % 4 === 2) {
    for (let k = 0; k < 2; k++) {
      const y = 120 + k * 420 + n() * 160;
      o += `<path d="M-10 ${y.toFixed(0)}Q100 ${(y - 80).toFixed(0)} 200 ${(y - 24).toFixed(0)}T400 ${(y - 50).toFixed(0)}V${(y - 130).toFixed(0)}Q300 ${(y - 170).toFixed(0)} 190 ${(y - 110).toFixed(0)}T-10 ${(y - 150).toFixed(0)}Z" fill="${L[k % 3]}" opacity=".08" class="spulse"/>`;
    }
  }
  for (let k = 0; k < 9; k++) {
    const c = L[k % 3],
      x = (20 + 350 * n()).toFixed(0),
      y = (n() * SH).toFixed(0),
      d = (3 * n()).toFixed(1);
    o += `<circle cx="${x}" cy="${y}" r="${(9 + 8 * n()).toFixed(0)}" fill="${c}" opacity=".15" class="spulse" style="animation-delay:-${d}s"/><circle cx="${x}" cy="${y}" r="${(1.6 + 1.4 * n()).toFixed(1)}" fill="${c}" opacity=".95" class="stw" style="animation-delay:-${d}s"/>`;
  }
  return o;
}
function sSkyBg(e, t, a) {
  const s = "n" === t,
    n = rng(55 + 7 * e);
  let o = "";
  if (!s) {
    o +=
      '<defs><linearGradient id="sqrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
    for (let i = 0; i < 4; i++) {
      const x = 30 + i * 95 + n() * 30;
      o += `<path d="M${x.toFixed(0)} 0L${(x + 60).toFixed(0)} 0L${(x + 25 - 30 * n()).toFixed(0)} ${SH}L${(x - 40).toFixed(0)} ${SH}Z" fill="url(#sqrg)" opacity=".1" class="qray" style="animation-delay:-${(2 * i).toFixed(0)}s"/>`;
    }
    let b = "";
    for (let i = 0; i < 22; i++)
      b += `<circle cx="${(390 * n()).toFixed(0)}" cy="${(n() * SH).toFixed(0)}" r="${(1.5 + 3.5 * n()).toFixed(1)}"/>`;
    return o + `<g class="qdrf" fill="none" stroke="#fff" stroke-width="1" opacity=".22">${b}</g>`;
  }
  if (0 === e) {
    const e = rng(555);
    o +=
      '<ellipse cx="120" cy="1800" rx="230" ry="110" fill="url(#synb1n)"/><ellipse cx="330" cy="1620" rx="170" ry="90" fill="url(#synb2n)"/>';
    let t = "";
    for (let a = 0; a < 26; a++)
      t += `<circle cx="${(390 * e()).toFixed(0)}" cy="${(SH + 440 * e()).toFixed(0)}" r="${(0.5 + 1.2 * e()).toFixed(1)}" opacity="${(0.35 + 0.55 * e()).toFixed(2)}"${a % 6 == 0 ? ` class="stw" style="animation-delay:-${(3 * e()).toFixed(1)}s"` : ""}/>`;
    o += `<g fill="#bff6ff">${t}</g>`;
  }
  for (let e = 0; e < 6; e++)
    o += `<ellipse cx="${(390 * n()).toFixed(0)}" cy="${(100 + 1300 * n()).toFixed(0)}" rx="${(140 + 110 * n()).toFixed(0)}" ry="${(80 + 70 * n()).toFixed(0)}" fill="url(#synb${e % 3}n)" transform="rotate(${(60 * n() - 30).toFixed(0)} 195 750)"/>`;
  if (9 === e)
    for (const e of [160, 520, 880, 1240])
      o += `<path d="M-10 ${e}Q100 ${e - 90} 200 ${e - 30}T400 ${e - 60}V${e - 150}Q300 ${e - 190} 190 ${e - 130}T-10 ${e - 170}Z" fill="url(#syaun)" opacity=".2"/>`;
  let i = "";
  for (let e = 0; e < 54; e++)
    i += `<circle cx="${(390 * n()).toFixed(0)}" cy="${(n() * SH).toFixed(0)}" r="${(0.5 + 1.2 * n()).toFixed(1)}" opacity="${(0.35 + 0.55 * n()).toFixed(2)}"${e % 6 == 0 ? ` class="stw" style="animation-delay:-${(3 * n()).toFixed(1)}s"` : ""}/>`;
  return o + sNX(e) + `<g fill="${sNS[e % 8]}">${i}</g>`;
}
function sIslSVG(e, t, a) {
  const s = "n" === t,
    n = sIsl(e);
  let o = "",
    i = "";
  return (
    n.forEach((a, n) => {
      const { x: r, y: l, rx: c, ry: d, a: f, boss: u } = a,
        h = rng(2e3 + 31 * e + n),
        p = d * (u ? 1.8 : 1.65),
        m = (h() - 0.5) * c * 0.3,
        b = `translate(${r.toFixed(1)} ${l.toFixed(1)}) rotate(${f.toFixed(1)})`;
      o += `<g transform="${b}">${s ? `<ellipse cy="${(0.2 * d).toFixed(0)}" rx="${(1.25 * c).toFixed(0)}" ry="${(1.5 * d).toFixed(0)}" fill="url(#sygl${t})" opacity=".14"/>` : ""}<path d="M${-c} 0C${(0.95 * -c).toFixed(1)} ${(0.9 * d).toFixed(1)} ${(0.45 * -c + m).toFixed(1)} ${(0.78 * p).toFixed(1)} ${m.toFixed(1)} ${p.toFixed(1)}C${(0.45 * c + m).toFixed(1)} ${(0.78 * p).toFixed(1)} ${(0.95 * c).toFixed(1)} ${(0.9 * d).toFixed(1)} ${c} 0Z" fill="url(#syund${e}${t})"/>`;
      for (let a = 0; a < 2; a++) {
        const s = (a ? 1 : -1) * c * (0.55 + 0.25 * h()),
          n = p * (0.5 + 0.3 * h()),
          i = 3.5 + 3.5 * h();
        o += `<ellipse cx="${s.toFixed(1)}" cy="${n.toFixed(1)}" rx="${i.toFixed(1)}" ry="${(0.8 * i).toFixed(1)}" fill="url(#syund${e}${t})" opacity=".85"/>`;
      }
      ((o += "</g>"),
        (i += `<g transform="${b}"><ellipse cy="7" rx="${c}" ry="${d}" fill="url(#syund${e}${t})"/><ellipse rx="${c}" ry="${d}" fill="url(#syit${e}${t})"/><ellipse cy="${(0.12 * -d).toFixed(1)}" rx="${(0.88 * c).toFixed(1)}" ry="${(0.8 * d).toFixed(1)}" fill="#fff" opacity="${s ? 0.1 : 0.2}"/><ellipse rx="${c}" ry="${d}" fill="none" stroke="${s ? "#a9b5f5" : "#fff"}" stroke-width="2" opacity=".5"/></g>`));
    }),
    o + i
  );
}
const sRibbon = (e, t, a) => {
  const s = (t, a, s) =>
    `<path d="${e}" fill="none" stroke="${t}" stroke-width="${a}" stroke-linecap="round" stroke-linejoin="round"${s ? ` opacity="${s}"` : ""}/>`;
  return (
    s(a ? "#8a96e8" : "#ffffff", 74, a ? 0.16 : 0.4) +
    s(t.p[1], 50, a ? 0.6 : 0.9) +
    s(t.p[0], 40, a ? 0.92 : 1) +
    s(t.p[2], 14, 0.55) +
    `<path d="${e}" fill="none" stroke="#fff" stroke-width="4.6" stroke-dasharray="0.1 12" stroke-linecap="round" opacity=".9"/>`
  );
};
function sMapSVG(e, t) {
  const a = "n" === t,
    s = sCh(e.p),
    n = Math.min(CHP.length, s + 2),
    o = (SMAP - n) * SH,
    i = (e) => (SMAP - 1 - e) * SH,
    r = [],
    l = [],
    c = [];
  let d = SDEFS(t),
    f = "",
    u = "",
    h = "";
  for (let o = 0; o < n; o++) {
    const n = sPal(o, a),
      p = sGeo(o),
      m = i(o),
      b = r.length;
    p.pts.forEach((e) => r.push([e[0], e[1] + m]));
    const g = (e) => (0 === o ? 1 + e : e);
    0 === o && ((l[0] = b + p.ix[1]), (c[0] = [p.P[1][0], p.P[1][1] + m]));
    for (let e = 1; e <= 10; e++)
      ((l[10 * o + e] = b + p.ix[g(e)]), (c[10 * o + e] = [p.P[g(e)][0], p.P[g(e)][1] + m]));
    d += sDefsC(o, n, t);
    const E = p.pts.map((e, t) => (t ? "L" : "M") + e[0].toFixed(1) + " " + e[1].toFixed(1)).join("");
    u += `<g transform="translate(0 ${m})">${sSkyBg(o, t, n)}</g>`;
    let y =
      `<g transform="translate(0 ${m})">` +
      sDecor(o, a, "b") +
      sIslSVG(o, t, n) +
      sRibbon(E, n, a) +
      (0 === o ? sCrash(t) : "") +
      sDecor(o, a, "g");
    {
      const t = Math.max(b, l[0]),
        s = Math.min(b + p.pts.length - 1, e.p > 0 ? l[e.p] : 0);
      e.p > 0 &&
        s > t &&
        (y += `<path d="${p.pts
          .slice(t - b, s - b + 1)
          .map((e, t) => (t ? "L" : "M") + e[0].toFixed(1) + " " + e[1].toFixed(1))
          .join(
            "",
          )}" fill="none" stroke="${a ? "#ffd86b" : "#ffc83d"}" stroke-width="5.5" stroke-dasharray="0.1 12" stroke-linecap="round"/>`);
    }
    y += sDecor(o, a, "f");
    for (let a = 0 === o ? 0 : 1; a <= 10; a++) {
      const s = 10 * o + a,
        n = c[s];
      y += sNode(s, n[0].toFixed(1), (n[1] - m).toFixed(1), e, t);
    }
    (o > s && (y += `<rect width="390" height="1500" fill="url(#syfg${t})"/>`),
      (h += `<g transform="translate(0 ${m})"><rect x="62" y="14" width="266" height="46" rx="23" fill="${a ? "#161a4a" : "#fff"}" opacity="${a ? 0.8 : 0.92}"/><text x="195" y="32" text-anchor="middle" font-size="10.5" font-weight="800" letter-spacing="1.4" fill="${a ? "#aeb8f2" : "#2f7a96"}">CHAPITRE ${o + 1} · ${n.s.toUpperCase()}</text><text x="195" y="51" text-anchor="middle" font-size="16.5" font-weight="600" font-family="Fraunces,Georgia,serif" fill="${a ? "#fff" : "#0f4565"}">${n.t}</text></g>`),
      (f += y + "</g>"));
  }
  const p = c[e.p];
  return (
    (SGY = { pts: r, nodeIx: l, NXY: c, vb0: o, R: n, cur: [p[0], p[1]] }),
    `<svg id="${a ? "smapn" : "smap"}" class="${a ? "smn" : "smd"}" viewBox="0 ${o} 390 ${n * SH + 440}"${a ? ' aria-hidden="true"' : ` role="img" aria-label="Carte du voyage : étape ${e.p} sur ${SMX}"`}><defs>${d}</defs>${u}${f}${h}</svg>`
  );
}
function sSky() {
  const e = $("#stg");
  if (!e) return;
  const t = aqSky(),
    v = t.s.toFixed(3),
    g = skyFond(t.s);
  // seulement ce qui change : chaque écriture sur body ou #stg refait le style des ~8 600 éléments de la carte
  (e.style.getPropertyValue("--sun") !== v && e.style.setProperty("--sun", v),
    document.body.style.getPropertyValue("--gs") !== g && document.body.style.setProperty("--gs", g),
    e.dataset.ph !== t.ph && (e.dataset.ph = t.ph));
  // carte laissée vide (data-lz) parce qu'elle ne se voyait pas : remplie quand l'heure la rend visible
  let f = 0;
  e.querySelectorAll("svg[data-lz]").forEach((g) => {
    const n = g.id === "smapn";
    if ((n ? "day" : "night") === t.ph || "undefined" == typeof sCa || !sCa || !sCa.lz) return;
    const h = sCa.lz[g.id];
    h && ((g.outerHTML = h), (f = 1));
  });
  const m = f && $("#smv");
  m && ((m.dataset.wk = ""), sWide());
}
function sWide() {
  const m = $("#smv"),
    g = $("#stg");
  if (!m || !g) return;
  // même fenêtre que la dernière fois : bandes de côté déjà posées
  const wk = innerWidth + "x" + innerHeight + (sxOn() ? "x" : "");
  if (m.dataset.wk === wk) return;
  m.dataset.wk = wk;
  m.querySelectorAll(".smx").forEach((e) => e.remove());
  g.classList.remove("wd");
  const W = g.clientWidth,
    S = Math.floor((innerWidth - W) / 2);
  if (S < 24) return;
  g.classList.add("wd");
  const H = m.offsetHeight || 5e3,
    X = sxOn();
  X &&
    m.querySelectorAll("svg circle").forEach((c) => {
      const x = +c.getAttribute("cx");
      (x < 0 || x > 390) && +c.getAttribute("r") <= 3.5 && c.remove();
    });
  const R = rng(X ? 91 : 57),
    pal = X ? ["255,120,110", "90,200,140", "255,214,120"] : ["255,214,120", "255,184,140", "190,200,255"];
  for (const sd of [-1, 1]) {
    const d = document.createElement("div");
    d.className = "smx";
    d.style.cssText = "left:" + (sd < 0 ? -S : W) + "px;width:" + S + "px";
    let h = X ? "" : '<div class="smst"></div>';
    for (let k = 0; k < Math.round(H / 330); k++) {
      const z = 22 + 34 * R();
      h +=
        '<i class="smo" style="left:' +
        (R() * (S - z)).toFixed(0) +
        "px;top:" +
        (R() * H).toFixed(0) +
        "px;width:" +
        z.toFixed(0) +
        "px;height:" +
        z.toFixed(0) +
        "px;--c:" +
        pal[k % 3] +
        ";animation-delay:-" +
        (7 * R()).toFixed(1) +
        "s;animation-duration:" +
        (6 + 5 * R()).toFixed(1) +
        's"></i>';
    }
    for (let k = 0; k < Math.round(H / 520); k++) {
      const w = 110 + 110 * R();
      h +=
        '<i class="smc" style="left:' +
        (R() * (S - w * 0.6) - w * 0.2).toFixed(0) +
        "px;top:" +
        (R() * H).toFixed(0) +
        "px;width:" +
        w.toFixed(0) +
        "px;height:" +
        (0.3 * w).toFixed(0) +
        "px;animation-delay:-" +
        (30 * R()).toFixed(1) +
        's"></i>';
    }
    if (!X) {
      const L =
          '<svg viewBox="0 0 20 30"><circle cx="10" cy="15" r="9" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="1.6" stroke-opacity=".8"/><ellipse cx="6.5" cy="10.5" rx="2.6" ry="1.6" fill="#fff" opacity=".85"/></svg>',
        I =
          '<svg viewBox="0 0 60 42"><path d="M8 21Q30 4 50 21Q30 38 8 21Z" fill="#ffb36b"/><path d="M50 21L60 12V30Z" fill="#ffb36b"/><circle cx="18" cy="18" r="2.4" fill="#2a2a4a"/></svg>',
        P =
          '<svg viewBox="0 0 120 50"><g fill="currentColor"><circle cx="30" cy="32" r="16"/><circle cx="53" cy="22" r="20"/><circle cx="80" cy="30" r="17"/><rect x="22" y="30" width="72" height="18" rx="9"/></g></svg>';
      for (let k = 0; k < Math.round(H / 260); k++) {
        const z = 16 + 12 * R();
        h +=
          '<span class="sml" style="left:' +
          (R() * (S - z)).toFixed(0) +
          "px;top:" +
          (R() * H).toFixed(0) +
          "px;width:" +
          z.toFixed(0) +
          "px;animation-delay:-" +
          (9 * R()).toFixed(1) +
          "s;animation-duration:" +
          (6 + 5 * R()).toFixed(1) +
          's">' +
          L +
          "</span>";
      }
      for (let k = 0; k < Math.round(H / 380); k++) {
        const z = 100 + 90 * R();
        h +=
          '<span class="smp" style="left:' +
          (R() * (S - z * 0.7) - z * 0.15).toFixed(0) +
          "px;top:" +
          (R() * H).toFixed(0) +
          "px;width:" +
          z.toFixed(0) +
          'px">' +
          P +
          "</span>";
      }
    }
    ((d.innerHTML = h), m.appendChild(d));
  }
}
function sHudPos() {
  const B = document.body.style,
    P = (k, v) => B.getPropertyValue(k) !== v && B.setProperty(k, v);
  let y = null;
  try {
    const e = $(".shb[data-a=sbook]");
    e && (y = e.getBoundingClientRect().top.toFixed(0) + "px");
  } catch (e) {}
  const e = $(".shc"),
    z = e ? (e.getBoundingClientRect().bottom + 7).toFixed(0) + "px" : null;
  (y && P("--pby", y), z && P("--rt", z));
}
function sPlace(e, t) {
  const a = $("#stg"),
    s = $("#guy"),
    n = $("#smv");
  if (!(a && s && n && SGY)) return;
  n.querySelectorAll("svg.smd:not([data-ar]),svg.smn:not([data-ar])").forEach((v) => {
    const b = v.viewBox.baseVal;
    b && b.height && ((v.style.aspectRatio = b.width + "/" + b.height), v.setAttribute("data-ar", 1));
  });
  const o = a.clientWidth,
    i = a.clientHeight,
    r = o / 390,
    l = (SGY.R * SH + 440) * r;
  ((SGY.cur = [e, t]),
    s.style.getPropertyValue("--k") !== r.toFixed(4) && s.style.setProperty("--k", r.toFixed(4)),
    (s.style.transform =
      "translate3d(" + ((e - 100) * r).toFixed(1) + "px," + ((t - 72 - SGY.vb0) * r).toFixed(1) + "px,0)"));
  const c = Math.max(0, Math.min(l - i + 230, (t - SGY.vb0) * r - 0.46 * i));
  n.style.transform = "translate3d(0," + (-c).toFixed(1) + "px,0)";
}
function sWalk(e, t, a) {
  if (!$("#guy") || !SGY) return void a();
  const s = SGY.pts.slice(SGY.nodeIx[e], SGY.nodeIx[t] + 1),
    n = [0];
  for (let e = 1; e < s.length; e++)
    n.push(n[e - 1] + Math.hypot(s[e][0] - s[e - 1][0], s[e][1] - s[e - 1][1]));
  const o = n[n.length - 1],
    i = wRM ? 500 : Math.min(3400, 1200 + 4 * o),
    r = performance.now(),
    l = (e) => {
      if (!$("#guy")) return void a();
      const t = Math.min(1, (e - r) / i),
        c = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
        [d, f] = ((e) => {
          let t = 1;
          for (; t < n.length - 1 && n[t] < e;) t++;
          const a = (e - n[t - 1]) / (n[t] - n[t - 1] || 1);
          return [s[t - 1][0] + (s[t][0] - s[t - 1][0]) * a, s[t - 1][1] + (s[t][1] - s[t - 1][1]) * a];
        })(o * c);
      (sPlace(d, f), t < 1 ? requestAnimationFrame(l) : a());
    };
  requestAnimationFrame(l);
}
const sMsg = (e) => {
  const t = $("#m");
  t &&
    ((t.textContent = e),
    clearTimeout(sMT),
    (sMT = setTimeout(() => {
      const t = $("#m");
      t && t.textContent === e && (t.textContent = "");
    }, 4200)));
};
function sHud(e) {
  return `<header class="top shud"><div class="shc" data-a="sstory" role="button" tabindex="0" aria-label="Changer d’histoire"><h1>Histoire</h1><small>${CHP[sCh(e.p)].t} · étape ${e.p} / ${SMX} ▾</small><span class="sty-bar"><b style="width:${((e.p / SMX) * 100).toFixed(1)}%"></b></span></div><div class="sht"><div class="chip" title="Bulles">🫧 ${FLX()}</div><button class="shb" data-a="sbook" aria-label="Relire l’histoire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5"/><path d="M9 8h6"/></svg></button><button class="plfab${PLK && !PLPA ? " on" : ""}" data-a="plr" aria-label="Lecteur de musique"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></div></header>`;
}
function sBar(e) {
  const t = styDust(e),
    a = styGate(e),
    s = e.p >= SMX && !a,
    n = Math.floor(t / 10),
    o = t % 10,
    i = `<span class="orb nac" aria-hidden="true"><i><svg viewBox="0 0 20 20" width="17" height="17"><defs><radialGradient id="orbp" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d8b4cf"/></radialGradient></defs><circle cx="10" cy="10" r="8" fill="url(#orbp)" stroke="#c9a0c4" stroke-width="1"/><ellipse cx="7.4" cy="7" rx="2.4" ry="1.4" fill="#fff" opacity=".85"/></svg></i>${UNL() ? "" : `<span class="ring">${Array.from({ length: o }, (e, t) => `<u class="on" style="--a:${(360 * t) / o}deg"></u>`).join("")}</span>`}</span>`;
  return `<div class="sbar" id="sbar"><div class="sbi"><span class="sdr">${i}<b role="img" aria-label="${UNL() ? "perles illimitées" : n + " perle" + (n > 1 ? "s" : "") + ", " + o + " fragment" + (o > 1 ? "s" : "") + " de nacre sur 10 pour la suivante"}">${UNL() ? "∞" : n}<em>${UNL() ? "" : n > 1 ? "perles" : "perle"}</em></b></span></div><button class="btn${!a && !s && t < 10 ? " low" : ""}" data-a="sgo" ${s || sBusy ? "disabled" : ""}>${a ? "Affronter" : "Avancer"}</button></div>${s || a ? `<div class="sgt" role="status">${s ? "Fin du premier voyage" : "Un gardien bloque le chemin"}</div>` : ""}`;
}
