/* Profil Social (refonte déc. 2026, étape 1) : données publiées sur le profil.
   - pjJeux() : progression de chaque jeu [id, faits, total] (total 0 = inconnu ou sans fin), du plus avancé au moins.
     Niveaux « génériques » = clés c:<id>:<n> (tous les modes : Fusion, Mots cachés, Sudoku), sinon la sauvegarde
     propre du jeu (SPEC). Mot du jour = parties finies (trouvé ou 6 lignes), Escale = moments de calme,
     Pêche = espèces pêchées, Billard = victoires contre l'ordinateur, Quiz = questions différentes réussies (qz:ok).
   - pjAqs() : aquariums ouverts {v, n poissons, f 6 premiers poissons}, dans l'ordre (Lagon → Étoiles, Polaire).
   - Mise à jour en arrière-plan : socMine() toutes les 90 s et à la mise en arrière-plan de l'app.
   - Dernier jeu joué avec un ami (soc:lg) pour « Jouer ensemble » (Carcaché par défaut). */
(() => {
  const n0 = (v) => Math.max(0, Math.floor(+v) || 0);
  const arr = (k) => {
    const v = st.get(k, []);
    return Array.isArray(v) ? v : [];
  };
  /* Fusion à gogo : un compteur par mode (v1944, à sa demande). Rangées publiées à part sous les ids plorb/pleau/plnoel
     (sans « _ » : le filtre du profil en ligne n'accepte que a-z0-9) ; « planetes » = Fruits. */
  const FGM = { planetes_o: ["plorb", "Fusion · Planètes", 60], planetes_e: ["pleau", "Fusion · Sous l’eau", 1e6], planetes_n: ["plnoel", "Fusion · Noël", 20] };
  const FGN = { planetes: "Fusion · Fruits" };
  Object.values(FGM).forEach((m) => (FGN[m[0]] = m[1]));
  /* jeu affiché pour un id de profil : le jeu lui-même, ou Fusion à gogo avec le nom du mode */
  window.pjJeu = (id) => {
    if ("undefined" == typeof ALL) return null;
    const g = ALL.find((x) => x.id === (FGN[id] ? "planetes" : id));
    return g && FGN[id] ? Object.assign({}, g, { n: FGN[id] }) : g;
  };
  const ALIAS = { caches_c: "caches", sudoku_nb: "sudoku", sudoku_m: "sudoku" };
  function generiques() {
    const k = new Set(Object.keys(mem)),
      r = {};
    try {
      for (let i = 0; i < localStorage.length; i++) k.add(localStorage.key(i));
    } catch (e) {}
    k.forEach((c) => {
      const m = /^c:([a-z0-9_]+):(\d+)$/.exec(c);
      if (!m || !st.get(c, !1)) return;
      const f = FGM[m[1]];
      if (f && +m[2] >= f[2]) return;
      const id = f ? f[0] : ALIAS[m[1]] || m[1];
      if (("pleau" === id || "planetes" === id) && +m[2] >= NLM) return; // comptés d'un bloc ci-dessous (fge:n et fgv:n, les seuls que la synchro garde)
      r[id] = (r[id] || 0) + 1;
    });
    for (const [id, cle] of [["pleau", "fge:n"], ["planetes", "fgv:n"]]) {
      const loin = n0(st.get(cle, 0)) - NLM;
      if (loin > 0) r[id] = (r[id] || 0) + loin;
    }
    return r;
  }
  const SPEC = {
    peche: () => arr("pe:seen").length,
    scrabble: () => n0(st.get("scr:cp", 0)), // coups (mots posés), pas les niveaux contre l'IA
    chess: () => n0(st.get("ch:il", 1)) - 1,
    draughts: () => n0(st.get("dm:il", 1)) - 1,
    hoho: () => {
      let k = 0;
      for (let e = 0; e < UNN; e++) unSDone(e) && k++;
      return k;
    },
    solitaire: () => arr("sol:d").length,
    colorie: () => arr("cd:d").length + arr("cb:d").length,
    medit: () => n0((st.get("zn:st", null) || {}).n),
    billard: () => arr("bi:w").reduce((a, b) => a + n0(b), 0),
    airhockey: () => arr("ah:d").length,
    galac: () => n0(st.get("gf:lv", 0)),
    neige: () => n0(st.get("nb:lv", 1)) - 1 + Math.max(0, n0(st.get("nb:clv", 1)) - 1),
    carcache: () => n0(st.get("cc:mc", 0)), // manches terminées
    canal: () => n0(st.get("cn:lv", 1)) - 1,
    ricochets: () => {
      const o = st.get("rc:niv", {}) || {},
        f = st.get("rc:inf", {}) || {};
      return Object.keys(o).filter((k) => +o[k] > 0).length + Object.values(f).reduce((a, b) => a + n0(b), 0);
    },
    wordle: () => n0(st.get("wd:fin", 0)),
    matchalot: () => mlFaits().n + (mlFaits().n >= 120 ? mlFaits().d : 0), // le chemin en normal ; les nuits, un bonus, s'ajoutent quand il est fini
    quiz: () => arr("qz:ok").length, // questions différentes réussies (bonne réponse), une fois chacune
  };
  /* jeux comptés seulement par SPEC (pas les vieilles clés c:<id>:<n>) */
  const SEUL = { quiz: 1 };
  const TOT = { hoho: () => UNN, galac: () => 100, matchalot: () => (mlFaits().n >= 120 && mlFaits().d ? 240 : 120) };
  function total(id, d) {
    let t = 0;
    if ("planetes" === id) return 0; // Fruits : sans fin
    if ("demenage" === id) return 0; // sans fin
    try {
      if (G.some((g) => g.id === id) || "ana" === id) t = nl(id);
      else if (TOT[id]) t = TOT[id]();
    } catch (e) {}
    t = n0(t);
    return t >= 1e6 || t < d ? 0 : t;
  }
  window.PJ_U = { quiz: "bonnes réponses", wordle: "parties", medit: "moments", peche: "poissons", billard: "victoires", scrabble: "coups", carcache: "manches" };
  // 4e valeur publiée : parties finies (Motuiles, Carcaché), affichée à côté des coups par pjLab.
  const PARTIES = { scrabble: () => n0(st.get("scr:pf", 0)), carcache: () => n0(st.get("cc:g", 0)) };
  window.pjLab = (j, court) => {
    const u = PJ_U[j[0]],
      p = +j[3] > 0 ? " · " + j[3] + " partie" + (j[3] > 1 ? "s" : "") : "";
    return (u ? j[1] + " " + (+j[1] === 1 ? u.replace(/s(?= |$)/g, "") : u) : j[2] ? j[1] + " / " + j[2] + (court ? " niv." : " niveaux") : j[1] + " niv.") + p;
  };
  window.pjJeux = function () {
    const gen = generiques(),
      vu = new Set(),
      out = [];
    ALL.forEach((g) => {
      if (!g || !g.id || g.soon || vu.has(g.id)) return;
      vu.add(g.id);
      let d = SEUL[g.id] ? 0 : gen[g.id] || 0;
      if (SPEC[g.id])
        try {
          d = Math.max(d, n0(SPEC[g.id]()));
        } catch (e) {}
      if ("demenage" === g.id && window.DMG) d += DMG.niveaux(); // l'ancien jeu et le nouveau
      if (!(d > 0)) return;
      const r = [g.id, d, total(g.id, d)];
      try {
        PARTIES[g.id] && r.push(n0(PARTIES[g.id]()));
      } catch (e) {}
      out.push(r);
    });
    Object.values(FGM).forEach(([id, , t]) => gen[id] > 0 && out.push([id, gen[id], t >= 1e6 ? 0 : t])); // 0 = sans fin
    return out.sort((a, b) => b[1] - a[1]);
  };

  /* aquariums ouverts */
  const AQV = ["a", "b", "c", "d", "e", "f", "h", "po"];
  window.pjAqs = function () {
    if (!window.AQJ) return [];
    const J = AQJ,
      out = [];
    AQV.forEach((v) => {
      try {
        if ("a" !== v && !(J.OK[v] && J.OK[v]())) return;
        const e = "a" === v ? aqRead() : st.get(J.AKF(v), null) || { f: {}, d: {} },
          on = e && e.f ? aqOn(e) : [];
        out.push({ v, n: on.length, f: on.slice(0, 6).map((x) => x.id) });
      } catch (x) {}
    });
    return out;
  };
  /* fond du profil : celui choisi s'il est encore ouvert, sinon le dernier aquarium débloqué (hors Polaire) */
  window.pjFond = function (p) {
    const qs = (p && p.qs) || [],
      ok = qs.map((q) => q.v),
      v = p && p.pf && p.pf.v;
    if (v && ok.includes(v)) return v;
    const l = ok.filter((x) => "po" !== x);
    return l.length ? l[l.length - 1] : "a";
  };

  /* Mot du jour : une partie finie (mot trouvé ou 6 lignes) = un niveau (wd:fin, wd:fd = dernier jour compté) */
  const wdCompte = () => {
    try {
      const w = wdRead();
      w.r && st.get("wd:fd", "") !== w.d && (st.set("wd:fin", n0(st.get("wd:fin", 0)) + 1), st.set("wd:fd", w.d));
    } catch (e) {}
  };
  if ("function" == typeof wdSave) {
    const _w = wdSave;
    wdSave = function () {
      const r = _w.apply(this, arguments);
      return (wdCompte(), r);
    };
  }
  wdCompte();

  /* mise à jour du profil en arrière-plan */
  const majP = () => {
    try {
      SO.col && SO.got && SO.can && socMine();
    } catch (e) {}
  };
  setInterval(majP, 9e4);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    majP();
    try {
      SO.pt && (clearTimeout(SO.pt), (SO.pt = 0), socPush());
    } catch (e) {}
  });

  /* dernier jeu joué avec chaque ami */
  if (window.act && act.socPlay) {
    const _p = act.socPlay;
    act.socPlay = function (e) {
      const [g, f] = String(e).split(":");
      if (g && f && !CVX[g] && /^[a-z0-9]{1,16}$/.test(g)) {
        const m = Object.assign({}, st.get("soc:lg", {}) || {});
        ((m[f] = g), st.set("soc:lg", m));
      }
      return _p.apply(this, arguments);
    };
  }
})();
