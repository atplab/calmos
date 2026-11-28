const GENC = {};
function lvB(g) {
  return "caches" === g && caOn() ? CANL : NLS[g];
}
function lvD(g, a) {
  return ((a = void 0 === a ? lv : a), a >= 1e9 ? lvB(g) + a - 1e9 : a);
}
function LVX(A, g, f) {
  if (lv >= 1e9) {
    const d = lvD(g);
    if (A[d]) return A[d];
  }
  const k = g + ":" + lv;
  return GENC[k] || (GENC[k] = f(lv));
}
function lvMA(e) {
  const k0 = ckey(e),
    d = (t) => st.get(k0 + ":" + t, !1) || st.get("k:" + k0.slice(2) + ":" + t, !1);
  let k = 10;
  for (; [...Array(10).keys()].some((t) => d(k - 10 + t));) k += 10;
  return k;
}
const lvShuf = (a, R) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (R() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let WV0 = null;
function wfV() {
  if (WV0) return WV0;
  WV0 = WFR.map((w, i) => ({ w: w, k: nk(w), i: i })).filter(
    (x) =>
      x.k.length >= 3 &&
      !/^(CONNERIES?|CHIANTE?S?|FOUTUE?S?|MERDIQUE|NUL|NULLE|CRETINS?|IDIOTE?S?|DEBILES?|STUPIDES?|HAINE|HAIR|TUE|TUES|TUER|MORTE?S?|NEO|LET|EUT|ETC)$/.test(
        x.k,
      ),
  );
  return WV0;
}
const WBC = {};
const WCV = {};
function wfCand(n, top, need, a) {
  const key = n + ":" + top,
    L0 =
      WBC[key] ||
      (WBC[key] = lvShuf(
        wfV().filter((x) => x.k.length === n && x.i < top),
        rng(1009 * n + top),
      )),
    V = WCV[key + ":" + need] || (WCV[key + ":" + need] = { l: [], p: 0, S: null });
  V.S ||
    (V.S = wfV().filter(
      (x) =>
        x.k.length <= n &&
        x.i < (n <= 5 ? 5e3 : 8e3) &&
        !/^(ETC|LEU|ACE|TAC|FIA|LAI|ACES|ETAT|ETATS)$/.test(x.k),
    ));
  while (V.l.length <= Math.min(a, 500) && V.p < L0.length) {
    const b = L0[V.p++],
      s = V.S.filter((w) => w.k !== b.k && fits(w.k, b.k));
    s.length >= need && V.l.push({ b: b, s: s });
  }
  return V.l.length ? V.l[a % V.l.length] : null;
}
function wfPick(e, N, R) {
  const s = e.s
    .slice()
    .sort((x, y) => x.i - y.i)
    .slice(0, Math.max(N + 3, Math.ceil(1.6 * N)));
  return lvShuf(s, R)
    .slice(0, N)
    .sort((x, y) => x.k.length - y.k.length || x.i - y.i);
}
function wfLen(a, ana) {
  const R = rng(3571 * a + 11),
    x = R();
  return a < 1e3
    ? ana
      ? 5
      : a < 20
        ? 4
        : x < 0.7
          ? 5
          : 4
    : a < 5e3
      ? x < 0.5
        ? 5
        : 6
      : a < 1e4
        ? x < 0.34
          ? 5
          : x < 0.67
            ? 6
            : 7
        : x < 0.34
          ? 6
          : x < 0.67
            ? 7
            : 8;
}
function wfN(a, n) {
  return Math.min({ 4: 5, 5: 6, 6: 8, 7: 10, 8: 12 }[n], 3 + Math.floor(Math.log2(a + 2)));
}
function lvLay(W, R, mx, tg) {
  const G = new Map(),
    D = new Map(),
    P = [],
    K = (r, c) => r + "," + c;
  let r0 = 0,
    r1 = 0,
    c0 = 0,
    c1 = 0;
  const ok = (k, r, c, h) => {
      const dr = h ? 0 : 1,
        dc = h ? 1 : 0;
      if (G.has(K(r - dr, c - dc)) || G.has(K(r + dr * k.length, c + dc * k.length))) return -1;
      let x = 0;
      for (let i = 0; i < k.length; i++) {
        const a = r + dr * i,
          b = c + dc * i,
          q = K(a, b),
          g = G.get(q);
        if (g) {
          if (g !== k[i] || D.get(q).includes(h ? "h" : "v")) return -1;
          x++;
        } else if (G.has(K(a + dc, b + dr)) || G.has(K(a - dc, b - dr))) return -1;
      }
      return x;
    },
    put = (w, r, c, h) => {
      const dr = h ? 0 : 1,
        dc = h ? 1 : 0;
      for (let i = 0; i < w.k.length; i++) {
        const q = K(r + dr * i, c + dc * i);
        (G.set(q, w.k[i]), D.set(q, (D.get(q) || "") + (h ? "h" : "v")));
      }
      (P.push({ w: w, r: r, c: c, h: h }),
        (r0 = Math.min(r0, r)),
        (c0 = Math.min(c0, c)),
        (r1 = Math.max(r1, r + dr * (w.k.length - 1))),
        (c1 = Math.max(c1, c + dc * (w.k.length - 1))));
    };
  put(W[0], 0, 0, !0);
  for (const w of W.slice(1)) {
    if (P.length >= tg) break;
    let B = null,
      S = -1e9;
    for (const [q, ch] of G) {
      const [a, b] = q.split(",").map(Number);
      for (let i = 0; i < w.k.length; i++) {
        if (w.k[i] !== ch) continue;
        for (const h of [!0, !1]) {
          const r = h ? a : a - i,
            c = h ? b - i : b,
            x = ok(w.k, r, c, h);
          if (x < 1) continue;
          const R0 = Math.min(r0, r),
            C0 = Math.min(c0, c),
            R1 = Math.max(r1, r + (h ? 0 : w.k.length - 1)),
            C1 = Math.max(c1, c + (h ? w.k.length - 1 : 0));
          if (R1 - R0 + 1 > mx || C1 - C0 + 1 > mx) continue;
          const s = 10 * x - (R1 - R0 + 1) * (C1 - C0 + 1) * 0.3 + 3 * R();
          s > S && ((S = s), (B = [r, c, h]));
        }
      }
    }
    B && put(w, B[0], B[1], B[2]);
  }
  return P.map((p) => ({ w: p.w, r: p.r - r0, c: p.c - c0, h: p.h }));
}
const thOrd = (a, n) =>
  lvShuf([...Array(THM.length).keys()], rng(53 + Math.floor(a / THM.length)))[a % THM.length];
