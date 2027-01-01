// Fusion à gogo : dessin unique des fruits, objets marins et planètes (jeu + lobby)
function plItem(c, k, md, t) {
  if ("eau" === md && window.FGE) return FGE.objet(c, k, t); // Sous l’eau : les objets peints des scènes (eau/objets.js)
  const P = (md === "orbite" ? PLCL : md === "eau" ? PLWC : md === "noel" ? PLXC : PLFC)[k] || ["#fff", "#999"],
    E = (x, y, rx, ry, ro, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.ellipse(x * t, y * t, rx * t, ry * t, ro || 0, 0, 7);
      c.fill();
    },
    C = (x, y, r, f) => E(x, y, r, r, 0, f),
    L = (pts, w, s, cl) => {
      c.strokeStyle = s;
      c.lineWidth = w * t;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0] * t, p[1] * t));
      cl && c.closePath();
      c.stroke();
    },
    Q = (a, b, d, w, s) => {
      c.strokeStyle = s;
      c.lineWidth = w * t;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(a[0] * t, a[1] * t);
      c.quadraticCurveTo(b[0] * t, b[1] * t, d[0] * t, d[1] * t);
      c.stroke();
    },
    leaf = (x, y, ro, s) => E(x, y, 0.3 * (s || 1), 0.12 * (s || 1), ro, "#4fbf6a"),
    F = md === "orbite" ? "o" : md === "eau" ? "e" : md === "noel" ? "n" : "f";
  c.save();
  if (F === "n") return (plXItem(c, k, P, t, E, C, L, Q, leaf), c.restore());
  /* ---- derrière le corps ---- */
  if (F === "f") {
    if (k === 0) (Q([0, -0.85], [0.1, -1.3], [0.45, -1.38], 0.07, "#6a8a3a"), leaf(0.55, -1.28, -0.3, 0.8));
    if (k === 7)
      for (let i = -2; i <= 2; i++) {
        const a = -Math.PI / 2 + i * 0.32;
        c.fillStyle = i % 2 ? "#2f9a4a" : "#4fbf6a";
        c.beginPath();
        c.moveTo(Math.cos(a - 0.13) * 0.8 * t, Math.sin(a - 0.13) * 0.8 * t);
        c.lineTo(Math.cos(a) * (1.4 - 0.1 * Math.abs(i)) * t, Math.sin(a) * (1.4 - 0.1 * Math.abs(i)) * t);
        c.lineTo(Math.cos(a + 0.13) * 0.8 * t, Math.sin(a + 0.13) * 0.8 * t);
        c.fill();
      }
  } else if (F === "e") {
    if (k === 2 || k === 5) {
      const n = k === 2 ? 18 : 12,
        R = k === 2 ? 1.32 : 1.14;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + 0.1;
        L([[Math.cos(a) * 0.8, Math.sin(a) * 0.8], [Math.cos(a) * R, Math.sin(a) * R]], k === 2 ? 0.08 : 0.06, k === 2 ? "#4a2070" : "#c89a1a");
      }
    }
    if (k === 3)
      for (let i = -2; i <= 2; i++)
        Q([0.22 * i, 0.5], [0.22 * i + 0.15, 0.95], [0.22 * i - 0.05, 1.32], 0.07, "rgba(220,140,230,.85)");
    if (k === 7)
      for (let i = -3; i <= 3; i++) E(0.26 * i, 0.82 + 0.04 * Math.abs(i), 0.13, 0.32, 0.25 * i, P[1]);
    if (k === 4) (E(-0.42, 0.9, 0.26, 0.16, 0.2, P[1]), E(0.42, 0.9, 0.26, 0.16, -0.2, P[1]));
    if (k === 5 || k === 8) (E(-1.02, 0, 0.22, 0.12, 0.3, P[1]), E(0, -1.0, 0.16, 0.2, 0, P[1]));
    if (k === 8) E(0, 1.0, 0.16, 0.2, 0, P[1]);
    if (k === 6) (E(0.98, 0.1, 0.24, 0.18, 0, "#8fd08a"), E(-0.7, 0.72, 0.16, 0.1, 0.6, "#8fd08a"), E(0.7, 0.72, 0.16, 0.1, -0.6, "#8fd08a"));
  } else {
    if (k === 0) {
      const g = c.createLinearGradient(0, 0, 1.45 * t, -0.6 * t);
      g.addColorStop(0, "rgba(160,220,255,.75)");
      g.addColorStop(1, "rgba(160,220,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, -0.7 * t);
      c.lineTo(1.45 * t, -0.9 * t);
      c.lineTo(0.2 * t, 0.7 * t);
      c.fill();
    }
    if (k === 7) {
      c.strokeStyle = "rgba(230,200,140,.85)";
      c.lineWidth = 0.13 * t;
      c.beginPath();
      c.ellipse(0, 0, 1.42 * t, 0.36 * t, -0.3, Math.PI, 2 * Math.PI);
      c.stroke();
    }
    if (k === 9) {
      const g = c.createRadialGradient(0, 0, 0.8 * t, 0, 0, 1.42 * t);
      g.addColorStop(0, "rgba(255,190,80,.7)");
      g.addColorStop(1, "rgba(255,160,60,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 1.42 * t, 0, 7);
      c.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        L([[Math.cos(a) * 1.06, Math.sin(a) * 1.06], [Math.cos(a) * 1.3, Math.sin(a) * 1.3]], 0.08, "rgba(255,210,100,.85)");
      }
    }
  }
  /* ---- corps ---- */
  const bd = c.createRadialGradient(-0.35 * t, -0.4 * t, 0.08 * t, 0, 0, t);
  if (F === "e" && k === 0) (bd.addColorStop(0, "rgba(255,255,255,.5)"), bd.addColorStop(0.7, "rgba(170,225,255,.18)"), bd.addColorStop(1, "rgba(140,210,255,.55)"));
  else (bd.addColorStop(0, P[0]), bd.addColorStop(1, P[1]));
  c.beginPath();
  c.arc(0, 0, t, 0, 7);
  c.fillStyle = bd;
  c.fill();
  c.save();
  c.clip();
  /* ---- textures ---- */
  if (F === "f") {
    if (k === 1)
      for (let i = 0; i < 14; i++) {
        const a = i * 2.4,
          d = 0.25 + 0.55 * ((i * 0.37) % 1);
        E(Math.cos(a) * d, Math.sin(a) * d + 0.1, 0.045, 0.07, a, "#ffe58a");
      }
    if (k === 2)
      [[-0.45, -0.35], [0.1, -0.5], [0.55, -0.2], [-0.55, 0.25], [0, 0.05], [0.45, 0.4], [-0.15, 0.6]].forEach((p) => {
        C(p[0], p[1], 0.36, "rgba(60,10,100,.28)");
        C(p[0] - 0.08, p[1] - 0.1, 0.12, "rgba(255,255,255,.25)");
      });
    if (k === 3) for (let i = 0; i < 16; i++) C(Math.cos(i * 2.4) * (0.3 + 0.5 * ((i * 0.61) % 1)), Math.sin(i * 2.4) * (0.3 + 0.5 * ((i * 0.61) % 1)), 0.03, "rgba(200,110,0,.35)");
    if (k === 6) Q([0.05, -0.95], [-0.45, 0], [0.05, 0.95], 0.05, "rgba(230,90,80,.3)");
    if (k === 5) {
      /* Pomme : joue dorée, petits points, creux du dessus, reflet */
      const g = c.createRadialGradient(0.55 * t, 0.35 * t, 0.05 * t, 0.55 * t, 0.35 * t, 0.85 * t);
      (g.addColorStop(0, "rgba(255,220,110,.75)"), g.addColorStop(1, "rgba(255,200,90,0)"));
      ((c.fillStyle = g), c.fillRect(-t, -t, 2 * t, 2 * t));
      for (let i = 0; i < 20; i++) E(Math.cos(i * 2.4) * (0.25 + 0.6 * ((i * 0.41) % 1)), Math.sin(i * 2.4) * (0.25 + 0.6 * ((i * 0.41) % 1)) + 0.05, 0.025, 0.018, i, "rgba(255,235,170,.55)");
      E(0, -0.82, 0.32, 0.14, 0, "rgba(110,0,15,.35)");
      (E(-0.42, -0.38, 0.2, 0.32, 0.5, "rgba(255,255,255,.4)"), C(-0.25, -0.62, 0.06, "rgba(255,255,255,.6)"));
    }
    if (k === 7)
      for (let i = -4; i <= 4; i++) (L([[i * 0.38 - 1, -1], [i * 0.38 + 1, 1]], 0.035, "rgba(160,100,10,.4)"), L([[i * 0.38 + 1, -1], [i * 0.38 - 1, 1]], 0.035, "rgba(160,100,10,.4)"));
    if (k === 8)
      for (let i = -3; i <= 3; i++) (Q([-1, i * 0.3], [0, i * 0.3 + 0.18], [1, i * 0.3], 0.03, "rgba(255,255,255,.55)"), Q([i * 0.3, -1], [i * 0.3 + 0.18, 0], [i * 0.3, 1], 0.03, "rgba(255,255,255,.55)"));
    if (k === 9) for (let i = -3; i <= 3; i++) E(i * 0.32, 0, 0.09, 1.1, i * 0.12, "rgba(10,70,30,.45)");
  } else if (F === "e") {
    if (k === 1) {
      const g = c.createLinearGradient(-t, -t, t, t);
      g.addColorStop(0, "rgba(255,190,230,.35)");
      g.addColorStop(0.5, "rgba(190,230,255,.3)");
      g.addColorStop(1, "rgba(220,255,220,.3)");
      c.fillStyle = g;
      c.fillRect(-t, -t, 2 * t, 2 * t);
    }
    if (k === 3) for (let i = -3; i <= 3; i++) E(i * 0.3, 0.72, 0.16, 0.1, 0, "rgba(255,255,255,.35)");
    if (k === 4) {
      /* Coquillage : éventail de côtes en bandes pastel, nacre au centre */
      const B = ["rgba(255,255,255,.28)", "rgba(255,170,150,.32)"];
      for (let i = 0; i < 9; i++) {
        const a0 = Math.PI + (i / 9) * Math.PI,
          a1 = Math.PI + ((i + 1) / 9) * Math.PI;
        c.fillStyle = B[i % 2];
        c.beginPath();
        c.moveTo(0, 0.95 * t);
        c.lineTo(Math.cos(a0) * 2.2 * t, 0.95 * t + Math.sin(a0) * 2.2 * t);
        c.lineTo(Math.cos(a1) * 2.2 * t, 0.95 * t + Math.sin(a1) * 2.2 * t);
        c.fill();
      }
      for (let i = 1; i < 9; i++) {
        const a = Math.PI + (i / 9) * Math.PI;
        L([[0, 0.95], [Math.cos(a) * 2.2, 0.95 + Math.sin(a) * 2.2]], 0.035, "rgba(200,90,80,.45)");
      }
      [0.35, 0.75, 1.15].forEach((r) => (c.strokeStyle = "rgba(255,255,255,.35)", (c.lineWidth = 0.03 * t), c.beginPath(), c.arc(0, 0.95 * t, r * t, Math.PI, 2 * Math.PI), c.stroke()));
      const n = c.createRadialGradient(0, 0.7 * t, 0, 0, 0.7 * t, 0.45 * t);
      (n.addColorStop(0, "rgba(220,240,255,.7)"), n.addColorStop(1, "rgba(255,220,240,0)"));
      ((c.fillStyle = n), c.fillRect(-t, -t, 2 * t, 2 * t));
    }
    if (k === 5) for (let i = 0; i < 9; i++) C(Math.cos(i * 2.4) * 0.55, Math.sin(i * 2.4) * 0.55 + 0.1, 0.05, "rgba(170,120,0,.4)");
    if (k === 6) {
      E(0, 0, 0.92, 0.8, 0, "rgba(30,90,40,.35)");
      [[0, -0.35], [-0.42, 0.05], [0.42, 0.05], [0, 0.45]].forEach((p) => {
        const pts = [];
        for (let i = 0; i < 6; i++) pts.push([p[0] + 0.22 * Math.cos((i * Math.PI) / 3), p[1] + 0.22 * Math.sin((i * Math.PI) / 3)]);
        L(pts, 0.05, "rgba(220,255,190,.55)", 1);
      });
    }
    if (k === 7) [[-0.5, -0.4, 0.12], [0.45, -0.5, 0.09], [0.6, 0.25, 0.1], [-0.6, 0.35, 0.08]].forEach((p) => C(p[0], p[1], p[2], "rgba(140,20,20,.35)"));
    if (k === 8) E(0, 0.55, 1, 0.45, 0, "rgba(255,255,255,.3)");
    if (k === 9) (E(0, 0.62, 0.95, 0.42, 0, "rgba(220,235,255,.55)"), [-0.4, -0.13, 0.13, 0.4].forEach((x) => L([[x, 0.35], [x, 0.9]], 0.03, "rgba(40,70,140,.3)")));
  } else {
    if (k === 1)
      [[-0.4, -0.3, 0.17], [0.35, 0.2, 0.22], [-0.1, 0.55, 0.13], [0.45, -0.45, 0.1], [-0.6, 0.25, 0.08]].forEach((p) => (C(p[0], p[1], p[2], "rgba(70,60,90,.28)"), C(p[0] - 0.03, p[1] - 0.03, p[2] * 0.6, "rgba(255,255,255,.12)")));
    if (k === 2) {
      /* Mercure : grand bassin à rayons, poussière dorée */
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283 + 0.3;
        L([[0.28 + Math.cos(a) * 0.36, -0.12 + Math.sin(a) * 0.36], [0.28 + Math.cos(a) * 0.95, -0.12 + Math.sin(a) * 0.95]], 0.035, "rgba(255,240,215,.22)");
      }
      (E(0.28, -0.12, 0.36, 0.33, 0.2, "rgba(90,60,45,.32)"), E(0.22, -0.18, 0.26, 0.22, 0.2, "rgba(255,235,210,.18)"));
      [[-0.55, 0.35, 0.12], [-0.25, 0.65, 0.08], [-0.6, -0.3, 0.09], [0.5, 0.55, 0.07]].forEach((p) => (C(p[0], p[1], p[2], "rgba(90,60,45,.3)"), C(p[0] - 0.02, p[1] - 0.02, p[2] * 0.55, "rgba(255,240,220,.16)")));
      for (let i = 0; i < 18; i++) C(Math.cos(i * 2.4) * (0.2 + 0.7 * ((i * 0.53) % 1)), Math.sin(i * 2.4) * (0.2 + 0.7 * ((i * 0.53) % 1)), 0.022, "rgba(255,220,150,.35)");
    }
    if (k === 3) (E(-0.2, 0.15, 0.45, 0.22, 0.4, "rgba(120,40,20,.35)"), E(0, -0.88, 0.4, 0.14, 0, "rgba(255,255,255,.75)"));
    if (k === 4) for (let i = -2; i <= 2; i++) Q([-1, i * 0.35], [0, i * 0.35 - 0.25], [1, i * 0.35 + 0.1], 0.1, "rgba(255,255,255,.28)");
    if (k === 5) (E(-0.35, -0.2, 0.36, 0.26, 0.5, "#4fbf6a"), E(0.4, 0.35, 0.32, 0.2, -0.4, "#4fbf6a"), E(0.15, -0.65, 0.22, 0.1, 0, "rgba(255,255,255,.85)"), E(-0.5, 0.55, 0.25, 0.08, 0.2, "rgba(255,255,255,.7)"));
    if (k === 6) (E(0, -0.4, 1.2, 0.12, 0, "rgba(180,200,255,.35)"), E(0, 0.3, 1.2, 0.1, 0, "rgba(180,200,255,.3)"), E(0.35, 0.05, 0.22, 0.13, 0, "rgba(20,20,80,.45)"));
    if (k === 7) for (let i = -2; i <= 2; i++) E(0, i * 0.32, 1.2, 0.09, 0.1, "rgba(160,110,50,.3)");
    if (k === 8) (([-0.6, -0.25, 0.2, 0.55].forEach((y, i) => E(0, y, 1.2, 0.1, 0.05, i % 2 ? "rgba(255,240,220,.4)" : "rgba(150,70,30,.35)"))), E(0.35, 0.35, 0.24, 0.14, 0, "#c8402a"));
    if (k === 9) for (let i = 0; i < 7; i++) C(Math.cos(i * 2.4) * 0.5, Math.sin(i * 2.4) * 0.5, 0.12, "rgba(255,150,40,.3)");
  }
  /* ombre de bord (relief) */
  const rim = c.createRadialGradient(-0.2 * t, -0.25 * t, 0.55 * t, 0, 0, 1.02 * t);
  rim.addColorStop(0, "rgba(0,0,0,0)");
  rim.addColorStop(1, "rgba(20,10,50,.32)");
  c.fillStyle = rim;
  c.fillRect(-t, -t, 2 * t, 2 * t);
  c.restore();
  /* ---- devant le corps ---- */
  if (F === "f") {
    if (k === 1)
      for (let i = -2; i <= 2; i++) E(i * 0.2, -0.88 + 0.03 * Math.abs(i), 0.13, 0.26, i * 0.5, "#3fa65a");
    if (k === 2 || k === 3 || k === 5 || k === 6) leaf(0.22, -0.95, -0.5);
    if (k === 5) (L([[0, -0.75], [0.04, -1.05]], 0.07, "#7a4a2a"), leaf(-0.2, -0.98, 0.6, 0.75));
    if (k === 4) for (let i = 0; i < 4; i++) E(Math.cos(i * 1.57 + 0.78) * 0.15, -0.88 + Math.sin(i * 1.57 + 0.78) * 0.1, 0.2, 0.08, i * 1.57 + 0.78, "#2f7a3a");
    if (k === 8) L([[0, -0.9], [0.05, -1.1]], 0.08, "#7a8a3a");
  } else if (F === "o" && k === 7) {
    c.strokeStyle = "rgba(240,215,160,.95)";
    c.lineWidth = 0.13 * t;
    c.beginPath();
    c.ellipse(0, 0, 1.42 * t, 0.36 * t, -0.3, 0, Math.PI);
    c.stroke();
  }
  /* reflet */
  E(-0.36, -0.44, 0.3, 0.17, -0.6, F === "e" && k === 0 ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.5)");
  C(-0.5, -0.2, 0.06, "rgba(255,255,255,.55)");
  /* ---- visage : fruits = yeux ouverts, mer = yeux ronds étonnés, planètes = endormies ---- */
  if (k > 0 || F === "e") {
    const s = k === 0 ? 0.8 : 1,
      ey = 0.04;
    if (F === "o") {
      Q([-0.34 * s, ey], [-0.24 * s, ey + 0.09], [-0.14 * s, ey], 0.05, "rgba(40,24,60,.8)");
      Q([0.14 * s, ey], [0.24 * s, ey + 0.09], [0.34 * s, ey], 0.05, "rgba(40,24,60,.8)");
    } else {
      const er = F === "e" ? 0.1 : 0.085;
      [-0.24, 0.24].forEach((x) => (C(x * s, ey, er * s, "#2b1a3a"), C(x * s - 0.03, ey - 0.035, er * 0.38 * s, "#fff")));
    }
    if (F === "e") C(0, 0.24, 0.055 * s, "#2b1a3a");
    else Q([-0.1 * s, 0.2], [0, 0.29], [0.1 * s, 0.2], 0.045, "#2b1a3a");
    E(-0.42 * s, 0.2, 0.1, 0.06, 0, "rgba(255,110,140,.35)");
    E(0.42 * s, 0.2, 0.1, 0.06, 0, "rgba(255,110,140,.35)");
  }
  c.restore();
}
/* Décorations de Noël (mode Noël) : même gabarit (corps rond de rayon t, petit visage) */
function plXItem(c, k, P, t, E, C, L, Q, leaf) {
  const body = (a, b) => {
      const g = c.createRadialGradient(-0.35 * t, -0.4 * t, 0.08 * t, 0, 0, t);
      (g.addColorStop(0, a || P[0]), g.addColorStop(1, b || P[1]));
      c.beginPath();
      c.arc(0, 0, t, 0, 7);
      c.fillStyle = g;
      c.fill();
    },
    star = (x, y, r, f) => {
      c.fillStyle = f;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? 0.45 * r : r;
        c[i ? "lineTo" : "moveTo"]((x + q * Math.cos(a)) * t, (y + q * Math.sin(a)) * t);
      }
      c.closePath();
      c.fill();
    },
    bow = (y, f) => (E(-0.26, y, 0.26, 0.15, -0.5, f), E(0.26, y, 0.26, 0.15, 0.5, f), C(0, y, 0.1, f));
  /* derrière */
  if (k === 0)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 - Math.PI / 2;
      L([[Math.cos(a) * 0.9, Math.sin(a) * 0.9], [Math.cos(a) * 1.35, Math.sin(a) * 1.35]], 0.12, "#d8eeff");
      L([[Math.cos(a) * 1.15, Math.sin(a) * 1.15], [Math.cos(a + 0.25) * 1.3, Math.sin(a + 0.25) * 1.3]], 0.07, "#d8eeff");
      L([[Math.cos(a) * 1.15, Math.sin(a) * 1.15], [Math.cos(a - 0.25) * 1.3, Math.sin(a - 0.25) * 1.3]], 0.07, "#d8eeff");
    }
  if (k === 1) (L([[0, -0.95], [0, -1.18]], 0.1, "#b8861a"), bow(-1.08, "#d9323e"));
  if (k === 3) (c.fillStyle = "#e0b84a", c.fillRect(-0.26 * t, -1.16 * t, 0.52 * t, 0.3 * t), L([[0, -1.16], [0, -1.32]], 0.06, "#e0b84a"));
  if (k === 6) {
    (c.fillStyle = "#2a2f4a", c.fillRect(-0.5 * t, -1.02 * t, 1 * t, 0.14 * t), c.fillRect(-0.32 * t, -1.5 * t, 0.64 * t, 0.5 * t));
    (c.fillStyle = "#d9323e", c.fillRect(-0.32 * t, -1.12 * t, 0.64 * t, 0.1 * t));
  }
  if (k === 7) bow(-1.02, "#ffd24a");
  if (k === 8)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283;
      E(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0.26, 0.12, a + 1.2, i % 2 ? "#2f8a4a" : "#4fbf6a");
    }
  if (k === 9) star(0, -1.12, 0.36, "#ffd24a");
  /* corps */
  body();
  c.save();
  c.beginPath();
  c.arc(0, 0, t, 0, 7);
  c.clip();
  /* textures */
  if (k === 0)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 - Math.PI / 2;
      L([[Math.cos(a) * 0.55, Math.sin(a) * 0.55], [Math.cos(a) * 0.95, Math.sin(a) * 0.95]], 0.05, "rgba(120,180,240,.45)");
    }
  if (k === 1) (E(0, 0.82, 0.9, 0.2, 0, "rgba(150,100,10,.35)"), C(0, 0.92, 0.16, "#a87a12"));
  if (k === 2) for (let i = -4; i <= 4; i++) L([[i * 0.42 - 1, -1.1], [i * 0.42 + 1, 1.1]], 0.16, "rgba(220,40,60,.75)");
  if (k === 3) (E(0, 0.05, 1.1, 0.18, 0, "rgba(255,230,140,.55)"), [-0.55, 0, 0.55].forEach((x) => C(x, 0.05, 0.07, "#fff6c0")));
  if (k === 4)
    for (let r = -3; r <= 3; r++)
      for (let q = -3; q <= 3; q++) E(q * 0.32 + (r % 2 ? 0.16 : 0), r * 0.28, 0.17, 0.12, 0, "rgba(70,35,15,.35)");
  if (k === 5) {
    Q([-0.8, -0.55], [0, -0.75], [0.8, -0.55], 0.07, "rgba(255,255,255,.85)");
    Q([-0.85, 0.6], [0, 0.82], [0.85, 0.6], 0.07, "rgba(255,255,255,.85)");
    [-0.35, 0.35].forEach((x) => C(x, 0.5, 0.08, "#d9323e"));
  }
  if (k === 6) (E(0, 0.78, 1.1, 0.16, 0, "#d9323e"), E(0.48, 0.95, 0.14, 0.3, 0.3, "#b8202a"));
  if (k === 7) {
    (c.fillStyle = "#ffd24a", c.fillRect(-0.12 * t, -t, 0.24 * t, 2 * t), c.fillRect(-t, -0.12 * t, 2 * t, 0.24 * t));
    for (let i = 0; i < 8; i++) C(Math.cos(i * 2.2) * 0.62, Math.sin(i * 2.2) * 0.62, 0.05, "rgba(255,255,255,.5)");
  }
  if (k === 8) [[-0.5, -0.5], [0.55, -0.4], [0.6, 0.45], [-0.55, 0.5], [0, -0.7]].forEach((p) => C(p[0], p[1], 0.1, "#d9323e"));
  if (k === 9) {
    for (let i = -2; i <= 2; i++) Q([-1, i * 0.4 - 0.1], [0, i * 0.4 + 0.15], [1, i * 0.4 - 0.1], 0.06, "rgba(255,230,140,.7)");
    [[-0.5, -0.45, "#ff4d4d"], [0.45, -0.1, "#5ab8ff"], [-0.35, 0.35, "#ffd24a"], [0.5, 0.6, "#ff8ad8"], [0, 0.75, "#ff4d4d"]].forEach((p) => C(p[0], p[1], 0.09, p[2]));
  }
  const rim = c.createRadialGradient(-0.2 * t, -0.25 * t, 0.55 * t, 0, 0, 1.02 * t);
  (rim.addColorStop(0, "rgba(0,0,0,0)"), rim.addColorStop(1, "rgba(20,10,50,.3)"));
  ((c.fillStyle = rim), c.fillRect(-t, -t, 2 * t, 2 * t));
  c.restore();
  /* devant */
  if (k === 4) leaf(0.25, -0.95, -0.5, 0.8);
  if (k === 6) E(0, 0.12, 0.16, 0.07, 0, "#ff8a2a");
  E(-0.36, -0.44, 0.3, 0.17, -0.6, "rgba(255,255,255,.5)");
  C(-0.5, -0.2, 0.06, "rgba(255,255,255,.55)");
  /* visage doux */
  const ey = k === 6 ? -0.1 : 0.04;
  [-0.24, 0.24].forEach((x) => (C(x, ey, 0.085, "#2b1a3a"), C(x - 0.03, ey - 0.035, 0.032, "#fff")));
  Q([-0.1, ey + 0.17], [0, ey + 0.26], [0.1, ey + 0.17], 0.045, "#2b1a3a");
  E(-0.42, ey + 0.17, 0.1, 0.06, 0, "rgba(255,110,140,.35)");
  E(0.42, ey + 0.17, 0.1, 0.06, 0, "rgba(255,110,140,.35)");
}
/* Sprite en cache pour le lobby */
const PLSPR = {};
function plSpr(k, md, r) {
  const D = Math.min(2, devicePixelRatio || 1),
    key = md + "|" + k + "|" + Math.round(r * 2),
    h = PLSPR[key];
  if (h) return h;
  const n = Math.ceil(2.9 * r * D),
    cv = document.createElement("canvas");
  cv.width = cv.height = n;
  const c = cv.getContext("2d");
  c.translate(n / 2, n / 2);
  c.scale(D, D);
  plItem(c, k, md, r);
  return (PLSPR[key] = cv);
}
