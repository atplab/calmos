/* Décors de fond peints des aquariums 2 à 6 et de l'aquarium Polaire (refonte étape 4, partie 3).
   Même principe que le Lagon (fonds-3d.js) : des toiles 2D en unités du monde posées dans la scène 3D. Chaque aquarium a
   son paysage ET sa disposition : rien n'est repris d'un autre thème (seulement les outils de peinture).
   Le fond est fait de paysage (ruines, berge, grotte, tombant de récif, dunes, banquise), jamais d'objets qui ressemblent
   à des décorations achetables. */
(() => {
  if (!window.AQFOND || !window.AQPEINT) return;
  const { TAU, RNG, hx, mx, css, BLANC, toile, blob, ombrer, voile, dome, corne, eventail, table, herbe, rocher, brume, tuileSable, macroSol } = AQPEINT;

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

  /* =================== 2 · ATLANTIDE : ruines englouties =================== */
  function atlantide(P) {
    const SOL = 0.22;
    const colonne = (g, r, V, x, s, h, w, col, casse) => {
      const c = V(col), cs = mx(c, P.bas, 0.34), cl = mx(c, BLANC, 0.25);
      g.beginPath();
      g.moveTo(x - w / 2, s);
      g.lineTo(x - w * 0.46, s + h);
      if (casse) for (let k = 0; k <= 4; k++) g.lineTo(x - w * 0.46 + (k * w * 0.92) / 4, s + h + (k % 2 ? -1 : 1) * w * 0.22 * r());
      else g.lineTo(x + w * 0.46, s + h);
      g.lineTo(x + w / 2, s);
      g.closePath();
      g.fillStyle = css(c);
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = css(cs);
      g.fillRect(x + w * 0.12, s, w * 0.5, h + w);
      g.strokeStyle = css(mx(c, P.bas, 0.2), 0.7);
      g.lineWidth = w * 0.06;
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(x + k * w * 0.18, s);
        g.lineTo(x + k * w * 0.17, s + h + w);
        g.stroke();
      }
      g.fillStyle = css(cl, 0.7);
      g.fillRect(x - w * 0.42, s, w * 0.12, h + w);
      g.restore();
      if (!casse) {
        blob(g, r, x, s + h + w * 0.18, w * 0.75, w * 0.2, { n: 8, irr: 0.05 });
        ombrer(g, c, x, s + h + w * 0.18, w * 0.75, w * 0.2, P, 0.8);
      }
      blob(g, r, x, s + w * 0.12, w * 0.72, w * 0.16, { n: 8, irr: 0.06 });
      ombrer(g, c, x, s + w * 0.12, w * 0.72, w * 0.16, P, 0.8);
    };
    /* très loin : la cité engloutie (temple à coupole, gradins, tour), à peine visible dans l'eau */
    const loin = toile(2048, 640, 34, 11, -17, (g) => {
      const r = RNG(21), V = voile(P, 0.5), c = V("#b9cdc8");
      /* terrasses en gradins sur toute la largeur */
      g.fillStyle = css(mx(c, P.eau, 0.15));
      profil(g, -17, 17, (x) => SOL + 0.8 + 0.5 * Math.floor(1.6 + Math.sin(x * 0.35) * 1.4) + 0.12 * Math.sin(x * 1.7), 0.08);
      g.fill();
      /* grand temple à coupole, à gauche du centre */
      const tx = -4.5;
      for (let k = 0; k < 4; k++) {
        g.fillStyle = css(mx(c, BLANC, 0.05 * k));
        g.fillRect(tx - 3.4 + k * 0.45, SOL + 1.6 + k * 0.45, 6.8 - k * 0.9, 0.46);
      }
      g.fillStyle = css(c);
      g.fillRect(tx - 2.2, SOL + 3.4, 4.4, 2.1);
      g.fillStyle = css(mx(c, P.bas, 0.25));
      for (let k = 0; k < 6; k++) g.fillRect(tx - 2 + k * 0.78, SOL + 3.5, 0.28, 1.9);
      g.fillStyle = css(mx(c, BLANC, 0.12));
      g.beginPath();
      g.ellipse(tx, SOL + 5.5, 2.1, 1.75, 0, 0, Math.PI);
      g.fill();
      g.fillRect(tx - 0.12, SOL + 7.2, 0.24, 0.6);
      /* tour élancée à droite, sommet brisé */
      const rx = 6.8;
      g.fillStyle = css(c);
      g.beginPath();
      g.moveTo(rx - 1, SOL + 1.2);
      g.lineTo(rx - 0.7, SOL + 8.2);
      g.lineTo(rx - 0.2, SOL + 8.6);
      g.lineTo(rx + 0.15, SOL + 7.9);
      g.lineTo(rx + 0.7, SOL + 8.3);
      g.lineTo(rx + 1, SOL + 1.2);
      g.fill();
      g.fillStyle = css(mx(c, P.bas, 0.3));
      g.fillRect(rx + 0.2, SOL + 1.2, 0.8, 7);
      for (let k = 0; k < 3; k++) {
        g.fillStyle = css(mx(c, P.bas, 0.45));
        g.beginPath();
        g.ellipse(rx - 0.15, SOL + 3 + k * 1.7, 0.18, 0.32, 0, 0, TAU);
        g.fill();
      }
      /* rangées de colonnes lointaines */
      for (let x = -15.5; x < 15.5; x += 0.9 + r() * 0.5) {
        if (Math.abs(x - tx) < 3.8 || Math.abs(x - rx) < 1.6) continue;
        colonne(g, r, voile(P, 0.55), x, SOL + 0.9, 1.4 + r() * 2.2, 0.36, "#c4d4cf", r() < 0.5);
      }
      brume(g, P, -17, 17, 2.4, 0.6);
    });
    /* plan moyen : colonnade brisée à gauche, grand escalier et fronton effondré à droite */
    const moyen = toile(2048, 560, 28, 7.5, -14, (g) => {
      const r = RNG(23), V = voile(P, 0.16), pierre = V("#c7cfc4");
      /* socle : dallage effondré qui suit le sol */
      const sol = (x) => SOL + 0.35 + 0.15 * Math.sin(x * 0.8) + (x > 2 ? Math.min(2.2, (x - 2) * 0.55) : 0);
      profil(g, -14, 14, sol, 0.1);
      masse(g, pierre, P, sol, -14, 14, 0.5);
      /* marches du grand escalier */
      g.strokeStyle = css(mx(pierre, P.bas, 0.3), 0.8);
      g.lineWidth = 0.05;
      for (let k = 0; k < 9; k++) {
        const x = 2.4 + k * 0.48;
        g.beginPath();
        g.moveTo(x, SOL + 0.3);
        g.lineTo(x, sol(x));
        g.stroke();
      }
      /* colonnade : hauteurs inégales, une colonne tombée */
      [-11.5, -9.8, -8.1, -6.4, -4.7].forEach((x, i) => colonne(g, r, V, x, sol(x) - 0.05, [3.2, 2.1, 3.6, 1.2, 2.8][i], 0.62, "#ccd4c8", i % 2 === 1));
      g.save();
      g.translate(-2.4, SOL + 0.42);
      g.rotate(-0.08);
      g.fillStyle = css(pierre);
      g.fillRect(-1.6, 0, 3.4, 0.55);
      g.fillStyle = css(mx(pierre, P.bas, 0.3));
      g.fillRect(-1.6, 0, 3.4, 0.2);
      g.restore();
      /* fronton effondré en haut de l'escalier */
      const fx = 8.6, fy = sol(fx);
      [7.2, 8.2, 9.2, 10.2].forEach((x, i) => colonne(g, r, V, x, fy - 0.05, i === 2 ? 1.1 : 2.6, 0.5, "#d0d6ca", i === 2));
      g.fillStyle = css(mx(pierre, BLANC, 0.08));
      g.beginPath();
      g.moveTo(6.6, fy + 2.85);
      g.lineTo(8.7, fy + 3.9);
      g.lineTo(9.6, fy + 3.45);
      g.lineTo(9.35, fy + 3.1);
      g.lineTo(10.2, fy + 2.85);
      g.closePath();
      g.fill();
      /* algues et éclats de marbre sur le dallage */
      for (let i = 0; i < 9; i++) herbe(g, r, P, V, (r() - 0.5) * 26, SOL + 0.3, 0.5 + r() * 0.35, "#6fae8c", 7);
      brume(g, P, -14, 14, 0.9, 0.38);
    });
    return {
      plans: [
        { c: loin, w: 34, h: 11, k: 2, z: -22, ordre: -4 },
        { c: moyen, w: 28, h: 7.5, k: 2.4, z: -16, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 9,
        b: "#e3dcc5",
        clair: "rgba(255,252,240,.5)",
        fonce: "rgba(170,165,140,.3)",
        creux: "rgba(160,152,120,.28)",
        crete: "rgba(255,255,248,.45)",
        grain1: "rgba(150,150,130,.45)",
        grain2: "rgba(255,255,255,.7)",
        eclats: ["#f4f2ea", "#d9ded8", "#c7d3cf", "#e8e1cf"],
      }),
      macro: macroSol(P, { graine: 13, humide: "#a9a58a", algue: "#5f9e80", debris: ["#eeeee6", "#dfe3dc", "#cbd3cf", "#b7c3c0", "#e5dcc6"], coquilles: ["#f2efe6", "#e4ddd0", "#f6eadc"] }),
      soleil: 1,
      brouillard: [9, 40],
    };
  }

  /* =================== 3 · JARDIN ZEN : koï, bambous, lanternes =================== */
  function zen(P) {
    const SOL = 0.2;
    const bambou = (g, r, c, x, s, h, w) => {
      const lean = (r() - 0.5) * 0.06, cs = mx(c, P.bas, 0.3), cl = mx(c, BLANC, 0.3);
      g.save();
      g.translate(x, s);
      g.transform(1, 0, lean, 1, 0, 0);
      g.fillStyle = css(c);
      g.fillRect(-w / 2, 0, w, h);
      g.fillStyle = css(cs);
      g.fillRect(w * 0.12, 0, w * 0.38, h);
      g.fillStyle = css(cl, 0.7);
      g.fillRect(-w * 0.38, 0, w * 0.12, h);
      for (let y = 0.6 + r() * 0.5; y < h; y += 1.1 + r() * 0.5) {
        g.fillStyle = css(mx(c, P.bas, 0.42));
        g.fillRect(-w * 0.56, y, w * 1.12, w * 0.16);
        g.fillStyle = css(cl, 0.8);
        g.fillRect(-w * 0.5, y + w * 0.16, w, w * 0.07);
      }
      g.restore();
    };
    /* loin : berge moussue de l'étang et bosquet de bambous qui sortent de l'eau ; lueurs chaudes des lanternes au-dessus */
    const loin = toile(2048, 820, 30, 12, -15, (g) => {
      const r = RNG(31), V = voile(P, 0.42), berge = (x) => SOL + 1.3 + 0.5 * Math.sin(x * 0.42 + 0.6) + 0.25 * Math.sin(x * 1.3);
      for (let i = 0; i < 70; i++) {
        const x = -14.6 + r() * 29.2, w = 0.16 + r() * 0.16;
        bambou(g, r, V(["#7fae6a", "#93b874", "#6c9f62"][i % 3]), x, berge(x) - 0.4, 6 + r() * 6, w);
      }
      profil(g, -15, 15, berge, 0.1);
      masse(g, V("#7c8e66"), P, berge, -15, 15, 0.5);
      for (let x = -14.5; x < 14.5; x += 0.7 + r() * 0.9) {
        const k = 0.35 + r() * 0.55;
        rocher(g, r, P, voile(P, 0.4), x, berge(x) - k * 0.6, k * 1.6, k, ["#8f9488", "#a3a493", "#7f8a7c"][Math.floor(r() * 3)]);
      }
      [-9, -2.5, 4, 10.5].forEach((x) => lueur(g, x, 11.2, 1.6, hx("#ffd79a"), 0.55));
      brume(g, P, -15, 15, 2.2, 0.55);
    });
    /* plan moyen : terrasse de galets ronds et piliers de pierres empilées (pas japonais) qui montent vers la surface */
    const moyen = toile(2048, 720, 26, 8, -13, (g) => {
      const r = RNG(33), V = voile(P, 0.14), sol = (x) => SOL + 0.25 + 0.2 * Math.sin(x * 0.6 + 2) + 0.12 * Math.sin(x * 1.9);
      profil(g, -13, 13, sol, 0.1);
      masse(g, V("#9b9c8a"), P, sol, -13, 13, 0.55);
      const piliers = [[-8.2, 7.4], [-6.1, 5.6], [5.2, 6.6], [7.4, 7.8], [9.6, 4.8]];
      piliers.forEach(([x, h]) => {
        let y = sol(x) - 0.1;
        while (y < h) {
          const rw = 0.75 + r() * 0.35, rh = 0.36 + r() * 0.16, cx = x + (r() - 0.5) * 0.18;
          blob(g, r, cx, y + rh / 2, rw, rh / 2, { n: 10, irr: 0.07 });
          ombrer(g, V(["#a7a594", "#959a8a", "#b3ae9c"][Math.floor(r() * 3)]), cx, y + rh / 2, rw, rh / 2, P);
          if (r() < 0.45) {
            blob(g, r, cx - rw * 0.2, y + rh * 0.92, rw * 0.55, rh * 0.16, { n: 8, irr: 0.1 });
            g.fillStyle = css(V("#6f9a5a"), 0.85);
            g.fill();
          }
          y += rh * 0.92;
        }
      });
      for (let x = -12.6; x < 12.6; x += 0.45 + r() * 0.6) {
        if (piliers.some(([p]) => Math.abs(p - x) < 0.9)) continue;
        const k = 0.2 + r() * 0.3;
        blob(g, r, x, sol(x) + k * 0.25, k * 1.3, k * 0.55, { n: 9, irr: 0.08 });
        ombrer(g, V(["#b4b1a0", "#9fa396", "#c2bdab"][Math.floor(r() * 3)]), x, sol(x) + k * 0.25, k * 1.3, k * 0.55, P);
      }
      for (let i = 0; i < 12; i++) herbe(g, r, P, V, (r() - 0.5) * 24, SOL + 0.25, 0.7 + r() * 0.5, "#6aa070", 8);
      brume(g, P, -13, 13, 0.8, 0.35);
    });
    return {
      plans: [
        { c: loin, w: 30, h: 12, k: 1.9, z: -20, ordre: -4 },
        { c: moyen, w: 26, h: 8, k: 2.3, z: -15, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 17,
        b: "#cbc6b3",
        clair: "rgba(245,243,230,.45)",
        fonce: "rgba(120,118,100,.3)",
        creux: "rgba(130,126,108,.16)",
        crete: "rgba(250,250,240,.25)",
        grain1: "rgba(90,92,84,.55)",
        grain2: "rgba(248,246,236,.8)",
        eclats: ["#8d9088", "#efece2", "#5f625c", "#b9b3a2"],
      }),
      macro: macroSol(P, { graine: 19, humide: "#8f8c78", algue: "#5f9a5e", debris: ["#e9e6dc", "#a9aaa2", "#6b6e68", "#c8c3b2", "#8d9488"], coquilles: ["#e7e2d4", "#d4d0c2", "#f0ece0"] }),
      soleil: 1,
      brouillard: [9, 38],
    };
  }

  /* =================== 4 · GROTTE ABYSSALE : lumières bioluminescentes =================== */
  function abysses(P) {
    const SOL = 0.2, BLEU = hx("#5ff4e4"), MAUVE = hx("#b58cff"), ROSE = hx("#ff8ccf");
    /* loin : la grande caverne (parois, voûte et stalactites), points lumineux dans la roche */
    const loin = toile(2048, 1024, 34, 15, -17, (g) => {
      const r = RNG(41), roche = mx(hx("#2a3c66"), P.eau, 0.3),
        paroi = (x) => {
          const t = Math.max(0, Math.min(1, (Math.abs(x) - 2.6) / 7));
          return SOL + 1.2 + 11.5 * t * t * (3 - 2 * t) + 0.6 * Math.sin(x * 0.9) + 0.3 * Math.sin(x * 2.3);
        };
      profil(g, -17, 17, paroi, 0.08);
      masse(g, roche, P, paroi, -17, 17, 0.6);
      /* voûte et stalactites */
      g.fillStyle = css(roche);
      g.beginPath();
      g.moveTo(-17, 15);
      for (let x = -17; x <= 17; x += 0.1) g.lineTo(x, 13.2 - 0.5 * Math.sin(x * 0.5) - 0.3 * Math.sin(x * 1.7));
      g.lineTo(17, 15);
      g.fill();
      for (let x = -16.5; x < 16.5; x += 0.5 + r() * 1.1) {
        const L = 0.8 + r() * 2.6, w = 0.18 + r() * 0.3, y0 = 13.3 - 0.5 * Math.sin(x * 0.5);
        g.fillStyle = css(mx(roche, r() < 0.5 ? P.bas : BLANC, 0.12));
        g.beginPath();
        g.moveTo(x - w, y0);
        g.quadraticCurveTo(x - w * 0.3, y0 - L * 0.6, x, y0 - L);
        g.quadraticCurveTo(x + w * 0.3, y0 - L * 0.6, x + w, y0);
        g.fill();
      }
      /* lumières bioluminescentes dans la roche */
      for (let i = 0; i < 90; i++) {
        const x = (r() - 0.5) * 33, y = r() < 0.6 ? SOL + r() * (paroi(x) - SOL) : 10.5 + r() * 2.8;
        if (y > paroi(x) && y < 10.5) continue;
        const c = [BLEU, MAUVE, ROSE][i % 3];
        lueur(g, x, y, 0.25 + r() * 0.5, c, 0.55);
        g.fillStyle = css(mx(c, BLANC, 0.6), 0.9);
        g.beginPath();
        g.arc(x, y, 0.04 + r() * 0.05, 0, TAU);
        g.fill();
      }
      brume(g, P, -17, 17, 2.2, 0.5);
    });
    /* plan moyen : crête rocheuse couverte de jardins lumineux (tubes, panaches, flèches de cristal pâle) */
    const moyen = toile(2048, 600, 28, 7, -14, (g) => {
      const r = RNG(43), roche = mx(hx("#33466e"), P.eau, 0.1), sol = (x) => SOL + 0.6 + 0.55 * Math.sin(x * 0.45 + 1) + 0.25 * Math.sin(x * 1.4) + (Math.abs(x) > 8 ? (Math.abs(x) - 8) * 0.35 : 0);
      /* flèches de cristal derrière la crête */
      [[-6.5, 3.6], [-5.8, 2.4], [3.2, 4.4], [3.9, 2.9], [10.2, 3.2]].forEach(([x, h]) => {
        const w = 0.32 + h * 0.06, y = sol(x) - 0.2;
        lueur(g, x, y + h * 0.6, h * 0.55, BLEU, 0.28);
        g.fillStyle = css(mx(hx("#9fe9f2"), P.eau, 0.25), 0.9);
        g.beginPath();
        g.moveTo(x - w, y);
        g.lineTo(x - w * 0.6, y + h * 0.85);
        g.lineTo(x, y + h);
        g.lineTo(x + w * 0.6, y + h * 0.85);
        g.lineTo(x + w, y);
        g.fill();
        g.fillStyle = css(BLANC, 0.35);
        g.beginPath();
        g.moveTo(x - w * 0.5, y);
        g.lineTo(x - w * 0.3, y + h * 0.8);
        g.lineTo(x, y + h * 0.95);
        g.lineTo(x - w * 0.05, y);
        g.fill();
      });
      profil(g, -14, 14, sol, 0.1);
      masse(g, roche, P, sol, -14, 14, 0.6);
      /* tubes lumineux et panaches */
      for (let x = -13.6; x < 13.6; x += 0.25 + r() * 0.5) {
        const s = sol(x) - 0.05, c = [BLEU, MAUVE, ROSE][Math.floor(r() * 3)];
        if (r() < 0.55) {
          const n = 2 + Math.floor(r() * 3);
          for (let k = 0; k < n; k++) {
            const xx = x + (k - n / 2) * 0.09, h = 0.3 + r() * 0.7;
            g.strokeStyle = css(mx(roche, BLANC, 0.18));
            g.lineWidth = 0.07;
            g.beginPath();
            g.moveTo(xx, s);
            g.quadraticCurveTo(xx + (r() - 0.5) * 0.2, s + h * 0.6, xx, s + h);
            g.stroke();
            lueur(g, xx, s + h, 0.22, c, 0.75);
            g.fillStyle = css(mx(c, BLANC, 0.5));
            g.beginPath();
            g.arc(xx, s + h, 0.05, 0, TAU);
            g.fill();
          }
        } else if (r() < 0.5) {
          const h = 0.5 + r() * 0.6;
          lueur(g, x, s + h * 0.5, h * 0.8, c, 0.35);
          for (let k = 0; k < 7; k++) {
            const a = Math.PI / 2 + (k - 3) * 0.2;
            g.strokeStyle = css(mx(c, P.eau, 0.2), 0.8);
            g.lineWidth = 0.05;
            g.beginPath();
            g.moveTo(x, s);
            g.quadraticCurveTo(x + Math.cos(a) * h * 0.3, s + h * 0.5, x + Math.cos(a) * h * 0.55, s + Math.sin(a) * h);
            g.stroke();
          }
        }
      }
      brume(g, P, -14, 14, 0.8, 0.35);
    });
    return {
      plans: [
        { c: loin, w: 34, h: 15, k: 2.1, z: -22, ordre: -4 },
        { c: moyen, w: 28, h: 7, k: 2.3, z: -15, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 23,
        b: "#2c3a58",
        clair: "rgba(90,130,170,.25)",
        fonce: "rgba(10,16,34,.4)",
        creux: "rgba(12,18,38,.35)",
        crete: "rgba(120,170,200,.2)",
        grain1: "rgba(14,20,40,.6)",
        grain2: "rgba(140,220,230,.35)",
        eclats: ["#5ff4e4", "#b58cff", "#6fa8d8", "#ff8ccf"],
      }),
      macro: macroSol(P, { graine: 29, humide: "#18223c", algue: "#3a8f9a", debris: ["#4a5a7e", "#3c4b6c", "#5e7096", "#2f3c5a", "#6aa0b8"], coquilles: ["#7a8cb8", "#8f86c8", "#6fb0c0"] }),
      brouillard: [6, 30],
    };
  }

  /* =================== 5 · GRAND RÉCIF : corail tropical =================== */
  function recif(P) {
    const SOL = 0.24, T = ["#f2a28e", "#f7c66b", "#b79be6", "#7fc9a0", "#f28fb5", "#79c6e6", "#f4d9a0"];
    /* loin : tombant du récif (grande paroi à gauche) et hautes tours de corail lointaines */
    const loin = toile(2048, 700, 34, 11, -17, (g) => {
      const r = RNG(51), V = voile(P, 0.42), c = V("#c8b8a4"),
        paroi = (x) => SOL + (x < -6 ? 3 + Math.min(7.5, (-6 - x) * 1.1) : 0.6) + 0.3 * Math.sin(x * 1.6);
      profil(g, -17, 17, paroi, 0.08);
      masse(g, c, P, paroi, -17, 17, 0.5);
      /* corail en terrasses sur la paroi */
      for (let i = 0; i < 70; i++) {
        const x = -16.8 + r() * 10.5, y = SOL + r() * (paroi(x) - SOL);
        blob(g, r, x, y, 0.25 + r() * 0.35, 0.12 + r() * 0.12, { n: 8, irr: 0.2 });
        g.fillStyle = css(voile(P, 0.4)(T[i % T.length]), 0.85);
        g.fill();
      }
      /* tours (pinacles) de corail : silhouettes hautes, de largeurs variées */
      [[-1.5, 5.8, 1.4], [2.4, 7.6, 1.8], [5.2, 4.2, 1.1], [9.4, 6.6, 1.6], [13, 3.6, 1.2]].forEach(([x, h, w]) => {
        const f = (xx) => SOL + 0.5 + h * Math.max(0, 1 - Math.pow((xx - x) / w, 2)) * (1 + 0.06 * Math.sin(xx * 9));
        profil(g, x - w, x + w, f, 0.05);
        masse(g, voile(P, 0.45)(["#c9b3c0", "#bfc3a6", "#c7b49c"][Math.floor(r() * 3)]), P, f, x - w, x + w, 0.45);
        for (let k = 0; k < 9; k++) {
          const xx = x + (r() - 0.5) * w * 1.4, yy = f(xx) - 0.2;
          if (yy < SOL + 0.8) continue;
          dome(g, r, P, voile(P, 0.42), xx, yy - 0.05, 0.5 + r() * 0.5, 0.25 + r() * 0.25, T[Math.floor(r() * T.length)]);
        }
      });
      brume(g, P, -17, 17, 2.2, 0.55);
    });
    /* plan moyen : jardin de corail dense et coloré, en butte continue (éventails, cornes, tables, cerveaux) */
    const moyen = toile(2048, 560, 28, 6.5, -14, (g) => {
      const r = RNG(53), V = voile(P, 0.12), sol = (x) => SOL + 0.55 + 0.35 * Math.sin(x * 0.55) + 0.2 * Math.sin(x * 1.6 + 1);
      profil(g, -14, 14, sol, 0.1);
      masse(g, V("#d8c4a8"), P, sol, -14, 14, 0.5);
      for (let x = -13.6; x < 13.6; x += 0.45 + r() * 0.5) {
        const s = sol(x) - 0.08, t = r(), c = T[Math.floor(r() * T.length)], k = 0.7 + r() * 0.7;
        if (t < 0.2) eventail(g, r, P, V, x, s, 1.2 * k, c);
        else if (t < 0.42) corne(g, r, P, V, x, s, 1.1 * k, c);
        else if (t < 0.55) table(g, r, P, V, x, s, 1.1 * k, c);
        else if (t < 0.85) dome(g, r, P, V, x, s, 0.9 * k, 0.5 * k, c, { cerveau: r() < 0.5 });
        else herbe(g, r, P, V, x, s, 0.8 * k, "#6fbf9a", 8);
      }
      brume(g, P, -14, 14, 0.7, 0.3);
    });
    return {
      plans: [
        { c: loin, w: 34, h: 11, k: 2, z: -22, ordre: -4 },
        { c: moyen, w: 28, h: 6.5, k: 2.4, z: -16, ordre: -3 },
      ],
      sol: SOL,
      tuile: tuileSable({
        graine: 31,
        b: "#f5e6c9",
        clair: "rgba(255,250,236,.55)",
        fonce: "rgba(230,190,150,.3)",
        creux: "rgba(214,176,128,.3)",
        crete: "rgba(255,255,250,.55)",
        grain1: "rgba(226,170,140,.45)",
        grain2: "rgba(255,255,255,.85)",
        eclats: ["#f7a99a", "#c9a8ee", "#ffe08a", "#8fd6b4", "#ffffff"],
      }),
      macro: macroSol(P, { graine: 37, humide: "#d4b48c", algue: "#6fbf9a", debris: ["#f7d4c8", "#e8d3f2", "#fff1c9", "#cfeadf", "#ffffff"], coquilles: ["#ffd9cc", "#f9c3d6", "#fff2e0"] }),
      soleil: 1,
      brouillard: [11, 52],
    };
  }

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

  Object.assign(AQFOND, { atlantide, zen, abysses, recif, etoiles, polaire });
})();
