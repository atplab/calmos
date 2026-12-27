/* Aventure, la dernière montée du Vacarme : les neuf gardiens apaisés reviennent un par un aider Zeni. Chacun redonne le geste appris
   contre lui et un seul mot, qui est à la fois la consigne et sa leçon. Un seul gardien à la fois devant ; réussi, il devient une
   lumière au-dessus de Zeni, et le géant rapetisse. On ne perd jamais : un geste manqué ralentit seulement. */
const VOIXG = ["#7fe0c8", "#e4ecff", "#e2b8ff", "#9fdcff", "#c9b0ff", "#ffb46a", "#ff9ed0", "#ffc4d4", "#9ccfff"],
  MOTSV = [T("Respire"), T("Avance"), T("Lâche"), T("Apaise"), T("Regarde"), T("Brille"), T("Attends"), T("Reste"), T("Remonte")];
/* le portrait de chacun, apaisé : celui de la carte, peint une fois pour toutes dans son carré */
const _portraits = [];
function portraitDe(i) {
  const ks = Math.min(3.4, Math.max(2, K * 1.15));
  let p = _portraits[i];
  if (p && p.k > ks * 0.8) return p;
  const G = GARDIENS[i],
    C0 = 96,
    e = Math.min(1.12, 184 / Math.max(G.l, G.h * 1.1));
  p = _portraits[i] = { k: ks, im: toile(2 * C0 * ks, 2 * C0 * ks) };
  const c = p.im.getContext("2d"),
    K0 = K,
    s0 = ST;
  if (s0 === "laine") matiere("lueurs");
  K = ks;
  c.scale(ks, ks);
  c.translate(C0, C0);
  c.scale(e, e);
  G.dessine(c, 0);
  K = K0;
  if (s0 === "laine") matiere("laine");
  return p;
}
function portraitG(c, i, x, y, T0, r = 0) {
  const p = portraitDe(i),
    m = T0 * 1.18;
  c.save();
  c.translate(x, y);
  if (r) c.rotate(r);
  c.drawImage(p.im, -m / 2, -m / 2, m, m);
  c.restore();
}
/* o : { V, H, q, fx, ZC, FX, choc(n) } ; n = combien ont déjà aidé */
function Choeur(o) {
  const { V, H, q, fx, ZC } = o,
    SY = H * 0.575,
    YM = Math.max(50 * q, H * 0.078),
    S = { x: 200, y: SY },
    v1 = CALME ? 0 : 1;
  let i = 0,
    st = 0,
    ts = 0,
    arr = 0,
    p = 0,
    but = 0,
    att = 0,
    tri = 0,
    dg = null,
    L = null,
    plein = 0,
    sur = 0,
    gr = 0,
    F = {},
    dep = 0,
    cran = 0;
  const vit = () => lerp(1, 0.6, i / 8),
    eff = () => lerp(1, 0.74, i / 8),
    C = { nb: 0, fini: 0, i: () => i };
  /* la place de chaque lumière, en arc au-dessus de Zeni et de Filou */
  C.lum = (j) => {
    const a = PI + (PI * (j + 0.5)) / 9;
    return { x: 214 + Math.cos(a) * 164, y: ZC + 40 * q + Math.sin(a) * 104 * q };
  };
  const sonne = (d) => {
    const k = Math.floor(p * 4);
    if (k > cran) Son.note(1 + d + k, 0.085, 0.8);
    cran = Math.max(cran, k);
  };
  /* ce qu'on doit pousser suit le doigt, sans jamais aller plus vite que l'oeil */
  const suit = (dt, vmax) => {
    p = Math.min(but, p + dt * vmax);
    sonne(1);
  };
  const G = [
    /* Respire : tenir, puis lâcher quand l'anneau est plein */
    {
      maj(dt) {
        if (dg) {
          p = Math.min(0.985, p + dt / (1.6 * eff()));
          if (p >= 0.985 && (plein += dt) > 0.9) p = 1;
          Son.tenu("i", 190 + p * 110, 0.03);
        } else {
          p = Math.max(0, p - dt * 0.55);
          Son.tenu("i", 0, 0);
        }
      },
      haut() {
        if (p > 0.74) p = 1;
      },
      ech: () => 1 + 0.34 * p,
      dessin(c) {
        const R = 82 * q;
        rond(c, S.x, S.y, R * (1 + 0.22 * p));
        c.lineWidth = 9;
        c.strokeStyle = "rgba(255,255,255,.2)";
        c.stroke();
        if (p > 0.01) {
          c.beginPath();
          c.arc(S.x, S.y, R * (1 + 0.22 * p), -PI / 2, -PI / 2 + p * TAU);
          c.lineCap = "round";
          c.lineWidth = 9;
          c.strokeStyle = "#ffe39a";
          c.stroke();
        }
      },
      indice: (k) => ({ x: S.x + 92, y: S.y + 52 * q, p: k > 0.14 && k < 0.8 ? 1 : 0 }),
    },
    /* Avance : pousser sa lumière à travers la brume */
    {
      debut() {
        F.b = Array.from({ length: 15 }, (_, j) => ({
          x: 84 + rnd(j + 2) * 210,
          y: S.y - 34 * q + rnd(j + 5) * 76 * q,
          r: (34 + rnd(j + 8) * 22) * q,
          a: 1,
          j,
        }));
      },
      px: 322,
      bouge(d, a) {
        but = Math.min(1, but + (Math.max(0, d.x - a.x) + 0.2 * Math.abs(d.y - a.y)) / (232 * eff()));
      },
      maj(dt) {
        suit(dt, 1.05);
        const x = lerp(64, 300, p);
        for (const b of F.b) b.a = vers(b.a, b.x < x + 26 ? 0 : 1, 7, dt);
      },
      dessin(c, t) {
        for (const b of F.b) if (b.a > 0.02) halo(c, b.x + Math.sin(t * 0.7 * v1 + b.j) * 7, b.y - (1 - b.a) * 26, b.r * 1.9, "#eef2ff", 0.62 * b.a);
        const x = lerp(64, 300, p),
          y = S.y + 10 * q + Math.sin(p * 9) * 9 * q;
        c.setLineDash([3, 11]);
        c.lineCap = "round";
        c.lineWidth = 4;
        c.strokeStyle = "rgba(255,255,255,.6)";
        c.beginPath();
        c.moveTo(x + 22, y);
        c.lineTo(288, S.y + 10 * q);
        c.stroke();
        c.setLineDash([]);
        lueur(c, x, y, 13 * q, "#ffe39a");
      },
      indice: (k) => GLI(k, 84, S.y + 74 * q, 290, S.y + 74 * q),
    },
    /* Lâche : les pierres qu'il portait tombent, une à chaque toucher */
    {
      debut() {
        F.b = [
          [-62, -30],
          [60, -34],
          [-52, 44],
          [56, 40],
        ]
          .slice(0, 4)
          .map(([x, y], j) => ({ x: S.x + x * q, y: S.y + y * q, vy: 0, on: 1, a: 1, j }));
      },
      touche(d, m) {
        let b = null;
        for (const e of F.b)
          if (e.on) {
            const l = Math.hypot(e.x - d.x, e.y - d.y);
            if (l < m) {
              m = l;
              b = e;
            }
          }
        if (b) {
          b.on = 0;
          b.vy = -60;
          Son.note(2 + F.b.filter((e) => !e.on).length, 0.12, 1.1);
          fx.pop(b.x, b.y, 8, 90, 4);
          att = 0;
        }
      },
      bas(d) {
        this.touche(d, 96 * q);
      },
      bouge(d) {
        this.touche(d, 40 * q);
      },
      maj(dt) {
        for (const e of F.b)
          if (!e.on) {
            e.vy += 620 * q * dt;
            e.y += e.vy * dt;
            e.a = Math.max(0, e.a - dt * 1.1);
          }
        p = F.b.filter((e) => !e.on).length / 4;
      },
      devant(c, t) {
        for (const e of F.b)
          if (e.a > 0.02) {
            c.save();
            c.globalAlpha *= e.a;
            if (e.on) {
              c.beginPath();
              c.moveTo(S.x + (e.x - S.x) * 0.45, S.y + (e.y - S.y) * 0.45);
              c.lineTo(e.x, e.y);
              c.lineWidth = 3;
              c.strokeStyle = "rgba(230,214,255,.55)";
              c.stroke();
            }
            c.translate(e.x + (e.on ? Math.sin(t * 3 * v1 + e.j) * 1.6 : 0), e.y);
            c.rotate(e.j * 0.7);
            c.beginPath();
            c.moveTo(-23 * q, 4 * q);
            c.quadraticCurveTo(-20 * q, -19 * q, 2 * q, -20 * q);
            c.quadraticCurveTo(24 * q, -16 * q, 23 * q, 5 * q);
            c.quadraticCurveTo(12 * q, 19 * q, -8 * q, 17 * q);
            c.quadraticCurveTo(-22 * q, 16 * q, -23 * q, 4 * q);
            c.closePath();
            c.fillStyle = "#8d87a8";
            c.fill();
            c.lineWidth = 2.4;
            c.strokeStyle = "#d9d2f2";
            c.stroke();
            c.restore();
          }
      },
      indice: (k) => {
        const e = F.b.find((b) => b.on);
        return e && { x: e.x + 4, y: e.y + 12, p: k > 0.25 && k < 0.5 ? 1 : 0 };
      },
    },
    /* Apaise : faire monter l'eau fraîche autour de lui */
    {
      bouge(d, a) {
        but = Math.min(1, but + Math.max(0, a.y - d.y) / (190 * q * eff()));
      },
      maj(dt) {
        suit(dt, 1);
      },
      fond(c, t) {
        const y = lerp(S.y + 92 * q, S.y - 84 * q, p),
          L0 = V.L - 20,
          R0 = V.R + 20;
        halo(c, S.x, S.y, 120 * q, mix("#ff6a3c", "#8fe0ff", p), 0.8);
        c.beginPath();
        c.moveTo(L0, H + 20);
        for (let x = L0; x <= R0; x += 14) c.lineTo(x, y + Math.sin(x * 0.03 + t * 2 * v1) * 5);
        c.lineTo(R0, H + 20);
        c.closePath();
        const g = c.createLinearGradient(0, y, 0, y + 230 * q);
        g.addColorStop(0, "rgba(130,214,255,.5)");
        g.addColorStop(1, "rgba(80,160,240,0)");
        c.fillStyle = g;
        c.fill();
        c.beginPath();
        for (let x = L0; x <= R0; x += 14) c[x === L0 ? "moveTo" : "lineTo"](x, y + Math.sin(x * 0.03 + t * 2 * v1) * 5);
        c.lineWidth = 3.4;
        c.strokeStyle = "rgba(235,250,255,.95)";
        c.stroke();
      },
      indice: (k) => GLI(k, 316, S.y + 88 * q, 316, S.y - 70 * q),
    },
    /* Regarde : la lumière du doigt montre ce que sont vraiment les ombres */
    {
      debut() {
        F.b = [
          [72, -24],
          [328, -30],
          [292, 66],
        ].map(([x, y], j) => ({ x, y: S.y + y * q, l: 0, ok: 0, j }));
        F.x = 200;
        F.y = S.y + 30 * q;
        F.v = 0;
      },
      maj(dt) {
        if (dg) {
          F.x = vers(F.x, dg.x, 14, dt);
          F.y = vers(F.y, dg.y - 46 * q, 14, dt);
        }
        F.v = vers(F.v, dg ? 1 : 0.35, 6, dt);
        for (const e of F.b) {
          const pr = dg && Math.min(Math.hypot(e.x - F.x, e.y - F.y), Math.hypot(e.x - dg.x, e.y - dg.y)) < 66 * q;
          if (pr) {
            e.l = Math.min(1, e.l + dt / (0.42 * eff()));
            att = 0;
          }
          if (e.l >= 1 && !e.ok) {
            e.ok = 1;
            Son.note(3 + e.j * 2, 0.12, 1.2);
            fx.pop(e.x, e.y, 10, 100, 5);
          }
        }
        p = F.b.reduce((s, e) => s + (e.ok ? 1 : e.l * 0.8), 0) / 3;
      },
      dessin(c, t) {
        for (const e of F.b) {
          const x = e.x,
            y = e.y;
          if (!e.ok) {
            ell(c, x, y, 40 * q, 34 * q);
            c.fillStyle = `rgba(8,4,34,${0.86 - 0.5 * e.l})`;
            c.fill();
            for (const s of [-1, 1]) {
              ell(c, x + s * 11 * q, y - 4 * q, 5.4 * q, 7 * q * (1 - 0.8 * e.l));
              c.fillStyle = "#ffd84a";
              c.fill();
            }
          } else {
            halo(c, x, y, 46 * q, "#8cf0c0", 0.5);
            poisson(c, x, y, 1.7 * q, e.j % 2 ? "#ffcf6b" : "#8cf0c0", x > 200 ? PI : 0, t + e.j);
          }
        }
        halo(c, F.x, F.y, 104 * q, "#ffeeb8", 0.75 * F.v);
        lueur(c, F.x, F.y, 10 * q, "#ffe39a", F.v);
      },
      indice: (k) => {
        const e = F.b.find((b) => !b.ok);
        return e && GLI(k, F.x, F.y + 46 * q, e.x, e.y + 40 * q);
      },
    },
    /* Brille : glisser jusqu'à sa couleur à lui */
    {
      debut() {
        F.h = 0.1;
        F.t = 0;
      },
      bouge(d, a) {
        F.h = cl(F.h + ((d.x - a.x) / (236 * eff())) * (Math.abs(F.h - 0.86) < 0.11 ? 0.35 : 1));
      },
      maj(dt) {
        const e = Math.abs(F.h - 0.86);
        if (e < 0.11) F.h = vers(F.h, 0.86, 8, dt);
        F.t = e < 0.03 ? F.t + dt : 0;
        p = F.t > 0.28 ? 1 : 0.9 * (1 - cl(e / 0.8));
        sonne(1);
      },
      teinte(h) {
        const T = ["#ff86b6", "#b79bff", "#8fb4ff", "#6fe6d8", "#8cf0a0", "#ffe36b", "#ffa94f", "#ff7a5a"],
          u = cl(h) * 7,
          k = Math.min(6, Math.floor(u));
        return mix(T[k], T[k + 1], u - k);
      },
      fond(c) {
        const col = this.teinte(F.h);
        halo(c, S.x, S.y - 12 * q, (90 + 70 * p) * q, col, 0.35 + 0.6 * p);
      },
      devant(c) {
        const y = S.y + 80 * q,
          m = c.createLinearGradient(70, 0, 330, 0);
        for (let k = 0; k <= 7; k++) m.addColorStop(k / 7, this.teinte(k / 7));
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(70, y);
        c.lineTo(330, y);
        c.lineWidth = 18;
        c.strokeStyle = "rgba(6,12,50,.5)";
        c.stroke();
        c.lineWidth = 10;
        c.strokeStyle = m;
        c.stroke();
        const x = lerp(70, 330, F.h);
        rond(c, x, y, 18);
        c.fillStyle = "#fffdf4";
        c.fill();
        rond(c, x, y, 13);
        c.fillStyle = this.teinte(F.h);
        c.fill();
      },
      indice: (k) => GLI(k, lerp(70, 330, F.h), S.y + 96 * q, lerp(70, 330, 0.86), S.y + 96 * q),
    },
    /* Attends : on amène la lumière près de lui, puis on ne la bouge plus, pendant que tout crie autour. Le geste de « Chut » */
    {
      debut() {
        F.v = Veilleuse(96, S.y + 78 * q);
        F.x = S.x + 74 * q;
        F.y = S.y + 34 * q;
        F.ok = 0;
      },
      bas(d) {
        F.v.vise(d);
      },
      bouge(d) {
        F.v.vise(d);
      },
      maj(dt) {
        const pr = Math.hypot(F.v.x - F.x, F.v.y - F.y) < 62 * q;
        if (pr) {
          att = 0;
          if (F.v.calme) p = Math.min(1, p + dt / (2.1 * eff()));
          else p = Math.max(0, p - dt * 0.5);
        } else p = Math.max(0, p - dt * 0.35);
        F.pr = pr;
        F.v.maj(dt, 1, pr, p);
        if (p >= 1 && !F.ok) {
          F.ok = 1;
          F.v.bravo();
        }
        sonne(0);
      },
      ech: () => 0.82 + 0.18 * p,
      devant(c, t) {
        F.v.place(c, F.x, F.y, t, F.pr ? 0 : 1);
        F.v.dessin(c, t);
      },
      indice: (k) => (F.pr ? null : F.v.montre(k, F.x, F.y)),
    },
    /* Reste : tenir les deux côtés pendant que le courant tire */
    {
      debut() {
        F.b = [
          { x: 60, y: S.y + 34 * q, l: 0 },
          { x: 340, y: S.y + 34 * q, l: 0 },
        ];
      },
      maj(dt) {
        const D = L && L.length ? L : dg ? [dg] : [];
        F.b.forEach((e, k) => {
          const t = D.some((d) => d.x < 200 === (k === 0) || (SEULE && D.length === 1)); /* à la souris, tenir l'un tient l'autre */
          if (t && !e.t) {
            Son.note(2 + k * 2, 0.1, 0.9);
            fx.pop(e.x, e.y, 6, 70, 4);
            att = 0;
          }
          e.t = t;
          e.l = t ? vers(e.l, 1, 12, dt) : Math.max(0, e.l - dt * 0.6);
        });
        if (F.b[0].l > 0.45 && F.b[1].l > 0.45) p = Math.min(1, p + dt / (1.7 * eff()));
        else p = Math.max(0, p - dt * 0.08);
        sonne(2);
      },
      fond(c, t) {
        c.lineCap = "round";
        for (let k = 0; k < 16; k++) {
          const w = V.R - V.L + 120,
            x = V.L - 60 + ((t * (240 + rnd(k) * 260) * v1 + rnd(k + 2) * 900) % w),
            y = S.y + (rnd(k + 5) - 0.5) * 190 * q;
          c.lineWidth = 2;
          c.strokeStyle = "rgba(205,232,255,.4)";
          c.beginPath();
          c.moveTo(x - 46, y);
          c.lineTo(x, y);
          c.stroke();
        }
        const a = Math.min(F.b[0].l, F.b[1].l);
        for (const [w, al2] of [
          [15, 0.2],
          [4, 0.95],
        ]) {
          c.beginPath();
          for (let k = 0; k <= 24; k++) {
            const u = k / 24;
            c[k ? "lineTo" : "moveTo"](
              lerp(60, 340, u),
              S.y + 34 * q + Math.sin(u * PI) * 16 * q + Math.sin(u * 12 - t * 8 * v1) * 5 * Math.sin(u * PI) * (1.2 - p),
            );
          }
          c.lineWidth = w * (0.5 + 0.6 * p);
          c.strokeStyle = al("#ffe9a6", al2 * (0.3 + 0.7 * a));
          c.stroke();
        }
      },
      devant(c, t) {
        for (const e of F.b) {
          const ap = e.t ? 0 : 0.5 + 0.5 * Math.sin(t * 3.4 * v1);
          halo(c, e.x, e.y, 70 * q, "#ffe6a8", 0.3 + 0.6 * e.l);
          rond(c, e.x, e.y, (34 + 6 * ap) * q);
          c.lineWidth = 3.4;
          c.strokeStyle = e.t ? "#ffe39a" : "rgba(255,255,255,.85)";
          if (!e.t) c.setLineDash([7, 8]);
          c.stroke();
          c.setLineDash([]);
          rond(c, e.x, e.y, 12 * q);
          c.fillStyle = al("#ffe6a8", 0.5 + 0.5 * e.l);
          c.fill();
        }
      },
      indice: (k) => ({ x: (k * 2) % 1 < 0.5 || k < 0.5 ? 60 : 340, y: S.y + 46 * q, p: 1 }),
      deux: 1,
    },
    /* Remonte : tout soulever vers la lumière */
    {
      px: 200,
      dy: () => lerp(54, -46, p) * q,
      bouge(d, a) {
        but = Math.min(1, but + Math.max(0, a.y - d.y) / (430 * q * eff()));
      },
      maj(dt) {
        if (!dg) but = Math.max(p * 0.5, but - dt * 0.05);
        if (but < p) p = but;
        suit(dt, 0.8);
      },
      fond(c, t) {
        const y = S.y + lerp(54, -46, p) * q;
        for (let k = 0; k < 9; k++) {
          const u = (t * 0.7 * v1 + k / 9) % 1,
            x = 200 + (rnd(k) - 0.5) * 230;
          c.lineWidth = 3;
          c.lineCap = "round";
          c.strokeStyle = `rgba(190,226,255,${0.7 * Math.sin(u * PI)})`;
          c.beginPath();
          c.moveTo(x, S.y + 110 * q - u * 190 * q);
          c.lineTo(x, S.y + 86 * q - u * 190 * q);
          c.stroke();
        }
        halo(c, 200, y, 110 * q, "#ffe9b0", 0.2 + 0.7 * p);
      },
      devant(c) {
        /* son poids, qui se détache tout en haut */ const y = S.y + lerp(54, -46, p) * q + 62 * q;
        c.save();
        c.translate(200, y);
        c.lineCap = c.lineJoin = "round";
        for (const [w, col] of [
          [11, "#2f3860"],
          [7, mix("#8792ac", "#ffb07c", p)],
        ]) {
          c.lineWidth = w * q;
          c.strokeStyle = col;
          c.beginPath();
          c.moveTo(0, -8 * q);
          c.lineTo(0, 32 * q);
          c.moveTo(-12 * q, 4 * q);
          c.lineTo(12 * q, 4 * q);
          c.moveTo(-21 * q, 18 * q);
          c.quadraticCurveTo(-18 * q, 34 * q, 0, 34 * q);
          c.quadraticCurveTo(18 * q, 34 * q, 21 * q, 18 * q);
          c.stroke();
        }
        c.restore();
      },
      indice: (k) => GLI(k, 300, S.y + 100 * q, 300, S.y - 80 * q),
    },
  ];
  const ouvre = () => {
    p = but = tri = att = plein = cran = 0;
    ts = arr = dep = 0;
    st = 0;
    F = {};
    if (G[i].debut) G[i].debut();
  };
  ouvre();
  C.bas = (d) => {
    dg = d;
    if (st === 1) {
      att = 0;
      if (G[i].bas) G[i].bas(d);
    }
  };
  C.haut = () => {
    dg = null;
    if (st === 1 && G[i].haut) G[i].haut();
  };
  C.bouge = (d) => {
    const a = dg;
    dg = d;
    if (!a || st !== 1) return;
    if (Math.hypot(d.x - a.x, d.y - a.y) > 0.6) att = 0;
    if (G[i].bouge) G[i].bouge(d, a);
  };
  C.doigts = (l) => {
    L = l;
  };
  C.maj = (dt, t) => {
    if (C.fini) return;
    ts += dt;
    sur = Math.max(0, sur - dt * 1.5);
    gr = vers(gr, st === 1 ? 1 : 0, 7, dt);
    if (st === 0) {
      arr = Math.min(1, arr + dt / (0.95 * vit()));
      if (arr >= 1) {
        st = 1;
        ts = 0;
        /* un doigt encore posé commence tout de suite le geste suivant */ if (dg && G[i].bas) G[i].bas(dg);
      }
    } else if (st === 1) {
      att += dt;
      /* on ne reste jamais coincé : sans geste, ou après un long essai, il avance tout seul */ if (att > 7 || ts > 11) tri += dt / 5;
      if (p < 1) G[i].maj(dt, t);
      if (p >= 1 || tri >= 1) {
        p = 1;
        st = 2;
        ts = 0;
        C.nb++;
        Son.tenu("i", 0, 0);
        Son.note(1 + i, 0.14, 2);
        fx.pop(pos().x, pos().y, 18, 170, 6);
        o.choc(C.nb);
      }
    } else if (ts > 0.62 * vit()) {
      if (i < 8) {
        i++;
        ouvre();
      } else C.fini = 1;
    }
  };
  const pos = () => ({ x: G[i].px || S.x, y: S.y + (G[i].dy ? G[i].dy() : 0) });
  C.dessin = (c, t) => {
    /* les lumières gagnées, reliées comme une constellation */
    const n = C.nb - (st === 2 && !C.fini ? 1 : 0),
      la = 1 - (C.reunis || 0);
    /* à la fin, elles se réunissent au-dessus de Zeni */ if (la > 0.01) {
      c.save();
      c.globalAlpha *= la;
      if (n > 1) {
        c.beginPath();
        for (let j = 0; j < n; j++) {
          const a = C.lum(j);
          c[j ? "lineTo" : "moveTo"](a.x, a.y);
        }
        c.lineWidth = 2;
        c.strokeStyle = "rgba(255,255,255,.4)";
        c.stroke();
      }
      for (let j = 0; j < n; j++) {
        const a = C.lum(j);
        lueur(c, a.x, a.y + Math.sin(t * 2 * v1 + j) * 3, 8 * q, VOIXG[j]);
      }
      c.restore();
    }
    if (C.fini) return;
    const g = G[i],
      P0 = pos(),
      col = VOIXG[i],
      cote = i % 2 ? V.R + 30 : V.L - 30;
    let x = P0.x,
      y = P0.y,
      e = 1,
      li = 0;
    if (st === 0) {
      const u = doux(arr / 0.62),
        f = doux((arr - 0.5) / 0.5);
      x = lerp(cote, P0.x, u);
      y = lerp(S.y - 150 * q, P0.y, u) - Math.sin(u * PI) * 40 * q;
      e = f;
      li = 1 - f;
    } else if (st === 2) {
      const u = cl(ts / (0.62 * vit())),
        a = C.lum(i);
      e = 1 - doux(u * 2);
      li = doux(u * 2.4);
      x = lerp(P0.x, a.x, doux((u - 0.2) / 0.8));
      y = lerp(P0.y, a.y, doux((u - 0.2) / 0.8)) - Math.sin(u * PI) * 30 * q;
    }
    /* un voile sombre derrière lui : on ne voit que son geste */ c.save();
    c.globalAlpha *= st === 0 ? cl(arr * 1.6) : st === 1 ? 1 : 1 - cl(ts * 2.4);
    const m = c.createRadialGradient(200, S.y, 30, 200, S.y, 230 * q);
    m.addColorStop(0, "rgba(10,8,50,.72)");
    m.addColorStop(0.6, "rgba(10,8,50,.44)");
    m.addColorStop(1, "rgba(10,8,50,0)");
    c.fillStyle = m;
    c.fillRect(200 - 260, S.y - 240 * q, 520, 480 * q);
    c.restore();
    c.save();
    c.globalAlpha *= gr;
    if (g.fond) g.fond(c, t);
    if (g.dessin) g.dessin(c, t);
    c.restore();
    if (li > 0.02) lueur(c, x, y, 13 * q * li + 5, col);
    if (e > 0.02) {
      halo(c, x, y, 96 * q * e, col, 0.55 * e);
      portraitG(c, i, x, y, 124 * q * e * (g.ech && st === 1 ? g.ech() : 1), Math.sin(t * 2.2 * v1 + i) * 0.05);
    }
    c.save();
    c.globalAlpha *= gr;
    if (g.devant) g.devant(c, t);
    c.restore();
    /* son mot : il naît près de lui, monte tout en haut, loin du doigt et du visage du Vacarme, et y reste lisible jusqu'au bout du geste */
    const am = st === 0 ? doux((arr - 0.35) / 0.3) : st === 1 ? 1 : 1 - cl(ts * 3);
    if (am > 0.02) {
      const u = st === 0 ? doux((arr - 0.4) / 0.6) : 1,
        T = 46 * q * lerp(0.62, 1, u),
        yt = lerp(S.y - 84 * q, YM, u);
      c.save();
      c.globalAlpha *= am;
      c.font = `600 ${T}px Fraunces, Georgia, serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const w = c.measureText(MOTSV[i]).width;
      c.save();
      c.translate(200, yt);
      c.scale((w * 0.5 + 74 * q) / (62 * q), 1);
      halo(c, 0, 0, 62 * q, "#0a0632", 0.95);
      halo(c, 0, 0, 62 * q, "#0a0632", 0.7);
      c.restore();
      c.lineJoin = "round";
      c.lineWidth = 7;
      c.strokeStyle = "rgba(10,6,50,.6)";
      c.strokeText(MOTSV[i], 200, yt);
      c.fillStyle = mix(col, "#ffffff", 0.62);
      c.fillText(MOTSV[i], 200, yt);
      c.restore();
    }
  };
  C.indices = (k) =>
    st === 1 && !C.fini && G[i].deux
      ? [
          { x: 60, y: S.y + 38 * q, s: -1, p: k > 0.16 && k < 0.92 ? 1 : 0 },
          { x: 340, y: S.y + 38 * q, s: 1, p: k > 0.16 && k < 0.92 ? 1 : 0 },
        ]
      : null;
  C.indice = (k) => (st === 1 && !C.fini ? G[i].indice(k) : null);
  C.av = () => i + "." + st + Math.floor(p * 6);
  return C;
}
