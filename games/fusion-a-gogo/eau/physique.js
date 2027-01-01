/* La physique : chaque objet est fait de deux à quatre boules soudées, donc il se pose selon sa vraie forme.
   Tout monte (l'eau porte). Un objet posé s'endort et ne coûte plus rien jusqu'à ce que quelque chose le touche. */
const PORTE = 640,
  PAS = 1 / 240,
  LENT = 0.19;
let OBST = [], /* une branche, une planche : ../verger/obstacles.js. À part des parois : ce n'est pas le sol */
  CORPS = [],
  numero = 0;
function corpsNeuf(k, x, y, f = 1) {
  const O = OBJ[k],
    z = O.r / 50;
  let R = 0;
  const B = O.boules.map(([u, v, r]) => {
    R = Math.max(R, Math.hypot(u, v) + r);
    return { u: u * z * f, v: v * z, r: r * z, x: 0, y: 0 };
  });
  const m = O.r * O.r * 0.01;
  return {
    id: ++numero, k, x, y, a: 0, f, B, R: R * z, ech: 1,
    vx: 0, vy: 0, w: 0, im: 1 / m, ii: 1 / (0.45 * m * O.r * O.r),
    age: 0, repos: 0, dort: false, px: x, py: y, pa: 0,
    /* la gelée : écrasement (xx, xy, yy) et sa vitesse */
    S: [0, 0, 0], VS: [0, 0, 0], ap: [0, 0, 0],
    choc: 0, joie: 0.3, gonfle: 0, t0: rnd(numero) * 20, cligne: 2 + rnd(numero + 9) * 4, rx: 0, ry: 0, nait: 0, plein: 0,
  };
}
const place = (b) => {
  const c = Math.cos(b.a) * b.ech,
    s = Math.sin(b.a) * b.ech;
  for (const q of b.B) {
    q.x = b.x + q.u * c - q.v * s;
    q.y = b.y + q.u * s + q.v * c;
  }
};
const reveille = (b) => {
  b.dort = false;
  b.repos = 0;
};
function reveilleAutour(x, y, r) {
  for (const b of CORPS) if (Math.hypot(b.x - x, b.y - y) < r + b.R + 6) reveille(b);
}
/* au verger, on est dans l'air : le fruit part doucement, prend de la vitesse, et se pose de tout son poids.
   Le calme vient de l'arrivée : le choc s'arrête dans l'objet (il s'écrase un peu), au lieu de renvoyer les autres */
