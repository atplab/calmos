/* Décors de fond peints des aquariums (refonte étape 4) : un thème = des toiles 2D posées dans la scène 3D par scene-3d.js.
   AQFOND[id](pal) → { plans: [{ c, w, h, z, ordre }], cotes: [canvasGauche, canvasDroit] (4 × 3,4), cz,
                        tuile (sol répété), macro (sol non répété, x ±14, z -23…7), roches: [[x, z, taille, teinte]], soleil }
   pal = { eau, haut, bas } en [r, g, b] 0–255 (couleurs du thème). Style des décors peints : formes douces, ombrage en
   aplats, reflet en haut à gauche, sans contour, plus terne et bleuté que les animaux (on mélange vers l'eau avec la distance).
   Toiles peintes en unités du monde (y vers le haut depuis le pied de la toile) : les formes ne sont pas déformées. */
(() => {
  const TAU = Math.PI * 2;
  const RNG = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (c, al = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${al})`;
  const BLANC = [255, 252, 240];

  /* toile en unités du monde : x de x0 à x0 + uw, y de 0 (pied) à uh */
  function toile(W, H, uw, uh, x0, f) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    g.setTransform(W / uw, 0, 0, -H / uh, -x0 * (W / uw), H);
    g.lineCap = g.lineJoin = "round";
    f(g);
    return c;
  }

  /* contour doux autour de (cx, cy) ; sol = y en dessous duquel les points sont ramenés (forme posée) */
  function blob(g, r, cx, cy, rx, ry, o = {}) {
    const n = o.n || 11, irr = o.irr == null ? 0.16 : o.irr, a0 = o.a0 || 0, a1 = o.a1 == null ? TAU : o.a1, pts = [];
    for (let i = 0; i <= n; i++) {
      if (a1 === TAU && i === n) break;
      const a = a0 + ((a1 - a0) * i) / (a1 === TAU ? n : n), k = 1 + (r() - 0.5) * 2 * irr;
      let x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
      if (o.sol != null && y < o.sol) y = o.sol;
      pts.push([x, y]);
    }
    if (a1 !== TAU) pts.push([cx + Math.cos(a1) * rx, o.sol != null ? o.sol : cy], [cx + Math.cos(a0) * rx, o.sol != null ? o.sol : cy]);
    g.beginPath();
    const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = pts.length;
    let s = m(pts[L - 1], pts[0]);
    g.moveTo(s[0], s[1]);
    for (let i = 0; i < L; i++) {
      const p = pts[i], q = m(p, pts[(i + 1) % L]);
      g.quadraticCurveTo(p[0], p[1], q[0], q[1]);
    }
    g.closePath();
  }
  /* aplat + ombre en bas à droite + reflet en haut à gauche (dans la forme courante) */
  function ombrer(g, c, cx, cy, rx, ry, P, k = 1) {
    g.fillStyle = css(c);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = css(mx(c, P.bas, 0.3 * k));
    g.beginPath();
    g.ellipse(cx + rx * 0.5, cy - ry * 0.6, rx * 1.1, ry * 0.95, 0, 0, TAU);
    g.fill();
    g.fillStyle = css(mx(c, BLANC, 0.26 * k));
    g.beginPath();
    g.ellipse(cx - rx * 0.38, cy + ry * 0.42, rx * 0.5, ry * 0.36, -0.3, 0, TAU);
    g.fill();
    g.restore();
  }
  const voile = (P, d) => (c) => mx(typeof c === "string" ? hx(c) : c, P.eau, d);

  /* ---------- éléments du récif (unités du monde, posés sur le sol y = s) ---------- */
  function herbe(g, r, P, V, x, s, t, col, n = 9) {
    const c = V(col);
    for (let i = 0; i < n; i++) {
      const xx = x + (r() - 0.5) * t * 0.5, h = t * (0.55 + r() * 0.5), lean = (r() - 0.5) * t * 0.5;
      g.strokeStyle = css(i % 3 ? c : mx(c, BLANC, 0.18));
      g.lineWidth = t * 0.045;
      g.beginPath();
      g.moveTo(xx, s);
      g.quadraticCurveTo(xx + lean * 0.2, s + h * 0.6, xx + lean, s + h);
      g.stroke();
    }
  }
  function rocher(g, r, P, V, x, s, w, h, col) {
    const c = V(col);
    blob(g, r, x, s + h * 0.35, w / 2, h * 0.7, { n: 10, irr: 0.2, sol: s });
    ombrer(g, c, x, s + h * 0.4, w / 2, h * 0.6, P, 1.15);
  }
  /* brume au pied d'une toile (le sol lointain se fond dans l'eau) : ne touche que ce qui est déjà peint */
  function brume(g, P, x0, x1, h, al) {
    g.save();
    g.globalCompositeOperation = "source-atop";
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, css(P.eau, al));
    q.addColorStop(1, css(P.eau, 0));
    g.fillStyle = q;
    g.fillRect(x0, 0, x1 - x0, h);
    g.restore();
  }

  /* ---------- sol : tuile répétée (rides de sable) ---------- */
  function tuileSable(S) {
    const c = document.createElement("canvas"), w = 512, h = 512;
    c.width = w;
    c.height = h;
    const g = c.getContext("2d"), r = RNG(S.graine || 7);
    g.fillStyle = S.b;
    g.fillRect(0, 0, w, h);
    const tous = (x, y, rr, f) => {
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (!(x + dx + rr < 0 || x + dx - rr > w || y + dy + rr < 0 || y + dy - rr > h)) f(x + dx, y + dy);
    };
    for (let i = 0; i < 18; i++) {
      const x = r() * w, y = r() * h, rr = 60 + r() * 90, cl = r() < 0.5 ? S.clair : S.fonce;
      tous(x, y, rr, (X, Y) => {
        const q = g.createRadialGradient(X, Y, 0, X, Y, rr);
        q.addColorStop(0, cl);
        q.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = q;
        g.fillRect(X - rr, Y - rr, 2 * rr, 2 * rr);
      });
    }
    /* rides : fréquences entières en x (raccord), bandes recopiées à ±h */
    const NB = 10;
    for (let k = 0; k < NB; k++) {
      const y0 = ((k + 0.5) * h) / NB + (r() - 0.5) * 10, f1 = 1 + Math.floor(r() * 2), f2 = 3 + Math.floor(r() * 3), p1 = r() * TAU, p2 = r() * TAU, a = 5 + r() * 4;
      const yy = (x) => y0 + a * Math.sin((TAU * f1 * x) / w + p1) + 2.2 * Math.sin((TAU * f2 * x) / w + p2);
      for (const dy of [-h, 0, h]) {
        if (y0 + dy < -20 || y0 + dy > h + 20) continue;
        [
          [S.creux, 7, 3],
          [S.crete, 3.5, -3],
        ].forEach(([col, lw, off]) => {
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.beginPath();
          for (let x = -4; x <= w + 4; x += 4) g.lineTo(x, yy(x) + dy + off);
          g.stroke();
        });
      }
    }
    for (let i = 0; i < 1400; i++) {
      const x = r() * w, y = r() * h, rr = 0.5 + r() * 1.3;
      tous(x, y, rr, (X, Y) => {
        g.fillStyle = r() < 0.5 ? S.grain1 : S.grain2;
        g.beginPath();
        g.arc(X, Y, rr, 0, TAU);
        g.fill();
      });
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rr = 1.4 + r() * 1.6, cl = S.eclats[i % S.eclats.length];
      tous(x, y, rr, (X, Y) => {
        g.fillStyle = cl;
        g.beginPath();
        g.ellipse(X, Y, rr * 1.4, rr, r() * 3, 0, TAU);
        g.fill();
      });
    }
    return c;
  }
  /* ---------- sol : grande toile non répétée (x ±14, z -23 → 7), transparente ---------- */
  function macroSol(P, o) {
    const W = 2048, H = 1024, c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d"), r = RNG(o.graine || 11);
    g.setTransform(W / 28, 0, 0, H / 30, 14 * (W / 28), 23 * (H / 30));
    const tache = (x, z, rr, col, al) => {
      const q = g.createRadialGradient(x, z, 0, x, z, rr);
      q.addColorStop(0, css(col, al));
      q.addColorStop(1, css(col, 0));
      g.fillStyle = q;
      g.fillRect(x - rr, z - rr, 2 * rr, 2 * rr);
    };
    const zone = () => {
      for (;;) {
        const x = (r() - 0.5) * 24, z = -22 + r() * 27;
        if (z < -5 || Math.abs(x) > 1.5 + (z + 5) * -0.05 || r() < 0.12) return [x, z];
      }
    };
    for (let i = 0; i < 14; i++) tache((r() - 0.5) * 24, -20 + r() * 24, 1.4 + r() * 2.4, hx(o.humide), 0.16);
    /* le sol lointain se fond dans l'eau : plus de ligne d'horizon nette */
    {
      const q = g.createLinearGradient(0, -23, 0, -13);
      q.addColorStop(0, css(P.eau, 0.95));
      q.addColorStop(0.45, css(P.eau, 0.5));
      q.addColorStop(1, css(P.eau, 0));
      g.fillStyle = q;
      g.fillRect(-14, -23, 28, 10);
    }
    for (let i = 0; i < 5; i++) {
      const [x, z] = zone();
      for (let j = 0; j < 22; j++) tache(x + (r() - 0.5) * 1.6, z + (r() - 0.5) * 1, 0.12 + r() * 0.25, hx(o.algue), 0.32);
    }
    const caillou = (x, z, rr, col) => {
      const cc = hx(col);
      g.fillStyle = css(P.bas, 0.18);
      g.beginPath();
      g.ellipse(x + rr * 0.35, z + rr * 0.3, rr * 1.15, rr * 0.75, 0, 0, TAU);
      g.fill();
      g.fillStyle = css(cc);
      g.beginPath();
      g.ellipse(x, z, rr, rr * 0.72, r() * 3, 0, TAU);
      g.fill();
      g.fillStyle = css(mx(cc, BLANC, 0.35));
      g.beginPath();
      g.ellipse(x - rr * 0.3, z - rr * 0.25, rr * 0.42, rr * 0.28, 0, 0, TAU);
      g.fill();
    };
    for (let i = 0; i < 55; i++) {
      const [x, z] = zone();
      caillou(x, z, 0.04 + r() * 0.12, o.debris[i % o.debris.length]);
    }
    for (let i = 0; i < 8; i++) {
      const [x, z] = zone(), rr = 0.12 + r() * 0.1, a = r() * TAU;
      g.save();
      g.translate(x, z);
      g.rotate(a);
      g.fillStyle = css(P.bas, 0.16);
      g.beginPath();
      g.ellipse(rr * 0.2, rr * 0.25, rr * 1.05, rr * 0.8, 0, 0, TAU);
      g.fill();
      g.fillStyle = o.coquilles[i % o.coquilles.length];
      g.beginPath();
      g.moveTo(0, rr * 0.5);
      g.arc(0, rr * 0.5, rr, -Math.PI * 0.88, -Math.PI * 0.12);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(190,140,120,.6)";
      g.lineWidth = rr * 0.06;
      for (let k = -3; k <= 3; k++) {
        const t = -Math.PI / 2 + k * 0.2;
        g.beginPath();
        g.moveTo(0, rr * 0.5);
        g.lineTo(Math.cos(t) * rr * 0.95, rr * 0.5 + Math.sin(t) * rr * 0.95);
        g.stroke();
      }
      g.restore();
    }
    return c;
  }

  window.AQFOND = {}; /* Lagon, Atlantide et Grand récif : fonds-ecran.js */
  /* outils partagés avec les autres thèmes (fonds-themes.js) */
  window.AQPEINT = { TAU, RNG, hx, mx, css, BLANC, toile, blob, ombrer, voile, herbe, rocher, brume, tuileSable, macroSol };
})();
