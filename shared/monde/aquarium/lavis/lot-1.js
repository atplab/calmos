/* POISSONS AU LAVIS, lot 1 : koï céleste, combattant bleu (Betta royal), poisson-clown, raie aurore.
   Mode d'emploi : docs/poissons-lavis.md. vivre(K, f, outils) = les habitudes propres à l'espèce (repos, repas, visite). */
{
  const { ANIMAL, AMES: { AMIE, FIER, VIF, SEREIN }, outils: { trait, plume, etoile, deg, rond, hasard, tache, flou, rgba, lisse, suit, joue, sourire, ouie, PI } } = LAVIS;

  /* ---------- KOÏ CÉLESTE, la Vieille amie ---------- */
  const TACHES = ["M67 14C62 31 65 40 73 44C78 47 80 53 87 53C95 53 95 46 102 45C109 43 111 34 107 14Z", "M30 34C42 40 53 38 58 41C62 46 58 52 52 51C47 51 44 55 30 57Z", "M112 14C107 29 111 41 114 48C117 56 126 59 132 54C136 50 138 44 147 39L144 14Z"];
  const koi = { id: "koi", S: 0.0135, c: [91.4, 50], ame: AMIE,
    /* repos : elle remonte gober une bulle en surface */
    vivre(K, f) {
      let gob = 0;
      return {
        avant(dt) {
          if (K.sigPret(f, dt, 18, 32)) (f.mode = "sig"), f.tgt.set(f.pos.x, K.B.y1 + 0.3, f.pos.z);
          if (f.mode === "sig" && !f.couche && f.pos.distanceTo(f.tgt) < 0.35) (f.mode = null), (gob = 1.6), (f.gb = 0), (f.pause = 1.6);
        },
        geste(a, dt) {
          if (gob <= 0) return;
          gob = Math.max(0, gob - dt);
          const q = 1 - gob / 1.6;
          a.pt += 0.38 * K.bump(q, 0, 0.85); a.bou = 1.4 * K.bump(q, 0.1, 0.6); a.reg = [0.4, 0.7]; a.src = 0.6 * K.bump(q, 0, 1);
          if (q > 0.45 && !f.gb) (f.gb = 1), K.burst(f.g.localToWorld(new K.V3(0.76, 0, 0)), 3);
        },
      };
    }, museau: 8, peau: [32, 22, 116, 56],
    profil: [[37, 43.5, 53.5, 0.4], [46, 41.4, 55.6, 0.46], [58, 36.2, 61.2, 0.56], [72, 30.8, 67.4, 0.66], [88, 27.7, 71.4, 0.72], [104, 28.2, 71.8, 0.76], [118, 32.2, 70, 0.8], [130, 38.4, 66.4, 0.84], [138, 45, 62.6, 0.88], [143.6, 49, 60.6, 0.9]],
    fond: (g, { deg }) => deg(g, [0, 27, 0, 72], [[0, "#f7dfd0"], [0.32, "#fff8ed"], [0.7, "#fffdf8"], [1, "#fce6e2"]]),
    pigments: ["rgba(255,196,190,1)", "rgba(214,190,234,1)", "rgba(255,226,200,1)"], pres: ["rgba(255,128,92,1)", "rgba(255,190,140,1)"], loin: ["rgba(255,168,150,1)", "rgba(206,176,232,1)", "rgba(206,176,232,1)", "rgba(168,208,238,1)"],
    voile: [[250, 160, 118], [255, 182, 148], [255, 222, 204], [255, 244, 236], [238, 220, 246]], rayon: "#fffaf3", rayonA: 0.72, sec: "#ec8a78", pli: [246, 150, 110],
    ecailles: [42, 116, 27, 75, "#dc8a70", "#ffffff", 5.4], iris: "#95613c", cil: "#734036", oeil: [123, 47], paupiere: "#f59468", oeilT: 0.93, nez: [143.4, 55.2],
    motif(g, O, R) {
      TACHES.forEach((p, i) => {
        const q = new Path2D(p);
        trait(g, q, "#ff9c7c", 5, 0.05); trait(g, q, "#ff9c7c", 3.4, 0.06);
        g.save(); g.clip(q); g.fillStyle = O.deg(g, [0, 24, 0, 56], [[0, "#ee7140"], [0.6, "#f58e5e"], [1, "#fcb088"]]); g.fillRect(...koi.peau);
        for (let j = 0; j < 64; j++) tache(g, R, [66, 32, 108][i] + R() * [46, 30, 40][i], 22 + R() * 38, 3 + R() * 7, ["rgba(236,84,58,1)", "rgba(255,176,96,1)", "rgba(228,92,112,1)", "rgba(255,212,170,1)"][Math.floor(R() * 4)], 0.063);
        trait(g, q, "#c8442e", 2.2, 0.075); g.restore(); trait(g, q, "#f6bc52", 0.9, 0.9);
      });
      for (let i = 0; i < 10; i++) { g.globalAlpha = 0.5; g.fillStyle = "#f3a67c"; g.beginPath(); g.arc(46 + R() * 60, 53 + R() * 9, 0.4 + R() * 0.7, 0, 7); g.fill(); } g.globalAlpha = 1;
    },
    dessus(g) { ouie(g, "M113.5 35Q104.5 52 115.5 67.5", "#c98a72", "#fffaf0"); g.fillStyle = "#f5b741"; [[54, 57, 1.6], [66, 60, 2], [85, 63, 1.9], [96, 57, 1.5]].forEach((q) => etoile(g, ...q)); joue(g, 125.5, 62.5, "255,116,108", 6); sourire(g, 143.4, 55.6, 11, "#a8503e", 1.25, 0.4); },
    poils: { sourcil: [122.5, 37.6], coin: [136, 60.5], barbe: [[0.02, 0.03, -0.03], [0.045, -0.02, 0.02], [0.02, -0.12, 0.05], [-0.06, -0.21, 0.07], [-0.15, -0.235, 0.075]] },
    nageoires: [
      { nom: "caud", pied: [[41, 44.2], [41, 53.2]], rayons: [[0, 126, 62, 0.16], [0.18, 142, 57, 0.1], [0.4, 166, 46, 0.03], [0.5, 180, 43, 0], [0.6, 194, 46, -0.03], [0.82, 218, 58, -0.1], [1, 236, 66, -0.16]], n: 20, lobes: 8, creux: 0.1, pointe: 1, breche: [0.735, 0.022, 0.13], vie: [0.38, 2.1, 0.6, 1, 0.12], souple: 0.05, nu: 27, nv: 12 },
      { nom: "dos", dos: [113, 67], rayons: [[0, 108, 15, 0.1], [0.08, 112, 27, 0.12], [0.24, 120, 39, 0.16], [0.55, 137, 43, 0.12], [0.85, 156, 45, 0.06], [1, 170, 47, 0]], n: 18, lobes: 7, creux: 0.07, pointe: 1, vie: [0.17, 1.5, -3.4, 1.5, 0.07], nu: 27, nv: 9 },
      { nom: "anale", bas: [75, 61], rayons: [[0, 262, 20, -0.05], [0.25, 250, 31, -0.1], [0.7, 236, 41, -0.1], [1, 222, 42, 0]], n: 8, lobes: 3, creux: 0.1, pointe: 1, vie: [0.2, 1.6, -1.6, 1.4, 0.08, 2] },
      { nom: "ventre", paire: 1, pied: [[97, 70], [90.5, 70.2]], z: 0.07, rayons: [[0, 256, 18, -0.05], [0.3, 246, 28, -0.12], [0.75, 230, 32, -0.12], [1, 215, 27, 0]], n: 8, lobes: 3, creux: 0.08, pointe: 1, ecart: 0.3, mini: 0.08, decale: 1.6, vie: [0.14, 1.5, -1, 1.3, 0.06, 1] },
      { nom: "pect", paire: 1, bombe: 1.8, pied: [[108.6, 56.5], [107, 63]], rayons: [[0, 184, 30, -0.1], [0.25, 197, 39, -0.14], [0.6, 215, 38, -0.12], [1, 240, 25, 0]], n: 11, lobes: 4, creux: 0.08, pointe: 1, plein: 2, ecart: 0.66, vie: [0.36, 1.25, -0.9, 1, 0.06], nu: 17, nv: 10 },
    ] };

  /* ---------- COMBATTANT (Betta splendens, forme demi-lune) : corps en fuseau, bouche tournée vers le haut, dorsale reculée,
     longue anale jusqu'à la queue, caudale en demi-cercle, fines ventrales ---------- */
  const combattant = { id: "combattant", S: 0.0128, c: [86, 47], ame: FIER, taille: [0.72, 0.8],
    /* repos : halte royale, voiles grandes ouvertes ; à table il bouge à peine ; repas fini : une pirouette */
    vivre(K, f) {
      let trone = 0, pir = 0;
      const base = f.spd;
      f.repasFin = () => ((pir = 2.6), (f.pause = 2.6), K.emote(f, "heart"));
      f.vToc = (q, v) => { v.dz = 0.08 * K.bump(q, 0.1, 0.9); v.dx = 0.2 * (q - 0.5) * K.bump(q, 0, 1); [0.25, 0.45, 0.65].forEach((s, i) => !v["o" + i] && q > s && ((v["o" + i] = 1), K.onde(f, [-0.5 - i * 0.12, 0.1 - i * 0.1, 0], 0.7))); };
      return {
        avant(dt) { f.spd = f.mange ? 0.09 : base; if (K.sigPret(f, dt, 18, 30)) (trone = 4.6), (f.pause = 4.6), (f.busy = 4.6); },
        geste(a, dt) {
          if (trone > 0) { trone = Math.max(0, trone - dt); f.busy = trone; const q = K.bump(1 - trone / 4.6, 0, 1); a.ouvre += 1.1 * q; a.pt += 0.14 * q; a.face = Math.max(a.face, 0.35 * q); }
          if (pir > 0) { pir = Math.max(0, pir - dt); a.ry += PI * 2 * lisse(0, 1, 1 - pir / 2.6); a.ouvre += 0.9 * K.bump(1 - pir / 2.6, 0, 1); if (Math.random() < dt * 5) K.burst(f.g.localToWorld(new K.V3(-0.5, 0.1, 0)), 1); }
        },
      };
    }, museau: 7, peau: [34, 22, 114, 50],
    profil: [[40, 41.2, 52.8, 0.34], [50, 39.2, 55, 0.42], [64, 35.4, 59, 0.52], [80, 31.6, 62.6, 0.6], [96, 29.4, 64, 0.66], [110, 29.8, 63.4, 0.7], [122, 32.6, 60.2, 0.74], [132, 36.6, 55, 0.78], [140.5, 39.2, 49.6, 0.84]],
    fond: (g, { deg }) => deg(g, [0, 27, 0, 65], [[0, "#2b4aac"], [0.35, "#3f69cf"], [0.7, "#5d90e4"], [1, "#9dbff2"]]),
    pigments: ["rgba(142,110,214,1)", "rgba(64,170,214,1)", "rgba(44,72,176,1)", "rgba(110,200,226,1)"], pres: ["rgba(48,78,196,1)", "rgba(66,160,220,1)"], loin: ["rgba(178,142,230,1)", "rgba(120,216,226,1)", "rgba(238,170,206,1)", "rgba(96,150,232,1)"],
    voile: [[62, 104, 206], [70, 122, 220], [120, 178, 240], [206, 228, 252], [206, 190, 244]], rayon: "#e6f2ff", rayonA: 0.62, sec: "#3a4fae", plein: 1, pli: [44, 74, 180],
    ecailles: [44, 128, 28, 66, "#24398f", "#c9e2ff", 4.7], cil: "#1a2450", iris: "#9a6a3c", oeil: [125.5, 42.6], paupiere: "#4779d2", oeilT: 0.86, nez: [140, 43.6], levre: "#5a4a8a",
    dessus(g) { ouie(g, "M115.5 33.5Q108.5 46 116.5 59.5", "#1f3384", "#a8ccff"); flou(g, [40, 30, 90, 24], 1.6, (q) => trait(q, "M50 45Q86 39 112 43", "#8fd4ff", 3.4, 0.5)); g.fillStyle = "#f6cd6a"; [[60, 49, 1.3], [76, 52, 1.6], [90, 44, 1.3], [103, 54, 1.2]].forEach((q) => etoile(g, ...q)); joue(g, 122.5, 53.6, "240,140,200", 5.4, 0.5); sourire(g, 140, 44.4, 5.2, "#1c2558", 1.1, 0.5); },
    nageoires: [
      { nom: "caud", pied: [[43.5, 41.8], [43.5, 52.4]], rayons: [[0, 98, 49, 0.05], [0.12, 114, 55, 0.05], [0.32, 147, 58, 0.02], [0.5, 180, 58, 0], [0.68, 213, 58, -0.02], [0.88, 246, 55, -0.05], [1, 262, 49, -0.05]], n: 26, lobes: 13, creux: 0.055, vie: [0.36, 2.3, 0.8, 1, 0.14], souple: 0.035, nu: 35, nv: 12 },
      { nom: "dos", dos: [93, 63], rayons: [[0, 98, 22, 0.05], [0.15, 102, 36, 0.08], [0.5, 116, 45, 0.1], [0.85, 136, 46, 0.06], [1, 150, 40, 0]], n: 12, lobes: 6, creux: 0.07, vie: [0.2, 1.8, -2.6, 1.35, 0.1], nu: 21, nv: 10 },
      { nom: "anale", bas: [103, 47], rayons: [[0, 266, 16, -0.03], [0.15, 262, 27, -0.06], [0.45, 253, 38, -0.08], [0.75, 242, 47, -0.06], [0.92, 230, 48, -0.02], [1, 222, 40, 0]], n: 20, lobes: 10, creux: 0.07, vie: [0.2, 1.7, -4.6, 1.4, 0.1, 1.4], nu: 30, nv: 10 },
      { nom: "ventre", paire: 1, pied: [[113.5, 61.5], [109.5, 62.3]], z: 0.045, rayons: [[0, 262, 47, -0.12], [0.5, 258, 50, -0.14], [1, 254, 44, -0.14]], n: 3, lobes: 1, creux: 0, coin: 0.3, ecart: 0.14, decale: 1.1, vie: [0.18, 2.2, -0.4, 1.1, 0.08], nu: 8, nv: 13, trait: 0.8 },
      { nom: "pect", paire: 1, bombe: 1.8, pied: [[108.6, 46], [107.6, 52.6]], rayons: [[0, 160, 21, 0], [0.3, 178, 26, 0], [0.7, 204, 26, 0], [1, 226, 20, 0]], n: 11, lobes: 11, creux: 0.04, ecart: 0.72, vie: [0.42, 1.1, -1.4, 1, 0.05], voile: [[74, 122, 222], [120, 172, 240], [172, 208, 250], [216, 234, 254], [214, 202, 248]], plein: 0, or: 0.6, trait: 0.6 },
    ] };

  /* ---------- POISSON-CLOWN (Amphiprion ocellaris) : corps ovale et plat, dorsale basse à l'avant puis arrondie,
     queue en éventail rond, grandes nageoires de côté en rames, trois bandes dont une bombée ---------- */
  const bande = (g, O, d) => { const q = new Path2D(d); g.fillStyle = O.deg(g, [0, 20, 0, 80], [[0, "#fffaf0"], [1, "#fdeee6"]]); g.fill(q); g.save(); g.clip(q); trait(g, q, "#cdb6e4", 5, 0.07); g.restore(); trait(g, q, "#54343a", 1.7, 0.92); trait(g, q, "#f3bd5e", 0.5, 0.9); };
  const clown = { id: "clown", S: 0.0138, c: [86, 50], ame: VIF, taille: [0.57, 0.63], ombre: [1.5, 0.8],
    /* repos : petite danse frétillante, sur place ; s'il y a une anémone peinte dans le bassin, il va s'y blottir (scene-3d.js) */
    vivre(K, f) {
      const { TAU } = K;
      let danse = 0, frot = 0, zz = 0;
      f.ancH = 0.36;
      f.repasFin = () => K.emote(f, "note");
      f.vTour = (q, v) => (v.dx = 0.12 * Math.sin(q * TAU * 2) * (1 - q));
      const mot = f.vLire; f.vLire = (k) => (mot(k), k % 4 === 1 && (frot = 1.2));
      return {
        avant(dt) { if (K.sigPret(f, dt, 14, 24)) (danse = 3.6), (f.pause = 3.6), (f.busy = 3.6); },
        geste(a, dt) {
          if (danse > 0) { danse = Math.max(0, danse - dt); f.busy = danse; const q = K.bump(1 - danse / 3.6, 0, 1); a.face = Math.max(a.face, 0.5 * q); a.rl += 0.26 * q * Math.sin(danse * 7); a.y += 0.05 * q * Math.abs(Math.sin(danse * 3.5)); a.ouvre += 0.6 * q; f.wig = Math.max(f.wig, 0.35 * q); if (q > 0.4) a.paup = [-0.18, -0.22, 0, 1]; }
          if (f.mange) (zz += dt * 9), (a.rl += 0.16 * Math.sin(zz)); /* zigzag joyeux */
          if (frot > 0) (frot = Math.max(0, frot - dt)), (a.y += 0.08 * K.bump(1 - frot / 1.2, 0, 1)), (a.rl += 0.08 * Math.sin(frot * 14));
        },
      };
    }, museau: 10, peau: [34, 17, 110, 66],
    profil: [[39, 41, 59, 0.3], [47, 39.8, 60.2, 0.36], [57, 34.8, 65.2, 0.42], [70, 27.6, 72.6, 0.48], [84, 23, 77, 0.52], [98, 21.8, 78, 0.55], [111, 24.2, 76.4, 0.58], [122, 29.8, 72, 0.62], [131, 36.4, 66.2, 0.68], [138.5, 41, 61.5, 0.76]],
    fond: (g, { deg }) => deg(g, [0, 22, 0, 78], [[0, "#ec6c2e"], [0.45, "#f78b45"], [0.8, "#fdb070"], [1, "#ffd3a0"]]),
    pigments: ["rgba(236,92,60,1)", "rgba(255,190,96,1)", "rgba(232,104,112,1)", "rgba(255,214,160,1)"], pres: ["rgba(238,96,48,1)", "rgba(255,180,96,1)"], loin: ["rgba(255,160,120,1)", "rgba(214,176,230,1)", "rgba(255,214,150,1)", "rgba(240,140,140,1)"],
    voile: [[246, 134, 66], [250, 152, 80], [255, 188, 120], [255, 214, 160], [250, 200, 190]], rayon: "#fff2dc", rayonA: 0.5, sec: "#d8603c", plein: 1, pli: [232, 104, 50], marge: ["#54343a", 1.75, 0.85],
    ecailles: [44, 124, 22, 78, "#d8643a", "#ffe2bc", 5.2], cil: "#54343a", iris: "#95613c", oeil: [122, 43.6], paupiere: "#f58d4e", oeilT: 1, nez: [138, 52], levre: "#a8483a",
    dessus(g, O) {
      ouie(g, "M110 30Q103 50 111 70", "#c4502c", "#ffd9ac");
      bande(g, O, "M42 26C45.5 40 45.5 60 42 74L50.5 74C54 60 54 40 50.5 26Z");
      bande(g, O, "M70 10C72.5 28 69 40 73.5 49C69 59 72 72 70 90L83 90C85 74 87.5 63 93 50C88 37 85 27 83 10Z");
      bande(g, O, "M99 10C105 27 100.5 41 101.5 51C101.5 62 105.5 73 102.5 90L111 90C115 73 110 62 110 51C110 40 115 27 109 10Z");
      g.fillStyle = "#f8c65a"; [[61, 45, 1.3], [62.5, 57, 1.1], [95.5, 40, 1.2], [96, 61, 1.1]].forEach((q) => etoile(g, ...q));
      joue(g, 121.5, 57.6, "244,92,92", 6.2, 0.5); sourire(g, 138.2, 52.6, 8.6, "#8a3a30", 1.25, 0.42);
    },
    nageoires: [
      { nom: "caud", pied: [[42.5, 42.2], [42.5, 57.8]], rayons: [[0, 154, 27, 0.08], [0.2, 163, 34, 0.05], [0.5, 180, 36.5, 0], [0.8, 197, 34, -0.05], [1, 206, 27, -0.08]], n: 14, lobes: 14, creux: 0.012, coin: 0.22, vie: [0.24, 1.3, 0.3, 1, 0.05], nu: 19, nv: 9 },
      { nom: "dos", dos: [112, 50], rayons: [[0, 118, 7, 0.1], [0.07, 118, 12.5, 0.1], [0.28, 118, 15, 0.08], [0.5, 124, 12, 0.05], [0.58, 128, 13, 0.05], [0.74, 137, 21, 0.08], [0.9, 152, 21, 0.05], [1, 168, 14, 0]], n: 22, lobes: 22, creux: 0.022, vie: [0.11, 1.1, -4.4, 1.5, 0.05], nu: 32, nv: 7, traine: 0.6, souple: 0.02 },
      { nom: "anale", bas: [77, 50.5], rayons: [[0, 262, 8, 0], [0.12, 258, 15, -0.05], [0.45, 243, 22, -0.08], [0.8, 220, 21, -0.05], [1, 200, 14, 0]], n: 13, lobes: 13, creux: 0.018, vie: [0.13, 1.1, -2.4, 1.5, 0.05, 2], traine: 0.6, souple: 0.02 },
      { nom: "ventre", paire: 1, pied: [[106, 74.4], [99, 75.6]], z: 0.055, rayons: [[0, 262, 19, -0.03], [0.35, 250, 25, -0.06], [0.75, 234, 24, -0.05], [1, 220, 17, 0]], n: 7, lobes: 7, creux: 0.015, coin: 0.2, ecart: 0.24, decale: 1.4, vie: [0.13, 1.2, -0.8, 1.3, 0.04] },
      { nom: "pect", paire: 1, bombe: 2.6, pied: [[97.6, 48.5], [96.4, 60]], rayons: [[0, 148, 21, 0], [0.25, 166, 27, 0], [0.55, 188, 29, 0], [0.82, 210, 26, 0], [1, 226, 19, 0]], n: 14, lobes: 14, creux: 0.012, coin: 0.2, ecart: 0.78, vie: [0.6, 1.15, -1.2, 1, 0.05], nu: 17, nv: 9 },
    ] };

  /* ---------- RAIE AURORE : silhouette de raie manta, dessinée vue de dessus ---------- */
  const AURORE = ["#5fe8b8", "#ff9ed0", "#7ff0d0", "#ffa8dc"];
  /* le bord d'or s'affine sur la tête, où la peau plonge */
  const O2 = (g, E) => { const a = new Path2D(), b = new Path2D(); a.rect(-60, -100, 84, 200); b.rect(24, -100, 60, 200); return [a, b]; };
  const raie = { id: "raie", raie: 1, S: 0.0118, c: [-4, 0], ame: SEREIN, taille: [0.76, 0.84], ombre: [2.1, 1.5],
    /* repos : grand vol plané, ailes ouvertes ; repas : elle s'enfouit dans le sable puis ressort en se secouant */
    vivre(K, f) {
      let plane = 0, enf = 0, ep = 0, ez = 0;
      f.ancH = 0.6;
      f.repas = () => ((enf = 5), (f.pause = 5), (ep = 0), (ez = K.rnd(-5.5, -4.2)));
      f.vToc = (q, v) => { v.dz = 0.1 * K.bump(q, 0.2, 0.7); if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0, 0.08, 0], 1.5, "rgba(140,255,230,.9)"); };
      return {
        avant(dt) { if (K.sigPret(f, dt, 16, 26)) plane = 5; },
        geste(a, dt) {
          if (plane > 0) { plane = Math.max(0, plane - dt); const q = K.bump(1 - plane / 5, 0, 1); a.ouvre += q; a.rl += 0.2 * q * Math.sin(plane * 1.6); a.y += 0.12 * q; }
          if (enf > 0) {
            enf = Math.max(0, enf - dt);
            f.direct = enf > 0 ? 0 : 1; /* sous le sable : elle finit d'abord */
            const q = 1 - enf / 5, h = lisse(0, 1, Math.min(1, q / 0.3, Math.max(0, (1 - q) / 0.3))), s = f.sc || 1, p = (y) => new K.V3(f.pos.x, K.B.sy + y, ez);
            a.y += ((K.B.sy + 0.08 - f.pos.y) * h) / s; a.z += ((ez - f.pos.z) * h) / s;
            if (q > 0.32 && ep < 1) (ep = 1), K.poussiere(p(0.1), 10);
            if (q > 0.55 && q < 0.7) a.rl += 0.12 * Math.sin(q * 140) * K.bump(q, 0.55, 0.7);
            if (q > 0.6 && ep < 2) (ep = 2), K.poussiere(p(0.12), 6);
          }
        },
      };
    }, envergure: 88, peau: [-42, -92, 92, 184], profil: [[-36, -2, 2, 0.4], [40, -20, 20, 0.4]],
    disque: [[0, 43, -37], [0.07, 42.4, -36], [0.14, 39.5, -33], [0.22, 33, -29.5], [0.34, 25.5, -26], [0.5, 15.5, -23.5], [0.66, 3, -23.5], [0.82, -12.5, -26], [0.93, -23, -29.5], [1, -31.5, -36]],
    fond: (g, { deg }) => { const c = ["#c596ea", "#a184ea", "#6f8fee", "#4db4ea", "#46cbd6", "#74e4d8"], p = [0, 0.1, 0.22, 0.34, 0.43, 0.5]; return deg(g, [0, -90, 0, 90], [...p.map((q, i) => [q, c[i]]), ...p.slice(0, 5).map((q, i) => [1 - q, c[i]]).reverse()]); },
    pigments: ["rgba(150,150,240,1)", "rgba(110,236,200,1)", "rgba(70,170,230,1)", "rgba(246,186,222,1)"], pres: ["rgba(60,206,206,1)", "rgba(120,238,206,1)"], loin: ["rgba(188,140,236,1)", "rgba(246,170,214,1)", "rgba(110,160,244,1)", "rgba(150,236,214,1)"],
    voile: [[78, 206, 214], [84, 178, 232], [122, 142, 236], [178, 138, 234], [214, 160, 232]], rayon: "#eafcff", rayonA: 0.45, sec: "#5a62c8", plein: 1, pli: [70, 120, 220],
    cil: "#25477a", iris: "#7a5a44", oeil: [31, 14.5], paupiere: "#72e8e9", oeilT: 0.8, nez: [43, 0],
    motif(g, O, R) {
      const E = EN0, D = suit(raie.disque);
      [-1, 1].forEach((s) => {
        /* rubans d'aurore, parallèles au bord avant de l'aile */
        flou(g, raie.peau, 2.4, (h) => [[9, 0, 6], [19, 1, 7], [30, 2, 5.5], [40, 3, 6]].forEach(([r, i, l]) => { const q = new Path2D(); for (let j = 0; j <= 20; j++) { const u = 0.17 + (0.74 - r * 0.006) * (j / 20), x = D(u)[0] - r * (1 - u * 0.62) + 1.5 * Math.sin(u * 9 + i), y = s * u * E; j ? q.lineTo(x, y) : q.moveTo(x, y); } trait(h, q, AURORE[i], l, 0.62); }), "screen");
        /* cartilage : fines nervures qui s'ouvrent du corps vers l'arrière de l'aile */
        for (let i = 0; i < 13; i++) { const u = 0.2 + i * 0.058, a = [16 - i * 1.6, s * (11 + i * 0.7)], b = [D(u)[1] + 2, s * u * E], m = [D(u * 0.72)[0] * 0.42 + D(u)[1] * 0.3, s * u * E * 0.72]; plume(g, ...a, ...m, ...b, 0.8, "#eafcff", 0.17, (t) => Math.sin(PI * Math.min(1, t * 0.9 + 0.1)) ** 0.8); }
      });
      flou(g, raie.peau, 2.2, (h) => trait(h, "M-34 0Q0 1 32 0", "#dafff2", 9, 0.7));
    },
    dessus(g) {
      const E = EN0, D = suit(raie.disque), Q = hasard(8);
      g.fillStyle = "#fff6d2";
      for (let i = 0; i < 17; i++) { const u = 0.2 + Q() * 0.62, x = D(u)[1] + 5 + Q() * (D(u)[0] - D(u)[1] - 12), r = 0.8 + Q() * 1.5; [-1, 1].forEach((s) => etoile(g, x, s * u * E, r)); }
      [[-18, 0, 2], [-5, -7, 1.3], [-7, 8, 1.4], [8, 2, 1.2]].forEach((q) => etoile(g, ...q));
      /* fentes des branchies, joues et sourire */
      [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) trait(g, `M${15 - i * 5} ${s * (15.5 + i)}q-2 ${s * 2.4} -1 ${s * 5}`, "#2f8fb4", 0.8, 0.45); joue(g, 37, s * 13, "255,150,196", 4.6, 0.6); });
      plume(g, 37.6, -7, 42.6, 0, 37.6, 7, 1.35, "#2b5a86", 0.95);
      /* bord d'or, posé sur le contour même de l'aile */
      const c = new Path2D(), ar = (u) => D(u)[1] - 1.5 * Math.abs(Math.sin(PI * 6.5 * u)) * lisse(0.12, 0.3, u) * (1 - lisse(0.9, 1, u));
      for (let i = -100; i <= 100; i++) { const u = Math.abs(i) / 100; i > -100 ? c.lineTo(D(u)[0], (i / 100) * E) : c.moveTo(D(u)[0], -E); }
      for (let i = 100; i >= -100; i--) c.lineTo(ar(Math.abs(i) / 100), (i / 100) * E);
      c.closePath();
      const av = O2(g, E); g.save(); g.clip(av[0]); trait(g, c, "#efb047", 2.1, 1); trait(g, c, "#f8d488", 0.8, 0.8); g.restore(); g.save(); g.clip(av[1]); trait(g, c, "#efb047", 0.9, 1); g.restore();
    },
    nageoires: [
      { nom: "corne", miroir: 1, plat: 1, pied: [[40.5, -8], [34, -17]], rayons: [[0, 4, 13, 0.1], [0.5, 12, 17, 0], [1, 22, 12, -0.1]], n: 4, lobes: 1, creux: 0, coin: 0.3, decale: 0.8, vie: [0.22, 1.4, -0.6, 1.1, 0.04], nu: 8, nv: 7, or: 0.7, trait: 0.6 },
      { nom: "pelv", miroir: 1, plat: 1, pied: [[-27, -12], [-34, -5]], rayons: [[0, 148, 13, 0], [0.5, 164, 19, 0], [1, 180, 14, 0]], n: 5, lobes: 5, creux: 0.05, coin: 0.25, decale: 0.6, vie: [0.2, 1.4, -0.8, 1.2, 0.05], nu: 9, nv: 6, or: 0.7, trait: 0.6 },
    ] };
  const EN0 = raie.envergure;

  Object.assign(AQ3.especes, { koiciel: ANIMAL(koi), raieaur: ANIMAL(raie), clown: ANIMAL(clown), royal: ANIMAL(combattant) });
}