const AIR = { poids: 1250, calme: 190 };
const lourd = () => MONDE.sens > 0;
const dosage = (v) => (lourd() ? v * 0.36 : v); /* ce qu'on montre et ce qu'on entend d'un choc */
function heurte(b, nx, ny, v) {
  if (!lourd() || v < 120) return;
  if (b.vole > 0.16 && v > 260) b.hop = [nx * v * 0.1, ny * v * 0.1];
  b.vole = 0;
  b.frappe = 0.14;
}
/* un coup reçu selon n : l'objet s'écrase dans cette direction et s'étale dans l'autre */
const ecrase = (b, nx, ny, q) => {
  b.VS[0] -= q * (nx * nx - 0.62 * ny * ny);
  b.VS[1] -= q * 1.62 * nx * ny;
  b.VS[2] -= q * (ny * ny - 0.62 * nx * nx);
};
/* pousse b de d le long de n, au point (x, y) ; o = l'autre, ou rien pour la roche */
function pousse(b, o, x, y, nx, ny, d, frot) {
  const r1 = (x - b.x) * ny - (y - b.y) * nx,
    r2 = o ? (x - o.x) * ny - (y - o.y) * nx : 0,
    w1 = b.im + b.ii * r1 * r1,
    w2 = o ? o.im + o.ii * r2 * r2 : 0,
    v = nx * ((o ? o.vx : 0) - b.vx) + ny * ((o ? o.vy : 0) - b.vy), /* vitesse d'approche */
    /* on arrête celui qui arrive, mais deux objets qui se chevauchent s'écartent lentement : personne n'est éjecté */
    l = Math.min(d, Math.max(LENT, d * 0.035, v * PAS * 1.05)) / (w1 + w2);
  b.x += nx * l * b.im;
  b.y += ny * l * b.im;
  b.a += r1 * l * b.ii;
  if (o) {
    o.x -= nx * l * o.im;
    o.y -= ny * l * o.im;
    o.a -= r2 * l * o.ii;
  }
  /* frottement : freine le glissement le long du contact */
  const tx = -ny,
    ty = nx,
    q1 = (x - b.x) * ty - (y - b.y) * tx,
    q2 = o ? (x - o.x) * ty - (y - o.y) * tx : 0;
  let g = (b.x - b.px) * tx + (b.y - b.py) * ty + (b.a - b.pa) * q1;
  if (o) g -= (o.x - o.px) * tx + (o.y - o.py) * ty + (o.a - o.pa) * q2;
  const v1 = b.im + b.ii * q1 * q1,
    v2 = o ? o.im + o.ii * q2 * q2 : 0,
    j = cl(-g / (v1 + v2), -frot * l, frot * l);
  b.x += tx * j * b.im;
  b.y += ty * j * b.im;
  b.a += q1 * j * b.ii;
  if (o) {
    o.x -= tx * j * o.im;
    o.y -= ty * j * o.im;
    o.a -= q2 * j * o.ii;
  }
  return v;
}
/* la hauteur de la voûte à cet endroit */
const voute = (x) => {
  if (MONDE.sens > 0) return solIci(x);
  let y = -1e3;
  for (const [x1, y1, x2, y2] of PAROIS) {
    if (Math.abs(x2 - x1) < 4) continue;
    const t = (x - x1) / (x2 - x1);
    if (t >= 0 && t <= 1) y = Math.max(y, y1 + (y2 - y1) * t);
  }
  return y > -500 ? y : x > 60 && x < 300 ? MONDE.yV + 34 : MONDE.yV + 90;
};
/* au verger : la hauteur du sol */
const solIci = (x) => {
  let y = 1e4;
  for (const [x1, y1, x2, y2] of PAROIS) {
    if (Math.abs(x2 - x1) < 4) continue;
    const t = (x - x1) / (x2 - x1);
    if (t >= 0 && t <= 1) y = Math.min(y, y1 + (y2 - y1) * t);
  }
  return y < 9e3 ? y : MONDE.sol;
};
const COUPLES = []; /* deux pareils qui se touchent */
/* le courant : MONDE.eau = la vitesse de l'eau, vers la droite ou la gauche. Il ne porte que ce qui nage : posé, plus rien ne glisse.
   Contre la paroi d'où il vient, l'eau est calme : ce coin reste facile à viser */
