/* Aventure, l'adieu : après le Vacarme, l'étoile est arrivée chez elle. C'était une petite étoile de mer. On la tient du doigt, et c'est
   le joueur qui la laisse partir, quand il veut : rien ne presse, rien ne se perd. Dès qu'il la lâche, la musique s'arrête : il ne
   reste que leurs deux notes. Puis Zeni regarde la place vide à côté de lui, et il remonte (final.js) */
PAL.maison = { t: "#4a86c8", b: "#1b2c78", r: "#2f4488", a: "#ff9f8a", a2: "#ffd08a", v: "#4fb0b0", o: ["#ffe9c0", "#8fa8ee", "#25327e"] };
/* le sable, en trois dunes douces */
const DUNE = (V, x, k) => V.H * (0.795 + 0.055 * k) + Math.sin(x * 0.014 + k * 2.1 + 0.6) * (13 - 2 * k) + Math.sin(x * 0.031 + k) * 5;
LIEUX.maison = function* (c, V, p, s) {
  const { H, L, R } = V;
  yield* this.bords(c, V, p, s);
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    c.moveTo(L - 100, H + V.BL);
    for (let x = L - 100; x <= R + 100; x += 14) c.lineTo(x, DUNE(V, x, k));
    c.lineTo(R + 100, H + V.BL);
    c.closePath();
    P(c, mix(mix(p.r, p.b, 0.3), mix(p.a2, "#8a86d8", 0.52), 0.18 + 0.17 * k), H * (0.78 + 0.05 * k), H * 1.12, {
      nr: 1,
      o: 5,
      b: [L, H * 0.8, R - L, H * 0.3],
      p: 9,
    });
    yield;
  }
  const sol = (x) => DUNE(V, x, 0) + 9;
  corail(c, L + 34, sol(L + 34), 84, p.a, 4);
  gorgone(c, R - 30, sol(R - 30), 78, "#b78be0", 3);
  yield;
  eponges(c, R - 74, sol(R - 74), 30, p.a2, 2);
  corail(c, L + 84, sol(L + 84), 38, "#d78fe0", 7);
};
VIVANT.maison = function (c, V, p, t) {
  const { L, R } = V;
  algue(c, L + 10, DUNE(V, L + 10, 0) + 30, 118, p.v, t * 0.8, 2, 11);
  algue(c, R - 10, DUNE(V, R - 10, 0) + 30, 132, p.v, t * 0.8, 5, 11);
};
/* une étoile de mer : l = elle dort (0) ou elle brille (1) */
function merE(c, x, y, r, col, rot, l) {
  const k = mix(mix(col, "#33428e", 0.62), col, l);
  if (l > 0.03) halo(c, x, y, r * 3.6, clair(col, 0.25), 0.62 * l);
  c.lineJoin = "round";
  c.lineWidth = r * 0.56;
  branches(c, x, y, r * 0.78, 0.44, rot);
  c.strokeStyle = c.fillStyle = k;
  c.stroke();
  c.fill();
  if (r > 7) {
    c.fillStyle = al(clair(k, 0.5), 0.35 + 0.5 * l);
    for (let i = 0; i < 5; i++) {
      const a = rot - PI / 2 + (i * TAU) / 5;
      rond(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.075);
      c.fill();
    }
  }
}
/* la petite voix de l'étoile : deux notes, toujours les mêmes, que seul le ton change */

