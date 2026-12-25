/* Décors de fond peints des Étoiles et de l'aquarium Polaire (refonte étape 4, partie 3). Le Lagon, l'Atlantide, Sakura
   et le Grand récif ont maintenant un décor peint pour l'écran (fonds-ecran.js), la Grotte abyssale aussi (fonds-grotte.js).
   Outils de fonds-3d.js : des toiles 2D en unités du monde posées dans la scène 3D. Chaque aquarium a
   son paysage ET sa disposition : rien n'est repris d'un autre thème (seulement les outils de peinture).
   Le fond est fait de paysage (berge, dunes, banquise), jamais d'objets qui ressemblent
   à des décorations achetables. */
(() => {
  if (!window.AQFOND || !window.AQPEINT) return;
  const { TAU, RNG, hx, mx, css, BLANC, toile, blob, ombrer, voile, rocher, brume, tuileSable, macroSol } = AQPEINT;

  /* ---------- outils communs à ces thèmes ---------- */
  const lueur = (g, x, y, rr, col, al) => {
    const q = g.createRadialGradient(x, y, 0, x, y, rr);
    q.addColorStop(0, css(col, al));
    q.addColorStop(0.4, css(col, al * 0.35));
    q.addColorStop(1, css(col, 0));
    g.fillStyle = q;
    g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
  };
  /* profil continu : g.lineTo de x0 à x1 sur f(x), fermé jusqu'au pied (y = 0) */
  const profil = (g, x0, x1, f, pas = 0.1) => {
    g.beginPath();
    g.moveTo(x0, 0);
    for (let x = x0; x <= x1 + 1e-6; x += pas) g.lineTo(x, f(x));
    g.lineTo(x1, 0);
    g.closePath();
  };
  /* aplat + bas dans l'ombre + liseré éclairé, pour un profil déjà tracé */
  const masse = (g, c, P, f, x0, x1, kOmbre = 0.42, al = 1) => {
    g.fillStyle = css(c, al);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = css(mx(c, P.bas, 0.32), al);
    profil(g, x0, x1, (x) => f(x) * kOmbre, 0.2);
    g.fill();
    g.fillStyle = css(mx(c, BLANC, 0.28), al * 0.8);
    for (let x = x0; x <= x1; x += 0.16) {
      g.beginPath();
      g.ellipse(x, f(x) - 0.05, 0.16, 0.06, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  };

  /* 4 · Grotte abyssale : fonds-grotte.js (caverne calée sur l'écran) */

  /* =================== 6 · AQUARIUM DES ÉTOILES : spatial =================== */
  function etoiles(P) {
    const SOL = 0.2, OR = hx("#fff0c0");
    /* ciel : champ d'étoiles, nébuleuse et grande planète à anneau, tout en haut du bassin */
    const ciel = toile(2048, 1024, 34, 18, -17, (g) => {
      const r = RNG(61);
      [[-6, 8, 5, "#b48cff"], [4, 11, 6, "#7fb2ff"], [11, 6.5, 4, "#ff9fd6"], [-12, 5.5, 3.5, "#8fe0ff"], [-2, 15, 6, "#c9a3ff"]].forEach(([x, y, rr, c]) => lueur(g, x, y, rr, mx(hx(c), P.eau, 0.25), 0.32));
      for (let i = 0; i < 700; i++) {
        const x = (r() - 0.5) * 34, y = 1.6 + r() * 16.4, rr = 0.025 + r() * r() * 0.09;
        g.fillStyle = css(mx(OR, BLANC, r()), 0.5 + r() * 0.5);
        g.beginPath();
        g.arc(x, y, rr, 0, TAU);
        g.fill();
        if (rr > 0.07) lueur(g, x, y, rr * 6, OR, 0.35);
      }
      /* planète à anneau */
      const px = 0.9, py = 4.3, pr = 1.35, pc = mx(hx("#c9a3ff"), P.eau, 0.15);
      g.save();
      g.translate(px, py);
      g.rotate(-0.32);
      g.strokeStyle = css(mx(OR, P.eau, 0.3), 0.55);
      g.lineWidth = 0.22;
      g.beginPath();
      g.ellipse(0, 0, pr * 1.9, pr * 0.42, 0, Math.PI, TAU);
      g.stroke();
      g.restore();
      blob(g, r, px, py, pr, pr, { n: 16, irr: 0 });
      ombrer(g, pc, px, py, pr, pr, P, 1.2);
      g.save();
      blob(g, r, px, py, pr, pr, { n: 16, irr: 0 });
      g.clip();
      g.strokeStyle = css(mx(pc, BLANC, 0.2), 0.45);
      g.lineWidth = 0.18;
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(px - pr, py + k * 0.55);
        g.quadraticCurveTo(px, py + k * 0.55 - 0.25, px + pr, py + k * 0.55);
        g.stroke();
      }
      g.restore();
      g.save();
      g.translate(px, py);
      g.rotate(-0.32);
      g.strokeStyle = css(mx(OR, P.eau, 0.2), 0.7);
      g.lineWidth = 0.22;
      g.beginPath();
      g.ellipse(0, 0, pr * 1.9, pr * 0.42, 0, 0, Math.PI);
      g.stroke();
      g.restore();
      /* petite lune lointaine */
      blob(g, r, -4.5, 13.5, 0.6, 0.6, { n: 12, irr: 0 });
      ombrer(g, mx(hx("#f4ecff"), P.eau, 0.3), -4.5, 13.5, 0.6, 0.6, P, 1.3);
    });
    /* loin : dunes lunaires à cratères, lisses et lavande */
    const loin = toile(2048, 420, 30, 5, -15, (g) => {
      const r = RNG(63), c = voile(P, 0.35)("#b7a8e6"), dune = (x) => SOL + 1.2 + 0.9 * Math.sin(x * 0.32 + 1) + 0.45 * Math.sin(x * 0.81) + 0.15 * Math.sin(x * 2.2);
      profil(g, -15, 15, dune, 0.08);
      masse(g, c, P, dune, -15, 15, 0.45);
      for (let i = 0; i < 16; i++) {
        const x = (r() - 0.5) * 28, y = SOL + 0.3 + r() * (dune(x) - SOL - 0.5), rx = 0.3 + r() * 0.6;
        g.fillStyle = css(mx(c, P.bas, 0.3), 0.8);
        g.beginPath();
        g.ellipse(x, y, rx, rx * 0.3, 0, 0, TAU);
        g.fill();
        g.fillStyle = css(mx(c, BLANC, 0.3), 0.7);
        g.beginPath();
        g.ellipse(x, y - rx * 0.12, rx * 0.8, rx * 0.16, 0, 0, Math.PI);
        g.fill();
      }
      brume(g, P, -15, 15, 1.6, 0.5);
    });
    /* plan moyen : roches de cristal violet, en amas sur un long relief bas */
    const moyen = toile(2048, 520, 26, 5.5, -13, (g) => {
      const r = RNG(65), roche = voile(P, 0.12)("#5d4f9a"), sol = (x) => SOL + 0.3 + 0.25 * Math.sin(x * 0.7) + 0.12 * Math.sin(x * 2.1);
      const amas = [[-9.5, 2.6], [-3.2, 1.6], [4.6, 3.2], [10.4, 1.9]];
      amas.forEach(([cx, H]) => {
        lueur(g, cx, sol(cx) + H * 0.4, H * 1.1, hx("#c9a3ff"), 0.3);
        for (let k = 0; k < 7; k++) {
          const x = cx + (k - 3) * 0.32 + (r() - 0.5) * 0.15, h = H * (0.35 + r() * 0.65) * (1 - Math.abs(k - 3) * 0.12), w = 0.16 + r() * 0.12, a = (k - 3) * 0.13 + (r() - 0.5) * 0.1, y = sol(x) - 0.1;
          g.save();
          g.translate(x, y);
          g.rotate(-a);
          const c = voile(P, 0.12)(["#c9a3ff", "#a98bff", "#e2c8ff", "#8fb2ff"][Math.floor(r() * 4)]);
          g.fillStyle = css(c, 0.92);
          g.beginPath();
          g.moveTo(-w, 0);
          g.lineTo(-w * 0.8, h * 0.82);
          g.lineTo(0, h);
          g.lineTo(w * 0.8, h * 0.82);
          g.lineTo(w, 0);
          g.fill();
          g.fillStyle = css(mx(c, P.bas, 0.35), 0.9);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, h);
          g.lineTo(w * 0.8, h * 0.82);
          g.lineTo(w, 0);
          g.fill();
          g.fillStyle = css(BLANC, 0.4);
          g.fillRect(-w * 0.6, h * 0.1, w * 0.18, h * 0.6);
          g.restore();
        }
      });
      profil(g, -13, 13, sol, 0.1);
      masse(g, roche, P, sol, -13, 13, 0.55);
      for (let i = 0; i < 60; i++) {
        const x = (r() - 0.5) * 25, y = SOL + r() * (sol(x) - SOL);
        g.fillStyle = css(OR, 0.6 + r() * 0.4);
        g.beginPath();
        g.arc(x, y, 0.025 + r() * 0.03, 0, TAU);
        g.fill();
      }
      brume(g, P, -13, 13, 0.7, 0.3);
    });
    return {
      plans: [
        { c: ciel, w: 34, h: 18, k: 2.4, z: -24, ordre: -5 },
        { c: loin, w: 30, h: 5, k: 1.9, z: -20, ordre: -4 },
        { c: moyen, w: 26, h: 5.5, k: 2.2, z: -15, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 41,
        b: "#3d3274",
        clair: "rgba(150,130,230,.3)",
        fonce: "rgba(16,10,44,.45)",
        creux: "rgba(20,14,50,.3)",
        crete: "rgba(190,175,255,.25)",
        grain1: "rgba(255,236,190,.5)",
        grain2: "rgba(200,190,255,.55)",
        eclats: ["#fff0c0", "#ffffff", "#c9a3ff", "#8fb2ff"],
      }),
      macro: macroSol(P, { graine: 43, humide: "#221a4a", algue: "#7f6bd6", debris: ["#8f7fd6", "#6f5fb8", "#b7a8ff", "#fff0c0", "#4a3c8a"], coquilles: ["#d9c8ff", "#c0d4ff", "#fff0d0"] }),
      brouillard: [9, 46],
    };
  }

  /* =================== POLAIRE : banquise (offert avec le Pack Polaire) =================== */
  function polaire(P) {
    const SOL = 0.22;
    /* loin : dessous de la banquise (plafond de glace et quilles d'icebergs) au-dessus de collines enneigées */
    const loin = toile(2048, 720, 32, 11, -16, (g) => {
      const r = RNG(71), neige = voile(P, 0.4)("#eef6fb"), glace = mx(hx("#bfe4f6"), P.eau, 0.25),
        coll = (x) => SOL + 1.1 + 0.9 * Math.sin(x * 0.28 + 2) + 0.4 * Math.sin(x * 0.9);
      profil(g, -16, 16, coll, 0.08);
      masse(g, neige, P, coll, -16, 16, 0.45);
      /* plafond de glace et quilles (formes pendantes, translucides) */
      g.fillStyle = css(glace, 0.9);
      g.beginPath();
      g.moveTo(-16, 11);
      for (let x = -16; x <= 16; x += 0.1) g.lineTo(x, 6.5 - 0.35 * Math.sin(x * 0.7) - 0.2 * Math.sin(x * 2.1));
      g.lineTo(16, 11);
      g.fill();
      [[-9, 2.6, 2], [-2.6, 1.5, 1.4], [3.2, 3.2, 2.4], [11.5, 2, 1.7]].forEach(([x, L, w]) => {
        const y0 = 6.6;
        g.fillStyle = css(glace, 0.92);
        g.beginPath();
        g.moveTo(x - w, y0);
        g.bezierCurveTo(x - w * 0.9, y0 - L * 0.5, x - w * 0.35, y0 - L, x + w * 0.1, y0 - L);
        g.bezierCurveTo(x + w * 0.6, y0 - L * 0.9, x + w, y0 - L * 0.4, x + w * 1.05, y0);
        g.fill();
        g.fillStyle = css(mx(glace, P.bas, 0.25), 0.8);
        g.beginPath();
        g.moveTo(x + w * 0.1, y0 - L);
        g.bezierCurveTo(x + w * 0.6, y0 - L * 0.9, x + w, y0 - L * 0.4, x + w * 1.05, y0);
        g.lineTo(x + w * 0.3, y0);
        g.fill();
        g.fillStyle = css(BLANC, 0.35);
        g.beginPath();
        g.ellipse(x - w * 0.45, y0 - L * 0.4, w * 0.12, L * 0.25, 0.2, 0, TAU);
        g.fill();
      });
      brume(g, P, -16, 16, 2, 0.5);
    });
    /* plan moyen : rochers coiffés de neige et congères, avec des aiguilles de glace */
    const moyen = toile(2048, 520, 26, 5.5, -13, (g) => {
      const r = RNG(73), V = voile(P, 0.14), sol = (x) => SOL + 0.35 + 0.3 * Math.sin(x * 0.5 + 0.4) + 0.15 * Math.sin(x * 1.7);
      for (let x = -12.5; x < 12.5; x += 1.2 + r() * 1.6) {
        const w = 1 + r() * 1.4, h = 0.6 + r() * 1.1, s = sol(x) - 0.1;
        rocher(g, r, P, V, x, s, w, h, ["#6c8db0", "#7a98b6", "#5f7ea4"][Math.floor(r() * 3)]);
        blob(g, r, x - w * 0.05, s + h * 0.82, w * 0.46, h * 0.22, { n: 10, irr: 0.1 });
        ombrer(g, V("#f4fbff"), x - w * 0.05, s + h * 0.82, w * 0.46, h * 0.22, P, 0.6);
      }
      [[-7.2, 1.6], [2.2, 2.1], [9.4, 1.3]].forEach(([x, H]) => {
        for (let k = 0; k < 5; k++) {
          const xx = x + (k - 2) * 0.22, h = H * (0.5 + r() * 0.5), w = 0.09 + r() * 0.06, y = sol(xx);
          g.fillStyle = css(V("#d6f1ff"), 0.9);
          g.beginPath();
          g.moveTo(xx - w, y);
          g.lineTo(xx, y + h);
          g.lineTo(xx + w, y);
          g.fill();
          g.fillStyle = css(BLANC, 0.5);
          g.fillRect(xx - w * 0.5, y, w * 0.25, h * 0.7);
        }
      });
      profil(g, -13, 13, sol, 0.1);
      masse(g, V("#eaf4fa"), P, sol, -13, 13, 0.4);
      brume(g, P, -13, 13, 0.8, 0.35);
    });
    return {
      plans: [
        { c: loin, w: 32, h: 11, k: 1.9, z: -21, ordre: -4 },
        { c: moyen, w: 26, h: 5.5, k: 2.3, z: -15, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 47,
        b: "#e6f0f6",
        clair: "rgba(255,255,255,.6)",
        fonce: "rgba(160,190,214,.3)",
        creux: "rgba(170,196,216,.3)",
        crete: "rgba(255,255,255,.7)",
        grain1: "rgba(180,206,226,.5)",
        grain2: "rgba(255,255,255,.9)",
        eclats: ["#ffffff", "#d6ecfa", "#bfe0f4", "#f4fbff"],
      }),
      macro: macroSol(P, { graine: 53, humide: "#b8ccdc", algue: "#8fb8c8", debris: ["#ffffff", "#e2eef6", "#a8b8c6", "#8a9aa8", "#d0e4f0"], coquilles: ["#ffffff", "#e8f2fa", "#f4f8ff"] }),
      soleil: 1,
      brouillard: [9, 44],
    };
  }

  Object.assign(AQFOND, { etoiles, polaire });
})();
