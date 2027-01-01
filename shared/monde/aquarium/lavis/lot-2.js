/* POISSONS AU LAVIS, lot 2, les grandes voiles : combattant lilas (betta), betta couronne (bettagal), poisson-ange (ange), gourami perlé,
   poisson rouge, discus. Mode d'emploi : docs/poissons-lavis.md. Chacun a son âge (age) et sa façon de vivre (vivre : f.aime = où il aime être). */
{
  const { ANIMAL, AMES: { AMIE, FIER, VIF }, outils: { trait, plume, etoile, deg, rond, hasard, tache, flou, lisse, suit, joue, ouie, PI } } = LAVIS;
  const son = (nom, q) => { window.SONEAU && SONEAU(nom, q); };
  /* petites images des gestes, peintes une fois, au premier besoin */
  const TX = {}, image = (K, nom, w, h, f) => TX[nom] || (TX[nom] = K.tex(w, h, f));
  const LIGNE = (K) => image(K, "ligne", 128, 128, (g) => { [[20, 0.2], [12, 0.45]].forEach(([l, a]) => trait(g, "M8 64H120", "#ffb938", l, a)); trait(g, "M8 64H120", "#fff3c4", 6); });
  const ASTRE = (K) => image(K, "astre", 96, 96, (g) => { g.fillStyle = rond(g, 48, 48, 2, 46, [[0, "rgba(255,246,205,.95)"], [0.28, "rgba(255,214,120,.5)"], [1, "rgba(255,206,110,0)"]]); g.fillRect(0, 0, 96, 96); g.fillStyle = "#fffdf0"; etoile(g, 48, 48, 30); });
  const lieu = (o, x, y, z = 0) => o.point(x, y, z);

  /* ---------- COMBATTANT LILAS (Betta splendens à voile) : jeune adulte, coquet. Queue longue d'un seul pan qui retombe ---------- */
  const COQUET = { ...FIER, sourire: 0.8, tour: 1.5, vit: [0.2, 0.26], vif: 0.8, oeilv: 4, repos: [0.56, -0.8, 0.14, 0.2], duree: 5.4,
    /* il prend la pose d'un côté, puis de l'autre, et fait un clin d'œil */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 0.9, 4.5, 5.4, G), p1 = entre(0.5, 1, 1.9, 2.4, G), p2 = entre(2.3, 2.8, 3.9, 4.5, G); a.face = 0.6 * la; a.z = 0.3 * la; a.rl = 0.2 * p1 - 0.2 * p2; a.pt = 0.14 * p1 + 0.1 * p2; a.ouvre = 1.3 * p1 + 1.5 * p2; a.mine = "content"; a.pk = 10; a.paup = G > 3.1 && G < 3.5 ? [-0.2, -0.24, 0, 0.8] : [0.6, -0.8, 0.12, 0.3]; if (G > 3.5 && !f.dit) (f.dit = 1), K.emote(f, "heart"); } };
  /* son reflet : les mêmes pièces, retournées de l'autre côté de la vitre (plan vertical x = m), pâles et bleutées */
  const reflet = (o) => {
    const { f, K } = o, { T } = K, R = new T.Matrix4(), M = f.corps.map((q) => {
      const m = q.material.clone(); m.onBeforeCompile = q.material.onBeforeCompile; m.customProgramCacheKey = q.material.customProgramCacheKey;
      m.transparent = !0; m.opacity = 0; m.color.lerp(new T.Color(0.62, 0.9, 1.05), 0.34);
      const e = new T.Mesh(q.geometry, m); e.matrixAutoUpdate = !1; e.frustumCulled = !1; e.userData.ondule = 1; f.g.parent.add(e); return [e, q];
    });
    o.fini(() => M.forEach(([e]) => (e.parent && e.parent.remove(e), e.material.dispose())));
    return (m, al) => { f.g.updateMatrixWorld(!0); R.makeTranslation(2 * m, 0, 0).multiply(new T.Matrix4().makeScale(-1, 1, 1)); M.forEach(([e, q]) => { e.geometry = q.geometry; e.visible = al > 0.01; e.material.opacity = al; e.matrix.multiplyMatrices(R, q.matrixWorld); e.matrixWorldNeedsUpdate = !0; }); };
  };
  const VITRE = (K) => image(K, "vitre", 128, 256, (g) => { g.fillStyle = deg(g, [34, 0, 94, 0], [[0, "rgba(220,246,255,0)"], [0.42, "rgba(220,246,255,.34)"], [0.5, "rgba(255,255,255,.95)"], [0.58, "rgba(220,246,255,.34)"], [1, "rgba(220,246,255,0)"]]); g.fillRect(0, 0, 128, 256); g.globalCompositeOperation = "destination-in"; g.fillStyle = deg(g, [0, 0, 0, 256], [[0, "rgba(0,0,0,0)"], [0.25, "#000"], [0.75, "#000"], [1, "rgba(0,0,0,0)"]]); g.fillRect(0, 0, 128, 256); });
  const betta = { id: "betta", age: "jeune adulte", S: 0.0128, c: [86, 47], ame: COQUET, taille: [0.7, 0.77], lueur: "#ffd0f4",
    gestes: [
      /* le rival dans la vitre : il aperçoit un autre betta, se gonfle, l'autre aussi ; il fonce, se cogne le nez… c'était lui ! Il en profite pour se faire beau */
      { duree: 10, place: 2.1, fais(a, G, o) {
        const { entre, lisse, f } = o, s = f.sc || 1, la = entre(0.1, 0.9, 9, 10, G), gon = entre(2.3, 3, 4.5, 4.9, G), fonce = entre(4.6, 5, 5.05, 5.6, G), beau = entre(6.8, 7.4, 8.7, 9.3, G), dx = (o.vu.dx = o.vu.dx === undefined ? o.cadrer(2.1) : o.vu.dx);
        a.prof = la; a.x = o.sens * (dx * la + 0.2 * fonce); a.pk = 12;
        a.ouvre = 2.3 * gon + 1.5 * beau; a.rl = 0.05 * gon * Math.sin(G * 15); a.pt = 0.1 * gon - 0.12 * entre(5.05, 5.2, 5.6, 6, G) + 0.16 * beau * Math.sin((G - 6.8) * 2.6);
        a.mine = G < 1 ? "curieux" : G < 2.3 ? "surpris" : G < 5 ? "boudeur" : G < 6 ? "surpris" : G < 7.3 ? "rieur" : "content"; a.reg = [0.75, 0.05];
        if (G > 7.9 && G < 8.35) a.paup = [-0.2, -0.24, 0, 0.8];
        const m = (o.vu.m = o.vu.m || { x: f.pos.x + o.sens * (dx + 0.98) * s }), al = 0.62 * entre(0.9, 1.5, 8.7, 9.4, G);
        if (o.fois("vitre", G, 0.5)) o.degager(1.9), (o.vu.r = reflet(o)), (o.vu.v = o.objet(VITRE(o.K), lieu(o, 0.9, 0), 2.3 * s, 9));
        if (o.vu.r) { o.vu.r(m.x, al); const v = o.vu.v; v.sp.position.set(m.x, f.g.position.y, f.g.position.z + 0.02); v.o = (0.3 + 0.7 * entre(5, 5.05, 5.1, 5.8, G)) * Math.min(1, al * 2); }
        if (o.fois("toc", G, 5.02)) { o.K.onde(f, [0.72, 0.03, 0], 1.2); son("toc"); for (let i = 0; i < 5; i++) o.etoile(lieu(o, 0.72, 0.2 + 0.05 * i), 0.18, 0.9); }
        o.lueur(-0.8 + 2.2 * ((G * 0.6) % 1), 0.3 * beau);
        if (o.fois("coeur", G, 7.5)) o.K.emote(f, "heart");
      } },
      /* le cerceau, un numéro de dauphin, NAGÉ et non posé (« plus naturel et moins robotisé », 31 déc. 2026) : il suit un grand huit couché vu du dessus
         (aucun angle, chaque demi-tour s'enroule vers le fond) et son allure est simulée : il pousse de la queue, file, puis se laisse glisser.
         phi = où il en est sur le huit : PI/2 un bout, PI le cerceau, 3 PI/2 l'autre bout, 2 PI le cerceau encore. u va dans le sens où il regardait. */
      { duree: 20, fais(a, G, o) {
        const { entre, lisse, borne, f, K, dt } = o, { T } = K, s = f.sc || 1, R = 1.16, d = o.sens;
        if (!o.vu.C) {
          const fiche = f.pos.lengthSq() < 1e-6, B = K.B, H = fiche ? 0.66 : 1, m0 = fiche ? null : AQ3.monde(innerWidth / 2, innerHeight / 2, 0), m1 = m0 && AQ3.monde(innerWidth, innerHeight / 2, 0), cx = m0 ? m0.x : 0;
          const L = m1 ? borne((m1.x - m0.x - 0.6) / s, 1.3, 2.5) : 1.3, W = Math.min(1.65, L * 0.95), bas = fiche ? 0 : K.plancher(f, 0) + 0.06, yb = fiche ? -0.5 : borne(f.pos.y - 0.2, bas, Math.max(bas, B.y1 + 0.2 - (H + 0.35) * s)), h = (yb - f.pos.y) / s, z0 = -f.pos.z / s, u0 = (d * (f.pos.x - cx)) / s;
          const lieuDe = (p) => {
            const S = Math.sin(p), u = L * S, z = 0.3 * Math.sin(2 * p) * (1 + 1.25 * S * S), sort = p > PI / 2, x = borne(Math.abs(u) / W);
            /* hauteur : une bosse bien ronde sous le cerceau, un petit creux juste avant (il se ramasse), un peu plus bas aux deux bouts */
            const du = Math.cos(p) * u, avant = sort && du < 0 ? Math.exp(-(((Math.abs(u) - W - 0.02) / 0.34) ** 2)) : 0;
            return [u, h + (sort ? (H * (1 + Math.cos(PI * x))) / 2 : 0) - 0.14 * avant - 0.05 * S * S, z + z0];
          };
          const p0 = Math.asin(borne(u0 / L, -0.96, 0.96)), q = lieuDe(p0);
          o.vu.C = { fiche, H, L, W, h, z0, cx, u0, lieuDe, p: p0, v: 0.25, ec: [u0 - q[0], -q[1], -q[2]], th: 0, pt: 0, fin: 0, c1: 99, c2: 99, tb: 0 };
        }
        const C = o.vu.C, e = 1e-3, A = C.lieuDe(C.p), N = C.lieuDe(C.p + e), D = [0, 1, 2].map((i) => (N[i] - A[i]) / e), ds = Math.hypot(...D) || 1, u = A[0], au = Math.abs(u), vers = D[0] * u < 0 /* il se rapproche du cerceau */, tour = C.p > PI / 2, x = au / C.W;
        /* l'allure qu'il voudrait : flâne, ralentit dans le virage en visant le cerceau, sprinte, flotte au sommet, file en redescendant, se laisse glisser */
        const veut = C.fin ? 0.22 : !tour ? 1.35 - 0.45 * lisse(C.L - 0.7, C.L, u) : vers ? (x > 1.06 ? 1 : 2.5 - 0.75 * lisse(0.55, 0, x)) : x < 1 ? 1.75 + 0.45 * x : 1.05;
        const pousse = veut > C.v; C.v += (veut - C.v) * (1 - Math.exp(-dt * (pousse ? 2.6 : C.fin ? 1.5 : tour && !vers && x > 0.95 ? 2.4 : 1.15)));
        /* coups de queue : il avance par poussées, pas à vitesse constante */
        C.tb += dt * (3 + 4 * C.v); const v = C.v * (1 + 0.09 * Math.sin(C.tb)) * lisse(0, 0.7, G);
        C.p += (v * dt) / ds;
        if (C.c1 > 90 && C.p > PI) C.c1 = G; if (C.c2 > 90 && C.p > PI * 2) C.c2 = G;
        if (!C.fin && C.p > PI * 2 && u > C.W * 0.72) C.fin = G; /* dernier plongeon : il se laisse glisser jusqu'à sa nage de tous les jours */
        /* il quitte sa place en douceur pour rejoindre le huit */
        const ecart = 1 - lisse(0.1, 2.3, G), re = C.fiche && C.fin ? 1 - lisse(C.fin + 0.1, C.fin + 1.8, G) : 1, P = A.map((q, i) => (q + C.ec[i] * ecart - (i ? 0 : C.u0)) * re);
        a.x = d * P[0]; a.y = P[1]; a.z = P[2];
        /* cap et nez : la direction où il va vraiment ; le corps suit avec un rien de retard, la tête oscille à peine contre la queue */
        const M = o.vu.av || (o.vu.av = [...P]), V = P.map((q, i) => (q - M[i]) / Math.max(dt, 1e-3)); o.vu.av = [...P];
        const va = Math.hypot(...V);
        if (va > 0.12 && !(C.fin && C.fiche) && G > 0.15) {
          let th = Math.atan2(-V[2], V[0]); while (th - C.th > PI) th -= PI * 2; while (th - C.th < -PI) th += PI * 2;
          const t0 = C.th; C.th += (th - C.th) * (1 - Math.exp(-dt * 7)); C.pt += (Math.atan2(V[1], Math.hypot(V[0], V[2])) - C.pt) * (1 - Math.exp(-dt * 8)); C.rl = (C.rl || 0) + (borne(((C.th - t0) / Math.max(dt, 1e-3)) * 0.16, -0.34, 0.34) - (C.rl || 0)) * (1 - Math.exp(-dt * 5));
        } else if (C.fin && C.fiche) { const k = 1 - Math.exp(-dt * 2.5); C.th += (Math.round(C.th / (PI * 2)) * PI * 2 - C.th) * k; C.pt -= C.pt * k; C.rl = (C.rl || 0) * (1 - k); }
        a.prof = lisse(0, 0.7, G); a.ry = d * (C.th + 0.28 * (1 - (C.fin && C.fiche ? lisse(C.fin, C.fin + 1, G) : 0)) + 0.045 * Math.sin(C.tb) * Math.min(1, C.v)); a.pt = 0.9 * C.pt + 0.03 * Math.sin(C.tb * 0.5); a.rl = -d * (C.rl || 0);
        const pa = tour && !C.fin ? 1 - lisse(0.55, 1, x) : 0;
        /* la queue bat fort quand il pousse, presque plus quand il glisse */
        f.wig = pousse && C.v > 1.1 ? Math.max(f.wig, Math.min(1, 0.35 + 0.5 * (veut - C.v))) : f.wig * Math.exp(-dt * 2); a.pk = 9;
        a.ouvre = -1.2 * pa + (tour && x > 1 && !C.fin ? 0.5 : 0) + (C.fin ? 1.5 * lisse(C.fin, C.fin + 0.8, G) : 0); /* voiles serrées pour passer, rouvertes pour freiner */
        if (pa > 0.15 && o.rythme("tr", 0.07)) o.trace(lieu(o, -0.6, 0), Math.random() < 0.5 ? "#e7a2f2" : "#a98af0", 0.15, 0.9);
        ["a", "b"].forEach((n, i) => { const la = i ? C.p > PI * 1.5 : tour && C.p < PI * 1.5; if (la && vers && x < 0.92 && !o.vu["pl" + n]) (o.vu["pl" + n] = 1), [0, 1, 2, 3, 4, 5].forEach(() => o.bulle(lieu(o, -0.5 + 0.3 * (Math.random() - 0.5), 0.3 * (Math.random() - 0.5)), 0.05 + 0.06 * Math.random(), 1.1, 0.4)); });
        a.mine = G < 1 ? "curieux" : C.fin ? "rieur" : "content"; a.reg = !tour ? [0.5, 0.3] : vers ? [0.65, x > 0.8 ? 0.55 : 0.05] : [0.45, -0.1];
        if (!C.fin && o.rythme("place", 2.2)) o.degager(6, 2.2, 6);
        /* le cerceau n'apparaît qu'une fois la place libre ; deux moitiés : celle du fond se dessine avant le poisson, celle de devant après lui */
        if (!o.vu.a && (u > 1.3 || (tour && !C.fin))) {
          o.vu.ta = G; const q = (o.vu.a = new T.Group()); [[0.055, 0xffb52e, 0.4], [0.028, 0xffc53d, 1], [0.011, 0xfffbe6, 1]].forEach(([e, c, al], n) => [0, 1].forEach((av) => { const m = new T.MeshBasicMaterial({ color: c, transparent: !0, opacity: 0, depthWrite: !1, depthTest: !av, fog: !1 }); m.userData.al = al; const t = new T.Mesh(new T.TorusGeometry(R, e, 8, 40, PI), m); t.rotation.z = av ? PI / 2 : -PI / 2; t.renderOrder = (av ? 20 : -20) + n; q.add(t); }));
          q.position.set(C.cx, f.pos.y + (C.h + C.H - 0.04) * s, f.pos.z + C.z0 * s); q.rotation.y = PI / 2 - 0.3; f.g.parent.add(q);
          o.fini(() => (q.parent && q.parent.remove(q), q.children.forEach((e) => (e.geometry.dispose(), e.material.dispose()))));
        }
        const q = o.vu.a, tf = C.c2 + 0.8;
        if (q) { const n = lisse(o.vu.ta, o.vu.ta + 0.8, G), fin = lisse(tf, tf + 0.3, G), on = entre(C.c1 - 0.1, C.c1 + 0.1, C.c1 + 0.2, C.c1 + 0.8, G) + entre(C.c2 - 0.1, C.c2 + 0.1, C.c2 + 0.2, C.c2 + 0.8, G); q.scale.setScalar(s * n * (1 + 0.012 * Math.sin(G * 2.2) + 0.05 * on + 0.3 * fin)); q.children.forEach((e) => (e.material.opacity = e.material.userData.al * n * (1 - fin)));
          if (G < tf && o.rythme("e", 0.1)) { const w = Math.random() * 6.28, p = q.position.clone(); p.y += R * s * Math.sin(w); p.z -= 1.1 * s * Math.cos(w); p.x += 0.34 * s * Math.cos(w); o.trace(p, "#ffdf8a", 0.13, 0.9); }
          if (o.fois("pouf", G, tf)) for (let i = 0; i < 22; i++) { const w = i * 0.2856, p = q.position.clone(); p.y += R * s * Math.sin(w); p.x += 0.36 * s * Math.cos(w); o.etoile(p, 0.2 + 0.1 * (i % 3), 1.5, i % 3 ? "#ffcf5a" : "#f29be6"); } }
        if (o.fois("s1", G, C.c1) || o.fois("s2", G, C.c2)) son("file", { h: o.vu.s2 ? 1.14 : 1 });
        /* fini : il reste où il est et repart en nageant, sans marquer d'arrêt */
        if (C.fin && G > C.fin + 2) { if (!C.fiche) { o.poser(f.pos.x + a.x * s, f.pos.y + a.y * s, f.pos.z + a.z * s, d > 0 ? C.th : PI - C.th); a.x = a.y = a.z = 0; f.vel.set(d * V[0] * s, V[1] * s, V[2] * s); K.pickT(f); if ((f.tgt.x - f.pos.x) * d * V[0] < 0) f.tgt.x = f.pos.x + d * 0.3; } o.vu.stop = 1; }
      } },
    ],
    /* sa vie : toujours près de la vitre, là où on le voit. Repos : il se pavane, de profil, en nous regardant ; repas fini : une pose */
    vivre(K, f) {
      let pav = 0;
      f.aime = (t) => (t.z = 0.35 + 0.65 * Math.random());
      f.repasFin = () => ((pav = 3), (f.pause = 3), K.emote(f, "heart"));
      return {
        avant(dt) { if (K.sigPret(f, dt, 15, 25)) (pav = 5), (f.pause = 5); },
        geste(a, dt) { if (pav <= 0) return; pav = Math.max(0, pav - dt); const q = Math.min(1, pav, (5 - pav) * 0.8 + 0.2); a.face = Math.max(a.face, 0.45 * q); a.ouvre += 1.2 * q * (0.6 + 0.4 * Math.sin(pav * 2.5)); a.rl += 0.07 * q * Math.sin(pav * 2.5); a.reg = [0.2, 0.05]; if (q > 0.5 && !a.mine) a.mine = "content"; },
      };
    }, museau: 7, peau: [34, 22, 114, 50],
    profil: [[40, 41.4, 52.6, 0.34], [50, 39.4, 54.6, 0.42], [64, 35.8, 58.4, 0.52], [80, 32, 62, 0.6], [96, 29.8, 63.6, 0.66], [110, 30, 63, 0.7], [122, 32.6, 60, 0.74], [132, 36.6, 55, 0.78], [140.5, 39.2, 49.6, 0.84]],
    fond: (g, { deg }) => deg(g, [0, 27, 0, 65], [[0, "#6c4bc4"], [0.35, "#8d6ce0"], [0.7, "#b795ef"], [1, "#e4ccf8"]]),
    pigments: ["rgba(228,130,214,1)", "rgba(124,120,236,1)", "rgba(112,74,200,1)", "rgba(250,190,226,1)"], pres: ["rgba(146,92,222,1)", "rgba(226,120,214,1)"], loin: ["rgba(250,170,220,1)", "rgba(190,150,246,1)", "rgba(255,206,190,1)", "rgba(226,130,220,1)"],
    voile: [[142, 108, 224], [172, 118, 230], [222, 144, 236], [252, 200, 234], [255, 222, 206]], rayon: "#fff0fb", rayonA: 0.55, sec: "#7a3fb0", plein: 1, pli: [134, 74, 196],
    ecailles: [44, 128, 28, 66, "#5a3aa8", "#f0ddff", 4.7], cil: "#33205e", iris: "#a06a3e", oeil: [125.5, 42.6], paupiere: "#926edb", oeilT: 0.9, nez: [140, 43.6], bouche: [140.3, 44.4, 5.6], levre: "#4b2468", joue: [122.5, 53.6, 6],
    dessus(g) { ouie(g, "M115.5 33.5Q108.5 46 116.5 59.5", "#4f2f9c", "#e2ccff"); flou(g, [40, 30, 90, 24], 1.6, (q) => trait(q, "M50 45Q86 39 112 43", "#f2b8ff", 3.2, 0.5)); g.fillStyle = "#ffdf8e"; [[62, 50, 1.3], [79, 53, 1.5], [93, 45, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 122.5, 53.6, "255,110,170", 5.6); },
    nageoires: [
      { nom: "caud", pied: [[43.5, 42], [43.5, 52.2]], rayons: [[0, 116, 30, 0.1], [0.12, 130, 42, 0.14], [0.34, 156, 58, 0.18], [0.58, 180, 72, 0.22], [0.8, 202, 80, 0.2], [0.94, 222, 70, 0.12], [1, 236, 52, 0.05]], n: 24, lobes: 10, creux: 0.06, pointe: 1, vie: [0.36, 2.4, 0.7, 0.95, 0.14], souple: 0.045, nu: 33, nv: 13 },
      { nom: "dos", dos: [92, 62], rayons: [[0, 104, 20, 0.08], [0.15, 110, 32, 0.12], [0.5, 126, 46, 0.16], [0.85, 148, 52, 0.14], [1, 164, 44, 0.06]], n: 12, lobes: 5, creux: 0.07, pointe: 1, vie: [0.2, 1.8, -2.4, 1.3, 0.1], nu: 20, nv: 10 },
      { nom: "anale", bas: [102, 47], rayons: [[0, 266, 15, -0.02], [0.15, 262, 25, -0.05], [0.45, 252, 37, -0.06], [0.75, 240, 49, -0.02], [0.92, 226, 56, 0.06], [1, 216, 48, 0.08]], n: 18, lobes: 8, creux: 0.07, pointe: 1, vie: [0.2, 1.7, -4, 1.3, 0.1, 1.4], nu: 28, nv: 10 },
      { nom: "ventre", paire: 1, pied: [[113.5, 61.3], [109.5, 62.1]], z: 0.045, rayons: [[0, 260, 42, -0.14], [0.5, 256, 46, -0.16], [1, 252, 40, -0.16]], n: 3, lobes: 1, creux: 0, coin: 0.3, ecart: 0.14, decale: 1.1, vie: [0.18, 2.2, -0.4, 1.1, 0.08], nu: 8, nv: 13, trait: 0.8 },
      { nom: "pect", paire: 1, bombe: 1.8, pied: [[108.6, 46], [107.6, 52.6]], rayons: [[0, 160, 19, 0], [0.3, 178, 24, 0], [0.7, 204, 24, 0], [1, 226, 18, 0]], n: 11, lobes: 11, creux: 0.04, ecart: 0.72, vie: [0.42, 1.1, -1.4, 1, 0.05], voile: [[150, 116, 228], [190, 146, 238], [226, 184, 246], [248, 220, 248], [255, 226, 214]], plein: 0, or: 0.6, trait: 0.6 },
    ] };

  /* ---------- BETTA COURONNE (Betta splendens « crowntail ») : adulte, posée, une reine qui garde son coin. Rayons qui dépassent en pointes ---------- */
  const REINE = { ...FIER, sourire: 0.6, tour: 1.05, vit: [0.16, 0.21], vif: 0.35, oeilv: 2, clin: 0.7, entre: [3.4, 7], repos: [0.38, -0.78, 0.12, 0.15], duree: 6,
    /* elle incline la tête, accorde un long regard, et approuve */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1.2, 4.9, 6, G), oui = entre(2, 2.5, 3.6, 4.1, G); a.face = 0.55 * la; a.z = 0.22 * la; a.rl = 0.13 * la; a.pk = 3; a.pt = 0.08 * la - 0.16 * oui * Math.sin((G - 2) * 4); a.ouvre = 0.9 * la; a.paup = G > 2 && G < 3.9 ? [-0.18, -0.26, 0.02, 0.5] : [0.4, -0.76, 0.1, 0.25]; a.mine = "content"; if (G > 4.2 && !f.dit) (f.dit = 1), K.emote(f, "star"); } };
  /* les astres : d'abord semés sur ses voiles, puis réunis en couronne [x, y autour de sa tête] */
  const SEMIS = [[0.1, 0.52, 0], [-0.34, 0.6, 0], [-0.98, 0.52, 0], [-1.22, 0.05, 0], [-0.98, -0.5, 0], [-0.4, -0.66, 0], [0.02, -0.5, 0]], COURONNE = [[-0.25, 0], [-0.36, 0.28], [-0.14, 0.13], [0, 0.4], [0.14, 0.13], [0.36, 0.28], [0.25, 0]];
  const petale = (K, i) => image(K, "petale" + i, 64, 64, (g) => { const c = [["#ffd9e4", "#f59ab8"], ["#fff1cf", "#f7c06a"], ["#d6fbf2", "#6fd0c6"]][i]; g.fillStyle = deg(g, [32, 6, 32, 58], [[0, c[0]], [1, c[1]]]); g.fill(new Path2D("M32 58C10 44 8 20 24 8Q30 6 32 14Q34 6 40 8C56 20 54 44 32 58Z")); trait(g, "M32 54Q31 34 32 18", "#fff", 1.6, 0.6); });
  const bettagal = { id: "bettagal", age: "adulte", S: 0.0126, c: [86, 47], ame: REINE, taille: [0.72, 0.79], lueur: "#7df5ea",
    gestes: [
      /* la constellation : des étoiles s'allument une à une sur ses voiles, un trait les relie ; elles se lèvent, se rassemblent et se posent sur sa tête : une couronne */
      { duree: 11.6, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 1, 10.6, 11.6, G), vol = lisse(4.5, 6.4, G), pose = lisse(6.5, 7.2, G), fin = lisse(10.1, 10.8, G), fier = entre(7, 7.8, 9.8, 10.6, G);
        a.prof = 0.95 * la; a.ouvre = 1.5 * entre(0.3, 1.2, 9.8, 11, G); a.pt = 0.1 * vol * la - 0.16 * entre(7, 7.25, 7.4, 7.9, G); a.y = 0.05 * fier; a.pk = 4;
        a.mine = G < 1.2 ? "curieux" : G < 6.5 ? "content" : G < 7.6 ? "surpris" : "content"; a.reg = G < 4.5 ? [-0.75, 0.2] : G < 7 ? [0.1, 0.85] : [0.15, 0.05]; if (G > 7.9 && G < 9.6) a.paup = [-0.16, -0.24, 0, 0.7];
        const L = (o.vu.L = o.vu.L || []), T = (o.vu.T = o.vu.T || []), P = [];
        SEMIS.forEach((q, i) => {
          const t0 = 1 + 0.45 * i;
          if (o.fois("a" + i, G, t0)) (L[i] = o.objet(ASTRE(K), lieu(o, ...q), 0.3 * s, 30)), son("perle", { v: 0.8, n: 2 + i }), i && (T[i] = o.objet(LIGNE(K), lieu(o, ...q), 0.01, 30));
          if (!L[i]) return;
          const p = lieu(o, q[0], q[1], 0.16), c = lieu(o, 0.44 + COURONNE[i][0], 0.66 - 0.3 * pose + COURONNE[i][1], 0.14); p.y += 0.3 * s * Math.sin(PI * vol); P[i] = p.lerp(c, vol);
          L[i].sp.position.copy(P[i]); L[i].s = s * (1 - 0.42 * vol) * (0.34 + 0.05 * Math.sin(G * 5 + i * 2)) * (1 + 0.5 * entre(t0, t0 + 0.1, t0 + 0.15, t0 + 0.5, G)) * (1 - fin);
        });
        T.forEach((q, i) => { if (!q || !P[i] || !P[i - 1]) return; const A = P[i - 1], B = P[i], k = lisse(0, 0.35, G - 1 - 0.45 * i), dx = (B.x - A.x) * k, dy = (B.y - A.y) * k; q.sp.position.set(A.x + dx / 2, A.y + dy / 2, A.z); q.s = Math.max(0.01, Math.hypot(dx, dy) * 1.06 * (1 - fin)); q.t = Math.max(q.t, 1); q.sp.material.rotation = Math.atan2(dy, dx); });
        if (o.fois("sacre", G, 7)) { K.emote(f, "star"); son("sourire"); }
        o.lueur(-0.8 + 2.4 * lisse(7, 8.6, G), 0.5 * entre(7, 7.3, 8.3, 8.7, G));
        if (o.fois("pluie", G, 10.15)) P.forEach((p, i) => [0, 1].forEach(() => o.etoile(p.clone(), 0.18 + 0.05 * (i % 3), 1.4)));
      } },
      /* la révérence : les voiles en corolle, elle s'incline une fois, puis plus bas encore ; les pétales tombent */
      { duree: 9, fais(a, G, o) {
        const { entre, f, K } = o, s = f.sc || 1, la = entre(0.1, 1, 8, 9, G), r1 = entre(1.1, 2, 2.5, 3.3, G), r2 = entre(3.9, 5, 6, 7, G);
        a.face = 0.34 * la; a.z = 0.2 * la; a.pk = 3.4; a.pt = 0.1 * la - 0.52 * r1 - 0.78 * r2; a.y = -0.05 * r1 - 0.1 * r2; a.rl = 0.1 * r1 - 0.14 * r2; a.ouvre = 1.2 * la + 1.1 * (r1 + r2);
        a.mine = G < 0.7 ? "curieux" : "content"; a.paup = r1 > 0.4 || r2 > 0.3 ? [-0.16, -0.24, 0, 0.55] : [0.46, -0.78, 0.1, 0.25]; a.reg = [0.15, r1 + r2 > 0.3 ? -0.3 : 0.15];
        if (G > 2.2 && G < 6.6 && o.rythme("p", 0.17)) { const i = Math.floor(Math.random() * 3), p = f.g.position.clone(); p.x += (Math.random() - 0.5) * 2.6 * s; p.y += (1 + 0.25 * Math.random()) * s; p.z += 0.5 * Math.random() - 0.1; const q = o.objet(petale(K, i), p, 0.13 + 0.05 * Math.random(), 3.2); q.d.set((Math.random() - 0.5) * 0.25, -0.85 * s, 0); (o.vu.P = o.vu.P || []).push([q, Math.random() * 6, 1 + Math.random() * 2]); }
        (o.vu.P || []).forEach(([q, w, v]) => { if (q.t < q.L) (q.sp.material.rotation = w + 0.9 * Math.sin(G * v + w)), (q.sp.position.x += 0.0035 * Math.sin(G * 2.2 + w)); });
        if (o.fois("c1", G, 2.1)) K.emote(f, "heart"); if (o.fois("c2", G, 5.2)) K.emote(f, "heart");
      } },
    ],
    /* sa vie : elle a son coin et n'en bouge guère. Repos : elle monte respirer l'air de la surface (vrai labyrinthidé) et rend sa bulle */
    vivre(K, f) {
      let air = 0, cx = null, tr = 0;
      const coin = Math.random() < 0.5 ? -1 : 1;
      f.aime = (t) => { if (cx === null) cx = coin * (0.45 + 0.25 * Math.random()); t.x = cx * K.B.x + 0.55 * (Math.random() - 0.5); t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.5 + 0.3 * Math.random()); t.z = -0.7 + 1.1 * Math.random(); };
      f.repasFin = () => ((tr = 2.6), (f.pause = 2.6), K.emote(f, "star"));
      return {
        avant(dt) {
          if (K.sigPret(f, dt, 22, 36)) (f.mode = "sig"), f.tgt.set(f.pos.x, K.B.y1 + 0.3, f.pos.z);
          if (f.mode === "sig" && !f.couche && f.pos.distanceTo(f.tgt) < 0.35) (f.mode = null), (air = 2), (f.ab = 0), (f.pause = 2);
        },
        geste(a, dt) {
          if (air > 0) { air = Math.max(0, air - dt); const q = 1 - air / 2; a.pt += 0.42 * K.bump(q, 0, 0.6); a.bou += 1.1 * K.bump(q, 0.1, 0.45); a.ouvre += 0.5; if (q > 0.68 && !f.ab) (f.ab = 1), K.bulle(f.g.localToWorld(new K.V3(0.72, 0.04, 0)), 0.16, 2.4, 0.3); }
          if (tr > 0) { tr = Math.max(0, tr - dt); const q = K.bump(1 - tr / 2.6, 0, 1); a.ouvre += 1.2 * q; a.pt += 0.1 * q; }
        },
      };
    }, museau: 7, peau: [34, 22, 114, 50],
    profil: [[40, 41.4, 52.6, 0.36], [50, 39, 55, 0.44], [64, 34.8, 59.4, 0.54], [80, 30.8, 63.6, 0.62], [96, 28.6, 65.2, 0.68], [110, 29.2, 64.4, 0.72], [122, 32.2, 60.8, 0.76], [132, 36.6, 55, 0.8], [140.5, 39.4, 49.8, 0.86]],
    fond: (g, { deg }) => deg(g, [0, 27, 0, 66], [[0, "#1f2f74"], [0.4, "#2f4b9e"], [0.75, "#3f76b8"], [1, "#7cc0d6"]]),
    pigments: ["rgba(60,190,190,1)", "rgba(40,58,140,1)", "rgba(96,110,210,1)", "rgba(110,220,206,1)"], pres: ["rgba(44,90,176,1)", "rgba(60,190,196,1)"], loin: ["rgba(120,232,214,1)", "rgba(255,170,140,1)", "rgba(70,180,206,1)", "rgba(255,196,160,1)"],
    voile: [[46, 78, 164], [44, 120, 182], [70, 190, 198], [252, 176, 142], [255, 206, 168]], rayon: "#d8fff6", rayonA: 0.75, sec: "#1f3f86", plein: 1, pli: [30, 66, 150],
    ecailles: [44, 122, 27, 67, "#172560", "#9fe6e4", 4.7], cil: "#151c46", iris: "#c08a3a", oeil: [125.5, 42.4], paupiere: "#d28a63", oeilT: 0.86, nez: [140, 43.8], bouche: [140.3, 44.6, 5.8], levre: "#5a2430", joue: [122.5, 53.8, 6],
    motif(g, O, R) {
      /* visage cuivré, fondu dans le bleu nuit */
      flou(g, [96, 22, 52, 50], 7, (q) => { q.fillStyle = "#dd8a58"; q.fill(new Path2D("M121 22Q114 46 123 72L150 72L150 22Z")); });
      for (let i = 0; i < 26; i++) tache(g, R, 120 + R() * 24, 28 + R() * 36, 2 + R() * 5, ["rgba(255,196,140,1)", "rgba(206,92,70,1)"][i % 2], 0.08);
    },
    dessus(g, O, R) { ouie(g, "M115.5 33Q108.5 46 116.5 60", "#16225a", "#8fd8dc"); flou(g, [40, 30, 90, 24], 1.6, (q) => trait(q, "M50 45Q86 39 110 43", "#5fe0d8", 3, 0.55)); for (let i = 0; i < 34; i++) { g.globalAlpha = 0.75; g.fillStyle = i % 3 ? "#bff5ee" : "#ffe09a"; g.beginPath(); g.arc(48 + R() * 62, 33 + R() * 27, 0.3 + R() * 0.55, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = "#ffe29a"; [[60, 48, 1.5], [77, 41, 1.3], [90, 54, 1.7], [103, 45, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 122.5, 53.8, "255,92,92", 5.6); },
    nageoires: [
      { nom: "caud", pied: [[43.5, 41.8], [43.5, 52.4]], rayons: [[0, 104, 46, 0.05], [0.14, 120, 54, 0.05], [0.34, 150, 59, 0.02], [0.5, 180, 60, 0], [0.66, 210, 59, -0.02], [0.86, 240, 54, -0.05], [1, 256, 46, -0.05]], n: 22, lobes: 11, creux: 0.42, pointe: 1, coin: 0, vie: [0.34, 2.2, 0.8, 0.9, 0.12], souple: 0.035, nu: 44, nv: 12 },
      { nom: "dos", dos: [93, 63], rayons: [[0, 100, 20, 0.05], [0.15, 104, 33, 0.08], [0.5, 118, 44, 0.1], [0.85, 138, 47, 0.06], [1, 152, 40, 0]], n: 10, lobes: 5, creux: 0.4, pointe: 1, coin: 0, vie: [0.18, 1.8, -2.4, 1.2, 0.09], nu: 26, nv: 10 },
      { nom: "anale", bas: [103, 47], rayons: [[0, 266, 16, -0.03], [0.15, 262, 27, -0.06], [0.45, 253, 38, -0.08], [0.75, 242, 46, -0.06], [0.92, 230, 47, -0.02], [1, 222, 40, 0]], n: 16, lobes: 8, creux: 0.38, pointe: 1, coin: 0, vie: [0.18, 1.7, -4.2, 1.25, 0.09, 1.4], nu: 34, nv: 10 },
      { nom: "ventre", paire: 1, pied: [[113.5, 62.2], [109.5, 63]], z: 0.045, rayons: [[0, 262, 44, -0.12], [0.5, 258, 48, -0.14], [1, 254, 42, -0.14]], n: 3, lobes: 1, creux: 0, coin: 0.3, ecart: 0.14, decale: 1.1, vie: [0.16, 2.2, -0.4, 1, 0.07], nu: 8, nv: 13, trait: 0.8 },
      { nom: "pect", paire: 1, bombe: 1.8, pied: [[108.6, 46], [107.6, 52.6]], rayons: [[0, 160, 20, 0], [0.3, 178, 25, 0], [0.7, 204, 25, 0], [1, 226, 19, 0]], n: 11, lobes: 11, creux: 0.05, ecart: 0.72, vie: [0.4, 1.1, -1.4, 0.95, 0.05], voile: [[56, 100, 176], [90, 170, 206], [150, 220, 220], [214, 244, 234], [255, 220, 190]], plein: 0, or: 0.6, trait: 0.6 },
    ] };

  /* ---------- POISSON-ANGE (Pterophyllum scalare) : adulte, rêveur, près des plantes. Losange très plat, deux grandes voiles, longs filaments ---------- */
  const REVEUR = { ...AMIE, sourire: 0.7, tour: 1.05, vit: [0.22, 0.26], onde: 1.2, souple: 0.045, rame: 2.2, vif: 0.55, oeilv: 1.6, clin: 0.8, entre: [3, 7], repos: [0.5, -0.74, 0.16, 0.15], duree: 6.4, calme: (a, t) => { a.pt = 0.035 * Math.sin(t * 0.5); a.rl = 0.03 * Math.sin(t * 0.37); },
    /* la tête dans les nuages : il regarde en l'air, oublie qu'on est là, puis nous remarque */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1.2, 5.3, 6.4, G), nue = entre(0.6, 1.4, 3, 3.5, G); a.face = 0.5 * la; a.z = 0.25 * la; a.pk = 4; a.pt = 0.2 * nue; a.y = 0.07 * nue; a.reg = nue > 0.3 ? [0.3, 0.9] : [0.1, 0.05]; a.ouvre = 0.6 * la; a.mine = G < 3.1 ? "content" : G < 4 ? "surpris" : "rieur"; if (G > 4.3 && !f.dit) (f.dit = 1), K.emote(f, "heart"); } };
  const feuille = (K, i) => image(K, "feuille" + i, 256, 512, (g) => {
    const c = [["#a9d88a", "#4f9a63"], ["#8ccf9c", "#3b8a70"]][i]; g.lineCap = "round";
    const q = new Path2D("M128 508C96 420 78 300 96 190C106 120 118 60 134 8C158 70 176 130 178 210C180 320 160 430 128 508Z"); g.fillStyle = deg(g, [0, 0, 0, 512], [[0, c[0]], [1, c[1]]]); g.fill(q); g.save(); g.clip(q);
    trait(g, "M130 500C124 360 128 180 134 20", "#e8f8cf", 5, 0.75); for (let y = 60; y < 480; y += 34) trait(g, `M${131} ${y + 30}Q104 ${y + 10} 84 ${y - 16}M${131} ${y + 30}Q158 ${y + 10} 180 ${y - 14}`, "#e8f8cf", 2, 0.45); g.restore(); trait(g, q, "#efc56a", 2.4, 0.7);
  });
  const AUREOLE = (K) => image(K, "aureole", 256, 256, (g) => { const a = (l, c, al) => { g.save(); g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(128, 128, 92, 30, 0, 0, 7); g.stroke(); g.restore(); }; a(40, "#ffe9a0", 0.16); a(26, "#ffe08a", 0.28); a(13, "#f7bf4c", 1); a(6, "#fff3c4", 1); });
  const ange = { id: "ange", age: "adulte", S: 0.0136, c: [88, 50], ame: REVEUR, taille: [0.66, 0.72], ombre: [1.2, 0.5], lueur: "#fff0b8",
    gestes: [
      /* la feuille : deux feuilles poussent, il se fige debout entre elles et prend leur couleur ; on ne voit plus que ses yeux… et puis il pouffe */
      { duree: 10.6, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 1, 9.6, 10.6, G), cache = entre(1.5, 2.7, 6.9, 7.3, G), rire = entre(7, 7.3, 9, 9.6, G);
        a.prof = 0.95 * la; a.fond = cache; a.teinte = "#6fb07a"; a.pk = 9; a.rl = 0.05 * cache * Math.sin(G * 1.3); a.pt = 0.05 * cache * Math.sin(G * 1.3) + 0.09 * rire * Math.sin(G * 12); a.y = 0.05 * rire * Math.abs(Math.sin(G * 6)); a.ouvre = -0.25 * cache + 0.8 * rire;
        if (o.fois("pousse", G, 0.5)) o.vu.F = [[-0.42, -0.1, 0.24, 2.5, 0], [0.62, -0.2, -0.3, 2.2, 1], [-0.72, -0.25, -0.34, 2, 1], [0.02, -0.14, -0.42, 2.7, 0]].map(([x, y, z, h, i]) => [o.objet(feuille(K, i), lieu(o, x, y, z), 0.01, 30), x, y, z, h]);
        (o.vu.F || []).forEach(([q, x, y, z, h], i) => { const n = lisse(0.5 + 0.12 * i, 1.7 + 0.12 * i, G) * (1 - lisse(7.6, 8.8, G)), b = f.g.position; q.s = Math.max(0.001, h * s * n); q.t = Math.max(q.t, 1); q.sp.position.set(b.x + o.sens * x * s, b.y - 0.95 * s + 0.5 * h * s * n + y * s, b.z + z); q.sp.material.rotation = 0.06 * Math.sin(G * 1.3 + 0.4 * i); q.o = Math.min(1, n * 2); });
        a.reg = G < 2.4 ? [0.3, 0.4] : G < 3.6 ? [-0.85, 0] : G < 4.8 ? [0.85, 0] : G < 5.4 ? [0.1, 0.05] : [0.5, 0.1];
        if (G > 5.4 && G < 5.9) a.paup = [-0.2, -0.24, 0, 0.5]; else if (cache > 0.5) a.paup = [0.9, -0.9, 0, 0];
        a.mine = G < 1.3 ? "curieux" : G < 6.5 ? "content" : "rieur";
        if (G > 6.3 && G < 7.3 && o.rythme("b", 0.16)) o.bulle(lieu(o, 0.5, 0), 0.05 + 0.05 * Math.random(), 1.4, 0.5);
        if (o.fois("rit", G, 7.1)) K.emote(f, "note"), (f.wig = 1);
      } },
      /* l'auréole : elle lui va à ravir… jusqu'à ce qu'elle glisse sur son œil. Un coup de tête : de travers. Un filament la remet droite. Ouf */
      { duree: 10.2, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 1, 9.3, 10.2, G), gl = lisse(2.4, 3.1, G), jet = lisse(4.1, 4.4, G), droit = lisse(6.1, 6.9, G), sage = entre(7.1, 7.6, 8.8, 9.3, G);
        a.prof = 0.95 * la; a.pk = 10; a.pt = -0.1 * entre(2.6, 3, 3.9, 4.1, G) + 0.34 * entre(4.05, 4.25, 4.3, 4.7, G) + 0.07 * sage; a.y = 0.05 * entre(4.1, 4.3, 4.4, 4.8, G); a.ouvre = 0.5 * la + 0.6 * sage;
        a.fil = [3.5 * entre(5.3, 6, 6.9, 7.5, G), 0.3, 0.05]; a.filv = 4;
        if (o.fois("nait", G, 0.5)) (o.vu.h = o.objet(AUREOLE(K), lieu(o, 0.2, 0.6), 0.72 * s, 30)), son("lueur", { n: 5 });
        const h = o.vu.h;
        if (h) { const t4 = Math.max(0, G - 4.1), saute = 0.42 * Math.sin(PI * Math.min(1, t4 / 0.8)) * (t4 > 0 ? 1 : 0), x = 0.2 + 0.13 * gl - 0.1 * jet - 0.03 * droit, y = 0.63 - 0.5 * gl + 0.44 * lisse(4.1, 4.9, G) + 0.06 * droit + saute + 0.012 * Math.sin(G * 2.2), ang = 0.12 * Math.sin(G * 2) * (1 - gl) - 0.5 * gl + jet * 0.98 - droit * 0.48; h.sp.position.copy(lieu(o, x, y, 0.2)); h.sp.material.rotation = o.sens * ang + 0; h.s = 0.72 * s * (1 - lisse(9.2, 9.8, G)) * (1 + 0.12 * entre(6.9, 7, 7.05, 7.4, G)); }
        a.mine = G < 2.4 ? "content" : G < 3.2 ? "surpris" : G < 4 ? "boudeur" : G < 4.9 ? "surpris" : G < 6.9 ? "curieux" : "content"; a.reg = G < 2.4 ? [0.1, 0.1] : [0.05, 0.85]; if (G > 7) a.reg = [0.15, 0.05];
        if (G < 2.2 && G > 1.1) a.paup = [-0.18, -0.24, 0, 0.8]; if (sage > 0.5) a.paup = [-0.18, -0.24, 0, 0.9];
        if (o.fois("ting", G, 6.95)) { son("sourire"); for (let i = 0; i < 7; i++) o.etoile(lieu(o, 0.2 + 0.3 * Math.cos(i * 0.9), 0.66 + 0.12 * Math.sin(i * 0.9), 0.2), 0.2, 1.2); }
      } },
    ],
    /* sa vie : il se glisse entre les plantes, à mi-hauteur. Repos : il plane sans bouger, le regard au loin ; il picore en trois fois */
    vivre(K, f) {
      let pl = 0;
      const base = f.spd; f.ancH = 0.78;
      f.aime = (t) => { t.z = Math.min(t.z, 0.2) - 0.3; t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.3 + 0.45 * Math.random()); };
      return {
        avant(dt) { f.spd = pl > 0 ? base * 0.3 : K.VIE.nuit ? base * 0.8 : base; if (K.sigPret(f, dt, 13, 22)) pl = 6; },
        geste(a, dt) { if (pl <= 0) return; pl = Math.max(0, pl - dt); const q = K.bump(1 - pl / 6, 0, 1); a.reg = [0.4, 0.75]; a.y += 0.06 * q; a.rl += 0.06 * q * Math.sin(pl * 1.1); a.ouvre += 0.5 * q; a.fil = [0.25 * Math.sin(pl), 0.25 * Math.sin(pl + 1), 0.06]; if (q > 0.5 && !a.mine) a.paup = [0.28, -0.62, 0.1, 0.3]; },
      };
    }, museau: 6, peau: [44, 16, 84, 68],
    profil: [[50, 44.6, 55.4, 0.34], [56, 41.4, 58.6, 0.32], [64, 33, 67, 0.28], [74, 25, 75, 0.25], [86, 21.4, 78.4, 0.24], [98, 24.4, 75.2, 0.27], [108, 31.6, 68.6, 0.33], [116, 39.6, 62, 0.42], [122.5, 46, 56.4, 0.56]],
    fond: (g, { deg }) => deg(g, [0, 20, 0, 80], [[0, "#e6c678"], [0.22, "#f4e3b2"], [0.55, "#fdf6e4"], [1, "#eee7f2"]]),
    pigments: ["rgba(240,200,110,1)", "rgba(200,206,236,1)", "rgba(255,226,170,1)", "rgba(226,190,206,1)"], pres: ["rgba(226,182,90,1)", "rgba(190,180,206,1)"], loin: ["rgba(190,196,234,1)", "rgba(246,214,150,1)", "rgba(230,196,220,1)", "rgba(176,206,232,1)"],
    voile: [[236, 214, 156], [236, 212, 160], [226, 206, 182], [240, 232, 226], [208, 206, 238]], rayon: "#fffaf0", rayonA: 0.62, sec: "#7a6a86", plein: 1, pli: [190, 156, 110],
    ecailles: [56, 116, 22, 78, "#b89a62", "#ffffff", 4.2], cil: "#35304e", iris: "#b4553a", oeil: [111.5, 46], paupiere: "#f1e3c6", oeilT: 0.84, nez: [122, 51], bouche: [122.3, 51.2, 3.8], trait: 0.85, rond: 1.9, levre: "#7c4a4a", joue: [109.5, 55.5, 4.6],
    motif(g, O, R) {
      /* quatre barres d'encre, comme le vrai, aux bords fondus */
      [["M103 14Q99.5 34 101 52Q102 68 98 88", 5], ["M85 10Q83 50 85.5 92", 7.4], ["M67 16Q65 50 67.5 86", 4.4], ["M53 38Q52 50 53 62", 3.2]].forEach(([d, l]) => { flou(g, [44, 16, 84, 68], 1.5, (h) => trait(h, d, "#4a4a78", l + 2, 0.5)); trait(g, d, "#3c3d68", l, 0.72); trait(g, d, "#6f74ac", l * 0.4, 0.35); });
    },
    dessus(g) { ouie(g, "M104.5 36Q99.5 50 105 64.5", "#a58a5c", "#ffffff"); g.fillStyle = "#f2b53f"; [[76, 40, 1.5], [93, 60, 1.6], [75, 62, 1.2], [94, 34, 1.2]].forEach((q) => etoile(g, ...q)); joue(g, 109.5, 55.5, "255,124,116", 4.4); },
    nageoires: [
      { nom: "caud", pied: [[53, 45.6], [53, 54.4]], rayons: [[0, 158, 30, 0.06], [0.08, 162, 40, 0.04], [0.24, 168, 29, 0.02], [0.5, 180, 25, 0], [0.76, 192, 29, -0.02], [0.92, 198, 40, -0.04], [1, 202, 30, -0.06]], n: 12, lobes: 6, creux: 0.03, coin: 0.15, vie: [0.22, 1.5, 0.3, 1, 0.06], nu: 20, nv: 9 },
      { nom: "dos", dos: [99, 60], rayons: [[0, 110, 10, 0.05], [0.12, 110, 26, 0.08], [0.34, 114, 56, 0.16], [0.46, 121, 64, 0.2], [0.62, 136, 46, 0.14], [0.82, 152, 28, 0.06], [1, 166, 17, 0]], n: 15, lobes: 5, creux: 0.05, pointe: 1, vie: [0.13, 1.6, -2.2, 1.1, 0.06], nu: 24, nv: 11 },
      { nom: "anale", bas: [97, 59], rayons: [[0, 252, 10, -0.05], [0.12, 250, 28, -0.08], [0.34, 246, 60, -0.16], [0.46, 239, 69, -0.2], [0.62, 224, 49, -0.14], [0.82, 208, 29, -0.06], [1, 194, 17, 0]], n: 15, lobes: 5, creux: 0.05, pointe: 1, vie: [0.13, 1.6, -2.2, 1.05, 0.06, 1.8], nu: 24, nv: 11 },
      { nom: "ventre", fil: 1, paire: 1, pied: [[104.5, 70], [101.5, 72]], z: 0.03, rayons: [[0, 262, 58, -0.2], [0.5, 260, 66, -0.22], [1, 258, 60, -0.22]], n: 2, lobes: 1, creux: 0, coin: 0.2, ecart: 0.1, decale: 1.3, vie: [0.1, 2.2, -0.3, 0.9, 0.06], nu: 5, nv: 16, trait: 0.7, or: 0.6 },
      { nom: "pect", paire: 1, bombe: 1.2, pied: [[101.5, 50], [100.5, 56.5]], rayons: [[0, 158, 15, 0], [0.35, 176, 21, 0], [0.7, 196, 20, 0], [1, 214, 14, 0]], n: 9, lobes: 9, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.4, 1.1, -1.3, 1, 0.05], voile: [[240, 222, 172], [240, 228, 196], [244, 238, 222], [250, 248, 244], [226, 224, 246]], plein: 0, or: 0.5, trait: 0.5 },
    ] };

  /* ---------- GOURAMI PERLÉ (Trichopodus leerii) : ancien, sage, il touche à tout doucement. Semis de perles, ligne en zigzag, gorge orangée ---------- */
  const SAGE = { ...AMIE, sourire: 0.75, tour: 1.25, vit: [0.19, 0.24], onde: 1.4, souple: 0.06, rame: 2.4, vif: 0.45, oeilv: 2.2, clin: 0.8, entre: [2.8, 6], repos: [0.34, -0.74, 0.2, 0.15], duree: 6.4, calme: (a, t) => { a.fil = [0.22 * Math.sin(t * 0.6), 0.22 * Math.sin(t * 0.6 + 1.4), 0.03]; },
    /* il nous tâte du bout d'un filament, réfléchit, et hoche la tête : tu lui plais */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1.2, 5.4, 6.4, G), t1 = entre(0.9, 1.5, 2.3, 2.9, G), oui = entre(3.2, 3.5, 4.6, 5, G); a.face = 0.74 * la; a.z = 0.35 * la; a.pk = 4; a.fil = [1.5 * t1, 0.2, 0.12 * t1]; a.pt = -0.13 * oui * Math.sin((G - 3.2) * 6.5); a.paup = t1 > 0.4 ? [0.1, -0.4, 0.1, 0.4] : oui > 0.3 ? [-0.16, -0.24, 0, 0.7] : null; a.mine = "content"; if (G > 4.5 && !f.dit) (f.dit = 1), K.emote(f, "heart"); } };
  /* la vraie harpe : la caisse en biais contre lui, le manche courbe en haut avec ses chevilles, la colonne sculptée de l'autre côté, le socle.
     Toutes les cordes vont du manche à la caisse : courtes et aiguës près de lui, longues et graves au loin. Unités de l'animal, lui à gauche. */
  const HX = 1.08, HY = -0.08, HC = 1.9, XC = (k) => 1.36 - 0.048 * k, caisse = (x) => 0.34 - 1.44 * (x - 0.7), manche = suit([[0.62, 0.4], [0.72, 0.455], [0.84, 0.425], [0.98, 0.42], [1.14, 0.5], [1.3, 0.62], [1.46, 0.69]]);
  const NOTES = [110, 130.8, 174.6, 196, 220, 261.6, 293.7, 392, 440, 523.3, 587.3, 659.3, 784];
  const HARPE = (K) => image(K, "harpe2", 1024, 1024, (g) => {
    const X = (x) => 512 + ((x - HX) / HC) * 1024, Y = (y) => 512 - ((y - HY) / HC) * 1024, bois = deg(g, [X(0.6), 0, X(1.56), 0], [[0, "#ffdf93"], [0.45, "#eaa94a"], [1, "#b9692c"]]);
    const forme = (d, f) => { const q = new Path2D(d); g.save(); g.shadowColor = "rgba(255,214,120,.55)"; g.shadowBlur = 20; g.fillStyle = f; g.fill(q); g.restore(); trait(g, q, "#7a4322", 4.5, 0.85); return q; };
    /* colonne : un fuseau cannelé */
    const c = (x, y) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
    const col = forme(`M${c(1.425, 0.66)}C${c(1.45, 0.3)} ${c(1.44, -0.3)} ${c(1.42, -0.66)}L${c(1.515, -0.66)}C${c(1.5, -0.3)} ${c(1.51, 0.3)} ${c(1.515, 0.66)}Z`, bois);
    g.save(); g.clip(col); [1.452, 1.47, 1.488].forEach((x, i) => trait(g, `M${c(x, 0.66)}L${c(x, -0.66)}`, i === 0 ? "#fff0bd" : "#8f5224", i === 0 ? 5 : 3, 0.55)); g.restore();
    /* caisse de résonance, en biais, plus large vers le bas */
    const so = forme(`M${c(0.655, 0.44)}L${c(0.72, 0.4)}L${c(1.44, -0.6)}L${c(1.4, -0.74)}L${c(1.2, -0.7)}Q${c(0.78, -0.12)} ${c(0.6, 0.38)}Z`, deg(g, [X(0.7), Y(0.3), X(1.3), Y(-0.6)], [[0, "#ffd98a"], [0.5, "#e7a247"], [1, "#a95c28"]]));
    g.save(); g.clip(so); trait(g, `M${c(0.69, 0.385)}L${c(1.42, -0.64)}`, "#fff0c0", 9, 0.55); trait(g, `M${c(0.64, 0.33)}Q${c(0.82, -0.12)} ${c(1.24, -0.68)}`, "#7d421f", 12, 0.28); [[0.84, -0.0], [0.98, -0.22], [1.13, -0.43]].forEach(([x, y]) => { g.fillStyle = "#6b381d"; g.beginPath(); g.ellipse(X(x), Y(y), 9, 15, 0.62, 0, 7); g.fill(); }); g.restore();
    /* socle */
    forme(`M${c(1.16, -0.68)}Q${c(1.36, -0.63)} ${c(1.55, -0.66)}Q${c(1.6, -0.74)} ${c(1.55, -0.79)}L${c(1.2, -0.79)}Q${c(1.13, -0.75)} ${c(1.16, -0.68)}Z`, bois);
    /* manche courbe : épais contre la caisse, il s'enroule en volute au-dessus de la colonne */
    let h = "", b = ""; for (let i = 0; i <= 40; i++) { const x = 0.6 + (0.92 * i) / 40, y = manche(Math.min(1.46, Math.max(0.62, x)))[0], e = 0.05 + 0.03 * Math.sin((i / 40) * PI); h += `${i ? "L" : "M"}${c(x, y + e)}`; b = `L${c(x, y)}` + b; }
    const ma = forme(h + b + "Z", bois); g.save(); g.clip(ma); trait(g, h, "#fff3c8", 9, 0.7); g.restore();
    [[46, "#eaa94a"], [30, "#ffdf93"]].forEach(([l, k], i) => { g.fillStyle = k; g.beginPath(); g.arc(X(1.5), Y(0.72), l, 0, 7); g.fill(); if (!i) { g.globalAlpha = 0.85; g.strokeStyle = "#7a4322"; g.lineWidth = 4.5; g.stroke(); g.globalAlpha = 1; } }); trait(g, `M${X(1.5) + 20} ${Y(0.72)}a20 20 0 1 0 -20 20a12 12 0 1 0 -12 -12`, "#a95c28", 6, 0.9);
    /* chevilles et œillets */
    NOTES.forEach((_, k) => { const x = XC(k); g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(X(x), Y(manche(x)[0] + 0.028), 6, 0, 7); g.fill(); g.strokeStyle = "#7a4322"; g.lineWidth = 2; g.stroke(); g.fillStyle = "#6b381d"; g.beginPath(); g.arc(X(x), Y(caisse(x) - 0.012), 4, 0, 7); g.fill(); });
    g.fillStyle = "#fff3c0"; [[1.47, 0.02, 15], [0.78, 0.49, 11]].forEach(([x, y, r]) => etoile(g, X(x), Y(y), r));
  });
  /* la harpe dans la scène : un seul objet, cordes comprises ; chaque corde pincée ondule vraiment (ventre au milieu, bouts fixes) */
  const dresser = (o, x, y, z) => {
    const { f, K } = o, { T } = K, G = new T.Group(), lin = (h) => new T.Color(h).convertSRGBToLinear(), NB = 12;
    const mat = (p) => new T.MeshBasicMaterial({ transparent: !0, opacity: 0, depthWrite: !1, fog: !1, side: T.DoubleSide, ...p });
    const cadre = new T.Mesh(new T.PlaneGeometry(HC, HC), mat({ map: HARPE(K) })); cadre.position.set(HX, HY, 0); cadre.renderOrder = -12; G.add(cadre);
    /* le bois et les cordes cachent vraiment ce qui passe derrière (profondeur) : une main devant, l'autre derrière, qu'on voit entre les cordes */
    const fond = new T.Mesh(cadre.geometry, new T.MeshBasicMaterial({ map: HARPE(K), alphaTest: 0.6, transparent: !0, colorWrite: !1, side: T.DoubleSide })); fond.position.copy(cadre.position); fond.renderOrder = -11.5; G.add(fond);
    const C = NOTES.map((n, k) => {
      const X = XC(k), a = caisse(X), b = manche(X)[0], l = 0.0175 - 0.0006 * k, q = new T.Mesh(new T.PlaneGeometry(l, b - a, 1, NB), mat({ color: lin([130.8, 261.6, 523.3].includes(n) ? "#ff8f86" : n === 174.6 ? "#8cc4ff" : "#fff6da") }));
      q.position.set(X, (a + b) / 2, 0.004); q.renderOrder = -11; q.material.depthWrite = !0; G.add(q); return { q, X, y: (a + b) / 2 - 0.02, t: 9, x0: Array.from(q.geometry.attributes.position.array), base: q.material.color.clone() };
    });
    G.position.set(x, y, z); G.rotation.y = -o.sens * 0.36; /* tournée comme lui, qui joue de trois quarts : ses deux mains l'entourent */ f.g.parent.add(G); const s = f.sc || 1; G.scale.set(o.sens * s, s, s);
    o.fini(() => { G.parent && G.parent.remove(G); G.children.forEach((q) => (q.geometry.dispose(), q.material.dispose())); });
    const blanc = lin("#ffffff");
    return { G, C, pince: (k, dans) => (C[k].t = -dans), hors: (c) => new T.Vector3(Math.sin(G.rotation.y), 0, Math.cos(G.rotation.y)).multiplyScalar(c), point: (k, dx = 0, dy = 0, dz = 0.03) => G.localToWorld(new T.Vector3(C[k].X + dx, C[k].y + dy, dz)),
      upd(dt, n) {
        const e = s * (0.86 + 0.14 * n); G.scale.set(o.sens * e, e, e); G.updateMatrixWorld(); cadre.material.opacity = n; fond.visible = n > 0.5;
        C.forEach((c) => { c.t += dt; const v = c.t > 0 ? Math.exp(-c.t * 3.2) : 0, P = c.q.geometry.attributes.position, am = 0.021 * v * Math.sin(c.t * 78);
          for (let i = 0; i <= NB; i++) for (let j = 0; j < 2; j++) { const u = (i * 2 + j) * 3; P.array[u] = c.x0[u] * (1 + 0.9 * v) + am * Math.sin((PI * i) / NB); } P.needsUpdate = !0; c.q.material.opacity = 0.95 * n; c.q.material.color.copy(c.base).lerp(blanc, 0.8 * v); });
      } };
  };
  /* la main suit une partition [[heure, point], …] : elle est sur le point PILE à l'heure, et se retire un peu entre deux (recul).
     hors = vecteur qui sort des cordes de SON côté (harpe) : elle pince, s'écarte de la corde, puis y revient, comme une vraie main */
  const main = (o, P, G, recul, a0 = 0.55, a1 = 0.6, hors) => {
    const n = P.length; if (G < P[0][0] - a0 || G > P[n - 1][0] + a1) { const q = o.vu.D && o.vu.D.get(P); if (q) q.s = 0.001; return null; }
    let i = 0; while (i < n - 1 && P[i + 1][0] <= G) i++;
    const A = P[i][1](), w = o.lisse(P[0][0] - a0, P[0][0] - 0.06, G) * (1 - o.lisse(P[n - 1][0] + 0.12, P[n - 1][0] + a1, G));
    if (G > P[0][0] && i < n - 1) { const d = P[i + 1][0] - P[i][0], q = (G - P[i][0]) / d; A.lerp(P[i + 1][1](), o.lisse(hors ? 0.15 : 0, hors ? 0.9 : 1, q)); const b = recul * Math.sin(PI * (hors ? Math.pow(q, 0.7) : q)) * Math.min(1, d / 0.4); if (hors) A.addScaledVector(hors, b), (A.y -= 0.3 * b); else (A.x -= o.sens * b), (A.y -= 0.35 * b); }
    /* une petite lueur au bout du « doigt » : on voit où il touche */
    const D = (o.vu.D = o.vu.D || new Map()); let q = D.get(P); if (!q) D.set(P, (q = o.objet(PERLE(o.K), A, 0.01, 30)));
    q.t = Math.max(q.t, 1); q.sp.position.copy(A); q.sp.renderOrder = 4; q.s = Math.max(0.001, 0.1 * (o.f.sc || 1) * w);
    const l = o.dedans(A); return [l.x, l.y, l.z, w];
  };
  const PERLE = (K) => image(K, "perle", 64, 64, (g) => { g.fillStyle = rond(g, 32, 32, 1, 31, [[0, "rgba(255,250,220,1)"], [0.34, "rgba(255,228,140,1)"], [0.5, "rgba(255,190,90,.6)"], [1, "rgba(255,180,80,0)"]]); g.fillRect(0, 0, 64, 64); });
  const EMPREINTE = (K) => image(K, "empreinte", 96, 96, (g) => { g.fillStyle = rond(g, 48, 48, 2, 44, [[0, "rgba(255,250,222,1)"], [0.34, "rgba(255,226,140,.95)"], [0.55, "rgba(255,196,110,.45)"], [1, "rgba(255,186,100,0)"]]); g.fillRect(0, 0, 96, 96); trait(g, "M48 20a28 28 0 1 0 .1 0", "#fff6cf", 2.5, 0.7); });
  const gourami = { id: "gourami", age: "ancien", S: 0.0125, c: [87, 50], ame: SAGE, taille: [0.72, 0.79], lueur: "#fff3cf",
    gestes: [
      /* il dessine sur la vitre : une main pour chaque œil, puis le bout d'un filament trace le sourire, et la lumière naît sous son doigt ; le sourire brille, et il lui sourit */
      { duree: 9.8, place: 1.6, fais(a, G, o) {
        const { entre, lisse, K, f } = o, { V3 } = K, s = f.sc || 1, la = entre(0.1, 1, 8.8, 9.8, G), dx = (o.vu.dx = o.vu.dx === undefined ? o.cadrer(1.6) : o.vu.dx), fin = lisse(8.3, 9.1, G), T0 = 2.75, T1 = 4.75, NS = 40;
        a.prof = la; a.z = 0.55 * la; a.x = o.sens * (dx * la - 0.1 * entre(5.1, 5.6, 8.2, 8.9, G)); a.pk = 6; a.y = 0.02 * Math.sin(G * 2) * la + 0.05 * entre(6.4, 6.6, 8.2, 8.6, G) * Math.abs(Math.sin(G * 5));
        const B = o.vu.B || (o.vu.B = new V3(f.pos.x + o.sens * dx * s, f.pos.y, f.pos.z + 0.55 * s + 0.14)), mur = (x, y) => new V3(B.x + o.sens * x * s, B.y + y * s, B.z);
        const arc = (u) => { const w = PI * (1.14 + 0.72 * u); return mur(1.02 + 0.31 * Math.cos(w), 0.02 + 0.31 * Math.sin(w)); };
        if (!o.vu.M) o.vu.M = [[[2.1, () => mur(1.17, 0.2)], ...Array.from({ length: NS + 1 }, (_, i) => [T0 + ((T1 - T0) * i) / NS, () => arc(1 - i / NS)])], [[1.5, () => mur(0.87, 0.2)], [1.75, () => mur(0.87, 0.2)]]];
        a.main = [main(o, o.vu.M[0], G, 0), main(o, o.vu.M[1], G, 0)];
        if (o.fois("o", G, 0.1)) o.degager(1.6), (o.vu.P = []), (o.vu.T = []);
        [[1.5, 0.87], [2.1, 1.17]].forEach(([t, x], k) => { if (o.fois("t" + k, G, t)) { o.vu.P[k] = [o.objet(EMPREINTE(K), mur(x, 0.2), 0.01, 30), G]; son("toc", { v: 0.55, h: 0.8 + 0.1 * k }); K.onde(f, [x, 0.2, 0.14 * o.sens], 0.5); } });
        const P = o.vu.P || [], L = o.vu.T || [], vague = (k) => entre(5.3 + 0.1 * k, 5.55 + 0.1 * k, 5.7 + 0.1 * k, 6.2 + 0.1 * k, G) + entre(6.9 + 0.1 * k, 7.15 + 0.1 * k, 7.3 + 0.1 * k, 7.8 + 0.1 * k, G);
        P.forEach(([p, t0], k) => { p.t = Math.max(p.t, 1); p.s = s * 0.36 * lisse(0, 0.3, G - t0) * (1 + 0.05 * Math.sin(G * 4 + k) + 0.35 * vague(k)) * Math.max(0.001, 1 - fin); });
        /* le trait suit exactement le bout du filament */
        for (let i = 0; i <= NS; i++) if (o.fois("l" + i, G, T0 + ((T1 - T0) * i) / NS)) { L.push([o.objet(PERLE(K), arc(1 - i / NS), 0.01, 30), i, G]); i || son("frou", { v: 0.8, h: 1.2 }); }
        L.forEach(([l, i, t0]) => { l.t = Math.max(l.t, 1); l.s = Math.max(0.001, s * 0.095 * lisse(-0.05, 0.12, G - t0) * (1 + 0.3 * vague(1.5 + i * 0.1)) * (1 - fin)); });
        if (G > T0 && G < T1 && o.rythme("po", 0.09)) o.trace(arc(1 - (G - T0) / (T1 - T0)), "#ffdf8a", 0.12, 0.8);
        if (o.fois("vit", G, 5.15)) { son("lueur", { n: 7 }); P.forEach(([p]) => o.etoile(p.sp.position.clone(), 0.24, 1.4)); }
        a.mine = G < 0.9 ? "curieux" : G < 5.1 ? "content" : G < 6.2 ? "surpris" : "rieur"; a.reg = G < 2.5 ? [0.8, 0.45] : G < 4.8 ? [0.8, -0.3] : [0.85, 0]; if (G > 1.2 && G < 4.8) a.paup = [0.3, -0.6, 0.1, 0.3];
        if (o.fois("coeur", G, 7.4)) K.emote(f, "heart");
      } },
      /* la harpe : une petite harpe d'or apparaît contre lui ; les yeux fermés, il en joue à deux mains, UNE DE CHAQUE CÔTÉ DES CORDES (demandé, 1er janv. 2027). Chaque note part quand le bout du filament touche SA corde :
         une vague sur toutes les cordes, la mélodie d'une main (cordes courtes, près de lui), la basse de l'autre (cordes longues), un accord roulé pour finir */
      { duree: 12.8, place: 1.75, fais(a, G, o) {
        const { entre, lisse, K, f, dt } = o, s = f.sc || 1, la = entre(0.1, 1, 11.8, 12.8, G), dx = (o.vu.dx = o.vu.dx === undefined ? o.cadrer(1.75) : o.vu.dx), TM = 0.46, T0 = 2.75, TF = T0 + 15 * TM + 0.1, n = lisse(0.45, 1.15, G) * (1 - lisse(11.2, 11.9, G)), jeu = entre(1, 1.6, TF + 0.5, TF + 1.2, G), H = window.HARPEG;
        a.prof = la; a.x = o.sens * dx * la; a.pk = 3; a.rl = 0.04 * jeu * Math.sin((G * PI) / (TM * 4)); a.pt = 0.04 * jeu * Math.sin((G * PI) / (TM * 2)); a.y = 0.015 * jeu * Math.sin(G * 1.7);
        if (o.fois("h", G, 0.4)) {
          o.degager(1.7); const h = (o.vu.h = dresser(o, f.pos.x + o.sens * dx * s, f.pos.y, f.pos.z));
          /* droite = mélodie, cordes courtes près de lui ; gauche = basse, cordes longues, de l'autre côté : elle répond entre les notes de la droite */
          const ME = [7, 9, 11, 12, 11, 9, 10, 8, 9, 11, 10, 12, 11, 10, 9], BA = [[0, 1], [1, 4], [2, 3], [4, 0], [5, 3], [6, 4], [8, 2], [9, 5], [10, 5], [12, 3], [13, 5], [14, 1]], pt = (k, c) => () => h.point(k, 0, c > 0 ? 0.1 : -0.1, c * 0.035);
          /* partition : [heure, corde, force, au métronome ?] ; la vague d'entrée et l'accord passent d'une main à l'autre */
          const V = NOTES.map((_, k) => [1.5 + 0.075 * k, k, 0.11 + 0.011 * k]), R = [1, 3, 5, 7, 9, 11].map((k, i) => [TF + 0.11 * i, k, 0.34 - 0.02 * i]);
          const A = [...V.slice(6), ...ME.map((k, i) => [T0 + TM * i, k, i % 4 ? 0.42 : 0.52, 1]), ...R.slice(3)], B = [...V.slice(0, 6), ...BA.map(([i, k]) => [T0 + TM * i, k, i % 2 ? 0.24 : 0.34]), ...R.slice(0, 3)];
          o.vu.E = [...A, ...B]; o.vu.M = [A, B].map((P, i) => P.map((q) => [q[0], pt(q[1], i ? -1 : 1)])); o.vu.N = [1, -1].map((c) => h.hors(c));
        }
        const h = o.vu.h;
        if (h) {
          h.upd(dt, n);
          const DE = 0.06; /* le son part 0,06 s après l'image qui l'annonce : la main et la corde sont calées dessus */
          a.main = o.vu.M.map((P, i) => main(o, P, G - DE, i ? 0.15 : 0.13, 0.5, 0.9, o.vu.N[i]));
          if (H && o.fois("son", G, 1.3)) { H.ouvrir(); o.fini(() => H.fermer(0.4)); }
          o.vu.E.forEach((q, j) => { if (!o.fois("e" + j, G, q[0])) return; let d = DE - (G - q[0]); if (H) { if (q[3]) d = H.temps(d, TM); H.note(NOTES[q[1]], q[2] + 0.03 * Math.random(), d); } h.pince(q[1], d); if (q[3]) { o.trace(h.point(q[1], 0, 0.02), ["#ffcf5a", "#ff9f86", "#7fe0d0", "#b6a4f4"][j % 4], 0.24, 1.4, { vy: 0.45 }); } });
          if (H && o.fois("taire", G, 11.3)) H.fermer(1.1);
        }
        if (o.fois("n1", G, 3.9) || o.fois("n2", G, 6.6) || o.fois("n3", G, TF + 0.7)) K.emote(f, "note");
        a.mine = G < 1.4 ? "curieux" : G < TF + 0.8 ? "content" : "rieur"; if (jeu > 0.5 && G > 2.3 && G < TF + 0.4) a.paup = [-0.16, -0.24, 0, 0.75]; else a.reg = [0.75, 0.25];
      } },
    ],
    /* sa vie : il va partout, lentement, filaments devant ; il goûte chaque flocon du bout des filaments. Repos : une gorgée d'air en surface, deux bulles par les ouïes */
    vivre(K, f) {
      let air = 0, tat = 0;
      f.repas = () => (tat = 0);
      f.vToc = (q, v) => { f.ft = K.bump(q, 0.08, 0.42) + K.bump(q, 0.5, 0.86); [0.26, 0.68].forEach((s, i) => !v["o" + i] && q > s && ((v["o" + i] = 1), K.onde(f, [0.9, -0.3, 0.05], 0.6))); };
      return {
        avant(dt) {
          if (K.sigPret(f, dt, 20, 32)) (f.mode = "sig"), f.tgt.set(f.pos.x, K.B.y1 + 0.3, f.pos.z);
          if (f.mode === "sig" && !f.couche && f.pos.distanceTo(f.tgt) < 0.35) (f.mode = null), (air = 2.8), (f.ab = 0), (f.pause = 2.8);
        },
        geste(a, dt) {
          if (f.mange && f.vise) a.fil = [1.3 + 0.25 * Math.sin((tat += dt) * 8), 1.1 + 0.25 * Math.sin(tat * 8 + 2), 0.05];
          if (f.vis && f.vis.ph === "toc") (a.fil = [1.9 * (f.ft || 0), 0.3, 0]), (a.filv = 12); else if (f.vis && f.vis.ph === "dep") a.fil = [1.9 + 0.35 * Math.sin(f.vis.t * 7), 0.2, 0];
          if (air > 0) { air = Math.max(0, air - dt); const q = 1 - air / 2.8; a.pt += 0.42 * K.bump(q, 0, 0.6); a.bou += 1.1 * K.bump(q, 0.08, 0.4); a.reg = [0.3, 0.7]; if (q > 0.72 && !f.ab) (f.ab = 1), [1, -1].forEach((d) => K.bulle(f.g.localToWorld(new K.V3(0.28, 0.02, 0.2 * d)), 0.1, 2, 0.35)); }
        },
      };
    }, museau: 7, peau: [32, 20, 112, 60],
    profil: [[38, 44, 56.4, 0.34], [48, 40.6, 59.6, 0.38], [60, 34, 66.4, 0.42], [76, 28.4, 71.8, 0.45], [92, 26.2, 73, 0.47], [106, 28.4, 70.8, 0.5], [118, 34, 65.8, 0.55], [128, 40.6, 60.6, 0.62], [137, 46, 55.8, 0.74]],
    fond: (g, { deg }) => deg(g, [0, 25, 0, 74], [[0, "#8d7a9a"], [0.35, "#b8a4b4"], [0.7, "#e0cfcc"], [1, "#f6ded0"]]),
    pigments: ["rgba(150,190,206,1)", "rgba(206,150,140,1)", "rgba(140,120,170,1)", "rgba(246,206,176,1)"], pres: ["rgba(170,140,160,1)", "rgba(222,160,130,1)"], loin: ["rgba(246,190,150,1)", "rgba(186,176,214,1)", "rgba(160,206,206,1)", "rgba(250,220,196,1)"],
    voile: [[176, 156, 176], [190, 166, 180], [224, 190, 184], [250, 214, 180], [246, 226, 222]], rayon: "#fffaf2", rayonA: 0.55, sec: "#8a5a62", plein: 1, pli: [140, 112, 140],
    cil: "#3a2c40", iris: "#b06a34", oeil: [124, 45.6], paupiere: "#b9a3b1", oeilT: 0.9, nez: [136.5, 50.8], bouche: [136.8, 50.9, 4.8], trait: 0.95, levre: "#7a3f44", joue: [121, 55.5, 5.4],
    motif(g, O, R) {
      /* gorge orangée du vrai mâle */
      flou(g, [84, 46, 60, 36], 3, (q) => { q.fillStyle = "#f08a4a"; q.fill(new Path2D("M138 56C124 58 108 57 92 82L142 82Z")); });
      /* les perles : rangées décalées, chacune avec son reflet ; plus petites vers la tête et la queue */
      for (let r = 0, y = 27; y < 74; y += 4.3, r++) for (let x = 42 + (r % 2) * 2.5; x < 117; x += 5) { const t = (0.55 + 0.55 * Math.sin(PI * Math.min(1, Math.max(0, (x - 38) / 84)))) * (0.85 + 0.3 * R()), d = 1 - lisse(56, 72, y) * lisse(84, 100, x) * 0.7; g.globalAlpha = 0.3 * d; g.fillStyle = "#6a5578"; g.beginPath(); g.arc(x + 0.3, y + 0.5, 1.85 * t, 0, 7); g.fill(); g.globalAlpha = 0.94 * d; g.fillStyle = rond(g, x - 0.4, y - 0.5, 0.1, 1.8 * t, [[0, "#ffffff"], [0.6, "#fff6ee"], [1, "#e9dcf0"]]); g.beginPath(); g.arc(x, y, 1.5 * t, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      /* la ligne en zigzag, de l'œil à la tache de la queue */
      let d = "M108 50"; for (let i = 1; i <= 17; i++) d += `L${108 - i * 3.6} ${50 + (i % 2 ? 1.3 : -1.3)}`; trait(g, d, "#4a3550", 2, 0.72); trait(g, "M137 50.5L128 49.5", "#4a3550", 1.2, 0.25);
      flou(g, [36, 40, 20, 20], 1, (q) => { q.fillStyle = "#3f2c48"; q.beginPath(); q.arc(45.5, 50, 3.6, 0, 7); q.fill(); });
    },
    dessus(g) { ouie(g, "M113 36Q106 50 114 63.5", "#7a5c76", "#fff4ea"); g.fillStyle = "#f5b741"; [[70, 42, 1.5], [88, 60, 1.6], [98, 40, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 121, 55.5, "255,110,96", 5.4); },
    poils: { ecart: 0.066, grandeur: 0.74, tourne: -0.12, sourcil: [124.2, 38.3], coin: [131, 53], barbe: [[-0.1, 0, -0.04], [-0.11, 0, -0.04], [-0.12, 0, -0.04], [-0.13, 0, -0.04]] },
    nageoires: [
      { nom: "caud", pied: [[41.5, 44.8], [41.5, 55.6]], rayons: [[0, 146, 28, 0.1], [0.14, 154, 37, 0.06], [0.5, 180, 28, 0], [0.86, 206, 37, -0.06], [1, 214, 28, -0.1]], n: 14, lobes: 7, creux: 0.035, coin: 0.16, vie: [0.28, 1.5, 0.4, 1, 0.07], nu: 20, nv: 9 },
      { nom: "dos", dos: [91, 69], rayons: [[0, 110, 12, 0.05], [0.2, 112, 25, 0.1], [0.55, 126, 38, 0.16], [0.82, 146, 40, 0.14], [1, 162, 26, 0.06]], n: 10, lobes: 4, creux: 0.07, pointe: 1, vie: [0.15, 1.5, -2, 1.2, 0.07], nu: 16, nv: 9 },
      { nom: "anale", bas: [108, 44.5], rayons: [[0, 262, 8, 0], [0.18, 258, 15, -0.04], [0.55, 246, 25, -0.06], [0.86, 228, 35, -0.06], [1, 212, 28, 0]], n: 24, lobes: 12, creux: 0.15, pointe: 1, vie: [0.15, 1.4, -4.4, 1.25, 0.07, 1.6], nu: 36, nv: 8 },
      { nom: "ventre", fil: 1, paire: 1, pied: [[114.5, 65.6], [112, 66.8]], z: 0.05, rayons: [[0, 250, 76, -0.24], [0.5, 249, 84, -0.25], [1, 248, 78, -0.25]], n: 2, lobes: 1, creux: 0, coin: 0.15, ecart: 0.12, decale: 1.3, vie: [0.1, 2.3, -0.3, 0.9, 0.06], voile: [[238, 150, 96], [244, 160, 100], [250, 184, 120], [255, 214, 150], [255, 228, 180]], nu: 5, nv: 18, trait: 0.6, or: 0.55 },
      { nom: "pect", paire: 1, bombe: 1.6, pied: [[109, 48.5], [107.8, 56]], rayons: [[0, 158, 18, 0], [0.3, 174, 26, 0], [0.7, 198, 25, 0], [1, 218, 17, 0]], n: 11, lobes: 11, creux: 0.03, coin: 0.2, ecart: 0.72, vie: [0.42, 1.1, -1.3, 1, 0.05], voile: [[190, 168, 182], [214, 192, 198], [236, 218, 214], [250, 240, 232], [240, 226, 240]], plein: 0, or: 0.5, trait: 0.5 },
    ] };

  /* ---------- POISSON ROUGE (Carassius auratus) : jeune, étourdi, il change d'idée en route. Corps trapu, grandes écailles, queue fourchue ---------- */
  const ETOURDI = { ...VIF, rameur: 0, tour: 1.7, vit: [0.28, 0.36], onde: 2, souple: 0.1, rame: 3.6, vif: 1, oeilv: 5, clin: 0.24, entre: [1.8, 4.6], repos: [0.74, -0.86, 0.06, 0.1], duree: 5.4, calme: null,
    /* il regarde partout, sauf ici… ah, te voilà ! */
    geste(a, G, { entre, f, K }) { const la = entre(0, 0.5, 4.6, 5.4, G), ou = entre(0.5, 0.8, 2, 2.3, G), la2 = entre(2.3, 2.6, 4.3, 4.9, G); a.face = 0.7 * la; a.z = 0.25 * la + 0.25 * la2; a.pk = 14; a.rl = 0.16 * ou * Math.sin(G * 5); a.reg = ou > 0.3 ? [0.9 * Math.sin(G * 5), 0.5 * Math.cos(G * 3.5)] : [0.1, 0.05]; a.pt = 0.1 * la2 * Math.abs(Math.sin(G * 6)); a.mine = G < 2.3 ? "curieux" : G < 2.9 ? "surpris" : "rieur"; if (G > 2.8 && !f.dit) (f.dit = 1), K.emote(f, "note"); } };
  const CAILLOU = (K) => image(K, "caillou", 96, 96, (g) => { const q = new Path2D("M20 58C14 40 28 22 48 20C70 18 84 34 82 54C80 72 62 80 44 78C32 77 23 70 20 58Z"); g.fillStyle = rond(g, 38, 36, 4, 56, [[0, "#f2e4d4"], [0.5, "#c3aa9a"], [1, "#846a70"]]); g.fill(q); g.save(); g.clip(q); trait(g, "M22 50Q46 38 82 52", "#fff3e2", 5, 0.6); trait(g, "M30 66Q52 58 76 66", "#7a5f6a", 3, 0.35); g.restore(); trait(g, q, "#5f4750", 2.4, 0.7); });
  const QUOI = (K) => image(K, "quoi", 128, 128, (g) => { g.fillStyle = "rgba(255,252,242,.96)"; g.beginPath(); g.arc(64, 54, 46, 0, 7); g.fill(); g.beginPath(); g.arc(34, 106, 9, 0, 7); g.fill(); g.strokeStyle = "#efb047"; g.lineWidth = 3; g.beginPath(); g.arc(64, 54, 46, 0, 7); g.stroke(); trait(g, "M50 44C50 30 78 28 78 44C78 55 64 54 64 66", "#e0653a", 9); g.fillStyle = "#e0653a"; g.beginPath(); g.arc(64, 82, 6, 0, 7); g.fill(); });
  const BOCAL = (K) => image(K, "bocal", 512, 512, (g) => {
    const q = new Path2D("M176 62C60 110 30 200 34 282C40 400 130 466 256 466C382 466 472 400 478 282C482 200 452 110 336 62"); g.fillStyle = rond(g, 256, 280, 120, 232, [[0, "rgba(220,244,255,0)"], [0.8, "rgba(210,240,255,.12)"], [1, "rgba(200,236,255,.3)"]]); g.fill(q);
    trait(g, q, "#5fa9d6", 15, 0.4); trait(g, q, "#f4fcff", 6, 1); g.strokeStyle = "rgba(244,252,255,.95)"; g.lineWidth = 7; g.beginPath(); g.ellipse(256, 62, 82, 16, 0, 0, 7); g.stroke(); trait(g, "M84 190C66 236 66 300 92 350", "#ffffff", 13, 0.75); trait(g, "M104 376Q112 388 122 396", "#ffffff", 12, 0.7); trait(g, "M424 180Q446 226 444 270", "#ffffff", 7, 0.5);
  });
  const rouge = { id: "rouge", age: "jeune", S: 0.0132, c: [89, 50], ame: ETOURDI, taille: [0.66, 0.73], lueur: "#ffe9b0",
    gestes: [
      /* le caillou : il fouille le sable la bouche pleine, mâche, sent quelque chose de dur et le CRACHE (demandé plus naturel, 1er janv. 2027) : il recule la tête,
         serre les lèvres, pousse d'un coup, le caillou SORT DE SA BOUCHE (caché dedans, puis entre les lèvres), file, freiné par l'eau, et coule en se balançant.
         Il le regarde… qu'est-ce qu'il faisait déjà ? Oh ! un caillou ! Il le gobe… et oublie encore */
      { duree: 12, place: 1.35, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, TC = 4.25, la = entre(0.1, 0.7, 11.2, 12, G), bas = Math.min(0.75, Math.max(0.3, o.bas)), pl = entre(0.5, 1.3, 2.7, 3.5, G), va = entre(8, 8.5, 8.7, 9.4, G), dx = (o.vu.dx = o.vu.dx === undefined ? o.cadrer(1.35) : o.vu.dx);
        if (f.fiche && !o.vu.la) (o.vu.la = 1), (f.large = 3.9 * s), o.fini(() => (f.large = 0)); /* dans la fiche, on recule : le caillou reste à l'écran */
        /* élan (il se ramasse, 0,35 s), poussée (0,09 s), contrecoup : l'eau poussée devant le fait reculer un peu */
        const elan = lisse(TC - 0.42, TC - 0.1, G) * (1 - lisse(TC - 0.06, TC + 0.03, G)), pousse = lisse(TC - 0.06, TC + 0.03, G) * (1 - lisse(TC + 0.1, TC + 0.5, G)), recul = lisse(TC + 0.08, TC + 0.5, G) * (1 - lisse(TC + 0.7, TC + 1.6, G)), mache = entre(2.5, 2.9, TC - 0.75, TC - 0.5, G);
        a.prof = 0.95 * la; a.pk = 14; a.y = -bas * pl - 0.24 * va; a.pt = -0.95 * pl - 0.34 * va + 0.17 * elan - 0.1 * pousse + 0.03 * mache * Math.sin(G * 11); a.x = o.sens * (dx * la + 0.16 * va - 0.09 * elan + 0.1 * pousse - 0.07 * recul); if (G > 1.3 && G < 2.7) f.wig = Math.max(f.wig, 0.9);
        const nez = (x) => lieu(o, x, -0.032), GRAIN = ["#e8d2a2", "#d8bd8a", "#f4e6c2"], grain = (p, t, vy) => o.trace(p, GRAIN[Math.floor(Math.random() * 3)], t, 1.3, { vy });
        if (G > 1.3 && G < 2.8 && o.rythme("s", 0.06)) grain(lieu(o, 0.72, 0), 0.26, 0.25 + 0.3 * Math.random());
        /* il mâche : des grains retombent de sa bouche et de ses ouïes, comme chez les vrais */
        if (mache > 0.4 && o.rythme("m", 0.13)) grain(Math.random() < 0.5 ? nez(0.66) : lieu(o, 0.25, -0.16, 0.2 * o.sens), 0.11, -0.28 - 0.15 * Math.random());
        if (o.fois("crache", G, TC)) {
          const c = (o.vu.c = o.objet(CAILLOU(K), nez(0.5), 0.1 * s, 30)); c.t = 1; son("pop", { v: 0.9, h: 0.75 });
          o.vu.p = nez(0.52); o.vu.v = lieu(o, 1.52, 0.06).sub(lieu(o, 0.52, -0.032)).multiplyScalar(2.7); o.vu.v.z *= 0.3;
          for (let i = 0; i < 7; i++) { grain(nez(0.68 + 0.05 * i), 0.12 + 0.03 * (i % 3), -0.05 - 0.05 * i); } [0, 1, 2].forEach((i) => o.bulle(nez(0.7 + 0.06 * i), 0.05 + 0.02 * i, 1.3, 0.4));
        }
        const c = o.vu.c, TG = 8.62;
        if (c && G < TG) {
          const t = G - TC, d = o.dt, v = o.vu.v, p = o.vu.p;
          /* l'eau freine : il part vite, ralentit, puis coule à sa petite vitesse, en se balançant comme un caillou plat */
          if (t < 0.09) p.copy(nez(0.52 + 2.6 * t)); /* entre ses lèvres : il suit la bouche */ else if (G < TG - 0.3) { const fr = Math.exp(-d * 3.6); v.x *= fr; v.z *= fr; v.y = (v.y + 0.125 * s) * fr - 0.125 * s; p.addScaledVector(v, d); o.vu.g = p.clone(); }
          c.t = 1; c.sp.position.copy(p); c.sp.position.x += 0.03 * s * Math.sin(t * 2.3) * lisse(0.5, 1.4, t); c.sp.material.rotation = -o.sens * (2.2 * (1 - Math.exp(-t * 2.2))) + 0.22 * Math.sin(t * 2.3 + 0.8) * lisse(0.5, 1.4, t);
          c.s = s * (0.1 + 0.17 * lisse(0.02, 0.22, t));
          /* aspiré : il accélère vers la bouche et disparaît dedans */
          if (G > TG - 0.3) { const q = lisse(0, 1, (G - TG + 0.3) / 0.3) ** 2; c.sp.position.lerp(nez(0.55), q); c.s = s * (0.27 - 0.18 * q); }
        }
        if (o.fois("gobe", G, TG)) c && (c.L = 0.01), son("bulle", { h: 0.85 }), K.burst(nez(0.7), 5);
        if (o.fois("q1", G, 5.9)) o.vu.q = o.objet(QUOI(K), lieu(o, 0.62, 0.62), 0.48 * s, 2); if (o.fois("q2", G, 10)) o.vu.q = o.objet(QUOI(K), lieu(o, 0.62, 0.62), 0.48 * s, 1.7);
        if (o.vu.q) o.vu.q.sp.position.copy(lieu(o, 0.6, 0.62, 0.1)).y += 0.02 * Math.sin(G * 5);
        a.bou = 0.34 * mache * Math.max(0, Math.sin(G * 11)) + 0.9 * entre(8.2, 8.4, TG - 0.02, TG + 0.1, G) + 0.9 * pousse;
        const perdu = (G > 5.8 && G < 7.5) || G > 9.9; a.rl = perdu ? 0.1 * Math.sin(G * 3.4) * la : 0;
        a.mine = G < 0.6 ? "curieux" : G < 2.5 ? "gourmand" : G < TC - 0.5 ? "content" : G < TC - 0.07 ? "boudeur" : G < TC + 0.9 ? "surpris" : G < 5.8 ? "content" : perdu ? "curieux" : G < 8.1 ? "surpris" : G < TG ? "gourmand" : "savoure";
        if (elan > 0.2 || pousse > 0.3) a.paup = [0.05, -0.3, -0.2, 0.2]; /* il plisse les yeux en poussant */
        a.reg = perdu ? [0.9 * Math.sin(G * 2.6), 0.6] : G > TC && G < TG ? [0.8, -0.2 - 0.5 * lisse(TC, 7.5, G)] : [0.6, -0.3];
      } },
      /* le bocal : il se croit dans un bocal. Toc, un mur ; demi-tour, toc, un autre ; il pousse du bout du nez… il n'y a pas de bocal ! */
      { duree: 13, place: 2.1, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 0.8, 12.2, 13, G), dx = (o.vu.dx = o.vu.dx === undefined ? o.cadrer(2.1) : o.vu.dx), mo = (o.vu.mo = o.vu.mo === undefined ? o.monter(1.35) : o.vu.mo), T1 = 1.7, T2 = 4.1, T3 = 6.9, D = 3.15, MUR = 0.6;
        /* il tient tout entier dans le bocal : il revient au milieu avant chaque demi-tour. MUR = où il est quand son nez touche la paroi */
        const x = MUR * (lisse(0.9, T1, G) - lisse(T1 + 0.25, 2.6, G)) - MUR * (lisse(3.2, T2, G) - lisse(T2 + 0.25, 5, G)) + MUR * lisse(5.5, 6.3, G) + 0.9 * lisse(T3, 7.9, G) - (0.9 + MUR) * lisse(9.2, 10.6, G), coup = (t) => Math.exp(-(((G - t - 0.07) / 0.1) ** 2));
        a.prof = la; a.pk = 14; a.x = o.sens * (dx * la + x); a.y = mo * la;
        a.ry = o.sens * PI * (lisse(2.2, 3.1, G) + lisse(4.6, 5.5, G) + lisse(8.3, 9.2, G) + lisse(10.7, 11.6, G)); a.pt = -0.12 * (coup(T1) + coup(T2)) + 0.08 * entre(6.2, 6.5, 6.7, 7, G); a.rl = 0.12 * entre(7.8, 8, 9.4, 10, G) * Math.sin(G * 8);
        if (o.fois("place", G, 0.05)) o.degager(1.9, 1.5);
        if (o.fois("b", G, 0.4)) (o.vu.b = o.objet(BOCAL(K), f.g.position.clone(), D * s, 30)), (o.vu.b0 = [f.pos.x + o.sens * dx * s, f.pos.y + (mo + 0.02) * s, f.pos.z + 0.3]), (o.vu.b.sp.renderOrder = 20);
        const b = o.vu.b;
        if (b && G < T3 + 0.2) { b.t = Math.max(b.t, 1); b.sp.position.set(...o.vu.b0); b.s = D * s * (0.9 + 0.1 * lisse(0.4, 0.9, G)); b.o = lisse(0.4, 0.9, G) * (0.5 + 0.08 * Math.sin(G * 1.5) ** 2 + 0.42 * Math.min(1, coup(T1) + coup(T1 + 0.25) * 0.6 + coup(T2) + coup(T2 + 0.25) * 0.6 + entre(6.1, 6.4, 6.8, 7, G))); }
        [T1, T2].forEach((t, i) => { if (o.fois("t" + i, G, t)) { const p = lieu(o, 0.72, 0.02, 0.1); K.onde(f, [0.7, 0, 0], 0.8); son("toc", { v: 1.1, h: 1 - 0.1 * i }); for (let j = 0; j < 4; j++) { const q = p.clone(); q.y += 0.14 * (j - 1.5); o.etoile(q, 0.17, 0.9); } } });
        if (o.fois("pop", G, T3 + 0.15)) { b && (b.L = 0.01); son("pop", { v: 1.2 }); const c = o.vu.b0; for (let i = 0; i < 24; i++) { const w = i * 0.262; o.bulle(new K.V3(c[0] + 1.36 * s * Math.cos(w), c[1] + 1.22 * s * Math.sin(w), c[2] - 0.2), 0.08 + 0.05 * (i % 3), 1.2 + 0.2 * (i % 3), 0.4); } }
        a.mine = G < T1 ? "content" : G < 2.5 ? "surpris" : G < T2 ? "curieux" : G < 4.9 ? "surpris" : G < 6 ? "boudeur" : G < T3 ? "curieux" : G < 7.8 ? "surpris" : "rieur"; a.reg = [0.6, 0.05]; a.ouvre = 0.8 * entre(7.6, 8, 9.6, 10.2, G);
        if (o.fois("n", G, 8.1)) K.emote(f, "note");
      } },
    ],
    /* sa vie : il part d'un côté, oublie, repart de l'autre. Repos : il fouille le sable ; à table, il recrache le premier flocon puis le reprend */
    vivre(K, f) {
      let fou = 0, idee = 6 + 6 * Math.random(), quoi = 0, attente = 40 + 60 * Math.random(), pan = 0, chg = 0, bul = 0, cote = 1, haut = false, qm = null;
      const base = f.spd, DUREE = 7.6;
      /* la panique (demandé, 31 déc. 2026) : rare et au hasard (mesuré : une fois toutes les 2 à 7 min) ; il sursaute, court partout, s'arrête net… et ne sait plus pourquoi.
         Le toucher, le nourrir ou l'appeler le calme tout de suite. Jamais en mode calme. */
      const calmer = (fin) => { if (!pan) return; pan = 0; f.spd = base; f.hate = 1; f.boost = 0; attente = 90 + 150 * Math.random(); if (!fin) return; f.pause = 2.6; quoi = 2.6; qm = K.objet(QUOI(K), f.g.position, 0.48 * (f.sc || 1), 2.4); K.pickT(f); };
      f.paniquer = () => { if (!K.libre(f) || K.calme()) return !1; pan = DUREE; chg = 0; f.pause = 0.55; K.emote(f, "bang"); son("frou", { v: 1.1, h: 1.2 }); return !0; };
      f.repasFin = () => K.emote(f, "note");
      return {
        avant(dt) {
          if (!pan && (attente -= dt) < 0 && !f.paniquer()) attente = 5;
          if (pan) {
            f.bt = f.sigT = 9; idee = 9;
            if (f.vis || f.mange || f.couche || f.mode || f.busy > 0 || f.appel > 0) calmer(0);
            else if (!(f.pause > 0)) {
              f.hate = 3.4; f.spd = 1.15 / Math.max(0.5, K.VIE.k); f.boost = 0.3; f.wig = 1;
              if ((chg -= dt) < 0 || f.pos.distanceTo(f.tgt) < 0.5) { chg = 1.5 + 0.8 * Math.random(); cote = -cote; haut = Math.random() < 0.8 ? !haut : haut; /* d'un bord à l'autre, tantôt en haut, tantôt en bas */ f.tgt.set(cote * (K.B.x + 0.1) * (0.75 + 0.25 * Math.random()), K.B.y0 + (K.B.y1 - K.B.y0) * (haut ? 0.6 + 0.4 * Math.random() : 0.3 * Math.random()), -1.4 + 2.2 * Math.random()); f.tgt.y = Math.max(f.tgt.y, K.plancher(f, f.tgt.z)); }
              if ((bul -= dt) < 0) (bul = 0.13), K.bulle(f.g.localToWorld(new K.V3(-0.5, 0.05, 0)), 0.05 + 0.06 * Math.random(), 1.1, 0.3);
              if ((pan -= dt) <= 0) (pan = 0.01), calmer(1);
            }
          }
          if (qm) { if (qm.t < qm.L) qm.sp.position.copy(f.g.localToWorld(new K.V3(0.5, 0.62, 0))); else qm = null; }
          if (K.sigPret(f, dt, 17, 28)) (f.mode = "sig"), f.tgt.set(f.pos.x, K.B.sy + 0.45, Math.min(-0.4, f.pos.z));
          if (f.mode === "sig" && !f.couche && f.pos.distanceTo(f.tgt) < 0.4) (f.mode = null), (fou = 2.8), (f.pause = 2.8), (f.fp = 0);
          if (f.mode === "sig" && (f.st = (f.st || 0) + dt) > 9) (f.mode = null), (f.st = 0); if (f.mode !== "sig") f.st = 0;
          /* il change d'idée : un arrêt, un regard perdu, et le voilà parti ailleurs */
          if (!f.mode && !f.mange && !f.vis && !f.couche && !(f.pause > 0) && !(f.busy > 0) && (idee -= dt) < 0) (idee = 9 + 10 * Math.random()), (quoi = 1.3), (f.pause = 1.1), K.pickT(f);
        },
        geste(a, dt) {
          if (pan) (a.mine = "surpris"), (a.reg = [0.7 * Math.sin(pan * 7), 0.3 * Math.cos(pan * 9)]), (a.ouvre += 0.5), (a.rl += 0.1 * Math.sin(pan * 13));
          if (quoi > 0) (quoi = Math.max(0, quoi - dt)), (a.mine = "curieux"), (a.reg = [0.8 * Math.sin(quoi * 9), 0.5]), (a.rl += 0.1 * Math.sin(quoi * 5));
          if (fou > 0) { fou = Math.max(0, fou - dt); const q = 1 - fou / 2.8; a.pt -= 0.85 * K.bump(q, 0.02, 0.98); f.wig = Math.max(f.wig, 0.6 * K.bump(q, 0.2, 0.8)); [0.4, 0.62].forEach((s, i) => { if (q > s && (f.fp || 0) <= i) (f.fp = i + 1), K.poussiere(new K.V3(f.g.position.x + 0.4 * Math.cos(f.yaw), K.B.sy + 0.12, f.g.position.z), 6); }); }
        },
      };
    }, museau: 8, peau: [34, 18, 112, 66],
    profil: [[40, 43.6, 56.6, 0.42], [50, 39.8, 60.4, 0.5], [62, 32.4, 68.4, 0.6], [78, 25.8, 75.4, 0.68], [94, 23.8, 77.6, 0.72], [108, 26.4, 75.4, 0.75], [120, 32.6, 69.8, 0.78], [130, 39.6, 64, 0.82], [138.5, 45.6, 58.8, 0.87]],
    fond: (g, { deg }) => deg(g, [0, 23, 0, 78], [[0, "#e2452c"], [0.34, "#f56a35"], [0.66, "#ff9a4e"], [1, "#ffdc9c"]]),
    pigments: ["rgba(255,120,60,1)", "rgba(226,60,52,1)", "rgba(255,206,110,1)", "rgba(250,130,120,1)"], pres: ["rgba(244,90,50,1)", "rgba(255,170,84,1)"], loin: ["rgba(255,176,120,1)", "rgba(255,216,150,1)", "rgba(246,150,160,1)", "rgba(255,140,80,1)"],
    voile: [[242, 104, 54], [250, 128, 68], [255, 172, 110], [255, 220, 172], [255, 232, 214]], rayon: "#fff3da", rayonA: 0.6, sec: "#c8472e", plein: 1, pli: [226, 82, 44],
    ecailles: [44, 117, 24, 77, "#b93a24", "#ffe3a8", 7.2], cil: "#5a2a26", iris: "#8a5632", oeil: [120.5, 44.6], paupiere: "#f47845", oeilT: 1.08, nez: [138, 52.4], bouche: [138.3, 52.4, 8.2], rond: 2.8, levre: "#9a3524", joue: [119, 59.5],
    dessus(g) { ouie(g, "M109 31.5Q100.5 50 110 69.5", "#b8402a", "#ffe0a8"); flou(g, [44, 24, 76, 20], 1.8, (q) => trait(q, "M56 38Q84 26 108 33", "#ffd28a", 3.6, 0.55)); g.fillStyle = "#ffdf7e"; [[64, 52, 1.5], [80, 62, 1.7], [92, 46, 1.4]].forEach((q) => etoile(g, ...q)); joue(g, 119, 59.5, "255,70,84", 6.4); },
    nageoires: [
      { nom: "caud", volume: [0.24, 3], pied: [[43.5, 44.4], [43.5, 56]], rayons: [[0, 136, 40, 0.12], [0.16, 146, 47, 0.08], [0.36, 164, 33, 0.03], [0.5, 180, 24, 0], [0.64, 196, 33, -0.03], [0.84, 214, 47, -0.08], [1, 224, 40, -0.12]], n: 18, lobes: 9, creux: 0.04, pointe: 1, vie: [0.34, 1.8, 0.5, 1, 0.1], nu: 26, nv: 11 },
      { nom: "dos", dos: [106, 60], rayons: [[0, 110, 13, 0.08], [0.1, 112, 26, 0.1], [0.35, 120, 29, 0.1], [0.7, 138, 22, 0.08], [1, 158, 15, 0]], n: 15, lobes: 15, creux: 0.04, vie: [0.13, 1.3, -3, 1.45, 0.06], nu: 26, nv: 8 },
      { nom: "anale", bas: [68, 56], rayons: [[0, 258, 12, 0], [0.3, 246, 22, -0.08], [0.7, 230, 25, -0.08], [1, 214, 18, 0]], n: 7, lobes: 7, creux: 0.04, vie: [0.15, 1.3, -1.4, 1.4, 0.06, 2] },
      { nom: "ventre", paire: 1, pied: [[94, 76.4], [87, 76.6]], z: 0.08, rayons: [[0, 256, 16, -0.04], [0.35, 244, 24, -0.08], [0.75, 228, 23, -0.06], [1, 214, 16, 0]], n: 8, lobes: 8, creux: 0.03, coin: 0.18, ecart: 0.3, decale: 1.5, vie: [0.14, 1.3, -0.9, 1.3, 0.05, 1] },
      { nom: "pect", paire: 1, bombe: 2.2, pied: [[103.6, 57.5], [102, 65.5]], rayons: [[0, 176, 19, -0.04], [0.3, 194, 26, -0.06], [0.7, 216, 24, -0.05], [1, 236, 16, 0]], n: 11, lobes: 11, creux: 0.03, coin: 0.18, ecart: 0.68, vie: [0.44, 1.15, -1, 1, 0.05], nu: 15, nv: 9 },
    ] };

  /* ---------- DISCUS « pigeon blood » (Symphysodon) : adulte, parent tendre, au milieu du bassin. Une assiette ronde, des rayures qui disent son humeur ---------- */
  const TENDRE = { ...AMIE, sourire: 0.9, tour: 1.15, vit: [0.2, 0.25], onde: 1.2, souple: 0.04, rame: 2.4, vif: 0.45, oeilv: 2.4, clin: 0.7, repos: [0.44, -0.74, 0.18, 0.25], duree: 6.2, calme: (a, t) => { a.rl = 0.03 * Math.sin(t * 0.5); },
    /* il s'approche, penche la tête, et te couve du regard */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1.3, 5.1, 6.2, G), pe = entre(1.2, 2, 4, 4.8, G); a.face = 0.6 * la; a.z = 0.5 * la; a.pk = 3.4; a.rl = 0.24 * pe; a.pt = -0.08 * pe; a.ouvre = 0.6 * la; a.paup = pe > 0.3 ? [0.16, -0.5, 0.16, 0.5] : null; a.reg = [0.1, -0.1]; a.mine = "content"; if (G > 2.4 && !f.dit) (f.dit = 1), K.emote(f, "heart"); } };
  const PETIT = (K, d) => image(K, "petit" + d, 128, 128, (g) => {
    if (d < 0) g.translate(128, 0), g.scale(-1, 1); const q = new Path2D("M108 64C100 40 76 30 56 38C44 42 36 52 32 60L14 50Q20 64 14 78L32 68C36 78 44 88 56 92C76 98 100 88 108 64Z");
    g.fillStyle = deg(g, [0, 34, 0, 94], [[0, "#ff9a68"], [0.55, "#ffd0a0"], [1, "#fff0dc"]]); g.fill(q); g.save(); g.clip(q); [48, 62, 76].forEach((x) => trait(g, `M${x} 30Q${x - 5} 64 ${x} 98`, "#e05a48", 4.5, 0.5)); g.restore(); trait(g, q, "#efb047", 2.6, 0.95); g.fillStyle = "#fff8ee"; g.beginPath(); g.arc(91, 58, 8, 0, 7); g.fill(); g.fillStyle = "#3c2430"; g.beginPath(); g.arc(92.5, 58, 5.4, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(90.5, 56, 1.9, 0, 7); g.fill(); });
  const NICHE = [[0.16, -0.22], [-0.04, 0.2], [-0.22, -0.04], [0.1, 0.02], [-0.1, -0.3], [-0.28, 0.2]];
  const discus = { id: "discus", age: "adulte", S: 0.0138, c: [86, 50], ame: TENDRE, taille: [0.72, 0.78], ombre: [1.2, 0.45], lueur: "#aef2f6", raye: "#cf3340",
    gestes: [
      /* les petits : six tout petits discus arrivent en file, se collent à ses flancs pour téter leur lait de peau (les vrais le font) ; il ferme les yeux, ils repartent */
      { duree: 12, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 1, 11, 12, G), dodo = entre(3.9, 4.6, 7.6, 8.1, G);
        a.prof = 0.96 * la; a.pk = 3.4; a.rl = 0.05 * dodo * Math.sin(G * 1.4); a.pt = 0.03 * Math.sin(G * 1.2) * la; a.ouvre = 0.9 * entre(2.4, 3.4, 8, 9, G);
        if (o.fois("la", G, 0.6)) o.vu.P = NICHE.map(() => o.objet(PETIT(K, o.sens), lieu(o, -2.4, 0), 0.01, 30));
        (o.vu.P || []).forEach((p, i) => {
          const t0 = 0.9 + 0.28 * i, t1 = 8.2 + 0.22 * i, v = lisse(t0, t0 + 1.9, G), r = lisse(t1, t1 + 2, G), [nx, ny] = NICHE[i], tete = 0.05 * Math.sin(G * 9 + i * 2) * (v - r > 0.98 ? 1 : 0), x0 = -2.3 + 0.1 * i, x = x0 + (nx - x0) * v + 2.4 * r, y = ny * v + (1 - v) * (0.25 * Math.sin(G * 2.6 - i * 0.7)) + r * (0.3 - ny) * 0.8 + 0.1 * Math.sin(r * 9 - i), z = 0.3 + 0.12 * Math.sin(PI * v);
          p.t = Math.max(p.t, 1); p.sp.position.copy(lieu(o, x + tete * 0.4, y, z)); p.sp.material.rotation = o.sens * (0.16 * Math.sin(G * 7 + i) + 0.4 * (v - r > 0.98 ? Math.sin(i * 2.1) : 0)); p.s = 0.3 * s * lisse(t0 - 0.2, t0 + 0.3, G) * (1 - lisse(t1 + 1.4, t1 + 2, G)); p.o = 1;
        });
        a.mine = G < 1.1 ? "curieux" : "content"; a.reg = G < 3.6 ? [-0.8, 0.05] : G > 8 ? [0.7, 0.25] : [0, -0.2]; if (dodo > 0.3) a.paup = [-0.16, -0.24, 0, 0.75];
        if (o.fois("c1", G, 4.9) || o.fois("c2", G, 6.5)) K.emote(f, "heart");
        o.lueur(-0.5 + 1.1 * lisse(4, 7.4, G), 0.22 * dodo); if (o.fois("au revoir", G, 9.4)) K.emote(f, "note");
      } },
      /* la frousse : une bulle éclate, il pâlit d'un coup, toutes ses rayures s'effacent ; personne… il souffle, et elles reviennent une à une */
      { duree: 10.4, fais(a, G, o) {
        const { entre, lisse, K, f } = o, s = f.sc || 1, la = entre(0.1, 0.8, 9.5, 10.4, G), peur = entre(1.7, 1.8, 4.2, 5, G), rev = lisse(5.4, 8.3, G), fier = entre(8.3, 8.7, 9.3, 9.9, G);
        a.prof = 0.95 * la; a.pk = 12; a.raye = G > 1.72 && G < 8.6 ? [0, 0.62 - 1.24 * rev] : null; a.x = -o.sens * 0.14 * peur; a.rl = 0.05 * peur * Math.sin(G * 30); a.ouvre = -0.6 * peur + 1.1 * fier; a.pt = 0.1 * fier;
        if (o.fois("bulle", G, 0.3)) o.vu.b = o.bulle(lieu(o, 0.95, -0.5, 0.1), 0.34, 30, 0);
        if (o.vu.b && G < 1.7) { const b = o.vu.b; b.t = Math.max(b.t, 0.7); b.s = s * (0.26 + 0.16 * lisse(0.3, 1.7, G)); b.sp.position.copy(lieu(o, 0.92 + 0.04 * Math.sin(G * 5), -0.5 + 0.56 * lisse(0.3, 1.6, G), 0.1)); }
        if (o.fois("pouf", G, 1.7)) { const p = lieu(o, 0.92, 0.06, 0.1); o.vu.b && (o.vu.b.L = 0.01); son("pop", { v: 1.2, h: 0.8 }); for (let i = 0; i < 10; i++) { const q = p.clone(); q.x += 0.18 * s * Math.cos(i * 0.628); q.y += 0.18 * s * Math.sin(i * 0.628); o.bulle(q, 0.05 + 0.02 * (i % 3), 0.9, 0.5); } }
        a.mine = G < 1.7 ? "curieux" : G < 2.9 ? "surpris" : G < 4.3 ? "timide" : G < 5.3 ? "souffle" : "content"; a.reg = G < 1.7 ? [0.8, -0.2] : G < 2.9 ? [0.6, 0] : G < 3.6 ? [-0.85, 0] : G < 4.3 ? [0.85, 0] : [0.1, -0.1];
        if (G > 2.9 && G < 4.3) a.paup = [0.8, -0.86, 0.1, 0];
        for (let i = 0; i < 7; i++) if (o.fois("r" + i, G, 5.55 + 0.38 * i)) i % 3 || son("frou", { v: 0.7, h: 1 + 0.03 * i }), o.etoile(lieu(o, 0.42 - 0.15 * i, 0.5 - 0.06 * Math.abs(i - 3), 0.15), 0.18, 1.1);
        if (o.fois("star", G, 8.5)) K.emote(f, "star");
      } },
    ],
    /* sa vie : au milieu, à mi-hauteur, il veille sur les autres. Repos : il se tourne vers le plus petit et le suit des yeux ; la nuit, ses rayures pâlissent (les vrais aussi) */
    vivre(K, f) {
      let veille = 0;
      f.ancH = 0.62; f.aime = (t) => { t.x *= 0.45; t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.35 + 0.35 * Math.random()); t.z *= 0.6; };
      return {
        avant(dt) { if (K.sigPret(f, dt, 16, 27)) (veille = 5), (f.pause = 5); },
        geste(a, dt) {
          if (!a.raye && (K.VIE.nuit || f.rest)) a.raye = [f.rest ? 0.3 : 0.62, 9];
          if (veille <= 0) return; veille = Math.max(0, veille - dt); const q = K.bump(1 - veille / 5, 0, 1); a.face = Math.max(a.face, 0.3 * q); a.rl += 0.12 * q; a.ouvre += 0.6 * q; a.reg = [0.6 * Math.sin(veille * 0.9), -0.35]; if (q > 0.4 && !a.mine) a.mine = "content";
        },
      };
    }, museau: 6, peau: [44, 12, 84, 76],
    profil: [[50, 43.4, 56.8, 0.32], [55, 38, 62.2, 0.29], [62, 27.6, 72.6, 0.25], [72, 19.4, 80.8, 0.22], [85, 15.8, 84.2, 0.21], [98, 19, 81, 0.23], [108, 27, 73.6, 0.27], [116, 36.4, 65, 0.34], [122, 44, 57.6, 0.48]],
    fond: (g, { deg }) => deg(g, [0, 14, 0, 86], [[0, "#f2906a"], [0.24, "#fbc39a"], [0.55, "#fff0dc"], [0.82, "#fcd0b0"], [1, "#ee8f74"]]),
    pigments: ["rgba(255,186,120,1)", "rgba(250,140,120,1)", "rgba(255,224,170,1)", "rgba(190,226,232,1)"], pres: ["rgba(226,80,70,1)", "rgba(246,140,90,1)"], loin: ["rgba(110,206,222,1)", "rgba(250,150,120,1)", "rgba(140,170,236,1)", "rgba(255,196,140,1)"],
    voile: [[240, 148, 112], [230, 96, 82], [222, 84, 84], [112, 206, 220], [128, 176, 236]], rayon: "#fff2e2", rayonA: 0.5, sec: "#3f86b8", plein: 1, pli: [200, 64, 66],
    cil: "#4a2434", iris: "#c0442c", oeil: [110.5, 46], paupiere: "#ffae5e", oeilT: 0.88, nez: [121.6, 51.6], bouche: [121.9, 51.6, 4], trait: 0.9, rond: 2, levre: "#8c3a34", joue: [108.5, 56.4, 5],
    motif(g, O, R) {
      /* visage doré */
      flou(g, [92, 20, 40, 60], 3, (q) => { q.fillStyle = "#ffae5e"; q.fill(new Path2D("M105 18Q99 50 105 84L132 84L132 18Z")); });
      /* fins reflets turquoise près des bords, comme des coups de pinceau */
      const P = suit(discus.profil); for (let i = 0; i < 26; i++) { const x = 57 + i * 1.9, [h, b] = P(x); [[h, 1], [b, -1]].forEach(([y, d]) => plume(g, x, y + d * 2, x - 2, y + d * 5, x - 3.5, y + d * (9 + 3 * R()), 1.1, "#5fc6d6", 0.6)); }
    },
    /* lignes sinueuses, plus serrées vers la tête ; elles peuvent pâlir et revenir (a.raye) */
    rayures(g) {
      for (let i = 0; i < 9; i++) { const x = 56 + i * 5.9, d = []; for (let j = 0; j <= 76; j++) { const y = 12 + j; d.push(`${j ? "L" : "M"}${(x + 1.7 * Math.sin(y * 0.24 + i * 1.3) + 1.1 * Math.sin(y * 0.47 - i * 2.1) - 0.0032 * (y - 50) ** 2 * (i - 4) * 0.55).toFixed(2)} ${y.toFixed(1)}`); } trait(g, d.join(""), "#000", i % 2 ? 1.7 : 2.7, 0.62); }
      [["M112.5 36.5Q115.5 39 117.5 42.5", 1], ["M106.5 31Q109 33 110.5 35.5", 0.9]].forEach(([d, l]) => trait(g, d, "#000", l, 0.42));
    },
    dessus(g) { ouie(g, "M103.5 35Q97.5 50 104 66", "#c46a4c", "#fff8ec"); g.fillStyle = "#ffcf62"; [[72, 36, 1.5], [88, 66, 1.7], [74, 64, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 108.5, 56.4, "255,84,92", 5); },
    nageoires: [
      { nom: "caud", pied: [[53, 44.6], [53, 55.6]], rayons: [[0, 150, 20, 0.05], [0.18, 160, 26, 0.03], [0.5, 180, 27, 0], [0.82, 200, 26, -0.03], [1, 210, 20, -0.05]], n: 14, lobes: 14, creux: 0.02, coin: 0.2, vie: [0.2, 1.3, 0.3, 1, 0.05], nu: 18, nv: 8 },
      { nom: "dos", dos: [106, 55], rayons: [[0, 118, 6, 0.05], [0.12, 114, 12, 0.06], [0.45, 112, 17, 0.08], [0.76, 126, 23, 0.12], [0.92, 146, 27, 0.1], [1, 160, 20, 0]], n: 24, lobes: 24, creux: 0.03, vie: [0.1, 1.2, -4.2, 1.35, 0.05], nu: 30, nv: 8, souple: 0.025 },
      { nom: "anale", bas: [101, 55], rayons: [[0, 244, 6, -0.05], [0.12, 246, 12, -0.06], [0.45, 248, 17, -0.08], [0.76, 234, 23, -0.12], [0.92, 214, 27, -0.1], [1, 200, 20, 0]], n: 22, lobes: 22, creux: 0.03, vie: [0.1, 1.2, -4.2, 1.3, 0.05, 2], nu: 28, nv: 8, souple: 0.025 },
      { nom: "ventre", paire: 1, pied: [[103.5, 75.2], [99, 78.4]], z: 0.035, rayons: [[0, 258, 32, -0.14], [0.3, 252, 27, -0.1], [0.7, 240, 18, -0.05], [1, 226, 11, 0]], n: 5, lobes: 2, creux: 0.06, pointe: 1, ecart: 0.16, decale: 1.3, vie: [0.13, 1.7, -0.6, 1.1, 0.05], nu: 9, nv: 10 },
      { nom: "pect", paire: 1, bombe: 1.4, pied: [[99.8, 50], [98.8, 57.5]], rayons: [[0, 156, 16, 0], [0.35, 174, 23, 0], [0.7, 196, 22, 0], [1, 216, 15, 0]], n: 10, lobes: 10, creux: 0.03, coin: 0.2, ecart: 0.68, vie: [0.44, 1.1, -1.3, 1, 0.05], voile: [[250, 190, 150], [252, 210, 176], [254, 228, 204], [255, 244, 230], [220, 240, 244]], plein: 0, or: 0.5, trait: 0.5 },
    ] };

  Object.assign(AQ3.especes, { betta: ANIMAL(betta), bettagal: ANIMAL(bettagal), ange: ANIMAL(ange), gourami: ANIMAL(gourami), rouge: ANIMAL(rouge), discus: ANIMAL(discus) });
}
