/* Le Grand récif, « La vallée » (choisie sur maquette le 25 déc. 2026) : deux murs de coraux colorés, le grand bleu au milieu.
   Peint par fonds-ecran.js. K = huit sortes de coraux du fond, posés sur des bosses de roche. */
{
  const recif = (O, N) =>
    N
      ? {
          eau: ["#0d1b5e", "#16318c", "#2450b4", "#3f7cd0"],
          loin: "#2a55b2",
          clair: "#a9d4ff",
          roc: "#3c3f96",
          roc2: "#161a56",
          rl: "#7f8ee6",
          om: "#0a0d3c",
          co: ["#e0608f", "#e88a58", "#d9b65a", "#8a6ce0", "#cf5fb8", "#3fb8b0", "#d85a68", "#6f9cf0"],
          brume: "#2a4fac",
          solC: "#313d8c",
          mote: "#c9e2ff",
          banc: "#a9cdfb",
        }
      : {
          eau: ["#49cdf0", "#1fa6e2", "#3dbbea", "#a9ecf4"],
          loin: "#6fd0ee",
          clair: "#ffffff",
          roc: "#8f7bb0",
          roc2: "#3f4d94",
          rl: "#d9c3e6",
          om: "#23306f",
          co: ["#ff7f9c", "#ff9a5c", "#ffd061", "#a77ee6", "#f06cb4", "#3fcab4", "#f0605c", "#7fb4ff"],
          brume: "#7fd6ee",
          solC: "#c9b79c",
          mote: "#ffffff",
          banc: "#1b6fb4",
        };
  const coraux = (O, Z, C, N) => {
    const { u, css, mx, TAU, RNG, halo } = O,
      K = {};
    const T = (c, d) => {
      const b = mx(c, C.loin, d);
      return { c: b, l: mx(b, mx("#fff3e6", C.loin, d), N ? 0.34 : 0.46), o: mx(b, mx(C.om, C.loin, d * 0.9), 0.46) };
    };
    /* cornes : branches effilées, bouts clairs */
    K.cornes = (g, r, x, y, s, k) => {
      const B = (X, Y, a, l, w, n) => {
        const a2 = a + (r() - 0.5) * 0.34,
          ex = X + Math.cos(a2) * l,
          ey = Y + Math.sin(a2) * l,
          nx = -Math.sin(a2),
          ny = Math.cos(a2),
          w2 = w * 0.74;
        g.fillStyle = Z.lin(g, X - w, 0, X + w, 0, [
          [0, mx(k.c, k.l, 0.4)],
          [0.5, k.c],
          [1, k.o],
        ]);
        g.beginPath();
        g.moveTo(X + (nx * w) / 2, Y + (ny * w) / 2);
        g.lineTo(ex + (nx * w2) / 2, ey + (ny * w2) / 2);
        g.arc(ex, ey, w2 / 2, a2 + Math.PI / 2, a2 - Math.PI / 2, true);
        g.lineTo(X - (nx * w) / 2, Y - (ny * w) / 2);
        g.fill();
        if (n) {
          const m = 2 + (r() < 0.35 ? 1 : 0);
          for (let i = 0; i < m; i++) B(ex, ey, a2 + (i - (m - 1) / 2) * 0.72, l * 0.74, w2, n - 1);
        } else {
          g.fillStyle = css(k.l);
          g.beginPath();
          g.arc(ex, ey, w2 * 0.52, 0, TAU);
          g.fill();
        }
      };
      [-0.62, 0.62, -0.24, 0.26].forEach((a) => B(x + a * s * 0.16, y, -Math.PI / 2 + a, s * 0.36, s * 0.115, 2));
    };
    /* éventail : voile fine, nervures, mailles */
    K.eventail = (g, r, x, y, s, k) => {
      const a0 = -Math.PI * 0.86,
        a1 = -Math.PI * 0.14,
        P = [[x, y]],
        R = (a) => s * (0.93 + 0.08 * Math.sin(a * 11 + s) + 0.05 * Math.sin(a * 23));
      for (let i = 0; i <= 30; i++) {
        const a = a0 + ((a1 - a0) * i) / 30;
        P.push([x + Math.cos(a) * R(a) * 0.86, y - s * 0.08 + Math.sin(a) * R(a)]);
      }
      const f = O.lisse(P);
      const q = g.createRadialGradient(x, y, 0, x, y, s);
      q.addColorStop(0, css(k.o, 0.9));
      q.addColorStop(0.55, css(k.c, 0.72));
      q.addColorStop(1, css(k.l, 0.85));
      g.fillStyle = q;
      g.fill(f);
      g.save();
      g.clip(f);
      g.strokeStyle = css(k.o, 0.75);
      for (let i = 0; i < 9; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / 9;
        g.lineWidth = s * 0.03;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a) * s * 0.2, y + Math.sin(a) * s * 0.56, x + Math.cos(a) * s * 0.9, y + Math.sin(a) * s);
        g.stroke();
        for (let j = 1; j < 4; j++) {
          const t = j / 4,
            X = x + Math.cos(a) * s * 0.8 * t,
            Y = y + Math.sin(a) * s * (0.2 + 0.8 * t);
          g.lineWidth = s * 0.016;
          [-1, 1].forEach((e) => {
            g.beginPath();
            g.moveTo(X, Y);
            g.lineTo(X + Math.cos(a + e * 0.6) * s * 0.26, Y + Math.sin(a + e * 0.6) * s * 0.26);
            g.stroke();
          });
        }
      }
      g.restore();
      g.strokeStyle = css(k.l, 0.8);
      g.lineWidth = Math.max(0.7, s * 0.02);
      g.stroke(f);
    };
    /* plateau : dessus clair vu en biais, bord dentelé, pied court */
    K.plateau = (g, r, x, y, s, k) => {
      const yy = y - s * 0.34,
        L = s * 0.92;
      g.fillStyle = css(k.o);
      g.beginPath();
      g.moveTo(x - s * 0.14, y + 1);
      g.quadraticCurveTo(x - s * 0.06, yy + s * 0.1, x - L * 0.55, yy);
      g.lineTo(x + L * 0.55, yy);
      g.quadraticCurveTo(x + s * 0.06, yy + s * 0.1, x + s * 0.14, y + 1);
      g.fill();
      const f = O.galet(r, x, yy - s * 0.015, L, s * 0.17, 0, 0.09, 13),
        f2 = O.galet(r, x, yy - s * 0.055, L * 0.98, s * 0.135, 0, 0.09, 13);
      g.fillStyle = css(k.o);
      g.fill(f);
      g.fillStyle = Z.lin(g, x - L, 0, x + L, 0, [
        [0, k.l],
        [0.5, mx(k.c, k.l, 0.25)],
        [1, k.c],
      ]);
      g.fill(f2);
      g.save();
      g.clip(f2);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = css(i % 2 ? k.l : k.o, 0.35);
        g.beginPath();
        g.ellipse(x + (r() - 0.5) * 1.8 * L, yy - s * 0.055 + (r() - 0.5) * s * 0.22, s * 0.05, s * 0.018, 0, 0, TAU);
        g.fill();
      }
      g.restore();
    };
    /* boule cerveau : sillons */
    K.boule = (g, r, x, y, s, k) => {
      const h = s * 0.72;
      g.save();
      g.beginPath();
      g.rect(x - s * 2, y - s * 2, s * 4, s * 2 + 1);
      g.clip();
      const f = O.galet(r, x, y, s * 0.74, h, 0, 0.05, 10);
      const q = g.createRadialGradient(x - s * 0.28, y - h * 0.66, 0, x, y, s);
      q.addColorStop(0, css(k.l));
      q.addColorStop(0.42, css(k.c));
      q.addColorStop(1, css(k.o));
      g.fillStyle = q;
      g.fill(f);
      g.clip(f);
      g.lineWidth = s * 0.035;
      for (let i = 0; i < 7; i++) {
        const t = (i + 0.5) / 7;
        g.strokeStyle = css(k.o, 0.42);
        g.beginPath();
        for (let j = 0; j <= 16; j++) {
          const e = (j / 16 - 0.5) * 2,
            X = x + e * s * 0.78,
            Y = y - h * (1 - t) * Math.sqrt(Math.max(0, 1 - e * e * 0.9)) * 0.98 + Math.sin(j * 1.9 + i * 2) * s * 0.028;
          j ? g.lineTo(X, Y) : g.moveTo(X, Y);
        }
        g.stroke();
      }
      g.restore();
    };
    /* éponges tubes, doigts */
    K.doigts = (g, r, x, y, s, k, tube = 0) => {
      const n = 5 + Math.floor(r() * 3),
        L = [];
      for (let i = 0; i < n; i++)
        L.push([(i - (n - 1) / 2) * s * 0.2 + (r() - 0.5) * s * 0.08, s * (0.5 + r() * 0.5) * (1 - Math.abs(i / (n - 1) - 0.5) * 0.5), s * (0.17 + r() * 0.05), r()]);
      L.sort((a, b) => b[1] - a[1]).forEach(([dx, h, w]) => {
        const X = x + dx,
          e = dx * 0.35;
        g.fillStyle = Z.lin(g, X - w / 2 + e, 0, X + w / 2 + e, 0, [
          [0, k.l],
          [0.35, k.c],
          [1, k.o],
        ]);
        g.beginPath();
        g.moveTo(X - w * 0.42, y);
        g.quadraticCurveTo(X - w * 0.56 + e * 0.4, y - h * 0.6, X - w / 2 + e, y - h + w / 2);
        g.arc(X + e, y - h + w / 2, w / 2, Math.PI, 0);
        g.quadraticCurveTo(X + w * 0.56 + e * 0.4, y - h * 0.6, X + w * 0.42, y);
        g.fill();
        if (tube) {
          g.fillStyle = css(k.o);
          g.beginPath();
          g.ellipse(X + e, y - h + w * 0.2, w * 0.36, w * 0.18, 0, 0, TAU);
          g.fill();
          g.strokeStyle = css(k.l);
          g.lineWidth = w * 0.08;
          g.stroke();
        }
      });
    };
    K.tubes = (g, r, x, y, s, k) => K.doigts(g, r, x, y, s, k, 1);
    /* corail mou : tronc pâle, pompons */
    K.mou = (g, r, x, y, s, k) => {
      const P = [];
      const B = (X, Y, a, l, w, n) => {
        const ex = X + Math.cos(a) * l,
          ey = Y + Math.sin(a) * l;
        g.strokeStyle = css(mx(k.l, k.c, 0.25));
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(X, Y);
        g.quadraticCurveTo(X + Math.cos(a + 0.3) * l * 0.5, Y + Math.sin(a + 0.3) * l * 0.5, ex, ey);
        g.stroke();
        if (n) [-0.62, 0, 0.62].forEach((d) => B(ex, ey, a + d + (r() - 0.5) * 0.3, l * 0.68, w * 0.62, n - 1));
        else P.push([ex, ey]);
      };
      B(x, y, -Math.PI / 2, s * 0.36, s * 0.12, 2);
      P.sort((a, b) => a[1] - b[1]).forEach(([X, Y]) => {
        const R = s * (0.085 + r() * 0.045);
        const q = g.createRadialGradient(X - R * 0.4, Y - R * 0.5, 0, X, Y, R * 1.1);
        q.addColorStop(0, css(k.l));
        q.addColorStop(0.55, css(k.c));
        q.addColorStop(1, css(mx(k.c, k.o, 0.6)));
        g.fillStyle = q;
        g.beginPath();
        g.arc(X, Y, R, 0, TAU);
        g.fill();
      });
    };
    /* corail laitue : lames ondulées */
    K.rose = (g, r, x, y, s, k) => {
      for (let i = 0; i < 6; i++) {
        const t = i / 5,
          w = s * (0.86 - t * 0.34),
          h = s * (0.62 - t * 0.44),
          P = [[x - w * 0.24, y]];
        for (let j = 0; j <= 12; j++) {
          const a = Math.PI + (j / 12) * Math.PI;
          P.push([x + Math.cos(a) * w * (1 + 0.05 * Math.sin(j * 2.2 + i)), y - s * 0.06 + Math.sin(a) * h + Math.sin(j * 2.4 + i * 1.3) * s * 0.045]);
        }
        P.push([x + w * 0.24, y]);
        const f = O.lisse(P);
        g.fillStyle = Z.lin(g, 0, y - h, 0, y, [
          [0, mx(k.c, k.l, 0.42 - t * 0.1)],
          [1, mx(k.o, k.c, 0.2 + t * 0.25)],
        ]);
        g.fill(f);
        g.strokeStyle = css(k.l, 0.85);
        g.lineWidth = Math.max(0.8, s * 0.03);
        g.save();
        g.beginPath();
        g.rect(x - s * 2, y - s * 2, s * 4, s * 1.86);
        g.clip();
        g.stroke(f);
        g.restore();
      }
    };
    const noms = ["cornes", "boule", "eventail", "plateau", "doigts", "mou", "rose", "tubes"];
    K.T = T;
    K.un = (g, r, x, y, s, d, o = {}) => {
      const t = o.t || noms[Math.floor(r() * noms.length)],
        c = o.c == null ? Math.floor(r() * C.co.length) : o.c,
        k = T(C.co[c % C.co.length], d);
      g.save();
      if (o.a) {
        g.translate(x, y);
        g.rotate(o.a);
        g.translate(-x, -y);
      }
      N && d < 0.35 && halo(g, x, y - s * 0.4, s * 1.1, C.co[c % C.co.length], 0.22);
      K[t](g, r, x, y, s * ({ plateau: 0.95, boule: 0.8, cornes: 1.12 }[t] || 1), k);
      g.restore();
    };
    /* bosse de roche garnie : la roche d'abord, puis les coraux posés sur son dessus, du fond vers l'avant */
    K.bosse = (g, r, x, y, w, h, d, n, s, o = {}) => {
      const c = mx(C.roc, C.loin, d),
        c2 = mx(C.roc2, C.loin, d * 0.9),
        cl = mx(C.rl, C.loin, d);
      const f = O.galet(r, x, y, w, h, 0, 0.07, 10);
      g.fillStyle = Z.lin(g, 0, y - h, 0, y + h * 0.9, [
        [0, mx(c, cl, 0.35)],
        [0.35, c],
        [1, c2],
      ]);
      g.fill(f);
      g.save();
      g.clip(f);
      for (let i = 0; i < (w * h) / (260 * u * u); i++) {
        const X = x + (r() - 0.5) * 2 * w,
          Y = y - h * 0.8 + r() * h * 1.5,
          R = (3 + r() * 7) * u;
        const k = T(C.co[Math.floor(r() * C.co.length)], Math.min(0.75, d + 0.22));
        g.fillStyle = css(r() < 0.5 ? k.c : mx(c, cl, 0.4), 0.6);
        g.beginPath();
        g.ellipse(X, Y, R, R * 0.6, 0, 0, TAU);
        g.fill();
      }
      g.restore();
      const L = [];
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.7 + (r() - 0.5) * 0.2;
        L.push([x + t * w * 0.92, y - h * Math.sqrt(Math.max(0.02, 1 - t * t * 0.86)) + s * 0.12, t]);
      }
      L.sort((a, b) => a[1] - b[1]).forEach(([X, Y, t]) => K.un(g, r, X, Y, s * (0.72 + r() * 0.55), d, { a: t * 0.45, ...(o.o || {}) }));
    };
    return K;
  };

  AQECRAN.decor("recif", {
    sol: ["#c9b79c", "#313d8c"],
    brume: "#7fd6ee",
    brumeNuit: "#2a4fac",
    sable: {
      graine: 31,
      b: "#f5e6c9",
      clair: "rgba(255,250,236,.55)",
      fonce: "rgba(230,190,150,.3)",
      creux: "rgba(214,176,128,.3)",
      crete: "rgba(255,255,250,.55)",
      grain1: "rgba(226,170,140,.45)",
      grain2: "rgba(255,255,255,.85)",
      eclats: ["#f7a99a", "#c9a8ee", "#ffe08a", "#8fd6b4", "#ffffff"],
    },
    peindre(O, N) {
      const { W, H, u, plan, halo, css, mx, solY } = O,
        Z = AQECRAN.outils(O),
        C = recif(O, N),
        K = coraux(O, Z, C, N),
        mur = (c, f) => {
          for (let e = O.ex; e > 30; e -= 34) f(e);
        }; /* tablette : les murs de corail remplissent les côtés, du bord vers le milieu */
      plan(-24, (g) => {
        Z.eau(g, [
          [-0.05, C.eau[0]],
          [0.2, C.eau[1]],
          [0.4, C.eau[2]],
          [0.5, C.eau[3]],
        ]);
        halo(g, 0.52 * W, 0.32 * H, 0.34 * H, N ? "#5f9cf0" : "#d6fbff", N ? 0.5 : 0.75);
        Z.rides(g, 3, 0.2 * H, 0.24 * H, C.clair, N ? 0.25 : 0.5, { n: 10 });
        const r = O.RNG(4);
        [
          [-1, 0.2],
          [1, 0.84],
        ].forEach(([c, x]) => {
          mur(c, (e) => K.bosse(g, r, (x + c * 0.13) * W + c * e, (0.3 + 0.17 * r()) * H, 58, 34, 0.7, 4, 21));
          for (let i = 0; i < 6; i++) {
            const t = i / 5;
            K.bosse(g, r, (x + c * (0.13 - 0.12 * t) * 1) * W, (0.27 + 0.2 * t) * H, (46 + 10 * t) * u, (30 + 6 * t) * u, 0.74 - 0.06 * t, 4, 21 * u);
          }
        });
        Z.banc(g, 5, 0.53 * W, 0.3 * H, 30, 46 * u, C.banc, N ? 0.6 : 0.5, 1, 1.15, 0.6);
      });
      plan(-20.5, (g) => {
        const r = O.RNG(12);
        [
          [-1, 0.02],
          [1, 1.0],
        ].forEach(([c, x]) => {
          mur(c, (e) => K.bosse(g, r, (x + c * 0.1) * W + c * e, (0.24 + 0.26 * r()) * H, 74, 38, 0.47, 5, 29));
          for (let i = 0; i < 7; i++) {
            const t = i / 6;
            K.bosse(g, r, (x - c * 0.02 + c * (0.12 - 0.2 * t * t)) * W, (0.2 + 0.31 * t) * H, (52 + 24 * t) * u, (32 + 5 * t) * u, 0.5 - 0.06 * t, 4, 28 * u);
          }
        });
        [
          [0.33, 34],
          [0.47, 25],
          [0.66, 32],
        ].forEach(([x, w]) => K.bosse(g, r, x * W, solY(-20.5) + 7 * u, w * u, 13 * u, 0.42, 3, 19 * u));
      });
      plan(-15, (g) => {
        const r = O.RNG(33),
          b = solY(-15) + 6 * u;
        g.save();
        g.beginPath();
        g.rect(O.X0, O.Y0, O.X1 - O.X0, b - O.Y0);
        g.clip();
        [
          [-1, -0.05],
          [1, 1.06],
        ].forEach(([c, x]) => {
          mur(c, (e) => K.bosse(g, r, (x + c * 0.08) * W + c * e, (0.2 + 0.36 * r()) * H, 84, 42, 0.19, 5, 38));
          for (let i = 0; i < 7; i++) {
            const t = i / 6;
            K.bosse(g, r, (x + c * (0.1 - 0.13 * t * t)) * W, (0.17 + 0.4 * t) * H, (50 + 34 * t) * u, (36 + 4 * t) * u, 0.19, 4, (36 + 6 * t) * u);
          }
        });
        [
          [-0.1, 0],
          [0.02, 16],
          [0.12, 11],
          [0.2, 7],
          [0.84, 7],
          [0.92, 12],
          [1.02, 17],
        ].forEach(([x, h]) => h && K.bosse(g, r, x * W, b, (h * 1.7 + 6) * u, h * u, 0.25, 2, 17 * u));
        g.restore();
      });
    },
  });
}