const courant = (x, R) => MONDE.eau * doux(cl(((MONDE.eau > 0 ? x : 360 - x) - 13 - R) / 70 + 0.12));
const CONTACTS = []; /* A, B ou rien, normale : pour qu'un contact ne renvoie personne */
const COUSSIN = 18;
/* le coussin d'eau : juste avant de se toucher, l'eau entre les deux amortit l'arrivée */
const amortit = (A, B, nx, ny, ecart, h) => {
  if (lourd()) return;
  const v = nx * ((B ? B.vx : 0) - A.vx) + ny * ((B ? B.vy : 0) - A.vy);
  if (v < 40) return;
  const j = ((v - 40) * Math.min(0.5, 30 * (1 - ecart / COUSSIN) * h)) / (A.im + (B ? B.im : 0));
  /* la vitesse se lit entre deux positions : c'est la position de départ qu'on corrige */
  A.vx += nx * j * A.im;
  A.vy += ny * j * A.im;
  A.px -= nx * j * A.im * h;
  A.py -= ny * j * A.im * h;
  if (B && !B.dort) {
    B.vx -= nx * j * B.im;
    B.vy -= ny * j * B.im;
    B.px += nx * j * B.im * h;
    B.py += ny * j * B.im * h;
  }
};
let nbVifs = 0;
/* vent(b) = la poussée de côté (la vague) ; coup(b, force) = un choc à montrer et à faire entendre ; zeni(b, force) = il touche sa bulle */
function pas(h, vent, coup, zeni, bulleZeni) {
  const n = CORPS.length;
  COUPLES.length = CONTACTS.length = 0;
  nbVifs = 0;
  const air = lourd();
  for (const b of CORPS) {
    b.px = b.x;
    b.py = b.y;
    b.pa = b.a;
    if (b.dort) continue;
    nbVifs++;
    const O = OBJ[b.k];
    b.vy += air ? AIR.poids * h : -PORTE * h;
    if (vent) vent(b, h);
    if (MONDE.nage) MONDE.nage(b, h);
    if (MONDE.force) MONDE.force(b, h);
    if (b.passe) {
      b.vx = b.vy = 0;
      continue;
    }
    if (MONDE.eau && !(b.colle > 0)) b.vx += courant(b.x, b.R) * 2.4 * h;
    /* l'eau freine : plus on va vite, plus elle retient ; et ce qui touche ses voisins se calme tout de suite */
    const f = 1 - (air ? (b.colle > 0 ? 2.4 + 9 * cl(1 - Math.hypot(b.vx, b.vy) / 70) : 0.25) * h : Math.min(0.5, (1.5 + 0.0032 * Math.hypot(b.vx, b.vy) + (b.colle > 0 ? 2.6 : 0)) * h));
    b.vole = b.colle > 0 ? 0 : (b.vole || 0) + h;
    b.colle = Math.max(0, (b.colle || 0) - h);
    b.vx *= f;
    b.vy *= f;
    if (O.droit) b.w -= Math.sin(b.a) * O.droit * 5 * h;
    /* dans l'air, ce qui ne roule presque plus s'arrête pour de bon : l'herbe et le poids le retiennent */
    b.w *= 1 - (air ? (b.colle > 0 ? 2 + 10 * cl(1 - Math.abs(b.w) / 1.6) : 0.6) : O.roule ? 1.6 : 3.4) * h;
    b.x += b.vx * h;
    b.y += b.vy * h;
    b.a += b.w * h;
  }
  for (const b of CORPS) if (!b.dort || b.neuf) place(b);
  for (let i = 0; i < n; i++) {
    const A = CORPS[i];
    for (let j = i + 1; j < n; j++) {
      const B = CORPS[j];
      if ((A.dort && B.dort) || A.passe || B.passe) continue;
      const D = A.R * A.ech + B.R * B.ech,
        X = A.x - B.x,
        Y = A.y - B.y;
      if (X * X + Y * Y > (D + COUSSIN) ** 2) continue;
      let touche = 0,
        pres = COUSSIN,
        ex = 0,
        ey = 0;
      /* pris l'un dans l'autre (une perle au creux d'une tortue) : on suit la sortie la plus franche, une seule à la fois */
      let creux = 3;
      for (const p of A.B)
        for (const q of B.B) creux = Math.max(creux, p.r * A.ech + q.r * B.ech - Math.hypot(p.x - q.x, p.y - q.y));
      if (creux > 3) A.serre = B.serre = 0.1;
      for (const p of A.B)
        for (const q of B.B) {
          const dx = p.x - q.x,
            dy = p.y - q.y,
            r = p.r * A.ech + q.r * B.ech,
            e = dx * dx + dy * dy;
          if (e >= r * r) {
            const d = Math.sqrt(e);
            if (d - r < pres) (pres = d - r), (ex = dx / d), (ey = dy / d);
            continue;
          }
          const d = Math.sqrt(e) || 0.01,
            nx = dx / d,
            ny = dy / d,
            pr = r - d;
          if (creux > 3 && pr < creux - 0.01) {
            touche = 1;
            continue;
          }
          touche = 1;
          CONTACTS.push([A, B, nx, ny]);
          if (A.dort && (pr > 0.35 || Math.hypot(B.vx, B.vy) > 60)) reveille(A);
          if (B.dort && (pr > 0.35 || Math.hypot(A.vx, A.vy) > 60)) reveille(B);
          const x = q.x + nx * q.r * B.ech,
            y = q.y + ny * q.r * B.ech,
            v = pousse(A, B, x, y, nx, ny, pr, air ? 0.5 : 0.32);
          if (v > 34) {
            const t = A.im + B.im,
              z = dosage(v);
            ecrase(A, nx, ny, (z * A.im) / t / A.R * 1.1);
            ecrase(B, nx, ny, (z * B.im) / t / B.R * 1.1);
            coup(A, B, z);
            heurte(A, nx, ny, v);
            heurte(B, -nx, -ny, v);
          }
          A.ap[0] += pr * nx * nx; A.ap[1] += pr * nx * ny; A.ap[2] += pr * ny * ny;
          B.ap[0] += pr * nx * nx; B.ap[1] += pr * nx * ny; B.ap[2] += pr * ny * ny;
          place(A);
          place(B);
        }
      if (!touche && pres < COUSSIN) amortit(A, B, ex, ey, pres, h);
      if (touche && A.k === B.k) COUPLES.push([A, B]);
    }
  }
  const MURS = OBST.length ? PAROIS.concat(OBST) : PAROIS;
  for (const b of CORPS) {
    if (b.dort || b.rg && b.passe) continue;
    for (const q of b.B) {
      const r = q.r * b.ech;
      for (const [x1, y1, x2, y2] of MURS) {
        const ux = x2 - x1,
          uy = y2 - y1,
          t = cl(((q.x - x1) * ux + (q.y - y1) * uy) / (ux * ux + uy * uy)),
          dx = q.x - x1 - ux * t,
          dy = q.y - y1 - uy * t,
          e = dx * dx + dy * dy;
        if (e >= (r + COUSSIN) ** 2) continue;
        const d = Math.sqrt(e) || 0.01;
        if (d >= r) {
          amortit(b, null, dx / d, dy / d, d - r, h);
          continue;
        }
        CONTACTS.push([b, null, dx / d, dy / d]);
        const v = pousse(b, null, q.x - (dx / d) * r, q.y - (dy / d) * r, dx / d, dy / d, r - d, air ? 0.5 : 0.25);
        if (v > 34) {
          ecrase(b, dx / d, dy / d, (dosage(v) / b.R) * 1.1);
          coup(b, null, dosage(v));
          heurte(b, dx / d, dy / d, v);
        }
        place(b);
      }
      if (bulleZeni) {
        const dx = q.x - Z0.x,
          dy = q.y - Z0.y,
          d = Math.hypot(dx, dy) || 0.01,
          e = r + Z0.r - d;
        if (e <= 0 && e > -COUSSIN) amortit(b, null, dx / d, dy / d, -e, h);
        if (e > 0) {
          CONTACTS.push([b, null, dx / d, dy / d]);
          const v = pousse(b, null, Z0.x + (dx / d) * Z0.r, Z0.y + (dy / d) * Z0.r, dx / d, dy / d, e, 0.12);
          if (v > 30) {
            ecrase(b, dx / d, dy / d, (v / b.R) * 0.9);
            coup(b, null, v);
          }
          zeni(b, Math.max(0, v), dx / d, dy / d);
          place(b);
        }
      }
    }
  }
  for (const b of CORPS) {
    if (b.dort) {
      /* endormi, ses voisins l'enfonçaient peu à peu dans l'herbe : il se réveille, et le sol le retient */
      if (air && !b.passe && b.y - b.py > 1e-5 && b.B.some((q) => q.y + q.r * b.ech > voute(q.x) + 1.5)) reveille(b);
      continue;
    }
    /* garde-fou : même très serré, rien ne traverse la roche */
    const e = b.R * b.ech * 0.45,
      y0 = voute(b.x) - MONDE.sens * e;
    if (b.x < 13 + e) b.x = 13 + e;
    if (b.x > 347 - e) b.x = 347 - e;
    if (MONDE.sens < 0 ? b.y < y0 : b.y > y0) b.y = b.py = MONDE.sens < 0 ? Math.min(y0, b.y + 3) : Math.max(y0, b.y - 3);
    b.vx = (b.x - b.px) / h;
    b.vy = (b.y - b.py) / h;
    b.w = cl((b.a - b.pa) / h, -9, 9);
    const v = Math.hypot(b.vx, b.vy);
    const M = b.frappe > 0 ? AIR.calme : air ? 1000 : 700;
    if (v > M) {
      b.vx *= M / v;
      b.vy *= M / v;
    }
  }
  sansRebond();
  if (air)
    for (const b of CORPS) {
      b.frappe = Math.max(0, (b.frappe || 0) - h);
      b.leger = Math.max(0, (b.leger || 0) - h);
      if (!b.hop) continue;
      /* un tout petit rebond, une seule fois */
      b.vx += b.hop[0];
      b.vy += b.hop[1];
      b.hop = null;
      b.leger = 0.06;
    }
}
/* un contact ne renvoie personne : la vitesse qui les écarte est retirée */
function sansRebond() {
  for (const [A, B, nx, ny] of CONTACTS) {
    A.colle = 0.12;
    if (B) B.colle = 0.12;
    const v = nx * (A.vx - (B ? B.vx : 0)) + ny * (A.vy - (B ? B.vy : 0));
    if (v <= 13 || A.leger > 0 || (B && B.leger > 0)) continue;
    const a = A.dort ? 0 : A.im,
      b = B && !B.dort ? B.im : 0;
    if (!a && !b) continue;
    const j = (v - 13) / (a + b);
    A.vx -= nx * j * a;
    A.vy -= ny * j * a;
    if (b) {
      B.vx += nx * j * b;
      B.vy += ny * j * b;
    }
  }
}
/* une fois par image : la gelée, le repos, les yeux */
function apresPas(dt) {
  for (const b of CORPS) {
    b.age += dt;
    if (!b.dort) {
      const d = Math.hypot(b.x - (b.lx ?? b.x), b.y - (b.ly ?? b.y)) + Math.abs(b.a - (b.la ?? b.a)) * b.R * 0.5;
      b.lx = b.x;
      b.ly = b.y;
      b.la = b.a;
      b.serre = Math.max(0, (b.serre || 0) - dt);
      if (d < 7 * dt && !b.serre && b.age > 0.6 && b.ech === 1) b.repos += dt;
      else b.repos = 0;
      if (b.repos > 0.5) {
        b.dort = true;
        b.vx = b.vy = b.w = 0;
      }
    }
    /* l'écrasement : un ressort souple ; le poids des voisins le tient un peu tassé */
    for (let i = 0; i < 3; i++) {
      const but = b.dort ? b.but?.[i] || 0 : cl((-b.ap[i] / b.R) * 0.5 / Math.max(1, dt * 240), -0.05, 0.05);
      if (!b.dort) (b.but = b.but || [0, 0, 0])[i] = vers(b.but[i], but, 6, dt);
      b.ap[i] = 0;
      const n = Math.ceil(dt / 0.006);
      for (let j = 0; j < n; j++) {
        const h = dt / n;
        b.VS[i] += (-430 * (b.S[i] - b.but[i]) - 23 * b.VS[i]) * h;
        b.S[i] = cl(b.S[i] + b.VS[i] * h, -0.16, 0.16);
      }
    }
    b.choc = Math.max(0, b.choc - dt * 1.6);
    b.joie = vers(b.joie, 0.3, 0.8, dt);
    b.gonfle = vers(b.gonfle, 0, 1.4, dt);
    b.cligne -= dt;
    if (b.cligne < -0.13) b.cligne = 2.5 + Math.random() * 5;
  }
}