const ADIEU = [T("Une petite étoile de mer, heureuse d’être arrivée chez elle."), T("À côté de lui, la place était vide.")];
JEUX.adieu = (V) => {
  const H = V.H,
    q = cl(H / 780, 0.7, 1),
    v1 = CALME ? 0 : 1,
    fx = FX(),
    NID = { x: 240, y: H * 0.885 },
    ZX = 118,
    ZY = H * 0.775,
    MIL = { x: 206, y: H * 0.44 },
    COL = ["#ff9a7a", "#ffc46b", "#ff8fb4", "#c79bf2", "#8fd0ff", "#ffb08a"];
  const g = {
      z: { x: ZX, y: ZY, s: 1.5, f: "n", r: 0 },
      star: { x: ZX + 48, y: ZY - 92 * q, r: 16, vie: 1, a: 1, seule: 1, fixe: 1 },
      gagne: false,
      ph: 0,
      long: 0.5,
      cam: { z: 1, x: 200, y: H * 0.45, dx: 0, dy: 0 },
    },
    e = g.star;
  let vd = 0; /* la place vide */
  let brefs = 0,
    cyc = 0,
    lk = 0,
    aid = 2,
    vr = 0,
    t0 = 0,
    T = 0,
    d = null,
    tn = 0,
    m = 0,
    hop = 0,
    ant = 0,
    nid = 0,
    pul = 0,
    dit = 0,
    tour = 0,
    fr = 0,
    P0 = { x: 0, y: 0 };
  /* sa famille : elle dort dans le sable et sur les parois, comme un ciel posé au fond de la mer */
  const FAM = [];
  for (let i = 0, n = 0; i < 900 && n < 44; i++) {
    const x = V.L + 14 + rnd(i) * (V.R - V.L - 28),
      u = rnd(i + 0.5),
      y = lerp(H * 0.835, H * 1.12, u),
      r = lerp(5, 14, u) * q * (0.85 + 0.35 * rnd(i + 7));
    if (
      y < DUNE(V, x, 0) + 12 ||
      Math.hypot((x - NID.x) * 0.8, (y - NID.y) * 1.3) < 48 * q ||
      Math.hypot(x - 176, (y - NID.y + 6) * 1.2) < 34 * q ||
      FAM.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.4) < o.r + r + 15)
    )
      continue;
    FAM.push({ x, y, r, c: COL[n % 6], a: rnd(i + 3) * 1.2 - 0.6, l: 0, but: 0 });
    n++;
  }
  for (const [s, y, r] of [
    [-1, 0.63, 8],
    [-1, 0.5, 6],
    [-1, 0.33, 7],
    [1, 0.66, 7],
    [1, 0.47, 8],
    [1, 0.29, 6],
    [-1, 0.19, 5],
    [1, 0.14, 5],
  ])
    FAM.push({ x: s < 0 ? V.L + 17 + 9 * rnd(y) : V.R - 17 - 9 * rnd(y), y: H * y, r: r * q, c: COL[FAM.length % 6], a: s * 0.4, l: 0, but: 0 });
  for (const o of FAM) o.d = Math.hypot(o.x - NID.x, o.y - NID.y);
  const MO = Array.from({ length: 12 }, (_, i) => ({
    x: V.L + 30 + rnd(i + 2) * (V.R - V.L - 60),
    s: rnd(i),
    v: 0.05 + 0.05 * rnd(i + 4),
    c: COL[i % 6],
  }));
  /* aller d'un point à un autre par une courbe */
  const va = (a, b, u, l) => {
    const k = doux(u),
      w = Math.sin(k * PI) * l,
      dx = b.x - a.x,
      dy = b.y - a.y,
      n = Math.hypot(dx, dy) || 1;
    e.x = lerp(a.x, b.x, k) - (dy / n) * w;
    e.y = lerp(a.y, b.y, k) + (dx / n) * w;
  };
  const passe = (x) => t0 < x && T >= x,
    ph = (n) => {
      g.ph = n;
      T = t0 = 0;
      P0 = { x: e.x, y: e.y };
    };
  const eveille = (x, y, R) => {
    for (const o of FAM) if (Math.hypot(o.x - x, o.y - y) < R) o.but = Math.max(o.but, 1);
  };
  /* un simple clic ne la laisse pas partir : elle tourne sur elle-même, et la main montre aussitôt « tenir, puis lâcher ». Au troisième, elle part quand même */
  const lache = () => {
    d = null;
    Son.tenu("i", 0, 0);
    if (g.ph !== 1) return;
    if (tn < 0.3 && ++brefs < 3) {
      vr = 1;
      cyc = aid = 0;
      lk = 1;
      parleE("appel", 0.07);
      return;
    }
    ph(2);
    Son.seule(1); /* la musique s'arrête là */
    parleE("douce", 0.08);
  };
  g.av = () => "a" + g.ph;
  g.bas = (p) => {
    if (g.ph > 2) return;
    if (g.ph < 2) {
      d = { x: p.x, y: p.y };
      if (!g.ph) {
        eveille(p.x, p.y, 60);
        Son.note(5 + (tour++ % 5), 0.06, 0.9);
      }
      if (g.ph === 1) {
        tn = 0;
        parleE("appel", 0.07);
        fx.pop(e.x, e.y, 5, 60, 4);
      }
    } else {
      fx.pop(p.x, p.y, 4, 60, 4);
      eveille(p.x, p.y, 70);
    }
  };
  g.bouge = (p) => {
    if (d) d = { x: p.x, y: p.y };
  };
  g.haut = () => {
    if (g.ph === 1 && d) lache();
    d = null;
  };
  g.maj = (dt, t) => {
    if (!g.ici) dt = 0; /* elle attend que la caméra soit arrivée */
    t0 = T;
    T += dt;
    fx.maj(dt);
    hop = Math.max(0, hop - dt / 0.45);
    fr = Math.max(0, fr - dt);
    const Z = g.z,
      bob = Math.sin(t * 1.9) * 4 * v1;
    let zx = ZX,
      zy = ZY;
    if (g.ph === 0) {
      /* elle reconnaît l'endroit : elle file voir sa place, puis revient vers Zeni, et recommence, plus lentement */
      const A = { x: ZX + 48, y: ZY - 92 * q },
        N = { x: NID.x, y: NID.y - 34 * q };
      if (passe(0.7)) {
        parleE("joie");
        hop = 1;
      }
      if (passe(3.2)) parleE("appel");
      if (passe(1.75) || passe(5)) {
        eveille(NID.x, NID.y, passe(5) ? 105 * q : 80 * q);
        fr = 0.5;
      }
      if (T < 0.7) {
        e.x = A.x;
        e.y = A.y + bob;
      } else if (T < 1.8) va(A, N, (T - 0.7) / 1.1, -46);
      else if (T < 2.3) {
        e.x = N.x;
        e.y = N.y - Math.abs(Math.sin((T - 1.8) * 9)) * 9 * v1;
      } else if (T < 3.3) va(N, A, (T - 2.3) / 1, -40);
      else if (T < 3.9) {
        e.x = A.x;
        e.y = A.y + bob * 0.5;
      } else if (T < 5.1) va(A, N, (T - 3.9) / 1.2, 30);
      else if (T < 5.6) {
        e.x = N.x;
        e.y = N.y;
      } else va(N, MIL, (T - 5.6) / 1.5, 50);
      nid = vers(nid, T > 1.7 ? 0.55 : 0.12, 2, dt);
      Z.f = T < 0.7 ? "n" : T < 3.6 ? "ok" : T < 5 ? "n" : "oh";
      if (T > 7.1) ph(1);
      /* un doigt déjà posé la prend tout de suite */ if (d && T > 3.3) {
        ph(1);
        tn = 0;
        parleE("appel", 0.07);
      }
    } else if (g.ph === 1) {
      /* on la tient aussi longtemps qu'on veut. Elle regarde vers sa place, et tout ce qu'elle approche s'éveille */
      if (d) {
        tn += dt;
        const u = Math.max(0, Math.sin(t * 1.5)) ** 2 * 12,
          a = Math.atan2(NID.y - e.y, NID.x - e.x);
        /* elle vient au doigt sans jamais sauter */ const bx = cl(d.x, V.L + 40, V.R - 40) + Math.cos(a) * u - e.x,
          by = Math.max(70, d.y - 56 * q) + Math.sin(a) * u - e.y,
          l = Math.hypot(bx, by) || 1,
          pa = Math.min(l * (1 - Math.exp(-lerp(3, 9, cl(tn * 1.5)) * dt)), 760 * dt);
        e.x += (bx / l) * pa;
        e.y += (by / l) * pa;
        eveille(e.x, e.y, 96 * q);
        zx = cl(e.x - 66, V.L + 56, V.R - 60);
        zy = cl(e.y + 74 * q, H * 0.3, ZY);
        Son.tenu("i", 392, 0.012 * cl(tn));
        Z.f = tn > 1.2 ? "ok" : "n";
      } else {
        vr = Math.max(0, vr - dt / 0.8);
        const w = (1 - vr) * TAU;
        e.x = vers(e.x, MIL.x + (vr ? Math.sin(w) * 30 : 0), vr ? 6 : 3, dt);
        e.y = vers(e.y, MIL.y + bob * 1.6 - (vr ? (1 - Math.cos(w)) * 16 : 0), vr ? 6 : 3, dt);
        zx = ZX + 26;
        zy = ZY - 44 * q;
        Z.f = "n";
      }
      nid = vers(nid, d ? 1 : 0.6, 2, dt);
    } else if (g.ph === 3) {
      /* il s'en va. Par habitude, il se tourne vers elle : à côté de lui, il n'y a plus personne */
      e.x = NID.x;
      e.y = NID.y;
      pul += dt;
      nid = 0;
      m = 1;
      e.a = 0;
      const x1 = 214,
        y1 = H * 0.47;
      zx = lerp(NID.x - 62, x1, doux(T / 3));
      zy = lerp(NID.y - 20 * q, y1, doux(T / 3.2));
      vd = doux((T - 3.4) / 1) * (1 - doux((T - 6.4) / 2.2));
      if (passe(5)) {
        g.motY = "24%";
        g.mot = ADIEU[1];
      }
      Z.f = T < 3 ? "n" : T < 8.6 ? "haut" : T < 10.4 ? "c" : T < 11.6 ? "n" : "fort";
      Z.r = 0;
      if (passe(8.8)) parleE("douce", 0.03);
      /* puis il remonte, tout seul */
      if (T > 11.4) {
        const u = T - 11.4;
        zy = y1 - 90 * u * u;
      }
      if (T > 11.4 && Z.y < -60) g.gagne = true;
    } else {
      /* elle fait un tour autour de Zeni, touche son antenne, puis rentre chez elle */
      const zt = { x: Z.x + 6, y: Z.y - 53 * q };
      zx = cl(P0.x - 66, V.L + 56, V.R - 60);
      zy = cl(P0.y + 74 * q, H * 0.36, ZY);
      if (T < 0.35) {
        e.x = P0.x;
        e.y = P0.y + bob * 0.3;
      } else if (T < 2.15) {
        const u = doux((T - 0.35) / 1.8),
          a = lerp(Math.atan2(P0.y - Z.y, P0.x - Z.x), -PI / 2 + TAU * (P0.x > Z.x ? 1 : 1), u),
          R = lerp(Math.hypot(P0.x - Z.x, P0.y - Z.y), 62 * q, Math.min(1, u * 1.6));
        e.x = vers(e.x, Z.x + Math.cos(a) * R + 6 * u, 14, dt);
        e.y = vers(e.y, Z.y - 10 * q + Math.sin(a) * R, 14, dt);
      } else if (T < 2.9) {
        e.x = vers(e.x, zt.x, 7, dt);
        e.y = vers(e.y, zt.y - 14 * q, 7, dt);
      }
      if (passe(2.55)) {
        ant = 1;
        parleE("joie", 0.08);
        fx.pop(zt.x, zt.y, 9, 70, 4);
        hop = 1;
      }
      if (passe(2.9)) P0 = { x: e.x, y: e.y, d: 1 };
      if (T > 2.9 && T < 6) {
        va(P0, NID, (T - 2.9) / 3, 58);
        e.x += Math.sin((T - 2.9) * 3.4) * 10 * v1 * (1 - cl((T - 2.9) / 3));
      }
      if (T >= 6) {
        e.x = NID.x;
        e.y = NID.y + Math.sin(cl((T - 6) / 0.4) * PI) * 5;
      }
      m = doux((T - 4.4) / 1.7);
      e.r = lerp(vers(e.r, 16, 3, dt), 19 * q, m);
      e.a = 1 - m;
      if (passe(6)) {
        fr = 0.6;
        Son.note(4, 0.12, 2);
        Son.ploc();
        fx.pop(NID.x, NID.y, 10, 80, 4);
        pul = 0;
      }
      /* sa famille s'allume de proche en proche, jusqu'en haut des parois */ if (T > 6.1)
        for (const o of FAM)
          if (o.but < 2 && (T - 6.1) * 170 > o.d) {
            o.but = 2;
            if (FAM.indexOf(o) % 4 === 0) Son.note(3 + (tour++ % 6), 0.05, 1.4);
          }
      nid = vers(nid, T > 6 ? 0 : 1, 3, dt);
      if (T > 4.6) {
        zx = NID.x - 62;
        zy = NID.y - 20 * q;
      }
      Z.f = T < 0.8 ? "n" : T < 2.4 ? "ok" : T < 3.3 ? "c" : T < 5 ? "n" : T < 6.9 ? "oh" : T > 9.4 && T % 5 < 2.2 ? "c" : "ok";
      if (T > 7.2) pul += dt;
      if (T > 9.6 && !dit) {
        dit = 1;
        g.motY = "max(68px, 9%)";
        g.mot = ADIEU[0];
      }
      if (T > 14.5) {
        P0 = { x: e.x, y: e.y };
        g.ph = 3;
        T = t0 = 0;
      }
    }
    /* la caméra s'approche un peu quand on la tient, puis tout près d'eux, à la fin */ {
      const C = g.cam,
        u = g.ph === 2 ? doux((T - 7.4) / 4.6) : g.ph === 3 ? 1 - doux(T / 3.4) : 0,
        w0 = g.ph === 1 && d ? 1.16 : 1;
      if (u > 0) {
        C.x = NID.x - 31;
        C.y = NID.y - 24 * q;
        C.z = lerp(1, 1.62, u);
        C.dx = (200 - C.x) * u;
        C.dy = (H * 0.6 - C.y) * u;
      } else C.z = vers(C.z, w0, 1.6, dt);
    }
    e.r = g.ph < 2 ? vers(e.r, d && g.ph ? 23 : 16, 4, dt) : e.r;
    for (const o of FAM) o.l = vers(o.l, o.but > 1 ? 0.8 + 0.2 * Math.sin(t * 1.3 + o.d * 0.05) * v1 : o.but ? 0.42 : 0, 2.6, dt);
    /* Zeni nage doucement vers elle */ const w = g.ph === 3 ? (T > 11.4 ? 9 : 2.6) : g.ph === 2 && T > 4.6 ? 1.5 : 2.2;
    Z.x = vers(Z.x, zx, w, dt);
    Z.y = vers(Z.y, zy + Math.sin(t * 1.7) * 3 - Math.sin(hop * PI) * 13, hop ? 9 : w, dt);
    Z.r = vers(Z.r, cl((zx - Z.x) * 0.004, -0.25, 0.25), 5, dt);
  };
  g.dessin = (c, t) => {
    /* sa place l'attend : une empreinte d'étoile dans le sable */
    if (nid > 0.02 || m < 1) {
      const n = Math.max(0.1, nid),
        p = 0.5 + 0.5 * Math.sin(t * 2.4) * v1;
      c.save();
      c.translate(NID.x, NID.y);
      c.scale(1, 0.94);
      halo(c, 0, 0, 74 * q, "#ffe2a0", 0.55 * nid * (0.7 + 0.3 * p));
      c.lineJoin = "round";
      c.lineWidth = 11 * q;
      branches(c, 0, 1.5, 15 * q, 0.44);
      c.strokeStyle = c.fillStyle = "rgba(22,26,84,.62)";
      c.stroke();
      c.fill();
      c.lineWidth = 2;
      branches(c, 0, 1.5, 21.5 * q, 0.5);
      c.strokeStyle = al("#ffe9b8", 0.25 + 0.65 * nid * (0.6 + 0.4 * p));
      c.stroke();
      c.restore();
    }
    for (const o of FAM) merE(c, o.x, o.y, o.r, o.c, o.a, o.l);
    /* une fois chez elle, des lueurs montent du sable */ if (g.ph === 3 || (g.ph === 2 && T > 6.4))
      for (const o of MO) {
        const u = CALME ? 0.4 + 0.4 * o.s : (t * o.v + o.s) % 1;
        halo(c, o.x + Math.sin(u * 9 + o.s * 6) * 14, H * (0.95 - 0.8 * u), 9 * q, o.c, 0.8 * Math.sin(u * PI) * (g.ph === 3 ? 1 : cl((T - 6.4) / 2)));
      }
    /* pendant qu'on la tient, de petites lueurs filent d'elle vers sa place */ if (g.ph === 1 && d)
      for (let i = 0; i < 6; i++) {
        const u = CALME ? (i + 0.5) / 6 : (t * 0.45 + i / 6) % 1,
          k = u * u;
        halo(
          c,
          lerp(e.x, NID.x, k) + Math.sin(u * 7 + i) * 12 * (1 - u),
          lerp(e.y, NID.y, k),
          (8 - 3 * u) * q,
          "#ffe9a6",
          0.85 * Math.sin(u * PI) * cl(tn),
        );
      }
  };
  g.avant = (c, t) => {
    if (g.ph === 1) {
      const r = 44 * q * (1 + (d ? 0 : 0.05 * Math.sin(t * 2.6) * v1));
      if (d) {
        halo(c, e.x, e.y, 92 * q, "#ffe9a6", 0.35 * cl(tn));
        rond(c, e.x, e.y, r * 0.86);
        c.lineWidth = 3.4;
        c.strokeStyle = "rgba(255,240,200,.75)";
        c.stroke();
      } else {
        c.save();
        c.setLineDash([8, 9]);
        c.lineDashOffset = -t * 14 * v1;
        rond(c, e.x, e.y, r);
        c.lineWidth = 3;
        c.strokeStyle = "rgba(255,255,255,.72)";
        c.stroke();
        c.restore();
      }
    }
    /* la surprise : l'étoile était une petite étoile de mer */
    if (m > 0.01) {
      const R = lerp(19, 23 * q, m),
        b = 0.5 + 0.5 * Math.sin(pul * 2) * (pul ? 1 : 0),
        x = e.x,
        y = e.y;
      c.save();
      c.globalAlpha *= m;
      halo(c, x, y, R * (3.6 + 0.7 * b), "#ffdf9a", 0.75 + 0.25 * b);
      const rt = Math.sin(t * 1.1) * 0.16 * (1 - cl((T - 5.6) / 0.6));
      merE(c, x, y, R, "#ffab6e", rt, 0.99);
      c.lineCap = "round";
      c.lineWidth = R * 0.085;
      c.strokeStyle = "#6a3040";
      for (const s of [-1, 1]) {
        c.beginPath();
        c.arc(x + s * R * 0.24, y - R * 0.02, R * 0.12, PI + 0.35, TAU - 0.35);
        c.stroke();
        ell(c, x + s * R * 0.4, y + R * 0.14, R * 0.09, R * 0.055);
        c.fillStyle = "rgba(255,110,120,.6)";
        c.fill();
      }
      c.beginPath();
      c.arc(x, y + R * 0.1, R * 0.13, 0.35, PI - 0.35);
      c.stroke();
      c.restore();
    }
    /* elle brille encore pour lui : l'étoile de son antenne répond à la sienne */ if (ant) {
      const Z = g.z,
        a = Z.r,
        hx = Z.x + 6 * Math.cos(a) + 53 * Math.sin(a),
        hy = Z.y - 53 * Math.cos(a) + 6 * Math.sin(a),
        b = pul ? 0.5 + 0.5 * Math.sin(pul * 2 - 0.9) : 0.6;
      halo(c, hx, hy, 34 + 12 * b, "#ffe7a0", 0.55 + 0.4 * b);
    }
    if (vd > 0.01) {
      /* là où elle se tenait toujours : une lueur qui s'efface */
      const Z = g.z,
        x = Z.x - 48,
        y = Z.y - 84 * q;
      halo(c, x, y, 46 * q, "#ffe9a6", 0.42 * vd);
      c.save();
      c.setLineDash([2, 8]);
      c.lineCap = "round";
      c.lineWidth = 2.4;
      c.strokeStyle = `rgba(255,240,200,${0.6 * vd})`;
      c.lineJoin = "round";
      branches(c, x, y, 15 * q, 0.5);
      c.stroke();
      c.restore();
    }
    fx.dessin(c);
  };
  /* la main ne montre le geste qu'une fois, après un long moment, puis de loin en loin */
  g.indice = (k) => {
    if (g.ph !== 1 || d) return null;
    if (k < lk) cyc++;
    lk = k;
    return cyc % 9 === aid ? { x: e.x, y: e.y + 56 * q, p: k > 0.2 && k < 0.8 ? 1 : 0 } : null;
  };
  return g;
};
