/* POISSONS AU LAVIS, lot 1 : koï céleste, combattant bleu (Betta royal), poisson-clown, raie aurore.
   Mode d'emploi : docs/poissons-lavis.md. vivre(K, f, outils) = les habitudes propres à l'espèce (repos, repas, visite). */
{
  const { ANIMAL, AMES: { AMIE, FIER, VIF, SEREIN }, outils: { trait, plume, etoile, deg, rond, hasard, tache, flou, rgba, lisse, suit, joue, ouie, PI } } = LAVIS;

  /* GESTES du toucher (voir docs/poissons-lavis.md) : { duree, fais(a, G, o) }. Boucle en l'air : le corps suit vraiment le cercle.
     boucle(a, q, r, o) : q de 0 à 1, rayon r ; vers le haut s'il y a de la place, sinon vers le bas. */
  const boucle = (a, q, r, o) => {
    const v = o.haut > 2 * r || o.haut > o.bas ? 1 : -1, th = PI * 2 * q;
    a.x += o.sens * r * Math.sin(th); a.y += v * r * (1 - Math.cos(th));
    if (q > 0 && q < 1) a.pt += v * th;
  };

  /* le souvenir de la vieille koï : une petite koï de lumière, dessinée une fois (tournée à droite, 1, ou à gauche, -1) */
  const SV = {};
  const souvenir = (K, d) => SV[d] || (SV[d] = K.tex(128, 128, (g) => {
    if (d < 0) g.translate(128, 0), g.scale(-1, 1);
    g.fillStyle = rond(g, 66, 64, 8, 62, [[0, "rgba(255,236,170,.75)"], [0.55, "rgba(255,214,110,.32)"], [1, "rgba(255,206,96,0)"]]); g.fillRect(0, 0, 128, 128);
    g.shadowColor = "rgba(226,132,40,.95)"; g.shadowBlur = 7;
    g.fillStyle = "rgba(255,226,150,.96)";
    [ "M112 64C102 48 78 44 58 54C50 58 44 61 38 63C28 50 18 44 8 42C14 52 18 58 19 64C18 71 14 78 8 88C20 85 30 77 38 67C44 69 50 72 58 75C78 84 102 80 112 64Z", "M88 51C80 36 66 34 56 38C62 42 64 48 66 53Z", "M78 77C74 90 64 95 56 94C62 88 64 82 66 76Z" ].forEach((q) => g.fill(new Path2D(q)));
    g.shadowBlur = 0; g.fillStyle = "rgba(246,140,84,.95)";
    [ "M92 52C84 48 74 49 68 53C72 62 82 66 92 60Z", "M60 57C52 60 48 62 46 64C52 68 58 68 62 65Z" ].forEach((q) => g.fill(new Path2D(q)));
    g.fillStyle = "#5a3428"; g.beginPath(); g.arc(101, 60, 2.8, 0, 7); g.fill();
  }));
  const son = (nom, q) => { window.SONEAU && SONEAU(nom, q); };
  /* balles et nez rouge du poisson-clown */
  const BL = {};
  const balle = (K, i) => BL[i] || (BL[i] = K.tex(96, 96, (g) => {
    const [a, b, c] = [["#ff9a8c", "#ee4b4b", "#b52f45"], ["#fff0a0", "#ffc93c", "#dd9316"], ["#a5e2ff", "#3f9fe8", "#2367ba"], ["#ff8d80", "#ec2f3c", "#b31633"]][i];
    g.fillStyle = rond(g, 38, 34, 4, 50, [[0, a], [0.5, b], [1, c]]); g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fill();
    if (i < 3) { g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 8; g.beginPath(); g.ellipse(48, 48, 14, 41, 0.5, 0, 7); g.stroke(); } /* 3 : le nez rouge, tout uni */
    g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(33, 28, 9, 6, -0.6, 0, 7); g.fill();
  }));

  /* ---------- KOÏ CÉLESTE, la Vieille amie ---------- */
  const TACHES = ["M67 14C62 31 65 40 73 44C78 47 80 53 87 53C95 53 95 46 102 45C109 43 111 34 107 14Z", "M30 34C42 40 53 38 58 41C62 46 58 52 52 51C47 51 44 55 30 57Z", "M112 14C107 29 111 41 114 48C117 56 126 59 132 54C136 50 138 44 147 39L144 14Z"];
  const koi = { id: "koi", age: "ancien", S: 0.0135, c: [91.4, 50], ame: AMIE, lueur: "#ffd27a",
    gestes: [
      /* le petit somme : elle lutte, pique du nez, s'endort pour de bon ; sa bulle gonfle quand elle ronfle, éclate, et la réveille en sursaut */
      { duree: 10.4, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1, 9.4, 10.4, G), nez = lisse(0.9, 2, G) * (1 - lisse(2.1, 2.35, G)), dodo = lisse(2.9, 4.2, G) * (1 - lisse(7.5, 7.75, G)), ron = Math.sin(((G - 4) / 1.75) * PI);
        a.face = 0.72 * la; a.z = 0.35 * la; a.pt = -0.34 * nez - 0.42 * dodo + 0.04 * dodo * ron; a.y = -0.05 * nez - 0.16 * dodo + 0.12 * entre(7.5, 7.75, 7.9, 8.6, G); a.rl = 0.1 * dodo; a.pk = G > 7.5 ? 14 : 2.4;
        if (G < 0.9) a.mine = "curieux";
        else if (G < 2.1) (a.mine = "content"), (a.paup = [0.05, -0.4, 0.12, 0]);
        else if (G < 2.9) (a.mine = "surpris");
        else if (G < 7.5) a.mine = "endormi";
        else a.mine = G < 8.5 ? "surpris" : "timide";
        a.src = G > 7.5 && G < 8.6 ? 0.6 : 0;
        if (o.fois("z1", G, 4.3) || o.fois("z2", G, 6)) o.K.emote(o.f, "zzz");
        if (o.fois("bulle", G, 3.9)) o.vu.b = o.bulle(o.point(0.8, 0.02), 0.1, 3.75, 0);
        if (o.vu.b && G < 7.5) { const b = o.vu.b; b.s = 0.13 + 0.05 * (G - 3.9) + 0.09 * ron; b.sp.position.copy(o.point(0.74 + b.s * 0.42, 0.03)); }
        if (o.fois("pouf", G, 7.45)) { const p = o.point(0.95, 0.05); for (let i = 0; i < 9; i++) { const q = p.clone(); q.x += 0.16 * Math.cos(i * 0.7); q.y += 0.16 * Math.sin(i * 0.7); o.bulle(q, 0.05 + 0.02 * (i % 3), 1.1, 0.4); } }
      } },
      /* le souvenir : elle ferme les yeux ; une petite koï de lumière, elle quand elle était jeune, nage autour d'elle. Elle la suit du regard, émue */
      { duree: 11, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1.2, 9.9, 11, G), w = 2.1 + (G - 2) * 1.62, fin = lisse(8.1, 9.2, G);
        a.prof = 0.85 * la; a.y = 0.03 * Math.sin(G * 1.2) * la; a.ouvre = 0.5 * la; a.pk = 3;
        if (o.fois("naît", G, 1.9)) o.vu.p = o.objet(souvenir(o.K, 1), o.point(0.6, 0.45), 0.34, 7.6);
        if (o.vu.p) {
          const q = o.vu.p, c = o.point(0, 0.08), n = o.point(0.86, 0.1), nais = lisse(1.9, 2.8, G), p = q.sp.position, x0 = p.x;
          p.set(c.x + 1.12 * Math.cos(w), c.y + 0.2 + 0.52 * Math.sin(w), c.z + 0.1 - 0.75 * Math.sin(w)) /* elle passe devant, puis derrière */.lerp(o.point(0.6, 0.45), 1 - nais).lerp(n, fin);
          if (Math.abs(p.x - x0) > 0.0004) q.sp.material.map = souvenir(o.K, p.x > x0 ? 1 : -1);
          q.sp.material.rotation = 0.16 * Math.sin(G * 6); q.s = 0.62 * (1 - 0.6 * fin);
          if (G < 9.2 && o.rythme("t", 0.09)) o.etoile(p.clone(), 0.16 + Math.random() * 0.12, 1.5, "#ffc23d");
          const r = c.sub(p); a.reg = [o.borne(-r.x * o.sens * 0.9, -0.9, 0.9), o.borne(-r.y * 1.6, -0.8, 0.8)]; a.pt = 0.12 * o.borne(-r.y, -1, 1) * la; a.ry = 0.14 * o.sens * o.borne(r.x * o.sens, -1, 1) * la;
        }
        if (o.fois("rejoint", G, 9.2)) { const p = o.point(0.86, 0.12); for (let i = 0; i < 12; i++) { const q = p.clone(); q.x += 0.2 * Math.cos(i * 0.524); q.y += 0.2 * Math.sin(i * 0.524); o.etoile(q, 0.16 + 0.1 * (i % 3), 1.6, i % 3 ? "#ffcf5a" : "#ff9f86"); } }
        o.lueur(-0.9 + 2 * lisse(9.1, 10.4, G), 0.45 * entre(9.1, 9.4, 10, 10.6, G));
        a.mine = G < 1.9 ? "content" : G < 6 ? "curieux" : "emu"; if (G > 0.5 && G < 1.8) a.paup = [-0.2, -0.24, 0, -0.3];
      } },
      /* la bulle à souhait : elle vient tout près, souffle une grosse bulle qui monte et éclate en étoiles */
      { duree: 7, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1.2, 6, 7, G), sou = entre(1.3, 1.7, 3, 3.4, G);
        a.face = 0.82 * la; a.z = 0.55 * la; a.pt = 0.2 * sou + 0.24 * entre(3.4, 4, 5, 5.8, G); a.src = sou + 0.6 * la; a.bou = 0.8 * sou; a.ouvre = 0.5 * la;
        a.mine = sou > 0.1 ? "souffle" : G > 5 ? "content" : G > 3.2 ? "curieux" : null; a.reg = G > 3 && G < 5.4 ? [0.25, 0.8] : [0.2, 0];
        if (G > 1.5 && G < 2.9 && o.rythme("b", 0.22)) o.bulle(o.point(0.78, 0), 0.05 + Math.random() * 0.05, 1.6, 0.5);
        if (o.fois("grosse", G, 2.9)) (o.vu.p = o.point(0.84, 0.02)), o.bulle(o.vu.p, 0.52, 2.3, 0.4);
        if (o.fois("pouf", G, 5.1)) { const p = o.vu.p.clone(); p.y += 0.52; for (let i = 0; i < 14; i++) { const q = p.clone(), w = i * 0.449; q.x += 0.22 * Math.cos(w); q.y += 0.22 * Math.sin(w); o.etoile(q, 0.26 + 0.16 * (i % 3), 1.5 + 0.2 * (i % 4), i % 3 ? "#ffcf5a" : "#ff9f86"); } o.K.onde(o.f, [0.8, 0.5, 0], 1); }
      } },
    ],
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
    ecailles: [42, 116, 27, 75, "#dc8a70", "#ffffff", 5.4], iris: "#95613c", cil: "#734036", oeil: [123, 47], paupiere: "#f59468", oeilT: 0.93, nez: [143.4, 55.2], bouche: [143.4, 55.4, 11.5], levre: "#a8503e", joue: [125.5, 62.5],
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
    dessus(g) { ouie(g, "M113.5 35Q104.5 52 115.5 67.5", "#c98a72", "#fffaf0"); g.fillStyle = "#f5b741"; [[54, 57, 1.6], [66, 60, 2], [85, 63, 1.9], [96, 57, 1.5]].forEach((q) => etoile(g, ...q)); joue(g, 125.5, 62.5, "255,116,108", 6); },
    poils: { sourcil: [122.5, 37.6], coin: [132.6, 58.6], barbe: [[0.01, 0.025, -0.03], [0.022, -0.02, 0.015], [0, -0.115, 0.045], [-0.07, -0.2, 0.065], [-0.155, -0.23, 0.07]] },
    nageoires: [
      { nom: "caud", pied: [[41, 44.2], [41, 53.2]], rayons: [[0, 126, 62, 0.16], [0.18, 142, 57, 0.1], [0.4, 166, 46, 0.03], [0.5, 180, 43, 0], [0.6, 194, 46, -0.03], [0.82, 218, 58, -0.1], [1, 236, 66, -0.16]], n: 20, lobes: 8, creux: 0.1, pointe: 1, breche: [0.735, 0.022, 0.13], vie: [0.38, 2.1, 0.6, 1, 0.12], souple: 0.05, nu: 27, nv: 12 },
      { nom: "dos", dos: [113, 67], rayons: [[0, 108, 15, 0.1], [0.08, 112, 27, 0.12], [0.24, 120, 39, 0.16], [0.55, 137, 43, 0.12], [0.85, 156, 45, 0.06], [1, 170, 47, 0]], n: 18, lobes: 7, creux: 0.07, pointe: 1, vie: [0.17, 1.5, -3.4, 1.5, 0.07], nu: 27, nv: 9 },
      { nom: "anale", bas: [75, 61], rayons: [[0, 262, 20, -0.05], [0.25, 250, 31, -0.1], [0.7, 236, 41, -0.1], [1, 222, 42, 0]], n: 8, lobes: 3, creux: 0.1, pointe: 1, vie: [0.2, 1.6, -1.6, 1.4, 0.08, 2] },
      { nom: "ventre", paire: 1, pied: [[97, 70], [90.5, 70.2]], z: 0.07, rayons: [[0, 256, 18, -0.05], [0.3, 246, 28, -0.12], [0.75, 230, 32, -0.12], [1, 215, 27, 0]], n: 8, lobes: 3, creux: 0.08, pointe: 1, ecart: 0.3, mini: 0.08, decale: 1.6, vie: [0.14, 1.5, -1, 1.3, 0.06, 1] },
      { nom: "pect", paire: 1, bombe: 1.8, pied: [[108.6, 56.5], [107, 63]], rayons: [[0, 184, 30, -0.1], [0.25, 197, 39, -0.14], [0.6, 215, 38, -0.12], [1, 240, 25, 0]], n: 11, lobes: 4, creux: 0.08, pointe: 1, plein: 2, ecart: 0.66, vie: [0.36, 1.25, -0.9, 1, 0.06], nu: 17, nv: 10 },
    ] };

  /* ---------- COMBATTANT (Betta splendens, forme demi-lune) : corps en fuseau, bouche tournée vers le haut, dorsale reculée,
     longue anale jusqu'à la queue, caudale en demi-cercle, fines ventrales ---------- */
  const combattant = { id: "combattant", age: "adulte", S: 0.0128, c: [86, 47], ame: FIER, taille: [0.72, 0.8], lueur: "#bfeaff",
    gestes: [
      /* la grande parade : vexé, puis il déploie toutes ses voiles et tourne lentement sur lui-même, la lumière court dessus */
      { duree: 8.4, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1, 7.4, 8.4, G), voile = entre(1.4, 2.2, 7, 8, G);
        a.prof = 0.9 * la; a.z = 0.35 * la; a.ouvre = 2.3 * voile; a.pt = 0.12 * voile + 0.05 * voile * Math.sin(G * 2); a.y = 0.1 * voile;
        const q = lisse(2.2, 6.2, G); a.ry = q > 0 && q < 1 ? -o.sens * PI * 2 * q : 0;
        o.lueur(-0.85 + 2.5 * ((G * 0.62) % 1), 0.42 * entre(1.7, 2.3, 6.4, 7.2, G));
        if (G > 1.6 && G < 6.8 && o.rythme("s", 0.13)) o.trace(o.point(-0.35 - Math.random() * 0.75, (Math.random() - 0.5) * 1.2), Math.random() < 0.5 ? "#62b4f2" : "#b28cf0", 0.13, 1.4);
        a.mine = G < 1.5 ? "boudeur" : "content"; a.paup = G < 1.5 ? null : G > 6.2 ? [-0.2, -0.24, 0, 0.8] : [0.5, -0.8, 0.1, 0.2];
      } },
      /* le nid de bulles : comme les vrais combattants, il souffle un petit radeau de bulles au-dessus de lui, puis l'admire */
      { duree: 7.6, fais(a, G, o) {
        const { entre } = o, la = entre(0.1, 1, 6.6, 7.6, G), sou = entre(0.8, 1.2, 4, 4.5, G), n = Math.floor((G - 1) / 0.17);
        a.prof = la; a.pt = 0.55 * sou + 0.3 * entre(4.4, 4.9, 6, 6.8, G); a.y = 0.08 * la; a.ouvre = 0.8 * entre(4.4, 5, 6.4, 7.2, G); a.reg = [0.3, 0.7];
        a.x = o.sens * 0.12 * Math.sin(G * 1.5) * sou; a.bou = sou * (0.5 + 0.5 * Math.sin(G * 18)); a.mine = sou > 0.1 ? "souffle" : G > 4.4 ? "content" : null;
        if (n >= 0 && n < 18 && n !== o.vu.n) {
          o.vu.n = n; const c = o.vu.c || (o.vu.c = o.point(0.55, 0.6)), k = n % 7, l = Math.floor(n / 7), p = c.clone(); p.x += (k - 3 + 0.5 * (l % 2)) * 0.135; p.y += 0.115 * l + 0.012 * Math.sin(n * 5); p.z += 0.1;
          o.bulle(o.point(0.7, 0.04), 0.07, 0.5, 0.9); o.bulle(p, 0.16 + 0.035 * (n % 3), 6.9 - G * 0.8, 0.012);
        }
      } },
    ],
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
    ecailles: [44, 128, 28, 66, "#24398f", "#c9e2ff", 4.7], cil: "#1a2450", iris: "#9a6a3c", oeil: [125.5, 42.6], paupiere: "#4779d2", oeilT: 0.86, nez: [140, 43.6], bouche: [140.3, 44.4, 6.2], levre: "#1c2558", joue: [122.5, 53.6, 6],
    dessus(g) { ouie(g, "M115.5 33.5Q108.5 46 116.5 59.5", "#1f3384", "#a8ccff"); flou(g, [40, 30, 90, 24], 1.6, (q) => trait(q, "M50 45Q86 39 112 43", "#8fd4ff", 3.4, 0.5)); g.fillStyle = "#f6cd6a"; [[60, 49, 1.3], [76, 52, 1.6], [90, 44, 1.3], [103, 54, 1.2]].forEach((q) => etoile(g, ...q)); joue(g, 122.5, 53.6, "240,140,200", 5.4, 0.26); },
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
  const clown = { id: "clown", age: "jeune adulte", S: 0.0138, c: [86, 50], ame: VIF, taille: [0.57, 0.63], ombre: [1.5, 0.8], lueur: "#fff0c0",
    gestes: [
      /* le jongleur : trois balles qui rebondissent chacune leur tour sur son front (il les pousse d'un coup de tête), tout fier…
         jusqu'à ce qu'il en reçoive une sur la tête. u entier = la balle touche le front, à l'endroit où il est à cet instant. */
      { duree: 9.4, fais(a, G, o) {
        const { entre } = o, TJ = 5.7 / 3.5, R = 0.082, la = entre(0.1, 0.9, 8.4, 9.4, G), jeu = entre(0.7, 1.2, 6.3, 6.5, G), rire = entre(7.5, 7.8, 8.7, 9.2, G),
          ph = (3 * (G - 0.7)) / TJ, coup = jeu * Math.max(0, Math.cos(PI * 2 * ph)) ** 3, front = o.point(0.6, 0.2);
        front.y += R; front.z += 0.1;
        a.face = 0.62 * la; a.z = 0.3 * la; a.pk = 12;
        /* le milieu du jeu suit la tête sans ses petits coups ; près du front, la balle suit la tête exactement */
        const c = o.vu.c || (o.vu.c = front.clone()); c.lerp(front, 1 - Math.exp(-o.dt * 4));
        if (o.fois("balles", G, 0.7)) o.vu.b = [0, 1, 2].map((i) => o.objet(balle(o.K, i), front, 0.17, 8.6));
        if (o.vu.b) o.vu.b.forEach((q, i) => {
          const u = (G - 0.7) / TJ + i / 3, k = Math.floor(u), f = u - k, d = (k + i) % 2 ? 1 : -1, v = 4 * f * (1 - f), p = q.sp.position;
          q.sp.material.rotation = G * (1.6 + 0.5 * i);
          if (G < 6.4) return void p.set(front.x + (c.x - front.x) * v + d * 0.2 * Math.sin(PI * f), front.y + (c.y - front.y) * v + 0.72 * v * Math.min(1, 0.3 + (G - 0.7) * 1.2), front.z);
          /* la rouge, tout en haut, lui retombe sur la tête et rebondit devant lui ; les deux autres filent, une devant, une derrière */
          const h = G - 6.4, s0 = o.vu["p" + i] || (o.vu["p" + i] = p.clone());
          if (!i) { const m = Math.min(1, h / 0.7), t = o.point(0.45, 0.31), b = Math.max(0, h - 0.7); t.y += R; if (b > 0 && !o.vu.t) o.vu.t = t.clone(); const z = o.vu.t || t; p.set(s0.x + (z.x - s0.x) * m + 0.55 * b * o.sens, s0.y + (z.y - s0.y) * m * m + 0.8 * b - 1.3 * b * b, s0.z); }
          else p.set(s0.x + (i === 1 ? 0.5 : -1.15) * o.sens * h, s0.y + (i === 1 ? 0.25 : 0.95) * h - 0.6 * h * h, s0.z);
        });
        a.pt = 0.2 * jeu + 0.1 * coup - 0.3 * entre(7.05, 7.15, 7.3, 7.7, G); a.y = -0.08 * la + 0.05 * coup; a.rl = 0.06 * jeu * Math.sin(PI * ph);
        a.y += 0.05 * rire * Math.abs(Math.sin(G * 6)); a.rl += 0.1 * rire * Math.sin(G * 9); a.ouvre = 0.5 * jeu + 0.8 * rire;
        a.reg = [0.45 + 0.15 * Math.sin(PI * ph), 0.8]; if (G > 7.1) a.reg = [0.1, 0.05];
        a.mine = G < 0.7 ? "curieux" : G < 6.4 ? "content" : G < 7.6 ? "surpris" : "rieur"; a.src = 0.4;
        if (o.fois("toc", G, 7.1)) (o.f.wig = 0.7), o.K.burst(o.point(0.45, 0.36), 5), o.K.emote(o.f, "star");
      } },
      /* le nez rouge : un nez de clown lui pousse, il louche dessus, le fait couiner deux fois ; le nez gonfle comme un ballon, le soulève… et éclate */
      { duree: 9.2, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 0.9, 8.2, 9.2, G), p1 = entre(2, 2.1, 2.2, 2.45, G), p2 = entre(2.8, 2.9, 3, 3.25, G), gon = lisse(3.7, 5.9, G), vole = lisse(4.2, 5.9, G) * (1 - lisse(6.15, 7.1, G)), rire = entre(7, 7.3, 8.4, 9, G);
        a.face = 0.66 * la; a.z = 0.45 * la; a.pk = 12;
        a.y = 0.5 * Math.min(1, Math.max(0.4, o.haut)) * vole + 0.05 * rire * Math.abs(Math.sin(G * 6)); a.pt = 0.55 * vole; a.rl = 0.1 * vole * Math.sin(G * 3) + 0.1 * rire * Math.sin(G * 9) + 0.14 * p1 - 0.14 * p2;
        if (vole > 0.05 && G < 6.1) o.f.wig = Math.max(o.f.wig, 0.5); /* il pédale dans le vide */
        if (o.fois("nez", G, 0.8)) (o.vu.q = o.objet(balle(o.K, 3), o.point(0.74, 0), 0.05, 8)), son("bulles", { v: 0.6, h: 1.2 });
        if (o.vu.q && G < 6.1) {
          const q = o.vu.q, t = G - 0.8, saut = 1 + 0.5 * Math.exp(-t * 5) * Math.sin(t * 16), R = 0.24 * lisse(0, 0.2, t) * saut * (1 - 0.35 * (p1 + p2)) + 0.5 * gon + 0.015 * gon * Math.sin(G * 30);
          q.s = R; q.t = Math.max(q.t, 0.6); const n = o.point(0.7 + R * 0.38, 0.01); n.z += 0.14 * (o.f.sc || 1); q.sp.position.copy(n); q.sp.material.rotation = 0;
        }
        if (o.fois("p1", G, 2.05) || o.fois("p2", G, 2.85)) o.K.emote(o.f, "note"), son("couine", { h: o.vu.p2 ? 1.16 : 1 });
        if (o.fois("clac", G, 6.1)) { const p = o.vu.q ? o.vu.q.sp.position.clone() : o.point(0.9, 0); if (o.vu.q) (o.vu.q.L = 0.01); for (let i = 0; i < 12; i++) { const c = p.clone(); c.x += 0.2 * Math.cos(i * 0.524); c.y += 0.2 * Math.sin(i * 0.524); o.trace(c, i % 2 ? "#ee4b4b" : "#ffb0a4", 0.13, 0.9, { vy: 0.12 * Math.sin(i * 0.524) }); } o.K.burst(p, 8); son("pop", { v: 1.2, h: 0.8 }); }
        a.reg = G < 6.1 ? [0.95, -0.12] : [0.1, 0.05]; /* il louche sur son nez */
        a.ouvre = 0.9 * vole + 0.7 * rire; a.src = 0.5 * la;
        a.mine = G < 0.8 ? "curieux" : G < 1.7 ? "surpris" : G < 3.6 ? "rieur" : G < 7 ? "surpris" : "rieur"; if (G > 1.7 && G < 3.6) a.paup = [0.86, -0.88, 0, 0.1];
      } },
    ],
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
    ecailles: [44, 124, 22, 78, "#d8643a", "#ffe2bc", 5.2], cil: "#54343a", iris: "#95613c", oeil: [122, 43.6], paupiere: "#f58d4e", oeilT: 1, nez: [138, 52], bouche: [138.2, 51.6, 9], rond: 2.9, levre: "#8a3a30", joue: [121.5, 57.6],
    dessus(g, O) {
      ouie(g, "M110 30Q103 50 111 70", "#c4502c", "#ffd9ac");
      bande(g, O, "M42 26C45.5 40 45.5 60 42 74L50.5 74C54 60 54 40 50.5 26Z");
      bande(g, O, "M70 10C72.5 28 69 40 73.5 49C69 59 72 72 70 90L83 90C85 74 87.5 63 93 50C88 37 85 27 83 10Z");
      bande(g, O, "M99 10C105 27 100.5 41 101.5 51C101.5 62 105.5 73 102.5 90L111 90C115 73 110 62 110 51C110 40 115 27 109 10Z");
      g.fillStyle = "#f8c65a"; [[61, 45, 1.3], [62.5, 57, 1.1], [95.5, 40, 1.2], [96, 61, 1.1]].forEach((q) => etoile(g, ...q));
      joue(g, 121.5, 57.6, "244,92,92", 6.2, 0.26);
    },
    nageoires: [
      { nom: "caud", volume: [0.2, 2], pied: [[42.5, 42.2], [42.5, 57.8]], rayons: [[0, 154, 27, 0.08], [0.2, 163, 34, 0.05], [0.5, 180, 36.5, 0], [0.8, 197, 34, -0.05], [1, 206, 27, -0.08]], n: 14, lobes: 14, creux: 0.012, coin: 0.22, vie: [0.24, 1.3, 0.3, 1, 0.05], nu: 19, nv: 9 },
      { nom: "dos", dos: [112, 50], rayons: [[0, 118, 7, 0.1], [0.07, 118, 12.5, 0.1], [0.28, 118, 15, 0.08], [0.5, 124, 12, 0.05], [0.58, 128, 13, 0.05], [0.74, 137, 21, 0.08], [0.9, 152, 21, 0.05], [1, 168, 14, 0]], n: 22, lobes: 22, creux: 0.022, vie: [0.11, 1.1, -4.4, 1.5, 0.05], nu: 32, nv: 7, traine: 0.6, souple: 0.02 },
      { nom: "anale", bas: [77, 50.5], rayons: [[0, 262, 8, 0], [0.12, 258, 15, -0.05], [0.45, 243, 22, -0.08], [0.8, 220, 21, -0.05], [1, 200, 14, 0]], n: 13, lobes: 13, creux: 0.018, vie: [0.13, 1.1, -2.4, 1.5, 0.05, 2], traine: 0.6, souple: 0.02 },
      { nom: "ventre", paire: 1, pied: [[106, 74.4], [99, 75.6]], z: 0.055, rayons: [[0, 262, 19, -0.03], [0.35, 250, 25, -0.06], [0.75, 234, 24, -0.05], [1, 220, 17, 0]], n: 7, lobes: 7, creux: 0.015, coin: 0.2, ecart: 0.24, decale: 1.4, vie: [0.13, 1.2, -0.8, 1.3, 0.04] },
      { nom: "pect", paire: 1, bombe: 2.6, pied: [[97.6, 48.5], [96.4, 60]], rayons: [[0, 148, 21, 0], [0.25, 166, 27, 0], [0.55, 188, 29, 0], [0.82, 210, 26, 0], [1, 226, 19, 0]], n: 14, lobes: 14, creux: 0.012, coin: 0.2, ecart: 0.78, vie: [0.6, 1.15, -1.2, 1, 0.05], nu: 17, nv: 9 },
    ] };

  /* ---------- RAIE AURORE : silhouette de raie manta, dessinée vue de dessus ---------- */
  const AURORE = ["#5fe8b8", "#ff9ed0", "#7ff0d0", "#ffa8dc"];
  /* le bord d'or s'affine sur la tête, où la peau plonge */
  const O2 = (g, E) => { const a = new Path2D(), b = new Path2D(); a.rect(-60, -100, 84, 200); b.rect(24, -100, 60, 200); return [a, b]; };
  const raie = { id: "raie", age: "adulte", raie: 1, S: 0.0118, c: [-4, 0], ame: SEREIN, taille: [0.76, 0.84], ombre: [2.1, 1.5], lueur: "#8cffe0",
    gestes: [
      /* la grande boucle : les raies manta font de vraies culbutes dans l'eau ; la sienne laisse deux rubans d'aurore au bout des ailes */
      { duree: 7.6, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1, 6.6, 7.6, G);
        a.prof = la; a.x = -o.sens * 0.25 * entre(0.1, 0.9, 1, 2, G); a.ouvre = 1.1 * la;
        boucle(a, lisse(1, 5.6, G), 0.55, o);
        if (G > 1 && G < 6.2 && o.rythme("r", 0.036)) [-1, 1].forEach((d) => o.trace(o.point(-0.3, d * 0.96), d > 0 ? "#35dba6" : "#f277c8", 0.27, 1.9, { vy: 0 }));
        o.lueur(1.15 * ((G * 0.5) % 1), 0.5 * entre(1, 1.6, 5.4, 6.2, G));
        a.mine = G < 0.8 ? "surpris" : "content"; a.paup = G > 5.6 ? [-0.2, -0.24, 0, 0.8] : null;
      } },
      /* l'aurore : elle vient tout près, ouvre grand ses ailes, et des vagues de lumière partent de son cœur jusqu'au bout des ailes */
      { duree: 7.8, fais(a, G, o) {
        const { entre, lisse } = o, la = entre(0.1, 1.4, 6.6, 7.8, G), q = (G - 1.4) / 1.25, k = Math.floor(q);
        a.prof = 0.6 * la; a.z = 0.7 * la; a.y = 0.12 * la; a.ouvre = 1.5 * la; a.rl = -0.2 * la + 0.08 * la * Math.sin(G * 1.5);
        if (q > 0 && q < 4) { o.lueur(1.2 * (q % 1), 0.5 * (1 - 0.5 * (q % 1))); if (k !== o.vu.k && q % 1 > 0.7) { o.vu.k = k; for (let i = 0; i < 9; i++) [-1, 1].forEach((d) => o.trace(o.point(-0.45 + i * 0.09, d * (0.55 + Math.random() * 0.45)), i % 2 ? "#43dcb4" : "#c583f2", 0.24, 1.7, { vy: 0.12 })); } }
        a.mine = G < 1 ? "surpris" : "content"; a.paup = G > 1.8 && G < 6 ? [-0.2, -0.24, 0, 0.8] : null;
      } },
    ],
    /* repos : grand vol plané, ailes ouvertes ; repas fini : elle s'enfouit dans le sable puis ressort en se secouant */
    vivre(K, f) {
      let plane = 0, enf = 0, ed = 8, ep = 0, ez = 0;
      f.ancH = 0.6;
      f.repasFin = () => (K.emote(f, "heart"), (ez = Math.max(-5.2, Math.min(-3.8, f.pos.z - 3.2))), (ed = Math.max(8, 1.9 * Math.hypot(f.pos.z - ez, f.pos.y - K.B.sy))), (enf = f.pause = ed), (ep = 0)); /* plus c'est loin, plus elle prend son temps */
      f.vToc = (q, v) => { v.dz = 0.1 * K.bump(q, 0.2, 0.7); if (!v.o1 && q > 0.45) (v.o1 = 1), K.onde(f, [0, 0.08, 0], 1.5, "rgba(140,255,230,.9)"); };
      return {
        avant(dt) { if (K.sigPret(f, dt, 16, 26)) plane = 5; },
        geste(a, dt) {
          if (plane > 0) { plane = Math.max(0, plane - dt); const q = K.bump(1 - plane / 5, 0, 1); a.ouvre += q; a.rl += 0.2 * q * Math.sin(plane * 1.6); a.y += 0.12 * q; }
          if (enf > 0) {
            enf = Math.max(0, enf - dt);
            if (f.vis && enf > 0.34 * ed) enf = ed * Math.min(1 - enf / ed, 0.34); /* on l'appelle : elle remonte tout de suite, de là où elle est */
            f.direct = enf > 0 ? 0 : 1; /* sous le sable : elle finit d'abord */
            const q = 1 - enf / ed, h = lisse(0, 1, Math.min(1, q / 0.34, Math.max(0, (1 - q) / 0.34))), s = f.sc || 1, p = (y) => new K.V3(f.pos.x, K.B.sy + y, ez);
            a.y += ((K.B.sy + 0.08 - f.pos.y) * h) / s; a.z += ((ez - f.pos.z) * h) / s;
            if (q > 0.36 && ep < 1) (ep = 1), K.poussiere(p(0.1), 10);
            if (q > 0.55 && q < 0.7) a.rl += 0.12 * Math.sin(q * 200) * K.bump(q, 0.55, 0.7);
            if (q > 0.6 && ep < 2) (ep = 2), K.poussiere(p(0.12), 6);
          }
        },
      };
    }, envergure: 88, peau: [-42, -92, 92, 184], profil: [[-36, -2, 2, 0.4], [40, -20, 20, 0.4]],
    disque: [[0, 43, -37], [0.07, 42.4, -36], [0.14, 39.5, -33], [0.22, 33, -29.5], [0.34, 25.5, -26], [0.5, 15.5, -23.5], [0.66, 3, -23.5], [0.82, -12.5, -26], [0.93, -23, -29.5], [1, -31.5, -36]],
    fond: (g, { deg }) => { const c = ["#c596ea", "#a184ea", "#6f8fee", "#4db4ea", "#46cbd6", "#74e4d8"], p = [0, 0.1, 0.22, 0.34, 0.43, 0.5]; return deg(g, [0, -90, 0, 90], [...p.map((q, i) => [q, c[i]]), ...p.slice(0, 5).map((q, i) => [1 - q, c[i]]).reverse()]); },
    pigments: ["rgba(150,150,240,1)", "rgba(110,236,200,1)", "rgba(70,170,230,1)", "rgba(246,186,222,1)"], pres: ["rgba(60,206,206,1)", "rgba(120,238,206,1)"], loin: ["rgba(188,140,236,1)", "rgba(246,170,214,1)", "rgba(110,160,244,1)", "rgba(150,236,214,1)"],
    voile: [[78, 206, 214], [84, 178, 232], [122, 142, 236], [178, 138, 234], [214, 160, 232]], rayon: "#eafcff", rayonA: 0.45, sec: "#5a62c8", plein: 1, pli: [70, 120, 220],
    cil: "#25477a", iris: "#7a5a44", oeil: [31, 14.5], paupiere: "#62dcdf", oeilT: 0.8, nez: [43, 0], bouche: [39.6, 0, 7.4], rond: 2.5, levre: "#2b5a86", joue: [37, 13, 6],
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
      [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) trait(g, `M${15 - i * 5} ${s * (15.5 + i)}q-2 ${s * 2.4} -1 ${s * 5}`, "#2f8fb4", 0.8, 0.45); joue(g, 37, s * 13, "255,150,196", 4.6, 0.32); });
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
