// La pluie sur la vitre : chaque goutte existe (place, taille, vitesse). Les petites restent collées, les grosses
// glissent par à-coups, avalent celles qu'elles croisent et laissent une trace nette dans la buée.
const PLUIE = {
  A: .5, P: [], G: [], nv: [], cas: new Map(), t: 0,
  init(A) { this.A = A; this.P = []; this.G = []; this.nv = []; this.cas.clear(); const n = Math.round(1500 * Math.min(2, Math.sqrt(A / .5))); for (let i = 0; i < n * .75; i++) this.petite(); for (let i = 0; i < 46 * Math.min(2.2, A / .5); i++) this.grosse(); },
  cle(x, y) { return ((x * 24) | 0) * 100 + ((y * 24) | 0); },
  petite(x = Math.random() * this.A, y = Math.random(), r = .0011 + Math.random() ** 3.2 * .0052) {
    const p = { x, y, r, s: Math.random(), e: .92 + Math.random() * .2, v: 1 }; this.P.push(p);
    const k = this.cle(x, y); (this.cas.get(k) || this.cas.set(k, []).get(k)).push(p); return p;
  },
  grosse(x = Math.random() * this.A, y = Math.random(), r = .007 + Math.random() ** 2 * .0085) { this.G.push({ x, y, r, s: Math.random(), v: 0, but: 0, at: Math.random() * 6, dx: 0, tr: 0, max: .0125 + Math.random() * .006 }); },
  effacer(x, y, r) { // enlève les petites gouttes touchées ; rend l'eau ramassée
    let eau = 0; const n = Math.ceil(r * 24) + 1, cx = (x * 24) | 0, cy = (y * 24) | 0;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = this.cas.get((cx + i) * 100 + cy + j); if (!c) continue;
      for (let k = c.length; k--;) { const p = c[k], d = Math.hypot(p.x - x, p.y - y); if (d < r + p.r * .6) { eau += p.r ** 3; p.v = 0; c.splice(k, 1); } } }
    return eau;
  },
  pas(dt, I, lent) {
    dt = Math.min(dt, .06); const A = this.A, ech = Math.min(2.2, A / .5); this.t += dt;
    const max = 1500 * Math.min(2, Math.sqrt(A / .5));
    for (let n = 90 * I * dt * ech + Math.random(); n >= 1 && this.P.length < max; n--) this.petite();
    if (Math.random() < 2.1 * I * ech * dt && this.G.length < 70 * ech) this.grosse(Math.random() * A, Math.random() * .92, .0055 + Math.random() ** 2 * .008);
    if (I < .25) for (let i = 0; i < 6; i++) { const p = this.P[(Math.random() * this.P.length) | 0]; if (p) p.r *= 1 - .05 * (1 - I * 4); } // elles sèchent
    for (const g of this.G) {
      if (Math.random() < 1.1 * I * dt) g.r = Math.cbrt(g.r ** 3 + (.004 + Math.random() * .003) ** 3);
      g.at -= dt;
      if (g.at < 0) { const f = (g.r - g.max * .82) / .006; g.but = f > 0 ? Math.min(.42, .035 + f * .16 * (.5 + Math.random())) * (lent ? .6 : 1) : 0; g.at = .25 + Math.random() * (g.but ? 1.3 : 3); g.dx = (Math.random() - .5) * .22; if (g.but && Math.random() < .22) g.but = 0; }
      g.v += (g.but - g.v) * Math.min(1, dt * (g.but > g.v ? 2.2 : 5));
      if (g.v > .002) {
        const py = g.y, px = g.x; g.y += g.v * dt; g.x += g.dx * g.v * dt;
        const eau = this.effacer(g.x, g.y, g.r * .95); g.r = Math.min(.021, Math.cbrt(g.r ** 3 + eau * .55));
        this.nv.push(px, (py + g.y) / 2, g.r * 1.12, 0, 1, .9);
        g.tr -= g.y - py; if (g.tr < 0) { g.tr = .008 + Math.random() * .035; const r = g.r * (.12 + Math.random() * .2); this.petite(g.x + (Math.random() - .5) * g.r * .5, g.y - g.r * 1.3, r); g.r = Math.cbrt(Math.max(.004 ** 3, g.r ** 3 - r ** 3 * 2.4)); }
        for (const h of this.G) if (h !== g && !h.mort && Math.abs(h.x - g.x) < g.r + h.r && Math.hypot(h.x - g.x, h.y - g.y) < (g.r + h.r) * .8 && h.r <= g.r) { g.r = Math.min(.021, Math.cbrt(g.r ** 3 + h.r ** 3)); h.mort = 1; }
      }
      if (g.y > 1 + g.r * 2) g.mort = 1;
    }
    this.G = this.G.filter(g => !g.mort);
    if (this.P.some(p => !p.v || p.r < .0008)) this.P = this.P.filter(p => { if (p.v && p.r < .0008) { const c = this.cas.get(this.cle(p.x, p.y)), i = c ? c.indexOf(p) : -1; i >= 0 && c.splice(i, 1); return false; } return p.v; });
  },
  doigt(x, y, r) { this.effacer(x, y, r); this.G = this.G.filter(g => { const d = Math.hypot(g.x - x, g.y - y) < r + g.r * .5; if (d) this.eau = (this.eau || 0) + g.r ** 3; return !d; }); this.nv.push(x, y, r * 1.2, 0, 1, 1); },
  leve(x, y, r) { if (x == null) return; this.grosse(x + (Math.random() - .5) * r, y + r * .9, Math.min(.015, Math.max(.009, Math.cbrt(this.eau || 0)))); this.eau = 0; },
  tableau(F) { let n = 0; for (const p of this.P) { F[n++] = p.x; F[n++] = p.y; F[n++] = p.r; F[n++] = p.s; F[n++] = p.e; F[n++] = Math.min(1, p.r / .0016); }
    for (const g of this.G) { F[n++] = g.x; F[n++] = g.y; F[n++] = g.r * (1 + Math.min(.25, g.v * .6)); F[n++] = g.s; F[n++] = 1 + Math.min(.55, g.v * 1.7); F[n++] = 1; } return n / 6; }
};
